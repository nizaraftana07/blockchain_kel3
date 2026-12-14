// ==========================================
// app.js — dApp VehiChain (Sinkron dengan VehiChain.sol)
// ==========================================

// ---------- 1. Elemen Tampilan ----------
const elStatus = document.getElementById("status");
const elDaftar = document.getElementById("daftar");
const elJumlah = document.getElementById("jumlah");
const elTx = document.getElementById("elTx");
const elFeed = document.getElementById("elFeed");
const elRole = document.getElementById("elRole");

// ---------- 2. Label Enums Sesuai Contract VehiChain.sol ----------
const LABEL_ROLE = [
  "None",
  "Pabrik",
  "Inspektur",
  "Distributor",
  "Dealer"
];

const LABEL_MODEL = ["Sedan", "SUV", "Listrik"];

const LABEL_STATUS = [
  "Diproduksi",
  "LulusQC",
  "Ditolak",
  "DalamPerbaikan",
  "DalamPengiriman",
  "Diterima",
  "Terjual",
  "PerluPerbaikan",
  "Scrap"
];

// ---------- 3. ABI Lengkap Sesuai VehiChain.sol ----------
const abi = [
  // Read Functions
  "function admin() view returns (address)",
  "function jumlahMobil() view returns (uint256)",
  "function roles(address) view returns (uint8)",
  "function getCar(uint256) view returns (tuple(uint256 id, string vin, uint8 model, uint16 tahunProduksi, address pabrik, address pemilik, address penerima, uint8 status, uint256 diperbarui))",
  
  // Write Functions
  "function registerParticipant(address _akun, uint8 _role) external",
  "function createCar(string calldata _vin, uint8 _model, uint16 _tahun) external",
  "function inspectCar(uint256 _id, bool _lulus, string calldata _alasan) external",
  "function repairCar(uint256 _id) external",
  "function completeRepair(uint256 _id) external",
  "function reinspectCar(uint256 _id, bool _lulus, string calldata _alasan) external",
  "function scrapCar(uint256 _id, string calldata _alasan) external",
  "function shipCar(uint256 _id, address _ke) external",
  "function receiveCar(uint256 _id) external",
  "function sellCar(uint256 _id, address _pembeli) external",

  // Events
  "event ParticipantRegistered(address indexed akun, uint8 role)",
  "event CarCreated(uint256 indexed id, string vin, uint8 model, address indexed pabrik)",
  "event CarInspected(uint256 indexed id, address indexed inspektur, bool lulus, string alasan)",
  "event CarRepairStarted(uint256 indexed id, address indexed pabrik)",
  "event CarRepairCompleted(uint256 indexed id, address indexed pabrik)",
  "event CarReinspected(uint256 indexed id, address indexed inspektur, bool lulus, string alasan)",
  "event CarScrapped(uint256 indexed id, address indexed inspektur, string alasan)",
  "event CarShipped(uint256 indexed id, address indexed dari, address indexed ke)",
  "event CarReceived(uint256 indexed id, address indexed penerima)",
  "event CarSold(uint256 indexed id, address indexed dealer, address indexed pembeli)"
];

// ---------- 4. Koneksi Contract & Provider ----------
const alamatKontrak = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // samakan dengan output deploy.js
let provider = new ethers.BrowserProvider(window.ethereum);
let signer = null;
let kontrakRead = new ethers.Contract(alamatKontrak, abi, provider);
let kontrakWrite = null;

// ---------- 5. Helper Status Transaksi di UI ----------
function setStatusTx(tahap, pesan) {
  elTx.style.display = "block";
  elTx.className = "tx tx-" + tahap;
  elTx.innerText = pesan;
}

// ===== Connect Wallet =====
async function hubungkanWallet() {
  if (!window.ethereum) {
    alert("MetaMask tidak terdeteksi!");
    return;
  }

  const elAddress = document.getElementById("address");
  const elSaldo = document.getElementById("saldo");

  try {
    // 1. Minta izin koneksi
    await window.ethereum.request({ method: "eth_requestAccounts" });

    // 2. Pastikan jaringan Hardhat Local (31337 = 0x7a69)
    const chainId = await window.ethereum.request({ method: "eth_chainId" });
    if (chainId !== "0x7a69") {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0x7a69" }]
      });
    }

    // 3. Buat ulang provider, signer, dan contract
    provider = new ethers.BrowserProvider(window.ethereum);
    signer = await provider.getSigner();
    const alamat = await signer.getAddress();
    if (!feedAktif) kontrakRead = new ethers.Contract(alamatKontrak, abi, provider);
    kontrakWrite = new ethers.Contract(alamatKontrak, abi, signer);
    elAddress.innerText = alamat;

    // 4. Saldo (kalau gagal, proses tetap lanjut)
    try {
      elSaldo.innerText = ethers.formatEther(await provider.getBalance(alamat)) + " ETH";
    } catch (e) {
      console.error("Gagal membaca saldo:", e);
      elSaldo.innerText = "Tidak terbaca (clear activity data di MetaMask)";
    }

    // 5. Pastikan kontrak ada di alamat tersebut
    if ((await provider.getCode(alamatKontrak)) === "0x") {
      elRole.innerText = "Kontrak tidak ditemukan, cek alamatKontrak";
      return;
    }

    // 6. Role dan data
    elRole.innerText = LABEL_ROLE[Number(await kontrakRead.roles(alamat))] || "Unknown";
    await muatAman();
    mulaiLiveFeed();
  } catch (e) {
    console.error("Error koneksi:", e);
    elAddress.innerText = "Gagal: " + (e.error?.data?.message || e.shortMessage || e.message);
  }
}
document.getElementById("btnConnect").onclick = hubungkanWallet;

// ===== Membaca Data Smart Contract (VehiChain) =====
async function muatStatus() {
  try {
    elStatus.innerText = "Memuat...";
    const car = await kontrakRead.getCar(Number(document.getElementById("cekId").value));
    
    elStatus.innerText = 
      `#${car.id.toString()} — VIN: ${car.vin} — Model: ${LABEL_MODEL[Number(car.model)]} — Status: ${LABEL_STATUS[Number(car.status)]}`;
  } catch (e) {
    elStatus.innerText = "Gagal memuat kendaraan (pastikan ID ada).";
    console.error(e);
  }
}
const btnMuat = document.getElementById("btnMuat");
if (btnMuat) {
  btnMuat.onclick = muatStatus;
}

// ---------- Dashboard Banyak Data (Paralel Promise.all) ----------
async function muatDashboard() {
  try {
    elDaftar.innerText = "Memuat dashboard...";
    const total = Number(await kontrakRead.jumlahMobil());
    
    if (total === 0) {
      elDaftar.innerText = "Belum ada kendaraan yang terdaftar.";
      return;
    }

    const ids = Array.from({ length: total }, (_, i) => i + 1);
    const hasil = await Promise.all(ids.map((id) => kontrakRead.getCar(id)));
    
    elDaftar.innerHTML = hasil.map((car) => {
      const statusStr = LABEL_STATUS[Number(car.status)] || "Unknown";
      const modelStr = LABEL_MODEL[Number(car.model)] || "Unknown";
      return `<div class="kartu">` +
        `<strong>Mobil #${car.id.toString()}</strong><br>` +
        `VIN: ${aman(car.vin)}<br>` +
        `Model: ${modelStr} (${car.tahunProduksi})<br>` +
        `Status: <span class="badge">${statusStr}</span><br>` +
        `Pemilik: <small>${car.pemilik}</small>` +
        `</div>`;
    }).join("");
  } catch (e) {
    elDaftar.innerText = "Gagal memuat daftar kendaraan.";
    console.error(e);
  }
}
const btnRefresh = document.getElementById("btnRefresh");
if (btnRefresh) {
  btnRefresh.onclick = muatDashboard;
}

// ===== Transaksi Tulis (Write Actions) =====

// 1. Buat Kendaraan (Create Car - Khusus Pabrik)
async function buatMobil() {
  if (!kontrakWrite) {
    alert("Silakan Connect Wallet terlebih dahulu!");
    return;
  }
  const vin = document.getElementById("inputVin").value.trim();
  const model = Number(document.getElementById("selectModel").value);
  const tahun = Number(document.getElementById("inputTahun").value);

  if (vin.length !== 17) {
    alert("VIN harus tepat 17 karakter!");
    return;
  }

  try {
    setStatusTx("signing", "Meminta konfirmasi wallet (Signing)...");
    const tx = await kontrakWrite.createCar(vin, model, tahun);
    setStatusTx("pending", "Transaksi dikirim, menunggu konfirmasi... TX: " + tx.hash);
    
    await tx.wait();
    setStatusTx("confirmed", "Kendaraan berhasil dibuat di blockchain!");
    await muatAman();
    await muatDashboard();
  } catch (e) {
    setStatusTx("gagal", "Transaksi gagal: " + (e.reason || e.message));
    console.error(e);
  }
}
const btnCreateCar = document.getElementById("btnCreateCar");
if (btnCreateCar) {
  btnCreateCar.onclick = buatMobil;
}

// 2. Kirim Kendaraan (Ship Car)
async function kirimMobil() {
  if (!kontrakWrite) {
    alert("Silakan Connect Wallet terlebih dahulu!");
    return;
  }
  const id = Number(document.getElementById("shipCarId").value);
  const tujuan = document.getElementById("shipTarget").value.trim();

  if (!id || !tujuan) {
    alert("ID Mobil dan Alamat Tujuan wajib diisi!");
    return;
  }

  try {
    setStatusTx("signing", "Meminta konfirmasi wallet (Signing)...");
    const tx = await kontrakWrite.shipCar(id, tujuan);
    setStatusTx("pending", "Mengirim kendaraan... TX: " + tx.hash);
    
    await tx.wait();
    setStatusTx("confirmed", "Kendaraan berhasil dikirim!");
    await muatDashboard();
  } catch (e) {
    setStatusTx("gagal", "Gagal mengirim kendaraan: " + (e.reason || e.message));
    console.error(e);
  }
}
const btnShipCar = document.getElementById("btnShipCar");
if (btnShipCar) {
  btnShipCar.onclick = kirimMobil;
}

// 3. Terima Kendaraan (Receive Car)
async function terimaMobil() {
  if (!kontrakWrite) {
    alert("Silakan Connect Wallet terlebih dahulu!");
    return;
  }
  const id = Number(document.getElementById("receiveCarId").value);
  if (!id) {
    alert("ID Mobil wajib diisi!");
    return;
  }

  try {
    setStatusTx("signing", "Meminta konfirmasi wallet (Signing)...");
    const tx = await kontrakWrite.receiveCar(id);
    setStatusTx("pending", "Menerima kendaraan... TX: " + tx.hash);
    
    await tx.wait();
    setStatusTx("confirmed", "Kendaraan berhasil diterima!");
    await muatDashboard();
  } catch (e) {
    setStatusTx("gagal", "Gagal menerima kendaraan: " + (e.reason || e.message));
    console.error(e);
  }
}
const btnReceiveCar = document.getElementById("btnReceiveCar");
if (btnReceiveCar) {
  btnReceiveCar.onclick = terimaMobil;
}

// ===== Aksi Kontrak Tambahan =====
const val = (id) => document.getElementById(id).value.trim();

// Simulasi dulu (staticCall) supaya pesan require dari contract muncul jelas
async function kirimTx(namaFungsi, args, pesanSukses) {
  if (!kontrakWrite) {
    alert("Silakan Connect Wallet terlebih dahulu!");
    return;
  }
  try {
    setStatusTx("signing", "Meminta konfirmasi wallet (Signing)...");
    await kontrakWrite[namaFungsi].staticCall(...args);
    const tx = await kontrakWrite[namaFungsi](...args);
    setStatusTx("pending", "Menunggu konfirmasi... TX: " + tx.hash);
    await tx.wait();
    setStatusTx("confirmed", pesanSukses);
    await muatAman();
  } catch (e) {
    setStatusTx("gagal", "Transaksi gagal: " + (e.reason || e.shortMessage || e.message));
    console.error(e);
  }
}

function pasang(idTombol, aksi) {
  document.getElementById(idTombol).onclick = aksi;
}

// Ambil ID mobil dari input, tolak jika kosong / bukan bilangan positif
function denganId(idInput, lanjut) {
  const id = Number(val(idInput));
  if (!Number.isInteger(id) || id < 1) {
    alert("ID Mobil wajib diisi!");
    return;
  }
  return lanjut(id);
}

pasang("btnRegister", () => {
  const akun = val("regAkun");
  if (!ethers.isAddress(akun)) return alert("Alamat akun tidak valid!");
  return kirimTx("registerParticipant", [akun, Number(val("regRole"))], "Peserta berhasil didaftarkan!");
});

pasang("btnInspect", () => denganId("inspectId", (id) =>
  kirimTx("inspectCar", [id, val("inspectHasil") === "true", val("inspectAlasan")], "Hasil inspeksi tersimpan!")));

pasang("btnRepair", () => denganId("repairId", (id) =>
  kirimTx("repairCar", [id], "Perbaikan dimulai!")));

pasang("btnComplete", () => denganId("completeId", (id) =>
  kirimTx("completeRepair", [id], "Perbaikan selesai, menunggu inspeksi ulang!")));

pasang("btnReinspect", () => denganId("reinspectId", (id) =>
  kirimTx("reinspectCar", [id, val("reinspectHasil") === "true", val("reinspectAlasan")], "Hasil inspeksi ulang tersimpan!")));

pasang("btnScrap", () => denganId("scrapId", (id) =>
  kirimTx("scrapCar", [id, val("scrapAlasan")], "Kendaraan ditetapkan sebagai Scrap!")));

pasang("btnSell", () => denganId("sellId", (id) => {
  const pembeli = val("sellBuyer");
  if (!ethers.isAddress(pembeli)) return alert("Alamat pembeli tidak valid!");
  return kirimTx("sellCar", [id, pembeli], "Kendaraan berhasil dijual!");
}));

// Ganti akun / jaringan di MetaMask -> tampilan ikut diperbarui
if (window.ethereum) {
  window.ethereum.on("accountsChanged", (akun) => {
    if (akun.length === 0) return window.location.reload();
    if (signer) hubungkanWallet();
  });
  window.ethereum.on("chainChanged", () => window.location.reload());
}

// ===== Live Feed Event Listener =====
let feedAktif = false;

function aman(teks) {
  return String(teks).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function mulaiLiveFeed() {
  if (feedAktif) return; // cegah listener dobel saat connect berulang
  feedAktif = true;
  const pendek = (alamat) => alamat.substring(0, 6) + "...";
  const daftarEvent = {
    ParticipantRegistered: (akun, role) => `👤 ${pendek(akun)} didaftarkan sebagai ${LABEL_ROLE[Number(role)]}`,
    CarCreated: (id, vin) => `🚗 Mobil Baru Dibuat: #${id} (VIN: ${aman(vin)})`,
    CarInspected: (id, _, lulus, alasan) => `🔍 Inspeksi Mobil #${id}: ${lulus ? "Lulus QC" : `Tidak Lulus (${aman(alasan)})`}`,
    CarRepairStarted: (id) => `🔧 Perbaikan Mobil #${id} dimulai`,
    CarRepairCompleted: (id) => `🛠️ Perbaikan Mobil #${id} selesai`,
    CarReinspected: (id, _, lulus, alasan) => `🔁 Inspeksi Ulang Mobil #${id}: ${lulus ? "Lulus QC" : `Tidak Lulus (${aman(alasan)})`}`,
    CarScrapped: (id, _, alasan) => `🗑️ Mobil #${id} di-scrap (${aman(alasan)})`,
    CarShipped: (id, dari, ke) => `📦 Mobil #${id} dikirim dari ${pendek(dari)} ke ${pendek(ke)}`,
    CarReceived: (id, penerima) => `✅ Mobil #${id} diterima oleh ${pendek(penerima)}`,
    CarSold: (id, dealer, pembeli) => `💰 Mobil #${id} dijual oleh ${pendek(dealer)} ke ${pendek(pembeli)}`
  };

  for (const [nama, format] of Object.entries(daftarEvent)) {
    kontrakRead.on(nama, (...args) => tambahLogFeed(format(...args)))
      .catch((e) => console.error("Gagal mendengarkan event:", nama, e));
  }
}

function tambahLogFeed(pesan) {
  if (elFeed.innerText === "Belum ada event real-time.") {
    elFeed.innerHTML = "";
  }
  const div = document.createElement("div");
  div.className = "item";
  div.innerHTML = `<strong>${new Date().toLocaleTimeString()}</strong> — ${pesan}`;
  elFeed.prepend(div);
}

// ---------- Inisialisasi Awal ----------
async function muatAman() {
  try {
    const net = await provider.getNetwork();
    if (net.chainId !== 31337n) {
      elJumlah.innerText = "Pindah ke jaringan Hardhat Local (Chain ID 31337).";
      return;
    }
    const jumlah = await kontrakRead.jumlahMobil();
    elJumlah.innerText = jumlah.toString();
    await muatDashboard();
  } catch (e) {
    elJumlah.innerText = "Gagal membaca: cek alamat contract dan ABI.";
    console.error(e);
  }
}

muatAman();
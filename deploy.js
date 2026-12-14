import { network } from "hardhat";

async function main() {
    const { ethers } = await network.connect();
    
    // Mengambil 6 akun bawaan Hardhat (Akun #0 sampai Akun #5)
    const [admin, pabrik, inspektur, distributor, dealer, pembeli] = await ethers.getSigners();

    const Kontrak = await ethers.getContractFactory("VehiChain");
    const kontrak = await Kontrak.deploy();
    await kontrak.waitForDeployment();
    
    const alamatKontrak = await kontrak.getAddress();
    console.log("Alamat Contract :", alamatKontrak);
    console.log("==========================================");

    // Daftarkan semua peran otomatis menggunakan fungsi registerParticipant
    // Sesuai enum Role: 1 = Pabrik, 2 = Inspektur, 3 = Distributor, 4 = Dealer
    await (await kontrak.registerParticipant(pabrik.address, 1)).wait();
    await (await kontrak.registerParticipant(inspektur.address, 2)).wait();
    await (await kontrak.registerParticipant(distributor.address, 3)).wait();
    await (await kontrak.registerParticipant(dealer.address, 4)).wait();

    console.log("0. Admin       :", admin.address);
    console.log("1. Pabrik      :", pabrik.address);
    console.log("2. Inspektur   :", inspektur.address);
    console.log("3. Distributor :", distributor.address);
    console.log("4. Dealer      :", dealer.address);
    console.log("5. Pembeli     :", pembeli.address, "(Role: None)");
    console.log("==========================================");
    console.log("Semua peran berhasil didaftarkan!");
}

main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});
# INTEGRASI FRONT END DAN WEB3 #

## Langkah Praktikum ##

1. Cek Instalasi Node dan NPM (node -v, npm -v)
2. Jika belum tersedia instal via https://nodejs.org/en/download
3. bukti node Js dan NPM

<img src="bukti1.png" widht=50% />

4. Buat folder baru nama dApps
5. Open Terminal dan CD ke dalam folder tersebut
   '''Bash
   mkdir dApps
   cd pertemuan_9/dApps
6. Inisiasi 
npm init -y
7. Install framwork hardhat
npm install --save-dev hardhat

8. Menjalankan Hardhat (npx hardhat --init )

<img src="hardhatinit.jpeg" width=50% />

9. Unduh daan tempatkan FIle snart contract yang sudah dibuat di Remix ke folder COntracts

10. Compile Projek dApps dengan perintah (npx hardhat compile)

![alt text](bukti2.png)

11. Menjalankan Node untuk mendapatkan aktor dan address (npx hardhat -->node)

<img src="Node.png" width=50% />

12. Membuat file deploy.js

<img src="deploy.png" width=50% />

13. Deploy node ke Local npx hardhat run scripts/deploy.js --network localhost

<img src="localhost.png" width=50% />

14. Membuat File Index.html


15. Install Extension MetaMask

<img src="metaMax.png" width=50% />

16. Login / Create Akun Oath GMail

<img src="login.png" width=50% />

16. Create Custom Network dengan nama Hardhat Local

<img src="hardhat.png" width=50% />

17. Import Custom account via private key

<img src="import.png" width=50% />

18. Jalankan index.html (npx serve .)

<img src="serve.png" width=50% />

19. Hasil sudah connect

<img src="berhasil.png" width=50% />

20. Hubungkan Contract pada app.js memakai alamat kontrak dari npx deploy.js 

21. Tambah Elemen HTML di index.html

<img src="index.png" width=50% />

22. Melengkapi kode app.js dengan menambahkan function, enum, dan alamat kontrak dari ComLedger.sol

<img src="appjs.png" width=50% />

23. Hasil UI Web saat sudah Berhasil

<img src="berhasil.png" width=50% />

24. Desain UI Web untuk Smart Contract menggunakan global.css 

<img src="hasil1.png" width=50% />
<img src="hasil2.png" width=50% />
<img src="hasil3png" width=50% />
<img src="hasil4.png" width=50% />
<img src="hasil5.png" width=50% />
<img src="hasil6.png" width=50% />
<img src="hasil7.png" width=50% />
<img src="hasil8.png" width=50% />
<img src="hasil9.png" width=50% />
<img src="hasil10.png" width=50% />

Menjalankan Aplikasi:
1. Buat Mobil: ![alt text](image.png)
2. Inspeksi Lulus: ![alt text](image-1.png)
3. Inspeksi Tidak Lulus: ![alt text](image-2.png)
4. Perbaikan: ![alt text](image-3.png)
5. Selesai Perbaikan: ![alt text](image-4.png)
6. Inspeksi Ulang: ![alt text](image-5.png)
7. Kirim Mobil Dari Pabrik ke Distributor: ![alt text](image-6.png)
8. Distributor Menerima: ![alt text](image-7.png)
9. Distributor mengirim ke dealer: ![alt text](image-8.png)
10. Dealer menerima: ![alt text](image-9.png)
11. Dealer menjual ke akun Pembeli: ![alt text](image-10.png)
12. cek status mobil: ![alt text](image-11.png)
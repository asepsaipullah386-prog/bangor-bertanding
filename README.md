# Bangor Bertanding

Kumpulan game web dengan 16 karakter 3D bertema menu burger.

- **Bulu Tangkis 3D** dan **Tenis Meja 3D**: lawan CPU, turnamen 8 peserta, wasit, penonton, piala
- **Tenis 3D** dan **Fight** (jurus ulti tiap karakter)
- **Bangor Crush**: puzzle cocok-tiga
- **Snake**: makanannya menu burger
- **Tangkap Makanan**, **Bangor Run**, **Tumpuk Burger**: game arkade

Halaman utama: `index.html` (dashboard: pilih karakter, misi harian, papan skor).
Situs statis tanpa build, bisa langsung di-deploy ke Vercel.

## Login Google
Isi `GOOGLE_CLIENT_ID` di `js/config.js` dengan OAuth Client ID (Web application) dari Google Cloud Console,
dengan Authorized JavaScript origin `https://bangor-bertanding.vercel.app`.

# MindCare Campus

MindCare Campus adalah prototype website statis berbasis Vite + Vue untuk self-assessment tingkat stres mahasiswa PENS.

Versi ini sengaja dibuat tanpa Laravel, database, atau server terpisah agar bisa langsung dideploy sebagai satu website di Vercel.

## Fitur Prototype

- Login akun hardcoded.
- Wizard PSS-10 step-by-step.
- Input gaya hidup: jam tidur, intensitas tugas, dan kebugaran.
- Klasifikasi KNN langsung di browser dengan JavaScript.
- Riwayat assessment tersimpan di `localStorage`.
- Dashboard mahasiswa dan dashboard konselor prototype.
- Audio relaksasi lokal dari `public/audio/calm-breathing.mp3`.

## Akun Demo

Mahasiswa:

```text
NRP: 3124600001
Password: password
```

Konselor:

```text
NRP: ADMIN001
Password: password
```

## Menjalankan Lokal

```bash
npm install
npm run dev
```

## Build Production

```bash
npm run build
```

Output production ada di folder `dist`.

## Deploy ke Vercel

1. Push project ini ke GitHub.
2. Buka Vercel dan pilih **Add New Project**.
3. Import repository MindCare.
4. Pastikan pengaturan:
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. Klik **Deploy**.

File `vercel.json` sudah disiapkan agar semua route kembali ke `index.html`.

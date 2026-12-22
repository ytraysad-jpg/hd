# Editor foto HD (React + Vite)

## Jalankan di laptop
    npm install
    npm run dev

## Online lewat Vercel
1. Upload isi folder ini ke repo GitHub.
2. Di vercel.com pilih Add New > Project, lalu pilih repo itu.
3. Framework: Vite. Tekan Deploy.

## Struktur
- src/App.jsx: halaman utama
- src/components/Adjust.jsx: preset dan slider
- src/lib/image.js: olah gambar
- src/lib/upscale.js: HD pakai AI (UpscalerJS, model ESRGAN slim 2x)
- src/styles.css: tampilan

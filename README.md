# Unrevised — Poem First · GitHub Pages + Pages CMS
Versi 2, dengan layout asli Poem First, logo, light/dark mode, carousel latest posts, carousel Reader Notes, dan halaman kategori terpisah.
## 1. Upload ke GitHub
- Ekstrak ZIP. Buka https://github.com/unrevisedbyrika/unrevisedbyrika.github.io
- Klik Add file → Upload files. Upload **seluruh isi folder hasil ekstrak**, termasuk assets/, content/, admin/, index.html, content.json, README.md, .nojekyll, dan .pages.yml. Jangan upload file ZIP atau folder pembungkus.
- Pastikan .nojekyll dan .pages.yml ikut terunggah (dotfile). Jika belum ada, gunakan Add file → Create new file dan buat file dengan nama serta isi persis sesuai paket. .nojekyll kosong.
- Commit changes ke main. Di Settings → Pages, pilih Deploy from a branch, main, / (root). Tunggu website sementara https://unrevisedbyrika.github.io/ selesai deploy.
- Jangan ubah DNS Rumahweb atau Blogger sampai website sementara dan editor lulus tes.
## 2. Aktifkan editor visual (sekali saja)
- Di website, tekan Manage → Open content editor, atau buka https://app.pagescms.org/github/unrevisedbyrika/unrevisedbyrika.github.io.
- Login melalui GitHub dengan akun unrevisedbyrika. Saat diminta memasang Pages CMS GitHub App, pilih **Only select repositories** dan pilih hanya unrevisedbyrika.github.io. Tinjau akses sebelum menyetujui.
- Setelah repo terbuka, menu editor: Homepage & settings, Writings, Perspectives, Sketches, Reader notes (approved).
- Setiap kategori memiliki daftar konten sendiri. Tambahkan entri, isi link ID unik di kategori tersebut (misal december-rain), title, date, isi atau gambar. Save mempublikasikannya via GitHub. Pertahankan link ID setelah publish supaya tautan lama tetap bekerja.
- Tes dengan satu tulisan contoh yang memang boleh publik, edit lalu hapus. Pastikan hanya muncul di kategori yang tepat. Ulangi untuk foto atau sketsa.
- Homepage poem dan body tulisan memakai teks multiline agar format puisi tetap terjaga. Gambar dapat diunggah di editor.
- Dokumentasi: https://pagescms.org/docs/quick-start/
## 3. Reader Notes
- Reader Notes adalah daftar review yang kamu setujui, bukan sistem komentar langsung. Isi melalui Reader notes (approved).
- Untuk menerima masukan pembaca, buat form feedback (misalnya Google Forms) dan masukkan URL HTTPS ke Homepage & settings → Reader feedback form URL. Tombol Leave a note akan muncul di homepage. Hanya masukkan review yang diizinkan pembaca untuk dipublikasikan. Tidak ada form aktif atau integrasi pengiriman data pihak ketiga dalam paket ini.
## 4. PENTING: privasi & domain
- GitHub Free Pages menggunakan repo public. Jangan simpan draft pribadi, token, kredensial atau backup mentah Blogger di repo ini, bahkan di branch draft. Konten yang disimpan via editor langsung menjadi commit publik.
- XML tema bukan backup posting. Kalau ada posting lama, export konten Blogger terpisah, atau migrasikan hanya post yang ingin diterbitkan. Paket ini tidak menyertakan contoh post, review palsu, atau backup tema mentah.
- Uji website dan editor lebih dulu. Hubungkan custom domain unrevised.id hanya setelah semuanya siap, untuk menghindari downtime.

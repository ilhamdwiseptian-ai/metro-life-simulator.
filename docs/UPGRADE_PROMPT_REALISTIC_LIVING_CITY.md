# Prompt Induk Upgrade Metro Life Simulator — Realistic Living City

Lanjutkan proyek Metro Life Simulator pada repository ini. Pertahankan semua fitur, sistem ekonomi, menu, data permainan, dan kontrol yang sudah ada. Jangan menghapus atau merusak fitur lama. Game wajib nyaman dimainkan di Android landscape dan desktop.

## Tujuan visual
Tingkatkan kualitas dari prototipe geometri sederhana menjadi kota 3D semi-realistis yang konsisten dan hidup:
- Gunakan model 3D GLB/GLTF berkualitas untuk karakter, rumah, toko, kendaraan, pohon, furnitur, dan properti; utamakan aset berlisensi bebas dan optimalkan ukuran file.
- Terapkan material PBR (albedo, roughness, metalness, normal map bila tersedia), pencahayaan natural, ambient occlusion bila ringan, bayangan lembut, refleksi kaca secukupnya, langit dan fog atmosfer.
- Buat jalan, trotoar, marka, fasad gedung, interior toko, lampu, taman, halte, tempat parkir, dan detail lingkungan yang masuk akal.
- Terapkan siklus pagi, siang, sore, malam; arah/warna matahari, intensitas lampu jalan dan jendela berubah sesuai waktu.
- Kamera third-person yang halus, karakter proporsional, animasi berjalan/berlari dengan blending, dan tidak menembus objek.

## Kota hidup dan NPC
NPC tidak boleh hanya berdiri atau bergerak acak. Buat sistem AI berbasis state/routine dengan jadwal dan tujuan:
- Warga bangun, berjalan ke tempat kerja/sekolah, masuk/keluar gedung, berbelanja, makan di kafe, duduk di taman, mengobrol, menggunakan ponsel, menunggu bus, pulang, dan tidur sesuai jam simulasi.
- Tambahkan pekerja toko, kasir, barista, pelanggan, petugas kebersihan, pengemudi dan pejalan kaki.
- NPC memiliki tujuan, kecepatan, animasi, interaksi sosial, kebutuhan sederhana, serta reaksi terhadap pemain dan lingkungan.
- Kendaraan mengikuti jalur/lajur, berhenti di persimpangan, memberi jalan kepada pejalan kaki, parkir, dan tidak menembus bangunan.
- Aktivitas toko mengikuti jam buka, jumlah pelanggan, stok, dan pendapatan yang sudah terhubung dengan sistem bisnis.

## Kontrol dan UX Android
- Analog virtual harus mengikuti arah jari secara presisi, memiliki dead zone kecil, batas gerak knob berbentuk lingkaran, gerak diagonal ternormalisasi, pointer capture, dan reset saat jari dilepas atau pointercancel.
- Tombol RUN dan INTERACT harus responsif terhadap sentuhan, tidak tertutup HUD atau canvas, dan tidak memicu swipe kamera.
- HUD menyesuaikan safe area dan ukuran layar landscape; sediakan opsi sensitivitas kamera, ukuran analog, dan kualitas grafis.
- Pastikan resize, orientasi, dan rasio layar tidak memotong dunia atau kontrol.

## Kualitas teknis
- Pertahankan Vite + Three.js kecuali ada alasan teknis kuat.
- Optimalkan untuk HP Android kelas menengah: instancing, LOD, frustum culling, texture compression, shadow map terukur, batasi draw calls dan jumlah NPC aktif.
- Tambahkan fallback kualitas Low/Medium/High dan kurangi efek otomatis pada perangkat lemah.
- Tidak boleh ada error JavaScript, asset 404, kontrol tidak berfungsi, atau UI yang menutupi gameplay.
- Gunakan save/load lokal untuk progres permainan dan jangan reset data pemain saat upgrade.
- Uji build production, landscape mobile, joystick, kamera, interaksi, NPC routines, performa, dan semua menu sebelum menyatakan selesai.

## Aturan pengerjaan
Kerjakan bertahap dan commit perubahan yang jelas. Jangan mengklaim fitur selesai bila baru berupa placeholder. Catat file yang berubah, commit SHA, hasil build, batasan aset, dan pekerjaan tersisa. Jika aset eksternal dibutuhkan, jelaskan sumber dan lisensinya. Prioritaskan hasil yang benar-benar dapat dimainkan daripada sekadar screenshot bagus.


## Catatan implementasi 29 Desember 2026
- Joystick: sumbu vertikal dibalik agar mendorong knob ke atas membuat karakter berjalan maju sesuai arah kamera; kiri/kanan tetap konsisten.
- Grafis: ditambahkan tekstur prosedural berulang pada aspal, trotoar, dan rumput; bayangan directional light disetel ulang untuk menekan artefak.
- Batasan: ini peningkatan visual prosedural, belum setara grafis realistis penuh dan belum memakai paket model GLB/PBR eksternal. Tahap berikutnya tetap perlu model karakter/kendaraan/gedung detail, animasi skeletal, siklus waktu, dan rutinitas NPC yang lebih lengkap.
- Commit kode: 95cd22b43cd5ed73e78ef85bde13dcc22e256e72.

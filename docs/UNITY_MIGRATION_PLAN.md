# Metro Life Simulator — Keputusan Upgrade Unity 3D

Tanggal keputusan: 29 Desember 2026

## Keputusan resmi
- Engine target: **Unity 3D**.
- Target grafis: **Balanced** — semi-realistis, stabil pada Android kelas menengah, dengan opsi kualitas Low/Medium/High.
- Bentuk dunia: **Open world** — kota yang dapat dijelajahi bebas, dengan streaming/chunk area agar memori Android terkendali.
- Platform utama: Android landscape.
- Referensi produk: kualitas dan kedalaman simulasi kehidupan sekelas game life-simulation modern; jangan menyalin aset, karakter, merek, atau konten berhak cipta The Sims.

## Prinsip migrasi tanpa kehilangan fitur lama
1. Jangan menghapus atau menimpa aplikasi Three.js yang sekarang. Pertahankan sebagai prototype referensi dan fallback web.
2. Bangun Unity sebagai proyek baru di folder `unity/` atau repository terpisah setelah struktur dan ukuran proyek disetujui.
3. Jadikan daftar fitur dan perilaku saat ini sebagai acceptance checklist. Jangan menyatakan migrasi selesai sebelum setiap fitur lulus uji.
4. Simpan data permainan dengan schema version dan migration layer. Jangan mengubah saldo, inventori, properti, bisnis, pinjaman, kebutuhan, waktu, atau progres pemain secara diam-diam.
5. Buat backup/export data sebelum migrasi. Sediakan import data prototype bila format data lama tersedia; jika tidak, jelaskan keterbatasan dan sediakan opsi mulai baru.
6. Gunakan aset original atau aset dengan lisensi yang jelas. Simpan attribution dan lisensi dalam `unity/ASSET_LICENSES.md`.

## Inventaris fitur lama yang wajib dipertahankan
- Third-person avatar, kamera follow, gerak berjalan/berlari, kontrol keyboard dan touch joystick.
- HUD uang, waktu/hari, hunger, energy, hygiene.
- Menu karakter/kebutuhan, inventori/pakaian, bisnis, banking, investment, property.
- Aktivitas kerja dan pendapatan.
- Makan, minum, mandi, tidur.
- Pembelian pakaian, properti, dan bisnis.
- Coffee Corner, Mini Market, Fashion Store dan pendapatan usaha harian.
- Pinjaman, bunga, pembayaran cicilan, investasi simulasi.
- Kota, jalan, gedung, toko, pohon, lampu, kendaraan, pedestrian.
- NPC movement/routine foundation.
- Landscape UI, tombol RUN/INTERACT, save/load lokal (jika sudah ditambahkan) dan seluruh progres.

## Arsitektur Unity yang disarankan
- Unity LTS yang masih didukung saat proyek mulai dikerjakan; URP untuk target Android balanced.
- C# modular: `PlayerController`, `CameraRig`, `InputRouter`, `NeedsSystem`, `EconomySystem`, `InventorySystem`, `BusinessSystem`, `BankSystem`, `PropertySystem`, `WorldTimeSystem`, `NPCScheduleSystem`, `SaveSystem`, `UIController`.
- ScriptableObjects untuk definisi item, pakaian, properti, bisnis, NPC archetypes, dan tuning.
- Data save JSON versioned (atau format teruji lain) dengan atomic write, backup slot, dan validasi.
- Addressables/asset bundles atau scene streaming untuk memuat area open-world secara bertahap.
- Android Input System dengan virtual joystick analog, dead zone, normalized vector, camera-relative movement, pointer capture dan multi-touch yang benar.
- NavMesh atau solusi navigasi yang sesuai untuk pedestrian; NPC AI memakai state machine/utility sederhana dengan jadwal dan batas jumlah NPC aktif.
- Object pooling, LOD, occlusion/frustum culling, GPU instancing, texture compression, baked lighting bila cocok, shadow distance terukur, adaptive quality.
- Offline-first untuk simulasi inti; backend/cloud sync hanya fase berikutnya dan tidak boleh menjadi syarat untuk membuka game.

## Tahap implementasi

### Tahap 0 — Persiapan dan pengamanan
- Arsipkan kondisi prototype Three.js dan dokumentasikan commit terakhir.
- Buat daftar acceptance test semua fitur lama.
- Tetapkan Unity version, Android build target, package identifier, URP profile, target perangkat minimum dan anggaran memori.
- Buat folder proyek Unity terpisah; jangan mengubah jalur deploy web yang lama.

### Tahap 1 — Unity foundation
- Buat project Unity URP landscape Android.
- Implementasikan boot flow, scene loading, input router, player controller, camera rig, joystick dan HUD.
- Buat satu area kota kecil greybox untuk membuktikan kontrol dan performa.
- Uji pada perangkat Android fisik sebelum menambah konten besar.

### Tahap 2 — Port sistem kehidupan dan ekonomi
- Implementasikan needs, world clock, work, wallet, inventory, clothes, property, business, banking, loans, repayment dan investment.
- Gunakan service/domain layer yang terpisah dari UI.
- Buat test untuk rumus uang, perubahan kebutuhan, transaksi dan save/load.
- Cocokkan perilaku dengan prototype lama.

### Tahap 3 — Dunia open-world
- Bangun district modular: residential, commercial, park dan civic.
- Tambahkan streaming/chunk, collision, jalan, pedestrian path, interior prioritas, minimap/landmark.
- Tambahkan kendaraan dengan waypoint, traffic rules dasar, parking dan pedestrian safety.

### Tahap 4 — Grafis balanced dan aset
- Gunakan URP, PBR materials, baked/mixed lighting, reflection probes seperlunya, sky/fog, post-processing ringan.
- Ganti primitive utama dengan model original/berlisensi: avatar, bangunan, toko, kendaraan, pepohonan, props dan furnitur.
- Tambahkan rig dan animasi locomotion/interaksi; sediakan LOD dan texture atlases.
- Buat preset Low/Medium/High. Balanced adalah default; prioritaskan frame pacing dan suhu perangkat.

### Tahap 5 — NPC dan kehidupan kota
- NPC memiliki home/work/leisure points, jadwal pagi/siang/malam, kebutuhan sederhana, tujuan, state dan animasi.
- Peran: warga, pegawai toko, kasir, barista, pelanggan, petugas kebersihan dan pengemudi.
- Aktivitas bisnis terhubung dengan jam buka, pelanggan, stok dan pendapatan.
- NPC bereaksi pada pemain, dapat berbicara/berinteraksi dan kembali ke rutinitas.

### Tahap 6 — Integrasi data dan rilis
- Import data prototype bila tersedia dan valid; jika tidak, sediakan migrasi manual/opsi new game dengan penjelasan.
- Uji semua fitur lama, kontrol analog, kamera, UI landscape, open-world streaming, NPC, save/load, resume, performa, thermal dan crash.
- Hasilkan APK/AAB, catat ukuran, perangkat uji, FPS, bug tersisa, lisensi aset dan instruksi update.
- Jangan mematikan web prototype sampai build Unity diterima pengguna.

## Definition of Done
- Build Android berhasil dan terpasang pada perangkat uji.
- Analog tidak mirroring: atas maju, bawah mundur, kiri/kanan sesuai kamera; diagonal konsisten.
- Semua fitur pada inventaris lama berfungsi dan lulus acceptance checklist.
- Progres tersimpan dan dapat dimuat kembali; schema migration dan backup teruji.
- Open world dapat dijelajahi tanpa loading yang merusak gameplay.
- Preset Balanced berjalan stabil pada perangkat target; Low/High tersedia.
- NPC menunjukkan jadwal/aktivitas yang terlihat, bukan hanya berjalan acak.
- Tidak ada placeholder yang diklaim sebagai fitur final.

## Prompt kerja untuk implementasi AI/developer
Kembangkan Metro Life Simulator menjadi game Android landscape menggunakan Unity 3D + URP dengan target grafis Balanced dan dunia Open World. Prototype Three.js yang ada adalah sumber referensi perilaku dan fitur, bukan untuk dihapus. Pertahankan semua fitur lama: third-person movement, camera, needs, work, money, inventory/clothes, property, business income, banking, loans/repayment, investment, world clock, city props, vehicles, pedestrians, menus, HUD dan kontrol. Sebelum coding, audit seluruh repository dan buat mapping fitur prototype ke modul Unity serta acceptance tests. Bangun proyek Unity terpisah; jangan merusak deployment web yang berjalan. Implementasikan bertahap: foundation/input/camera, systems ekonomi-kehidupan, open-world streaming, URP PBR balanced art, NPC routines, save/load migration, lalu Android profiling. Gunakan aset original atau berlisensi jelas dan dokumentasikan lisensi. Optimalkan untuk HP kelas menengah dengan LOD, pooling, instancing, texture compression, culling dan adaptive quality. Jangan membuat placeholder lalu mengklaim selesai. Setiap tahap harus build, diuji pada Android fisik, dicatat commit/file/status/bug, dan seluruh fitur lama harus lulus checklist sebelum rilis.


## Progress log — 29 December 2026: Unity foundation scaffold
Status: **scaffold committed; not yet opened or compiled in Unity Editor**.

Created under `unity/` without modifying the existing Three.js app:
- Unity project skeleton and package manifest.
- Third-person camera-relative player controller.
- Follow camera.
- Touch joystick component with explicit forward-positive Y convention and one-finger capture.
- Life/economy state model with schema version field.
- Local JSON save/load with backup file.
- NPC NavMesh destination routine foundation.
- Editor menu command `Metro Life > Create Demo Scene` for a greybox scene.

First scaffold commit: `c21d9ff0378aafc4edc1ce4dfe699a1e03a37e67`.

Validation limitations:
- Unity Editor is not available in this environment, so compilation, scene generation, Android build, and physical-device testing have not been performed.
- ProjectVersion is a starter Unity 6.0 LTS baseline; open with a compatible installed Unity 6 LTS editor and update to the current supported patch through Unity Hub if needed.
- The joystick component is a code foundation and still needs a Canvas, visible stick graphics, and scene wiring.
- NPC routine requires a baked NavMesh and destination transforms before it can move in a scene.
- Demo scene is greybox only; no final 3D assets or complete legacy feature port yet.

Next tasks:
1. Open `unity/` in Unity Hub and resolve any editor/package version prompts.
2. Run `Metro Life > Create Demo Scene`, verify scripts compile and test player movement.
3. Add Canvas/HUD, wire joystick and RUN/INTERACT, and validate Android landscape multi-touch.
4. Port life/economy/inventory/business/banking/property systems with acceptance tests.
5. Add NavMesh bake and scheduled NPC behaviours; then build the first Android APK.


## Progress log — 29 December 2026: cloud Android build workflow
Status: **GitHub Actions workflow committed; APK not yet built**.

Added:
- `.github/workflows/unity-android.yml`: manual workflow dispatch and automatic trigger when Unity project files change.
- `unity/Assets/Editor/MetroAndroidBuild.cs`: generates the greybox demo scene, selects Android, configures landscape orientation and ARM64, and requests an APK build.
- `unity/CLOUD_BUILD.md`: Android-friendly instructions for starting the workflow and downloading its artifact.

The cloud workflow uses GameCI Unity Builder on a GitHub-hosted runner. It requires a valid Unity license secret configured in GitHub Actions settings. The repository does **not** contain a license, account password, or API key. Current Unity licensing/GameCI setup instructions must be followed; do not paste credentials into source code or chat.

Build is not verified yet. The first run may fail until the license secret is configured, and Unity version/package compatibility must be validated by the runner. A successful artifact would still be a greybox test APK, not a finished game. Existing Three.js web app remains untouched.

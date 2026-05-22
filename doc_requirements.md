# 📄 Documentation Requirements & Change Templates

Dokumen ini berisi panduan dan persyaratan wajib untuk mendokumentasikan setiap perubahan kode, pembaruan fitur, maupun perbaikan bug di dalam proyek **Hazza APP**.

---

## 📌 1. Prinsip Dokumentasi
Setiap kali melakukan perubahan kode, kita harus:
1. **Jelas & Singkat:** Jelaskan *mengapa* perubahan dilakukan, bukan hanya *apa* yang diubah.
2. **Terlacak:** Hubungkan perubahan dengan entri di [activity_log.md](file:///D:/Hazza/APP/activity_log.md) dan tugas di [todo.md](file:///D:/Hazza/APP/todo.md).
3. **Up-to-Date:** Pastikan jika arsitektur berubah, [architecture.md](file:///D:/Hazza/APP/architecture.md) juga diperbarui.

---

## 📑 2. Template Dokumentasi Perubahan

Jika perubahan bersifat besar (misalnya menambahkan fitur baru, mengubah struktur UI secara signifikan, atau menulis modul logika baru), gunakan salah satu template di bawah ini untuk dicatat di bagian akhir `activity_log.md` atau sebagai file baru di folder `docs/changes/` jika diperlukan.

### A. Template Pembaruan Fitur Baru (Feature Update)
```markdown
### 🚀 [YYYY-MM-DD] Fitur Baru: [Nama Fitur]
- **Kategori:** Feature
- **Deskripsi:** Deskripsi singkat tentang kegunaan fitur ini bagi pengguna.
- **Berkas yang Diubah/Dibuat:**
  - `[Nama File 1](file:///D:/Hazza/APP/path/to/file1)` (NEW/MODIFY)
  - `[Nama File 2](file:///D:/Hazza/APP/path/to/file2)` (NEW/MODIFY)
- **Detail Teknis:**
  - Penjelasan singkat algoritma, fungsi utama, atau gaya desain CSS baru.
- **Dampak Perubahan:**
  - Apakah mempengaruhi fitur lain? Apakah memerlukan variabel lingkungan baru?
- **Status:** 🟢 Completed
```

### B. Template Perbaikan Bug (Bug Fix)
```markdown
### 🐞 [YYYY-MM-DD] Perbaikan Bug: [Deskripsi Masalah Singkat]
- **Kategori:** Bug Fix
- **Masalah Asli:** Mengapa bug terjadi? Apa gejalanya?
- **Penyebab Utama:** Hasil analisis kesalahan/error.
- **Solusi Implementasi:** Bagaimana cara kita memperbaikinya?
- **Berkas yang Diperbaiki:**
  - `[Nama File](file:///D:/Hazza/APP/path/to/file)` (MODIFY)
- **Status:** 🟢 Resolved
```

### C. Catatan Rilis (Release Notes)
Setiap kali proyek mencapai tonggak pencapaian (milestone) baru yang stabil, buat ringkasan perubahan di bawah ini di bagian atas [masterplan.md](file:///D:/Hazza/APP/masterplan.md) atau file terpisah:
```markdown
## 📦 Versi [vX.Y.Z] - [Tanggal]
- **Apa yang Baru:**
  - [Fitur Baru 1]
  - [Fitur Baru 2]
- **Perbaikan & Optimalisasi:**
  - [Perbaikan Bug A]
  - [Peningkatan Performa B]
```

---
*Kepatuhan terhadap standar ini memastikan riwayat pengembangan proyek tetap rapi dan mudah dirujuk di masa mendatang.*

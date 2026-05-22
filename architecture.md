# 🏗️ System Architecture - Hazza APP

Dokumen ini mendokumentasikan arsitektur sistem, aliran data, komponen, dan hubungan antar berkas dalam proyek **Hazza APP**.

---

## 🖼️ 1. Diagram Aliran Aplikasi
Berikut adalah alur interaksi komponen utama dalam aplikasi web ini:

```mermaid
graph TD
    subgraph Pengguna
        Browser[Web Browser]
    end

    subgraph Berkas Frontend D:/Hazza/APP
        HTML[index.html<br/>Struktur DOM]
        CSS[styles.css<br/>Desain & Layout]
        JS[app.js<br/>Logika & Interaktivitas]
    end

    subgraph Kontrol Versi & Otomasi
        Git[Git Lokal / .git]
        GitHub[GitHub Repo]
        Deploy[deploy.ps1<br/>Skrip Deployment]
    end

    Browser -->|Memuat Halaman| HTML
    HTML -->|Menghubungkan Gaya| CSS
    HTML -->|Menghubungkan Logika| JS
    JS -->|Manipulasi DOM / Event| HTML
    
    HTML & CSS & JS & Deploy -->|Version Control| Git
    Git -->|Push / Sync| GitHub
```

---

## 📂 2. Penjelasan Berkas Utama

### 📄 [index.html](file:///D:/Hazza/APP/index.html)
- **Peran:** Titik masuk utama aplikasi (Entry Point). Berisi elemen-elemen struktural HTML5 dan metadata SEO.
- **Ketergantungan:** Memuat berkas [styles.css](file:///D:/Hazza/APP/styles.css) di bagian `<head>` dan [app.js](file:///D:/Hazza/APP/app.js) di akhir `<body>`.

### 🎨 [styles.css](file:///D:/Hazza/APP/styles.css)
- **Peran:** Sistem desain visual aplikasi. Menyediakan layout yang responsif, palet warna, tipografi, efek transisi, dan animasi mikro.
- **Pendekatan:** Menggunakan Vanilla CSS dengan CSS Variables (Custom Properties) agar mudah disesuaikan dan memiliki performa tinggi.

### ⚙️ [app.js](file:///D:/Hazza/APP/app.js)
- **Peran:** Penggerak logika utama sisi klien (Client-side logic). Menangani event listener (misalnya klik tombol, input data), manipulasi DOM dinamis, dan interaksi pengguna.

### 🚀 [deploy.ps1](file:///D:/Hazza/APP/deploy.ps1)
- **Peran:** Skrip pembantu berbasis PowerShell untuk melakukan pengemasan atau deployment aplikasi ke server hosting target jika diperlukan.

---

## 🎨 3. Pedoman Desain UI/UX
- **Desain Modern:** Memanfaatkan sudut melengkung (border-radius), bayangan lembut (box-shadow), gradien warna yang halus, dan animasi hover mikro untuk kenyamanan interaksi pengguna.
- **Tipografi:** Menggunakan font modern (seperti Inter atau System UI) untuk memastikan teks terbaca dengan jelas di berbagai perangkat.
- **Responsif:** Desain diatur menggunakan CSS Flexbox/Grid agar tampil sempurna baik di layar Desktop maupun Mobile (Smartphone).

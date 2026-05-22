# Script Deployment untuk Aplikasi Akuntansi (AcuAcc) ke Google Cloud Storage
# Jalankan skrip ini dengan nama bucket Anda sebagai argumen.
# Contoh: .\deploy.ps1 -BucketName "nama-bucket-anda"

param (
    [Parameter(Mandatory=$true)]
    [string]$BucketName
)

Write-Host "=============================================" -ForegroundColor Cyan
Write-Host " MEMULAI DEPLOYMENT KE GOOGLE CLOUD STORAGE" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "Nama Bucket Tujuan: gs://$BucketName" -ForegroundColor Yellow

# 1. Membuat Bucket di Cloud Storage
Write-Host "`n[Langkah 1/4] Membuat bucket baru di Google Cloud Storage..." -ForegroundColor Green
& gcloud storage buckets create gs://$BucketName --location=asia-southeast2 --uniform-bucket-level-access
if ($LASTEXITCODE -ne 0) {
    Write-Host "[WARNING] Gagal membuat bucket baru. Jika bucket sudah ada milik Anda, proses akan tetap dilanjutkan..." -ForegroundColor Yellow
} else {
    Write-Host "[SUCCESS] Bucket gs://$BucketName berhasil dibuat di wilayah Jakarta (asia-southeast2)." -ForegroundColor Green
}

# 2. Mengatur Akses Publik (Public-Read)
Write-Host "`n[Langkah 2/4] Mengatur izin akses publik agar web bisa diakses..." -ForegroundColor Green
& gcloud storage buckets add-iam-policy-binding gs://$BucketName --member=allUsers --role=roles/storage.objectViewer
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Gagal mengatur izin akses publik pada bucket." -ForegroundColor Red
    exit 1
}
Write-Host "[SUCCESS] Izin akses publik (allUsers:roles/storage.objectViewer) berhasil diterapkan." -ForegroundColor Green

# 3. Mengonfigurasi Website Statis
Write-Host "`n[Langkah 3/4] Mengonfigurasi website statis pada bucket..." -ForegroundColor Green
& gcloud storage buckets update gs://$BucketName --web-main-page-suffix=index.html --web-error-page=index.html
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Gagal mengonfigurasi website statis." -ForegroundColor Red
    exit 1
}
Write-Host "[SUCCESS] Bucket telah dikonfigurasi sebagai website statis (main-page: index.html)." -ForegroundColor Green

# 4. Mengunggah File Web (index.html, styles.css, app.js)
Write-Host "`n[Langkah 4/4] Mengunggah file aplikasi ke bucket..." -ForegroundColor Green
Write-Host "Mengunggah index.html..."
& gcloud storage cp D:\Hazza\APP\index.html gs://$BucketName/
Write-Host "Mengunggah styles.css..."
& gcloud storage cp D:\Hazza\APP\styles.css gs://$BucketName/
Write-Host "Mengunggah app.js..."
& gcloud storage cp D:\Hazza\APP\app.js gs://$BucketName/

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Gagal mengunggah beberapa file ke Google Cloud Storage." -ForegroundColor Red
    exit 1
}
Write-Host "[SUCCESS] Semua file berhasil diunggah!" -ForegroundColor Green

Write-Host "`n=============================================" -ForegroundColor Cyan
Write-Host " DEPLOYMENT SELESAI DENGAN SUKSES! 🎉" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "Aplikasi Anda sekarang aktif di internet pada tautan berikut:" -ForegroundColor Green
Write-Host "👉 https://storage.googleapis.com/$BucketName/index.html" -ForegroundColor Yellow
Write-Host "=============================================" -ForegroundColor Cyan

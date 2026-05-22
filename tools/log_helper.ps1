# Log Helper for Hazza APP activity_log.md
# Menambahkan entri aktivitas pengembangan secara otomatis ke activity_log.md

$logPath = Join-Path $PSScriptRoot "..\activity_log.md"
if (-not (Test-Path $logPath)) {
    Write-Error "File activity_log.md tidak ditemukan di $logPath!"
    exit 1
}

Write-Host "==========================================" -ForegroundColor Green
Write-Host "       Hazza APP - Log Activity Helper    " -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green

$date = Get-Date -Format "yyyy-MM-dd"
$category = Read-Host "Masukkan Kategori (e.g. Feature, Bug Fix, Setup, UI/UX)"
if ([string]::IsNullOrWhiteSpace($category)) { $category = "Development" }

$description = Read-Host "Deskripsi Aktivitas / Prompt"
if ([string]::IsNullOrWhiteSpace($description)) {
    Write-Warning "Deskripsi tidak boleh kosong!"
    exit 1
}

Write-Host "Masukkan Rincian Tindakan (pisahkan dengan koma jika lebih dari satu):"
$actionsRaw = Read-Host "Tindakan"
$actions = $actionsRaw -split ","

Write-Host "Masukkan Rincian Keputusan Teknis (jika ada):"
$decisions = Read-Host "Keputusan Teknis"

$statusOpt = Read-Host "Status [1] Completed 🟢, [2] In Progress 🟡, [3] Pending 🔴 (Default: 1)"
switch ($statusOpt) {
    "1" { $status = "🟢 Completed" }
    "2" { $status = "🟡 In Progress" }
    "3" { $status = "🔴 Pending" }
    default { $status = "🟢 Completed" }
}

# Menyusun format markdown
$markdownEntry = @"


### 📝 [$date] $category - $description

- **Kategori:** $category
- **Deskripsi Prompt:** $description
- **Tindakan yang Dilakukan:**
"@

foreach ($action in $actions) {
    $trimmed = $action.Trim()
    if ($trimmed) {
        $markdownEntry += "`r`n  - $trimmed"
    }
}

if (-not [string]::IsNullOrWhiteSpace($decisions)) {
    $markdownEntry += "`r`n- **Keputusan Teknis:** $decisions"
}

$markdownEntry += "`r`n- **Status:** $status`r`n`r`n---"

# Menambahkan ke file log
try {
    Add-Content -Path $logPath -Value $markdownEntry -Encoding utf8
    Write-Host "`r`n[SUKSES] Entri log berhasil ditambahkan ke activity_log.md!" -ForegroundColor Green
} catch {
    Write-Error "Gagal menulis ke activity_log.md: $_"
}

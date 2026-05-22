// Global State
let transactions = [];
let monthlyChart = null;
let categoryChart = null;
let parsedImportData = [];

// Sample Data to initialize if storage is empty
const sampleTransactions = [
    { date: '2026-05-02', category: 'Pendapatan', desc: 'Pembayaran Invoice Client A', debit: 15000000, credit: 0 },
    { date: '2026-05-05', category: 'Biaya Operasional', desc: 'Sewa Kantor Bulanan', debit: 0, credit: 3500000 },
    { date: '2026-05-10', category: 'Biaya Gaji', desc: 'Gaji Staff IT & Keuangan', debit: 0, credit: 8000000 },
    { date: '2026-05-12', category: 'Pendapatan', desc: 'Penjualan Produk Layanan SaaS', debit: 4500000, credit: 0 },
    { date: '2026-05-15', category: 'Pajak', desc: 'Setoran PPh Pasal 21', debit: 0, credit: 450000 },
    { date: '2026-05-18', category: 'Aset Tetap', desc: 'Pembelian Laptop Baru Developer', debit: 0, credit: 6000000 },
    { date: '2026-05-20', category: 'Lainnya', desc: 'Bunga Rekening Bank', debit: 120000, credit: 0 }
];

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Icons
    lucide.createIcons();

    // 2. Load Data
    loadTransactions();

    // 3. Setup Navigation
    setupNavigation();

    // 4. Setup Event Listeners
    setupEventListeners();

    // 5. Initialize Charts
    initCharts();

    // 6. Update UI Dashboard
    updateDashboard();
});

// Load Transactions from LocalStorage
function loadTransactions() {
    const data = localStorage.getItem('acuacc_transactions');
    if (data) {
        transactions = JSON.parse(data);
    } else {
        transactions = [...sampleTransactions];
        saveTransactionsToStorage();
    }
}

// Save Transactions to LocalStorage
function saveTransactionsToStorage() {
    localStorage.setItem('acuacc_transactions', JSON.stringify(transactions));
}

// Setup Navigation Tab Switching
function setupNavigation() {
    const menuItems = document.querySelectorAll('.menu-item');
    const tabSections = document.querySelectorAll('.tab-content');
    const pageTitle = document.getElementById('page-title');
    const pageSubtitle = document.getElementById('page-subtitle');

    const pageMeta = {
        dashboard: { title: 'Ringkasan Keuangan', sub: 'Tinjauan cepat dan grafik performa keuangan Anda.' },
        import: { title: 'Import Data Keuangan', sub: 'Unggah file Excel atau tempelkan data dari website kantor Anda.' },
        ledger: { title: 'Jurnal Umum Transaksi', sub: 'Catatan seluruh transaksi keuangan masuk dan keluar.' },
        reports: { title: 'Laporan Keuangan', sub: 'Laporan Laba Rugi dan Neraca Saldo yang dihasilkan secara otomatis.' },
        gcloud: { title: 'Deployment Google Cloud', sub: 'Kelola penyebaran aplikasi web statis Anda ke Cloud Storage.' }
    };

    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all menu items and contents
            menuItems.forEach(i => i.classList.remove('active'));
            tabSections.forEach(s => s.classList.remove('active'));

            // Add active class to clicked item
            item.classList.add('active');

            // Find target section
            const targetId = item.getAttribute('id').replace('btn-', 'section-');
            const sectionKey = item.getAttribute('id').replace('btn-', '');
            document.getElementById(targetId).classList.add('active');

            // Update Title & Subtitle
            if (pageMeta[sectionKey]) {
                pageTitle.innerText = pageMeta[sectionKey].title;
                pageSubtitle.innerText = pageMeta[sectionKey].sub;
            }

            // Specific tab entry logic
            if (sectionKey === 'dashboard') {
                updateDashboard();
            } else if (sectionKey === 'ledger') {
                renderLedger();
            } else if (sectionKey === 'reports') {
                generateReports();
            }
        });
    });
}

// Setup Event Listeners
function setupEventListeners() {
    // Reset Data Button
    document.getElementById('btn-reset-data').addEventListener('click', () => {
        if (confirm('Apakah Anda yakin ingin menghapus seluruh data transaksi saat ini dan mengembalikannya ke data contoh?')) {
            localStorage.removeItem('acuacc_transactions');
            loadTransactions();
            updateDashboard();
            renderLedger();
            generateReports();
            alert('Data berhasil di-reset.');
        }
    });

    // --- IMPORT TAB ---
    // Drag & Drop
    const dropZone = document.getElementById('excel-drop-zone');
    const fileUploader = document.getElementById('file-uploader');

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            dropZone.classList.add('dragover');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            dropZone.classList.remove('dragover');
        }, false);
    });

    dropZone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files.length > 0) {
            handleExcelFile(files[0]);
        }
    });

    fileUploader.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleExcelFile(e.target.files[0]);
        }
    });

    // Copy Paste Parsing
    document.getElementById('btn-parse-paste').addEventListener('click', parseClipboardData);
    document.getElementById('btn-clear-paste').addEventListener('click', () => {
        document.getElementById('paste-area').value = '';
    });

    // Save imported data
    document.getElementById('btn-save-import').addEventListener('click', saveImportedData);

    // --- LEDGER TAB ---
    // Search & Filter
    document.getElementById('ledger-search').addEventListener('input', renderLedger);
    document.getElementById('ledger-filter-category').addEventListener('change', renderLedger);

    // Add manual transaction toggle
    const btnAddTx = document.getElementById('btn-add-transaction');
    const formWrapper = document.getElementById('manual-form-wrapper');
    const btnCancelForm = document.getElementById('btn-cancel-form');

    btnAddTx.addEventListener('click', () => {
        document.getElementById('edit-index').value = '-1';
        document.getElementById('form-title').innerText = 'Tambah Transaksi Baru';
        document.getElementById('transaction-form').reset();
        document.getElementById('tx-date').value = new Date().toISOString().substring(0, 10);
        formWrapper.style.display = formWrapper.style.display === 'none' ? 'block' : 'none';
    });

    btnCancelForm.addEventListener('click', () => {
        formWrapper.style.display = 'none';
        document.getElementById('transaction-form').reset();
    });

    // Transaction Form Submit
    document.getElementById('transaction-form').addEventListener('submit', saveManualTransaction);

    // --- REPORTS TAB ---
    // Switch between Profit/Loss and Balance Sheet
    const btnPL = document.getElementById('btn-report-pl');
    const btnBS = document.getElementById('btn-report-bs');
    const secPL = document.getElementById('report-pl-section');
    const secBS = document.getElementById('report-bs-section');

    btnPL.addEventListener('click', () => {
        btnPL.classList.add('active');
        btnBS.classList.remove('active');
        secPL.style.display = 'block';
        secBS.style.display = 'none';
    });

    btnBS.addEventListener('click', () => {
        btnBS.classList.add('active');
        btnPL.classList.remove('active');
        secBS.style.display = 'block';
        secPL.style.display = 'none';
    });

    // Export to Excel
    document.getElementById('btn-export-excel').addEventListener('click', exportToExcel);

    // --- GOOGLE CLOUD TAB ---
    // Deploy Trigger (guides the user on deploying)
    document.getElementById('btn-deploy-now').addEventListener('click', () => {
        const bucketName = document.getElementById('gcloud-bucket-name').value.trim();
        const consoleWrapper = document.getElementById('deploy-console-wrapper');
        const consoleOutput = document.getElementById('deploy-console-output');

        if (!bucketName) {
            alert('Silakan masukkan nama bucket Google Cloud Storage Anda terlebih dahulu.');
            return;
        }

        consoleWrapper.style.display = 'block';
        consoleOutput.innerHTML = `[INFO] Mempersiapkan instruksi deployment untuk Bucket: gs://${bucketName}\n`;
        consoleOutput.innerHTML += `[INFO] Untuk meluncurkan web akuntansi ini ke internet, silakan ketik perintah di bawah ini di chat IDE Gemini:\n\n`;
        consoleOutput.innerHTML += `     Tolong deploy web saya ke bucket "${bucketName}"\n\n`;
        consoleOutput.innerHTML += `[WAIT] Agent akan membuat bucket di Google Cloud Anda, mengatur konfigurasi website statis, dan mengunggah aplikasi ini secara otomatis.`;
    });
}

// Format Currency to Indonesian Rupiah
function formatRupiah(amount) {
    return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
}

// Update Dashboard Statistics & KPIs
function updateDashboard() {
    let totalRevenue = 0;
    let totalExpense = 0;
    let revenueCount = 0;
    let expenseCount = 0;

    transactions.forEach(t => {
        if (t.debit > 0) {
            totalRevenue += t.debit;
            revenueCount++;
        }
        if (t.credit > 0) {
            totalExpense += t.credit;
            expenseCount++;
        }
    });

    const netProfit = totalRevenue - totalExpense;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
    const balance = totalRevenue - totalExpense; // In basic cash accounting context

    document.getElementById('card-revenue').innerText = formatRupiah(totalRevenue);
    document.getElementById('sub-revenue').innerText = `${revenueCount} transaksi masuk`;

    document.getElementById('card-expense').innerText = formatRupiah(totalExpense);
    document.getElementById('sub-expense').innerText = `${expenseCount} pengeluaran terdaftar`;

    const netCard = document.getElementById('card-net-profit');
    netCard.innerText = formatRupiah(netProfit);
    if (netProfit < 0) {
        netCard.className = 'stat-value text-red';
    } else {
        netCard.className = 'stat-value text-green';
    }
    document.getElementById('sub-net-profit').innerText = `Margin bersih: ${profitMargin.toFixed(1)}%`;

    document.getElementById('card-balance').innerText = formatRupiah(balance);

    // Refresh charts
    updateChartsData();
}

// Chart.js Setup and Init
function initCharts() {
    // 1. Monthly Trend Chart
    const trendCtx = document.getElementById('monthlyTrendChart').getContext('2d');
    monthlyChart = new Chart(trendCtx, {
        type: 'bar',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'Pemasukan (Debit)',
                    backgroundColor: '#10b981',
                    borderRadius: 6,
                    data: []
                },
                {
                    label: 'Pengeluaran (Kredit)',
                    backgroundColor: '#f43f5e',
                    borderRadius: 6,
                    data: []
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: '#94a3b8', font: { family: 'Inter' } }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#94a3b8' }
                },
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#94a3b8' }
                }
            }
        }
    });

    // 2. Category Pie Chart
    const catCtx = document.getElementById('categoryExpenseChart').getContext('2d');
    categoryChart = new Chart(catCtx, {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: [
                    '#f43f5e', // Rose
                    '#f59e0b', // Amber
                    '#3b82f6', // Blue
                    '#8b5cf6', // Violet
                    '#ec4899', // Pink
                    '#64748b'  // Slate
                ],
                borderWidth: 1,
                borderColor: '#1e293b'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#94a3b8', font: { family: 'Inter' } }
                }
            }
        }
    });
}

// Compute & Update Chart Data Dynamically
function updateChartsData() {
    if (!monthlyChart || !categoryChart) return;

    // Grouping by Month
    const monthlyData = {};
    transactions.forEach(t => {
        const monthKey = t.date.substring(0, 7); // Format: YYYY-MM
        if (!monthlyData[monthKey]) {
            monthlyData[monthKey] = { debit: 0, credit: 0 };
        }
        monthlyData[monthKey].debit += t.debit;
        monthlyData[monthKey].credit += t.credit;
    });

    // Sort Month Keys
    const sortedMonths = Object.keys(monthlyData).sort();
    
    // Format month labels nicely (e.g. May 2026)
    const monthNames = {
        '01': 'Jan', '02': 'Feb', '03': 'Mar', '04': 'Apr',
        '05': 'Mei', '06': 'Jun', '07': 'Jul', '08': 'Agt',
        '09': 'Sep', '10': 'Okt', '11': 'Nov', '12': 'Des'
    };
    
    const labels = sortedMonths.map(m => {
        const [year, month] = m.split('-');
        return `${monthNames[month]} ${year}`;
    });

    monthlyChart.data.labels = labels;
    monthlyChart.data.datasets[0].data = sortedMonths.map(m => monthlyData[m].debit);
    monthlyChart.data.datasets[1].data = sortedMonths.map(m => monthlyData[m].credit);
    monthlyChart.update();

    // Grouping Expense Categories
    const expenseCats = {};
    transactions.forEach(t => {
        if (t.credit > 0) {
            expenseCats[t.category] = (expenseCats[t.category] || 0) + t.credit;
        }
    });

    categoryChart.data.labels = Object.keys(expenseCats);
    categoryChart.data.datasets[0].data = Object.values(expenseCats);
    categoryChart.update();
}

// Render Jurnal Umum (Ledger) Table
function renderLedger() {
    const searchVal = document.getElementById('ledger-search').value.toLowerCase();
    const filterCat = document.getElementById('ledger-filter-category').value;
    const tbody = document.querySelector('#ledger-table tbody');
    tbody.innerHTML = '';

    // Filter transactions
    const filtered = transactions.filter((t, index) => {
        t.originalIndex = index; // retain reference
        const matchesSearch = t.desc.toLowerCase().includes(searchVal);
        const matchesCat = filterCat === '' || t.category === filterCat;
        return matchesSearch && matchesCat;
    });

    // Sort by Date descending
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted">Tidak ada transaksi ditemukan.</td></tr>`;
        return;
    }

    filtered.forEach(t => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formatDate(t.date)}</td>
            <td><span class="badge category-badge">${t.category}</span></td>
            <td>${escapeHtml(t.desc)}</td>
            <td class="text-right ${t.debit > 0 ? 'text-green' : ''}">${t.debit > 0 ? formatRupiah(t.debit) : '-'}</td>
            <td class="text-right ${t.credit > 0 ? 'text-red' : ''}">${t.credit > 0 ? formatRupiah(t.credit) : '-'}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon" onclick="editTransaction(${t.originalIndex})"><i data-lucide="edit-3" style="width: 14px; height: 14px;"></i></button>
                    <button class="btn-icon btn-icon-delete" onclick="deleteTransaction(${t.originalIndex})"><i data-lucide="trash-2" style="width: 14px; height: 14px;"></i></button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });

    lucide.createIcons();
}

// Format Date string
function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Escape HTML utility
function escapeHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Save Manual Transaction
function saveManualTransaction(e) {
    e.preventDefault();

    const date = document.getElementById('tx-date').value;
    const category = document.getElementById('tx-category').value;
    const desc = document.getElementById('tx-desc').value.trim();
    const debit = parseFloat(document.getElementById('tx-debit').value) || 0;
    const credit = parseFloat(document.getElementById('tx-credit').value) || 0;
    const editIndex = parseInt(document.getElementById('edit-index').value);

    if (!date || !category || !desc) {
        alert('Mohon isi semua field wajib.');
        return;
    }

    if (debit === 0 && credit === 0) {
        alert('Salah satu dari Debit atau Kredit harus lebih dari 0.');
        return;
    }

    const tx = { date, category, desc, debit, credit };

    if (editIndex >= 0) {
        transactions[editIndex] = tx;
    } else {
        transactions.push(tx);
    }

    saveTransactionsToStorage();
    renderLedger();
    document.getElementById('manual-form-wrapper').style.display = 'none';
    document.getElementById('transaction-form').reset();
    alert('Transaksi berhasil disimpan.');
}

// Edit Transaction
window.editTransaction = function(index) {
    const tx = transactions[index];
    document.getElementById('edit-index').value = index;
    document.getElementById('form-title').innerText = 'Edit Transaksi';
    document.getElementById('tx-date').value = tx.date;
    document.getElementById('tx-category').value = tx.category;
    document.getElementById('tx-desc').value = tx.desc;
    document.getElementById('tx-debit').value = tx.debit;
    document.getElementById('tx-credit').value = tx.credit;

    document.getElementById('manual-form-wrapper').style.display = 'block';
    window.scrollTo({ top: document.getElementById('manual-form-wrapper').offsetTop - 100, behavior: 'smooth' });
};

// Delete Transaction
window.deleteTransaction = function(index) {
    if (confirm('Apakah Anda yakin ingin menghapus transaksi ini?')) {
        transactions.splice(index, 1);
        saveTransactionsToStorage();
        renderLedger();
        alert('Transaksi berhasil dihapus.');
    }
};

// --- SMART IMPORT LOGIC ---

// Reading Excel Upload Files
function handleExcelFile(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            
            // Assume the first sheet
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            
            // Parse to raw rows
            const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
            processRawRows(rows);
        } catch (error) {
            console.error(error);
            alert('Gagal membaca file Excel. Pastikan file tidak rusak.');
        }
    };
    reader.readAsArrayBuffer(file);
}

// Parse Text Area Copy Paste
function parseClipboardData() {
    const text = document.getElementById('paste-area').value.trim();
    if (!text) {
        alert('Tempelkan data teks/tabel terlebih dahulu.');
        return;
    }

    // Split text into lines
    const lines = text.split(/\r?\n/);
    const rows = lines.map(line => line.split(/\t/)); // Split by tab (standard table copy-paste)
    
    // If not tab separated, try with multi spaces
    if (rows.every(cols => cols.length <= 1)) {
        const rowsMultiSpace = lines.map(line => line.split(/  +/));
        if (rowsMultiSpace.some(cols => cols.length > 1)) {
            processRawRows(rowsMultiSpace);
            return;
        }
    }

    processRawRows(rows);
}

// Smart Parser for Spreadsheet Rows
function processRawRows(rawRows) {
    parsedImportData = [];
    if (rawRows.length === 0) {
        alert('Tidak ada baris data terdeteksi.');
        return;
    }

    // Helper: clean number values
    const cleanNumber = (val) => {
        if (val === undefined || val === null) return 0;
        if (typeof val === 'number') return val;
        // Clean symbols like Rp, dots, commas, parenthesis (negative values)
        let s = val.toString().replace(/[Rp\s\.]/g, '').replace(/,/g, '.');
        if (s.startsWith('(') && s.endsWith(')')) {
            s = '-' + s.substring(1, s.length - 1);
        }
        return parseFloat(s) || 0;
    };

    // Helper: detect date format
    const parseDate = (val) => {
        if (!val) return '';
        if (typeof val === 'number') {
            // Excel serial date representation
            const date = XLSX.JSX.Date || new Date((val - 25569) * 86400 * 1000);
            return date.toISOString().substring(0, 10);
        }
        
        let s = val.toString().trim();
        // Check standard date formats like YYYY-MM-DD
        if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
        
        // Check DD/MM/YYYY or DD-MM-YYYY
        const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
        if (dmy) {
            // format: YYYY-MM-DD
            return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
        }
        
        // Parse raw string
        const parsed = Date.parse(s);
        if (!isNaN(parsed)) {
            return new Date(parsed).toISOString().substring(0, 10);
        }
        return '';
    };

    // Auto categorizing utility
    const guessCategory = (descText) => {
        const text = descText.toLowerCase();
        if (text.includes('gaji') || text.includes('salary') || text.includes('upah')) return 'Biaya Gaji';
        if (text.includes('sewa') || text.includes('listrik') || text.includes('internet') || text.includes('air') || text.includes('kantor') || text.includes('atk')) return 'Biaya Operasional';
        if (text.includes('pendapatan') || text.includes('sales') || text.includes('invoice') || text.includes('penjualan') || text.includes('klien') || text.includes('client')) return 'Pendapatan';
        if (text.includes('laptop') || text.includes('meja') || text.includes('pc') || text.includes('inventaris') || text.includes('beli komputer')) return 'Aset Tetap';
        if (text.includes('pajak') || text.includes('tax') || text.includes('pph') || text.includes('ppn')) return 'Pajak';
        return 'Lainnya';
    };

    // Search header row in sheet (skip trash rows)
    let headerRowIndex = 0;
    for (let r = 0; r < Math.min(rawRows.length, 5); r++) {
        const rowStr = rawRows[r].map(c => c ? c.toString().toLowerCase() : '');
        if (rowStr.some(c => c.includes('tanggal') || c.includes('date') || c.includes('desc') || c.includes('ket') || c.includes('debit') || c.includes('credit'))) {
            headerRowIndex = r;
            break;
        }
    }

    const startRow = headerRowIndex + 1;

    for (let r = startRow; r < rawRows.length; r++) {
        const row = rawRows[r];
        if (!row || row.length === 0 || row.every(c => c === undefined || c === null || c.toString().trim() === '')) {
            continue; // skip blank rows
        }

        // Mapping Columns
        let dateVal = parseDate(row[0]) || new Date().toISOString().substring(0, 10);
        let categoryVal = row[1] ? row[1].toString().trim() : '';
        let descVal = row[2] ? row[2].toString().trim() : 'Transaksi Impor';
        let debitVal = cleanNumber(row[3]);
        let creditVal = cleanNumber(row[4]);

        // Fix if columns are shifted (e.g. only Amount in column 3, etc.)
        if (row.length === 4) {
            // Case: Date, Category, Desc, Amount
            const amt = cleanNumber(row[3]);
            if (amt > 0) {
                debitVal = amt;
                creditVal = 0;
            } else {
                debitVal = 0;
                creditVal = Math.abs(amt);
            }
        }

        // If category is not in Excel, guess from description
        if (!categoryVal || ['Pendapatan', 'Biaya Operasional', 'Biaya Gaji', 'Aset Tetap', 'Pajak', 'Lainnya'].indexOf(categoryVal) === -1) {
            categoryVal = guessCategory(descVal);
        }

        parsedImportData.push({
            date: dateVal,
            category: categoryVal,
            desc: descVal,
            debit: debitVal,
            credit: creditVal
        });
    }

    // Render Preview
    renderImportPreview();
}

// Render Preview Table
function renderImportPreview() {
    const previewSec = document.getElementById('import-preview-section');
    const tbody = document.querySelector('#preview-table tbody');
    tbody.innerHTML = '';

    if (parsedImportData.length === 0) {
        previewSec.style.display = 'none';
        alert('Gagal mendeteksi baris data yang valid.');
        return;
    }

    document.getElementById('preview-count').innerText = parsedImportData.length;
    previewSec.style.display = 'block';

    parsedImportData.forEach(t => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${formatDate(t.date)}</td>
            <td><span class="badge">${t.category}</span></td>
            <td>${escapeHtml(t.desc)}</td>
            <td class="text-right text-green">${t.debit > 0 ? formatRupiah(t.debit) : '-'}</td>
            <td class="text-right text-red">${t.credit > 0 ? formatRupiah(t.credit) : '-'}</td>
        `;
        tbody.appendChild(tr);
    });
}

// Save imported data to ledger
function saveImportedData() {
    if (parsedImportData.length === 0) return;
    
    transactions.push(...parsedImportData);
    saveTransactionsToStorage();
    parsedImportData = [];
    
    document.getElementById('import-preview-section').style.display = 'none';
    document.getElementById('paste-area').value = '';
    alert('Sukses menyimpan seluruh baris impor ke Jurnal Umum!');
    
    // Switch to Ledger Tab automatically
    document.getElementById('btn-ledger').click();
}


// --- FINANCIAL REPORTS COMPILER ---
function generateReports() {
    // Dates Range
    let minDate = '';
    let maxDate = '';

    if (transactions.length > 0) {
        const dates = transactions.map(t => new Date(t.date));
        minDate = new Date(Math.min(...dates)).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
        maxDate = new Date(Math.max(...dates)).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    } else {
        minDate = maxDate = new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    }

    const rangeText = minDate === maxDate ? minDate : `${minDate} - ${maxDate}`;
    document.getElementById('pl-date-range').innerText = rangeText;
    document.getElementById('bs-date-range').innerText = rangeText;

    // Report Math
    let revenueSum = 0;
    let expenseOps = 0;
    let expenseSalary = 0;
    let expenseTax = 0;
    let expenseOthers = 0;

    let assetFixed = 0;

    transactions.forEach(t => {
        // Profit & Loss categorization
        if (t.category === 'Pendapatan') {
            revenueSum += t.debit;
        } else if (t.category === 'Biaya Operasional') {
            expenseOps += t.credit;
        } else if (t.category === 'Biaya Gaji') {
            expenseSalary += t.credit;
        } else if (t.category === 'Pajak') {
            expenseTax += t.credit;
        } else if (t.category === 'Lainnya') {
            if (t.credit > 0) expenseOthers += t.credit;
            if (t.debit > 0) revenueSum += t.debit; // Treat debit in Other as extra revenue
        } else if (t.category === 'Aset Tetap') {
            assetFixed += t.credit; // Buy fixed assets
        }
    });

    const totalExpenses = expenseOps + expenseSalary + expenseTax + expenseOthers;
    const netProfit = revenueSum - totalExpenses;

    // Update Profit & Loss UI
    document.getElementById('pl-revenue').innerText = formatRupiah(revenueSum);
    document.getElementById('pl-total-revenue').innerText = formatRupiah(revenueSum);
    document.getElementById('pl-exp-ops').innerText = formatRupiah(expenseOps);
    document.getElementById('pl-exp-salary').innerText = formatRupiah(expenseSalary);
    document.getElementById('pl-exp-tax').innerText = formatRupiah(expenseTax);
    document.getElementById('pl-exp-others').innerText = formatRupiah(expenseOthers);
    document.getElementById('pl-total-expenses').innerText = formatRupiah(totalExpenses);
    
    const plNet = document.getElementById('pl-net-profit');
    plNet.innerText = formatRupiah(netProfit);
    if (netProfit < 0) {
        plNet.className = 'text-right text-red';
    } else {
        plNet.className = 'text-right text-green';
    }

    // Balance Sheet calculation
    // Cash balance is simple total inflow - total outflow
    let cashBalance = 0;
    transactions.forEach(t => {
        cashBalance += (t.debit - t.credit);
    });

    // Equity context: basic accounting equation Assets = Liabilities + Equity
    // In our cash ledger, let's assume equity is starting cash + cumulative net profit
    const initialEquity = 0; 
    const liabilities = 0; // Simple cash ledger has no direct debt tracker
    const totalAssets = cashBalance + assetFixed;
    const equity = totalAssets - liabilities;

    // Update Balance Sheet UI
    document.getElementById('bs-cash').innerText = formatRupiah(cashBalance);
    document.getElementById('bs-fixed-assets').innerText = formatRupiah(assetFixed);
    document.getElementById('bs-total-assets').innerText = formatRupiah(totalAssets);
    
    document.getElementById('bs-liabilities').innerText = formatRupiah(liabilities);
    document.getElementById('bs-equity').innerText = formatRupiah(initialEquity + equity - netProfit);
    document.getElementById('bs-retained-earnings').innerText = formatRupiah(netProfit);
    document.getElementById('bs-total-liabilities-equity').innerText = formatRupiah(totalAssets);
}

// Export Ledger & Reports to Excel Sheet (.xlsx)
function exportToExcel() {
    try {
        const wb = XLSX.utils.book_new();

        // 1. Create Ledger Sheet
        const ledgerHeaders = [['Tanggal', 'Kategori', 'Deskripsi', 'Debit (Pemasukan)', 'Kredit (Pengeluaran)']];
        const ledgerRows = transactions.map(t => [t.date, t.category, t.desc, t.debit, t.credit]);
        const ledgerWS = XLSX.utils.aoa_to_sheet([...ledgerHeaders, ...ledgerRows]);
        XLSX.utils.book_append_sheet(wb, ledgerWS, 'Jurnal Umum');

        // 2. Create Profit & Loss Sheet
        let revenueSum = 0;
        let expenseOps = 0;
        let expenseSalary = 0;
        let expenseTax = 0;
        let expenseOthers = 0;

        transactions.forEach(t => {
            if (t.category === 'Pendapatan') revenueSum += t.debit;
            else if (t.category === 'Biaya Operasional') expenseOps += t.credit;
            else if (t.category === 'Biaya Gaji') expenseSalary += t.credit;
            else if (t.category === 'Pajak') expenseTax += t.credit;
            else if (t.category === 'Lainnya') {
                if (t.credit > 0) expenseOthers += t.credit;
                if (t.debit > 0) revenueSum += t.debit;
            }
        });

        const totalExpenses = expenseOps + expenseSalary + expenseTax + expenseOthers;
        const netProfit = revenueSum - totalExpenses;

        const plRows = [
            ['LAPORAN LABA RUGI'],
            ['Periode:', document.getElementById('pl-date-range').innerText],
            [],
            ['PENDAPATAN'],
            ['  Pendapatan Usaha', revenueSum],
            ['TOTAL PENDAPATAN', revenueSum],
            [],
            ['BIAYA-BIAYA'],
            ['  Biaya Operasional', expenseOps],
            ['  Biaya Gaji Karyawan', expenseSalary],
            ['  Biaya Pajak', expenseTax],
            ['  Biaya Lain-lain', expenseOthers],
            ['TOTAL BIAYA', totalExpenses],
            [],
            ['LABA BERSIH', netProfit]
        ];

        const plWS = XLSX.utils.aoa_to_sheet(plRows);
        XLSX.utils.book_append_sheet(wb, plWS, 'Laporan Laba Rugi');

        // Write file and trigger download
        XLSX.writeFile(wb, 'AcuAcc_Laporan_Keuangan.xlsx');
        alert('Laporan berhasil diekspor ke Excel!');
    } catch (error) {
        console.error(error);
        alert('Gagal mengekspor laporan ke Excel.');
    }
}

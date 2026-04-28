/**
 * MKSLB Finance Monitor - Core Logic (Solid 2050 Architecture)
 * Full Local-First Implementation
 */

// --- 1. CONFIGURATION & INITIAL STATE ---
const CONFIG = {
    MEMBER_DATA_URL: 'users.json',
    PROJECTS_DATA: [
        { id: 'P001', name: 'Wakaf Karpet Masjid', target: 50000, current: 35000, status: 'urgent', category: 'Wakaf' },
        { id: 'P002', name: 'Baikpulih Lif Jenazah', target: 25000, current: 12000, status: 'active', category: 'Penyelenggaraan' },
        { id: 'P003', name: 'Dana Asnaf Sg. Lang', target: 10000, current: 8500, status: 'active', category: 'Kebajikan' },
        { id: 'P004', name: 'Sistem Penyejuk Udara', target: 15000, current: 2000, status: 'maintenance', category: 'Penyelenggaraan' }
    ],
    TRANSACTIONS: [
        { id: 'TX1001', member: 'KSLB10020', amount: 50, date: '2026-04-28', type: 'BANK', note: 'Infaq Jumaat' },
        { id: 'TX1002', member: 'KSLB10001', amount: 1, date: '2026-04-29', type: 'TOYYIBPAY', note: 'Infaq 365' },
        { id: 'TX1003', member: 'KSLB10250', amount: 100, date: '2026-04-29', type: 'BANK', note: 'Wakaf Karpet' }
    ]
};

let currentUser = JSON.parse(localStorage.getItem('mkslb_user')) || null;

// --- 2. CORE FUNCTIONS ---

/**
 * Initialize the application
 */
function init() {
    applyTheme(localStorage.getItem('mkslb_theme') || 'theme-green-dark');
    
    if (currentUser) {
        showDashboard();
    } else {
        showLogin();
    }
}

/**
 * Handle Login Process
 */
async function handleLogin(e) {
    e.preventDefault();
    const idInput = document.getElementById('member-id').value.trim();
    const icInput = document.getElementById('member-ic').value.trim();

    try {
        // In actual production, fetch from CONFIG.MEMBER_DATA_URL
        // For this local demo, we simulate the validation
        const response = await fetch(CONFIG.MEMBER_DATA_URL);
        const users = await response.json();

        const user = users.find(u => u.id === idInput && u.ic === icInput);

        if (user) {
            currentUser = user;
            localStorage.setItem('mkslb_user', JSON.stringify(user));
            showDashboard();
        } else {
            alert('ID Kariah atau No. IC tidak sah. Sila cuba lagi.');
        }
    } catch (err) {
        console.error("Login Error:", err);
        alert('Ralat sistem: Pastikan users.json wujud di direktori lokal.');
    }
}

/**
 * UI View Management
 */
function showDashboard() {
    document.getElementById('login-overlay').classList.add('hidden');
    document.getElementById('main-content').classList.remove('hidden');
    document.getElementById('user-profile').classList.remove('hidden');
    
    // Update User Info
    document.getElementById('user-display-name').textContent = currentUser.name;
    document.getElementById('user-display-role').textContent = currentUser.role === 'admin' ? 'PENTADBIR' : 'AHLI KARIAH';
    
    if (currentUser.role === 'admin') {
        document.getElementById('admin-add-btn').classList.remove('hidden');
    }

    renderStats();
    renderProjects();
    renderTransactions();
}

function showLogin() {
    document.getElementById('login-overlay').classList.remove('hidden');
    document.getElementById('main-content').classList.add('hidden');
    document.getElementById('user-profile').classList.add('hidden');
}

/**
 * Render Dashboard Stats
 */
function renderStats() {
    const total = CONFIG.PROJECTS_DATA.reduce((acc, p) => acc + p.current, 0);
    document.getElementById('total-balance').textContent = total.toLocaleString('ms-MY', { minimumFractionDigits: 2 });
    document.getElementById('toyyibpay-val').textContent = (total * 0.4).toFixed(2);
    document.getElementById('bank-val').textContent = (total * 0.5).toFixed(2);
    document.getElementById('khairat-val').textContent = (total * 0.1).toFixed(2);
}

/**
 * Render Projects with Glowing Status
 */
function renderProjects() {
    const container = document.getElementById('project-list');
    container.innerHTML = '';

    CONFIG.PROJECTS_DATA.forEach(project => {
        const percent = Math.min(Math.round((project.current / project.target) * 100), 100);
        const statusClass = `status-${project.status}`;
        
        const card = document.createElement('div');
        card.className = 'bg-card p-5 rounded-2xl border border-emerald/10 hover:border-gold/30 transition-all';
        card.innerHTML = `
            <div class="flex justify-between items-start mb-4">
                <div>
                    <span class="text-[10px] uppercase tracking-widest text-gold mb-1 block">${project.category}</span>
                    <h4 class="font-serif text-lg text-white">${project.name}</h4>
                </div>
                <span class="status-indicator ${statusClass}"></span>
            </div>
            <div class="space-y-2">
                <div class="flex justify-between text-xs font-mono">
                    <span class="text-gray-400">Progres: ${percent}%</span>
                    <span class="text-emerald">RM ${project.current.toLocaleString()}</span>
                </div>
                <div class="w-full bg-black/40 h-1.5 rounded-full overflow-hidden">
                    <div class="bg-emerald h-full transition-all duration-1000" style="width: ${percent}%"></div>
                </div>
                <p class="text-[10px] text-right text-gray-500 uppercase">Sasaran: RM ${project.target.toLocaleString()}</p>
            </div>
        `;
        container.appendChild(card);
    });
}

/**
 * Render Transaction History
 */
function renderTransactions() {
    const container = document.getElementById('tx-history');
    container.innerHTML = '';

    CONFIG.TRANSACTIONS.forEach(tx => {
        const item = document.createElement('div');
        item.className = 'p-4 flex justify-between items-center hover:bg-white/5 transition-colors';
        item.innerHTML = `
            <div class="flex items-center gap-3">
                <div class="p-2 bg-emerald/10 rounded-lg text-emerald">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>
                </div>
                <div>
                    <p class="text-sm font-medium text-white">${tx.note}</p>
                    <p class="text-[10px] text-gray-500 font-mono">${tx.member} • ${tx.date}</p>
                </div>
            </div>
            <p class="text-sm font-mono font-bold text-gold">+${tx.amount}</p>
        `;
        container.appendChild(item);
    });
}

/**
 * Theme Management
 */
function applyTheme(themeName) {
    document.body.className = themeName;
    localStorage.setItem('mkslb_theme', themeName);
}

// Global scope for HTML onclick
window.setTheme = applyTheme;

// --- 3. EVENT LISTENERS ---

document.getElementById('login-form').addEventListener('submit', handleLogin);

document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('mkslb_user');
    currentUser = null;
    showLogin();
});

// Auto-init on load
document.addEventListener('DOMContentLoaded', init);

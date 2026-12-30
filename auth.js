// Authentication functionality
let currentUser = null;
let users = JSON.parse(localStorage.getItem('users')) || [];

// Почты и пароля админа в коде нет: только соль и хеш.
const ADMIN_SALT = 'c88af00ae7fe1f7da98b49a90e6acd35';
const ADMIN_CHECK = 'caec59d564ebdc96702f00df1ee0742a380f997cb8e687d34c78fce9db2ed1ee';

// SHA-256 (синхронный, чтобы проверка работала сразу при загрузке)
function sha256(text) {
    const primes = [];
    for (let n = 2; primes.length < 64; n++) if (primes.every(p => n % p)) primes.push(n);
    const frac = x => ((x % 1) * 4294967296) | 0;
    const H = primes.slice(0, 8).map(p => frac(Math.sqrt(p)));
    const K = primes.map(p => frac(Math.cbrt(p)));
    const rot = (x, n) => (x >>> n) | (x << (32 - n));
    const data = Array.from(new TextEncoder().encode(text));
    const bits = data.length * 8;
    data.push(128);
    while (data.length % 64 !== 56) data.push(0);
    for (let i = 7; i >= 0; i--) data.push(Math.floor(bits / 2 ** (8 * i)) & 255);
    for (let o = 0; o < data.length; o += 64) {
        const w = [];
        let [a, b, c, d, e, f, g, h] = H;
        for (let i = 0; i < 64; i++) {
            w[i] = i < 16
                ? (data[o+4*i] << 24) | (data[o+4*i+1] << 16) | (data[o+4*i+2] << 8) | data[o+4*i+3]
                : (w[i-16] + (rot(w[i-15],7) ^ rot(w[i-15],18) ^ (w[i-15] >>> 3)) + w[i-7] + (rot(w[i-2],17) ^ rot(w[i-2],19) ^ (w[i-2] >>> 10))) | 0;
            const t1 = (h + (rot(e,6) ^ rot(e,11) ^ rot(e,25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
            const t2 = ((rot(a,2) ^ rot(a,13) ^ rot(a,22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
            [a, b, c, d, e, f, g, h] = [(t1 + t2) | 0, a, b, c, (d + t1) | 0, e, f, g];
        }
        [a, b, c, d, e, f, g, h].forEach((v, i) => H[i] = (H[i] + v) | 0);
    }
    return H.map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
}

// Медленный ключ (PBKDF2), чтобы пароль было труднее перебрать
async function deriveAdminKey(email, password) {
    if (!window.crypto || !crypto.subtle) return '';
    const enc = new TextEncoder();
    const base = await crypto.subtle.importKey('raw', enc.encode(email + ':' + password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
        { name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(ADMIN_SALT), iterations: 250000 }, base, 256);
    return Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, '0')).join('');
}

function isAdminUser(user) {
    return !!(user && user.adminKey && sha256(user.adminKey) === ADMIN_CHECK);
}

// Restore session
const savedUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
if (savedUser) {
    currentUser = JSON.parse(savedUser);
    updateUIForLoggedInUser();
}

const authModal = document.getElementById('authModal');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const userProfile = document.getElementById('userProfile');
const userIcon = document.getElementById('userIcon');
const closeAuth = document.getElementById('closeAuth');
const showRegister = document.getElementById('showRegister');
const showLogin = document.getElementById('showLogin');
const logoutBtn = document.getElementById('logoutBtn');

if (userIcon) {
    userIcon.addEventListener('click', () => {
        if (currentUser) {
            showUserProfile();
        } else {
            loginForm.style.display = 'block';
            registerForm.style.display = 'none';
            userProfile.style.display = 'none';
            authModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    });
}

if (closeAuth) {
    closeAuth.addEventListener('click', () => {
        authModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    });
}

if (showRegister) {
    showRegister.addEventListener('click', (e) => {
        e.preventDefault();
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
    });
}

if (showLogin) {
    showLogin.addEventListener('click', (e) => {
        e.preventDefault();
        registerForm.style.display = 'none';
        loginForm.style.display = 'block';
    });
}

// LOGIN
if (loginForm) {
    loginForm.querySelector('form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;
        const remember = document.getElementById('rememberMe').checked;

        // Admin login
        const adminKey = await deriveAdminKey(email, password);
        if (isAdminUser({ adminKey })) {
            currentUser = { name: 'Demo Admin', email, role: 'admin', adminKey };
            storeSession(currentUser, remember);
            updateUIForLoggedInUser();
            closeModal();
            showToast('Welcome, Demo Admin!');
            loadUserCart();
            return;
        }

        // Regular user login
        const user = users.find(u => u.email === email && u.password === password);
        if (user) {
            currentUser = user;
            storeSession(user, remember);
            updateUIForLoggedInUser();
            closeModal();
            showToast(`Welcome back, ${user.name}!`);
            loadUserCart();
        } else {
            showToast('Invalid email or password!', true);
        }
    });
}

// REGISTER
if (registerForm) {
    registerForm.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('registerName').value.trim();
        const email = document.getElementById('registerEmail').value.trim();
        const password = document.getElementById('registerPassword').value;
        const confirm = document.getElementById('registerConfirm').value;

        if (password !== confirm) { showToast('Passwords do not match!', true); return; }
        if (users.find(u => u.email === email)) { showToast('Email already exists!', true); return; }

        const newUser = { name, email, password, createdAt: new Date().toISOString() };
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        currentUser = newUser;
        sessionStorage.setItem('currentUser', JSON.stringify(newUser));
        updateUIForLoggedInUser();
        closeModal();
        showToast(`Welcome, ${name}!`);
        loadUserCart();
    });
}

// LOGOUT
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        currentUser = null;
        localStorage.removeItem('currentUser');
        sessionStorage.removeItem('currentUser');
        localStorage.removeItem('rememberMe');
        updateUIForLoggedOutUser();
        closeModal();
        showToast('Signed out successfully');
    });
}

function storeSession(user, remember) {
    if (remember) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        localStorage.setItem('rememberMe', 'true');
    } else {
        sessionStorage.setItem('currentUser', JSON.stringify(user));
    }
}

function closeModal() {
    authModal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

function updateUIForLoggedInUser() {
    const userName = document.getElementById('userName');
    const adminLink = document.getElementById('adminLink');
    if (userName) {
        userName.textContent = currentUser.name.split(' ')[0];
        userName.style.display = 'inline';
    }
    if (adminLink) {
        adminLink.style.display = isAdminUser(currentUser) ? 'block' : 'none';
    }
}

function updateUIForLoggedOutUser() {
    const userName = document.getElementById('userName');
    const adminLink = document.getElementById('adminLink');
    if (userName) userName.style.display = 'none';
    if (adminLink) adminLink.style.display = 'none';
}

function showUserProfile() {
    loginForm.style.display = 'none';
    registerForm.style.display = 'none';
    userProfile.style.display = 'block';
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileEmail').textContent = currentUser.email;
    const badge = document.getElementById('adminBadge');
    if (badge) badge.style.display = isAdminUser(currentUser) ? 'inline-block' : 'none';
    authModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function loadUserCart() {
    if (currentUser) {
        const c = localStorage.getItem(`cart_${currentUser.email}`);
        if (c) { cart = JSON.parse(c); saveCart(); renderCart(); }
    }
}

if (authModal) {
    authModal.addEventListener('click', (e) => {
        if (e.target === authModal) closeModal();
    });
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && authModal && authModal.style.display === 'flex') closeModal();
});
// Подсказка для гостей портфолио: демо-доступ в админку
if (loginForm) {
    const hint = document.createElement('p');
    hint.className = 'auth-switch';
    hint.textContent = 'Demo admin: demo@example.com / demo123. Changes are saved only in your browser.';
    loginForm.appendChild(hint);
}

document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const authView = document.getElementById('auth-view');
    const dashboardView = document.getElementById('dashboard-view');
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const authForm = document.getElementById('auth-form');
    const authBtn = document.getElementById('auth-btn');
    const authError = document.getElementById('auth-error');
    const welcomeMsg = document.getElementById('welcome-msg');
    const logoutBtn = document.getElementById('logout-btn');
    const searchInput = document.getElementById('search-input');
    const addNewBtn = document.getElementById('add-new-btn');
    const passwordsContainer = document.getElementById('passwords-container');
    
    // Modal Elements
    const passwordModal = document.getElementById('password-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const passwordForm = document.getElementById('password-form');
    const modalTitle = document.getElementById('modal-title');
    const modalError = document.getElementById('modal-error');
    
    // Input Elements
    const entryTitle = document.getElementById('entry-title');
    const entryUrl = document.getElementById('entry-url');
    const entryPassword = document.getElementById('entry-password');
    const entryNotes = document.getElementById('entry-notes');
    const entryOldTitle = document.getElementById('entry-old-title');
    const generatePwBtn = document.getElementById('generate-pw-btn');
    const toggleVisibilityBtn = document.getElementById('toggle-visibility-btn');

    let isLoginMode = true;
    let allPasswords = [];

    // --- Authentication ---
    async function checkAuthStatus() {
        try {
            const res = await fetch('/api/auth/status');
            const data = await res.json();
            if (data.authenticated) {
                showDashboard(data.username);
            } else {
                showAuth();
            }
        } catch (e) {
            showAuth();
        }
    }

    tabLogin.addEventListener('click', () => {
        isLoginMode = true;
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
        authBtn.textContent = 'Login';
        authError.textContent = '';
    });

    tabRegister.addEventListener('click', () => {
        isLoginMode = false;
        tabRegister.classList.add('active');
        tabLogin.classList.remove('active');
        authBtn.textContent = 'Register';
        authError.textContent = '';
    });

    authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        authError.textContent = '';

        const endpoint = isLoginMode ? '/api/auth/login' : '/api/auth/register';
        
        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();
            
            if (!res.ok) {
                authError.textContent = data.error || 'Authentication failed';
                return;
            }

            if (isLoginMode) {
                showDashboard(username);
            } else {
                // After register, auto login or ask to login
                tabLogin.click();
                authError.textContent = 'Registration successful! Please login.';
                authError.style.color = '#10b981'; // Green for success
                setTimeout(() => { authError.style.color = 'var(--danger)'; }, 3000);
            }
        } catch (error) {
            authError.textContent = 'Network error. Please try again.';
        }
    });

    logoutBtn.addEventListener('click', async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
            showAuth();
            document.getElementById('username').value = '';
            document.getElementById('password').value = '';
        } catch (error) {
            console.error('Logout failed', error);
        }
    });

    function showDashboard(username) {
        authView.classList.remove('active');
        dashboardView.classList.add('active');
        welcomeMsg.textContent = `Hello, ${username}`;
        loadPasswords();
    }

    function showAuth() {
        dashboardView.classList.remove('active');
        authView.classList.add('active');
        passwordsContainer.innerHTML = '';
        allPasswords = [];
    }

    // --- Dashboard & Passwords ---
    async function loadPasswords() {
        try {
            const res = await fetch('/api/passwords');
            if (res.status === 401) {
                showAuth();
                return;
            }
            allPasswords = await res.json();
            renderPasswords(allPasswords);
        } catch (error) {
            console.error('Failed to load passwords', error);
        }
    }

    function renderPasswords(passwords) {
        passwordsContainer.innerHTML = '';

        // Update count badge
        const countBadge = document.getElementById('count-all');
        if (countBadge) countBadge.textContent = passwords.length;

        if (passwords.length === 0) {
            passwordsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fa-solid fa-vault"></i>
                    <p>Your vault is empty. Click <strong>New Entry</strong> to add your first password.</p>
                </div>`;
            return;
        }

        passwords.forEach(entry => {
            const card = document.createElement('div');
            card.className = 'password-card';

            // Avatar: first letter of title
            const avatarLetter = entry.title ? entry.title.charAt(0).toUpperCase() : '?';

            // Format URL
            let displayUrl = entry.url || '';
            let hrefUrl = displayUrl;
            if (hrefUrl && !hrefUrl.startsWith('http')) {
                hrefUrl = 'https://' + hrefUrl;
            }

            card.innerHTML = `
                <!-- Col 1: Avatar -->
                <div class="card-icon-col">
                    <div class="entry-avatar">${avatarLetter}</div>
                </div>

                <!-- Col 2: Title -->
                <div class="card-header">
                    <h3>${escapeHtml(entry.title)}</h3>
                    ${displayUrl ? `<a href="${escapeHtml(hrefUrl)}" target="_blank">${escapeHtml(displayUrl)}</a>` : '<span style="color:var(--text-dim);font-size:0.78rem;">No URL</span>'}
                </div>

                <!-- Col 3: URL (hidden, handled in title col) -->
                <div class="card-url-col">
                    ${displayUrl ? escapeHtml(displayUrl) : '—'}
                </div>

                <!-- Col 4: Password -->
                <div class="password-display">
                    <input type="password" value="********" readonly class="pw-field">
                    <button class="icon-btn reveal-btn" title="Reveal"><i class="fa-solid fa-eye"></i></button>
                    <button class="icon-btn copy-btn" title="Copy"><i class="fa-solid fa-copy"></i></button>
                </div>

                <!-- Col 5: Notes -->
                <div class="card-notes">${entry.notes ? escapeHtml(entry.notes) : '<span style="color:var(--text-dim)">—</span>'}</div>

                <!-- Col 6: Actions -->
                <div class="card-actions">
                    <button class="icon-btn edit-btn" data-title="${escapeHtml(entry.title)}" title="Edit"><i class="fa-solid fa-pen"></i></button>
                    <button class="icon-btn danger delete-btn" data-title="${escapeHtml(entry.title)}" title="Delete"><i class="fa-solid fa-trash"></i></button>
                </div>
            `;

            // Event listeners for card buttons
            const revealBtn = card.querySelector('.reveal-btn');
            const copyBtn = card.querySelector('.copy-btn');
            const pwField = card.querySelector('.pw-field');
            let isRevealed = false;

            revealBtn.addEventListener('click', async () => {
                if (!isRevealed) {
                    try {
                        const res = await fetch(`/api/reveal/${encodeURIComponent(entry.title)}`, { method: 'POST' });
                        if (res.ok) {
                            const data = await res.json();
                            pwField.type = 'text';
                            pwField.value = data.password;
                            revealBtn.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
                            isRevealed = true;
                            
                            // Auto hide after 10 seconds
                            setTimeout(() => {
                                if(isRevealed) {
                                    pwField.type = 'password';
                                    pwField.value = '********';
                                    revealBtn.innerHTML = '<i class="fa-solid fa-eye"></i>';
                                    isRevealed = false;
                                }
                            }, 10000);
                        }
                    } catch (e) {
                        console.error('Failed to reveal');
                    }
                } else {
                    pwField.type = 'password';
                    pwField.value = '********';
                    revealBtn.innerHTML = '<i class="fa-solid fa-eye"></i>';
                    isRevealed = false;
                }
            });

            copyBtn.addEventListener('click', async () => {
                let textToCopy = pwField.value;
                if (!isRevealed) {
                    // Need to fetch it first to copy silently
                    try {
                        const res = await fetch(`/api/reveal/${encodeURIComponent(entry.title)}`, { method: 'POST' });
                        if (res.ok) {
                            const data = await res.json();
                            textToCopy = data.password;
                        } else return;
                    } catch (e) { return; }
                }
                
                navigator.clipboard.writeText(textToCopy).then(() => {
                    const originalIcon = copyBtn.innerHTML;
                    copyBtn.innerHTML = '<i class="fa-solid fa-check" style="color:#10b981;"></i>';
                    setTimeout(() => { copyBtn.innerHTML = originalIcon; }, 2000);
                });
            });

            card.querySelector('.edit-btn').addEventListener('click', () => {
                openModal(entry);
            });

            card.querySelector('.delete-btn').addEventListener('click', async () => {
                if (confirm(`Are you sure you want to delete "${entry.title}"?`)) {
                    await fetch(`/api/passwords/${encodeURIComponent(entry.title)}`, { method: 'DELETE' });
                    loadPasswords();
                }
            });

            passwordsContainer.appendChild(card);
        });
    }

    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = allPasswords.filter(p => p.title.toLowerCase().includes(term));
        renderPasswords(filtered);
    });

    // --- Modal Logic ---
    addNewBtn.addEventListener('click', () => {
        openModal();
    });

    closeModalBtn.addEventListener('click', closeModal);

    function openModal(entry = null) {
        passwordModal.classList.add('active');
        modalError.textContent = '';
        entryPassword.type = 'password';
        
        if (entry) {
            modalTitle.textContent = 'Edit Password';
            entryOldTitle.value = entry.title;
            entryTitle.value = entry.title;
            entryUrl.value = entry.url;
            entryNotes.value = entry.notes;
            entryTitle.disabled = true; // Prevent changing title as it's the identifier
        } else {
            modalTitle.textContent = 'Add Password';
            passwordForm.reset();
            entryOldTitle.value = '';
            entryTitle.disabled = false;
        }
    }

    function closeModal() {
        passwordModal.classList.remove('active');
        passwordForm.reset();
    }

    toggleVisibilityBtn.addEventListener('click', () => {
        if (entryPassword.type === 'password') {
            entryPassword.type = 'text';
            toggleVisibilityBtn.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
        } else {
            entryPassword.type = 'password';
            toggleVisibilityBtn.innerHTML = '<i class="fa-solid fa-eye"></i>';
        }
    });

    generatePwBtn.addEventListener('click', () => {
        const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=";
        let pw = "";
        for (let i = 0; i < 16; i++) {
            pw += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        entryPassword.value = pw;
        if (entryPassword.type === 'password') {
            toggleVisibilityBtn.click(); // Show it to the user
        }
    });

    passwordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const isEdit = !!entryOldTitle.value;
        const title = entryTitle.value.trim();
        const url = entryUrl.value.trim();
        const password = entryPassword.value;
        const notes = entryNotes.value.trim();

        if (title.includes('|') || url.includes('|') || notes.includes('|')) {
            modalError.textContent = "Character '|' is not allowed.";
            return;
        }

        const endpoint = isEdit ? `/api/passwords/${encodeURIComponent(title)}` : '/api/passwords';
        const method = isEdit ? 'PUT' : 'POST';

        try {
            const res = await fetch(endpoint, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, password, url, notes })
            });
            
            const data = await res.json();
            if (!res.ok) {
                modalError.textContent = data.error || 'Failed to save';
                return;
            }
            
            closeModal();
            loadPasswords();
        } catch (error) {
            modalError.textContent = 'Network error.';
        }
    });

    function escapeHtml(unsafe) {
        if (!unsafe) return '';
        return unsafe
             .replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");
    }

    // Init
    checkAuthStatus();
});

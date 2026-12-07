import { getArcadeData, saveArcadeData, hashPassword, setCurrentUser } from './storage.js';
import { playMusic } from './audio.js';
import { updateUserDisplay, renderDrawerMenu } from '../ui/navbar.js';
import { stopHomePageDecorations } from '../ui/homeAnimations.js';

let isSignupMode = false;

export function showAuthModal(signup) {
    const authModal = document.getElementById('authModal');
    const errorMsg = document.getElementById('errorMsg');
    const title = document.getElementById('modalTitle');
    if (!authModal) return;

    isSignupMode = signup;
    authModal.classList.add('show');
    if (title) title.innerText = signup ? 'Create Account' : 'Welcome Back';
    if (errorMsg) errorMsg.innerText = '';

    if (!signup) {
        const data = getArcadeData();
        if (data.rememberedUser) {
            const u = document.getElementById('username');
            const c = document.getElementById('rememberMeCheck');
            if (u) u.value = data.rememberedUser;
            if (c) c.checked = true;
        }
    }
}

export function loginUser(name, modalCallbacks) {
    setCurrentUser(name);
    stopHomePageDecorations();

    document.getElementById('authModal')?.classList.remove('show');
    document.getElementById('openLogin')?.classList.add('hidden');
    document.getElementById('openSignup')?.classList.add('hidden');

    updateUserDisplay(name, modalCallbacks.onOpenProfile);
    document.getElementById('mainMenu')?.classList.remove('hidden');
    const hero = document.querySelector('.hero');
    if (hero) hero.style.display = 'none';
    document.getElementById('gamesSection')?.classList.remove('hidden');

    renderDrawerMenu(modalCallbacks);
    playMusic();
}

export function initAuth(modalCallbacks) {
    const authModal = document.getElementById('authModal');
    const authSubmit = document.getElementById('authSubmit');
    const errorMsg = document.getElementById('errorMsg');

    const openLogin = document.getElementById('openLogin');
    const openSignup = document.getElementById('openSignup');
    const closeModal = document.getElementById('closeModal');
    const ctaBtn = document.getElementById('ctaBtn');

    if (openLogin) openLogin.onclick = () => showAuthModal(false);
    if (openSignup) openSignup.onclick = () => showAuthModal(true);
    if (ctaBtn) ctaBtn.onclick = () => showAuthModal(true);
    if (closeModal && authModal) closeModal.onclick = () => authModal.classList.remove('show');

    const submitAuth = () => {
        const user = (document.getElementById('username')?.value || '').trim();
        const pass = document.getElementById('password')?.value || '';
        const data = getArcadeData();

        if (!user || !pass) {
            if (errorMsg) errorMsg.innerText = 'Please enter username and password.';
            return;
        }

        if (isSignupMode) {
            if (data.users[user]) {
                if (errorMsg) errorMsg.innerText = 'User already exists!';
            } else {
                data.users[user] = {
                    passwordHash: hashPassword(pass),
                    avatar: Math.floor(Math.random() * 12),
                    scores: {},
                    playCounts: {}
                };
                saveArcadeData(data);
                alert('Signup Successful! Please Login.');
                showAuthModal(false);
            }
        } else {
            if (data.users[user] && data.users[user].passwordHash === hashPassword(pass)) {
                data.lastUser = user;
                const remember = document.getElementById('rememberMeCheck')?.checked;
                data.rememberedUser = remember ? user : null;
                saveArcadeData(data);
                loginUser(user, modalCallbacks);
            } else {
                if (errorMsg) errorMsg.innerText = 'Invalid username or password!';
            }
        }
    };

    if (authSubmit) authSubmit.onclick = submitAuth;
    document.getElementById('password')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') submitAuth();
    });
}

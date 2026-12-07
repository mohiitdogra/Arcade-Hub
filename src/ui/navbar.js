import { pixelAvatars } from '../data/avatars.js';
import { getArcadeData, saveArcadeData } from '../core/storage.js';

export function updateUserDisplay(name, onOpenProfile) {
    const data = getArcadeData();
    const avatarIdx = data.users[name]?.avatar || 0;
    const svg = pixelAvatars[avatarIdx] || pixelAvatars[0];
    const greeting = document.getElementById('userGreeting');
    if (!greeting) return;

    greeting.innerHTML = `
        <div class="avatar-box">${svg}</div>
        <span class="username-text">${name}</span>
    `;
    greeting.classList.remove('hidden');
    greeting.onclick = onOpenProfile;
}

export function closeDropdownMenu() {
    const menu = document.getElementById('dropdownMenu');
    if (menu) menu.classList.remove('menu-visible');
}

export function initNavbar({ onOpenProfile, onOpenScoreboard, onOpenSettings }) {
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const menu = document.getElementById('dropdownMenu');
    const logoutBtn = document.getElementById('menuLogoutBtn');

    if (hamburgerBtn && menu) {
        hamburgerBtn.onclick = (e) => {
            e.stopPropagation();
            menu.classList.toggle('menu-visible');
        };
    }

    document.addEventListener('click', (e) => {
        if (!menu || !hamburgerBtn) return;
        if (menu.classList.contains('menu-visible') && !menu.contains(e.target) && !hamburgerBtn.contains(e.target)) {
            menu.classList.remove('menu-visible');
        }
    });

    if (logoutBtn) {
        logoutBtn.onclick = () => {
            const data = getArcadeData();
            data.lastUser = null;
            saveArcadeData(data);
            location.reload();
        };
    }

    // Wire drawer items cleanly
    if (menu) {
        renderDrawerMenu({ onOpenProfile, onOpenScoreboard, onOpenSettings });
    }
}

export function renderDrawerMenu({ onOpenProfile, onOpenScoreboard, onOpenSettings }) {
    const menu = document.getElementById('dropdownMenu');
    if (!menu) return;
    menu.innerHTML = '';

    const items = [
        { label: 'Profile', onClick: () => { closeDropdownMenu(); onOpenProfile(); } },
        { label: 'Scoreboard', onClick: () => { closeDropdownMenu(); onOpenScoreboard(); } },
        { label: 'Settings', onClick: () => { closeDropdownMenu(); onOpenSettings(); } }
    ];

    items.forEach(({ label, onClick }) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'drawer-btn';
        btn.innerText = label;
        btn.onclick = onClick;
        menu.appendChild(btn);
    });

    const logoutBtn = document.createElement('button');
    logoutBtn.type = 'button';
    logoutBtn.className = 'drawer-btn logout-btn';
    logoutBtn.innerText = 'Logout';
    logoutBtn.onclick = () => {
        const data = getArcadeData();
        data.lastUser = null;
        saveArcadeData(data);
        location.reload();
    };
    menu.appendChild(logoutBtn);
}

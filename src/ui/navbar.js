import { pixelAvatars } from '../data/avatars.js';
import { getArcadeData } from '../core/storage.js';

export function updateUserDisplay(name, onOpenProfile, onOpenSwitch) {
    const greeting = document.getElementById('userGreeting');
    if (!greeting) return;

    if (!name) {
        greeting.innerHTML = `
            <span class="insert-coin-dot"></span>
            <span class="username-text">CHOOSE PILOT</span>
        `;
        greeting.classList.remove('hidden');
        greeting.classList.add('is-guest');
        greeting.onclick = onOpenSwitch || onOpenProfile;
        return;
    }

    const data = getArcadeData();
    const avatarIdx = data.users[name]?.avatar || 0;
    const svg = pixelAvatars[avatarIdx] || pixelAvatars[0];

    greeting.classList.remove('hidden', 'is-guest');
    greeting.innerHTML = `
        <div class="avatar-box">${svg}</div>
        <span class="username-text">${name}</span>
    `;
    greeting.onclick = onOpenProfile;
}

export function closeDropdownMenu() {
    const menu = document.getElementById('dropdownMenu');
    if (menu) menu.classList.remove('menu-visible');
}

export function initNavbar(callbacks) {
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const menu = document.getElementById('dropdownMenu');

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

    if (menu) {
        renderDrawerMenu(callbacks);
    }
}

export function renderDrawerMenu({ onOpenProfile, onOpenSwitchPlayer, onOpenScoreboard, onOpenSettings }) {
    const menu = document.getElementById('dropdownMenu');
    if (!menu) return;
    menu.innerHTML = '';

    const header = document.createElement('div');
    header.className = 'drawer-header';
    header.innerText = 'ARCADE MENU';
    menu.appendChild(header);

    const items = [
        { label: '🕹️ EDIT PROFILE', onClick: () => { closeDropdownMenu(); onOpenProfile(); } },
        { label: '🏆 HIGH SCORES', onClick: () => { closeDropdownMenu(); onOpenScoreboard(); } },
        { label: '⚙️ SETTINGS', onClick: () => { closeDropdownMenu(); onOpenSettings(); } }
    ];

    items.forEach(({ label, onClick }) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'drawer-btn';
        btn.innerText = label;
        btn.onclick = onClick;
        menu.appendChild(btn);
    });

    const switchBtn = document.createElement('button');
    switchBtn.type = 'button';
    switchBtn.className = 'drawer-btn switch-pilot-btn';
    switchBtn.innerText = '👾 SWITCH PILOT';
    switchBtn.onclick = () => {
        closeDropdownMenu();
        onOpenSwitchPlayer?.();
    };
    menu.appendChild(switchBtn);
}

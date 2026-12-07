import { getArcadeData, saveArcadeData, getCurrentUser } from '../core/storage.js';
import { playMusic, stopMusic } from '../core/audio.js';
import { toggleThemeMode, getIsDarkMode } from '../core/theme.js';
import { closeDropdownMenu } from './navbar.js';

export function initSettingsModal() {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.checked = getIsDarkMode();
        themeToggle.onchange = toggleThemeMode;
    }
}

export function openSettingsModal() {
    const modal = document.getElementById('settingsModal');
    if (!modal) return;
    closeDropdownMenu();

    const data = getArcadeData();
    const settings = data.settings || { music: true, sfx: true };

    const musicCheck = document.getElementById('settingMusic');
    const sfxCheck = document.getElementById('settingSFX');
    const themeToggle = document.getElementById('themeToggle');
    const delBtn = document.getElementById('deleteAccountBtn');
    const closeBtn = document.getElementById('closeSettingsBtn');
    const currentUser = getCurrentUser();

    if (musicCheck) musicCheck.checked = settings.music !== false;
    if (sfxCheck) sfxCheck.checked = settings.sfx !== false;
    if (themeToggle) themeToggle.checked = getIsDarkMode();

    if (delBtn) {
        delBtn.style.display = currentUser ? 'block' : 'none';
        delBtn.onclick = () => {
            if (confirm('Are you sure you want to delete your account? This cannot be undone.')) {
                const latest = getArcadeData();
                delete latest.users[currentUser];
                latest.lastUser = null;
                if (latest.rememberedUser === currentUser) latest.rememberedUser = null;
                saveArcadeData(latest);
                location.reload();
            }
        };
    }

    if (closeBtn) {
        closeBtn.onclick = () => {
            const latest = getArcadeData();
            latest.settings = latest.settings || {};
            if (musicCheck) latest.settings.music = musicCheck.checked;
            if (sfxCheck) latest.settings.sfx = sfxCheck.checked;
            latest.settings.darkMode = getIsDarkMode();
            saveArcadeData(latest);

            try {
                if (latest.settings.music) playMusic();
                else stopMusic();
            } catch (e) {
                console.error('Audio error:', e);
            }

            modal.classList.remove('show');
        };
    }

    modal.classList.add('show');
}

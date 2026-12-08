import { pixelAvatars } from '../data/avatars.js';
import { getArcadeData, getAllPlayers, savePlayerProfile, setCurrentUser } from './storage.js';
import { playMusic } from './audio.js';
import { updateUserDisplay, renderDrawerMenu } from '../ui/navbar.js';

let pendingGameLaunch = null;
let sessionCallbacks = null;
let selectedAvatarIdx = 0;

export function activatePlayer(name, callbacks = sessionCallbacks) {
    setCurrentUser(name);
    sessionCallbacks = callbacks;

    document.getElementById('playerSetupModal')?.classList.remove('show');

    if (callbacks) {
        updateUserDisplay(name, callbacks.onOpenProfile);
        renderDrawerMenu(callbacks);
        callbacks.onPlayerChanged?.(name);
    }

    playMusic();
}

export function openPlayerSetupModal({ onComplete = null, allowClose = true } = {}) {
    pendingGameLaunch = onComplete;
    const modal = document.getElementById('playerSetupModal');
    const nameInput = document.getElementById('playerNameInput');
    const errorEl = document.getElementById('playerSetupError');
    const closeBtn = document.getElementById('closePlayerSetupBtn');
    const savedList = document.getElementById('savedPlayersList');
    const savedSection = document.getElementById('savedPlayersSection');
    const avatarGrid = document.getElementById('setupAvatarGrid');

    if (!modal || !avatarGrid) return;

    // Render 12 pixel avatars
    avatarGrid.innerHTML = pixelAvatars
        .map((svg, idx) => `
            <button type="button" class="avatar-option ${idx === selectedAvatarIdx ? 'selected' : ''}" data-idx="${idx}" aria-label="Avatar ${idx + 1}">
                ${svg}
            </button>
        `)
        .join('');

    avatarGrid.querySelectorAll('.avatar-option').forEach(btn => {
        btn.onclick = () => {
            selectedAvatarIdx = parseInt(btn.dataset.idx, 10);
            avatarGrid.querySelectorAll('.avatar-option').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
        };
    });

    // Show saved local pilots for 1-tap switching
    const players = getAllPlayers();
    if (savedList && savedSection) {
        if (players.length > 0) {
            savedSection.classList.remove('hidden');
            savedList.innerHTML = '';
            players.forEach(p => {
                const chip = document.createElement('button');
                chip.type = 'button';
                chip.className = 'saved-pilot-chip';
                chip.innerHTML = `
                    <span class="chip-avatar">${pixelAvatars[p.avatar] || pixelAvatars[0]}</span>
                    <span class="chip-meta">
                        <strong>${p.name}</strong>
                        <small>PTS ${p.totalScore}</small>
                    </span>
                `;
                chip.onclick = () => {
                    savePlayerProfile(p.name, p.avatar);
                    activatePlayer(p.name, sessionCallbacks);
                    const cb = pendingGameLaunch;
                    pendingGameLaunch = null;
                    if (cb) cb();
                };
                savedList.appendChild(chip);
            });
        } else {
            savedSection.classList.add('hidden');
        }
    }

    if (errorEl) errorEl.innerText = '';
    if (nameInput) {
        nameInput.value = '';
    }
    if (closeBtn) {
        closeBtn.classList.toggle('hidden', !allowClose);
    }

    modal.classList.add('show');
    setTimeout(() => nameInput?.focus(), 60);
}

export function initPlayerSession(callbacks) {
    sessionCallbacks = callbacks;

    const modal = document.getElementById('playerSetupModal');
    const submitBtn = document.getElementById('playerSetupSubmit');
    const closeBtn = document.getElementById('closePlayerSetupBtn');
    const nameInput = document.getElementById('playerNameInput');
    const errorEl = document.getElementById('playerSetupError');

    const submitPlayer = () => {
        const raw = (nameInput?.value || '').trim();
        if (!raw) {
            if (errorEl) errorEl.innerText = 'ENTER A PLAYER NAME TO START!';
            return;
        }
        if (raw.length > 16) {
            if (errorEl) errorEl.innerText = 'MAX 16 CHARACTERS!';
            return;
        }

        savePlayerProfile(raw, selectedAvatarIdx);
        activatePlayer(raw, sessionCallbacks);

        const cb = pendingGameLaunch;
        pendingGameLaunch = null;
        if (cb) cb();
    };

    if (submitBtn) submitBtn.onclick = submitPlayer;
    if (nameInput) {
        nameInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') submitPlayer();
        });
    }
    if (closeBtn && modal) {
        closeBtn.onclick = () => {
            pendingGameLaunch = null;
            modal.classList.remove('show');
        };
    }

    const data = getArcadeData();
    if (data.lastUser && data.users[data.lastUser]) {
        selectedAvatarIdx = data.users[data.lastUser].avatar || 0;
        activatePlayer(data.lastUser, callbacks);
    } else {
        renderDrawerMenu(callbacks);
        openPlayerSetupModal({ allowClose: true });
    }
}

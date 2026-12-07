import { pixelAvatars } from '../data/avatars.js';
import { getArcadeData, saveArcadeData, getCurrentUser, setCurrentUser } from '../core/storage.js';
import { updateUserDisplay, closeDropdownMenu } from './navbar.js';

function ensureProfileModal() {
    let modal = document.getElementById('profileModal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'profileModal';
    modal.className = 'dynamic-modal';
    modal.innerHTML = `
        <div class="dynamic-modal-card">
            <h2>Profile</h2>
            <div id="profileStats" class="profile-stats-box">
                <div style="color: #94a3b8; font-size: 0.9rem;">Most Played Game</div>
                <div id="mostPlayedDisplay" style="color: #fbbf24; font-size: 1.2rem; font-weight: bold;">-</div>
            </div>
            <div style="margin-bottom: 1rem;">
                <label for="profileUsername" style="display:block; margin-bottom: 0.5rem; color: #94a3b8;">Username</label>
                <input type="text" id="profileUsername">
            </div>
            <div style="margin-bottom: 1.25rem;">
                <label style="display:block; margin-bottom: 0.5rem; color: #94a3b8;">Choose Avatar</label>
                <div id="avatarGrid" class="avatar-grid">
                    ${pixelAvatars.map((svg, i) => `<div class="avatar-option" data-idx="${i}">${svg}</div>`).join('')}
                </div>
            </div>
            <div id="profileError" class="error" style="margin-bottom: 0.75rem;"></div>
            <div style="display: flex; gap: 0.75rem;">
                <button id="closeProfileBtn" type="button" style="flex: 1; background: #334155; color: white; border-radius: 0.5rem; clip-path: none;">Cancel</button>
                <button id="saveProfileBtn" type="button" class="btn-primary" style="flex: 1; border-radius: 0.5rem; clip-path: none;">Save Changes</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('open');
    });

    document.getElementById('closeProfileBtn').onclick = () => modal.classList.remove('open');

    const options = modal.querySelectorAll('.avatar-option');
    options.forEach(opt => {
        opt.onclick = () => {
            options.forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');
        };
    });

    document.getElementById('saveProfileBtn').onclick = saveProfile;
    return modal;
}

export function openProfileModal() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;

    const modal = ensureProfileModal();
    closeDropdownMenu();

    const input = document.getElementById('profileUsername');
    const error = document.getElementById('profileError');
    const options = modal.querySelectorAll('.avatar-option');

    input.value = currentUser;
    error.innerText = '';

    const data = getArcadeData();
    const userCounts = data.users[currentUser]?.playCounts || {};
    let maxGame = 'None';
    let maxCount = 0;
    for (const [game, count] of Object.entries(userCounts)) {
        if (count > maxCount) {
            maxCount = count;
            maxGame = game.charAt(0).toUpperCase() + game.slice(1);
        }
    }
    document.getElementById('mostPlayedDisplay').innerText = maxGame + (maxCount > 0 ? ` (${maxCount} plays)` : '');

    const currentIdx = data.users[currentUser]?.avatar || 0;
    options.forEach((opt, i) => {
        opt.classList.toggle('selected', i === currentIdx);
    });

    modal.classList.add('open');
}

function saveProfile() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;

    const newName = document.getElementById('profileUsername').value.trim();
    const modal = document.getElementById('profileModal');
    const error = document.getElementById('profileError');
    const selected = modal.querySelector('.avatar-option.selected');
    const newAvatarIdx = selected ? parseInt(selected.dataset.idx, 10) : 0;

    if (!newName) {
        error.innerText = 'Username cannot be empty.';
        return;
    }

    const data = getArcadeData();
    let targetUser = currentUser;

    if (newName !== currentUser) {
        if (data.users[newName]) {
            error.innerText = 'Username already taken.';
            return;
        }
        data.users[newName] = data.users[currentUser];
        delete data.users[currentUser];
        targetUser = newName;
        setCurrentUser(newName);
        data.lastUser = newName;
        if (data.rememberedUser === currentUser) data.rememberedUser = newName;
    }

    data.users[targetUser].avatar = newAvatarIdx;
    saveArcadeData(data);

    updateUserDisplay(targetUser, openProfileModal);
    modal.classList.remove('open');
}

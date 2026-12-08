import { pixelAvatars } from '../data/avatars.js';
import { getArcadeData, saveArcadeData, getCurrentUser, setCurrentUser } from '../core/storage.js';
import { updateUserDisplay, closeDropdownMenu } from './navbar.js';

let onProfileUpdatedCallback = null;

export function setOnProfileUpdated(cb) {
    onProfileUpdatedCallback = cb;
}

function ensureProfileModal() {
    let modal = document.getElementById('profileModal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'profileModal';
    modal.className = 'dynamic-modal';
    modal.innerHTML = `
        <div class="dynamic-modal-card retro-panel">
            <h2 class="retro-modal-title">PILOT CARD</h2>
            <div id="profileStats" class="profile-stats-box">
                <div class="stat-label">MOST PLAYED CARTRIDGE</div>
                <div id="mostPlayedDisplay" class="stat-value">-</div>
            </div>
            <div class="field-group">
                <label for="profileUsername">PLAYER NAME</label>
                <input type="text" id="profileUsername" maxlength="16">
            </div>
            <div class="field-group">
                <label>SELECT PIXEL AVATAR</label>
                <div id="avatarGrid" class="avatar-grid">
                    ${pixelAvatars.map((svg, i) => `<button type="button" class="avatar-option" data-idx="${i}" aria-label="Avatar ${i + 1}">${svg}</button>`).join('')}
                </div>
            </div>
            <div id="profileError" class="error"></div>
            <div class="modal-actions">
                <button id="closeProfileBtn" type="button" class="btn-secondary">CANCEL</button>
                <button id="saveProfileBtn" type="button" class="btn-primary">SAVE PILOT</button>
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

export function openProfileModal(onNoUser) {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        onNoUser?.();
        return;
    }

    const modal = ensureProfileModal();
    closeDropdownMenu();

    const input = document.getElementById('profileUsername');
    const error = document.getElementById('profileError');
    const options = modal.querySelectorAll('.avatar-option');

    input.value = currentUser;
    error.innerText = '';

    const data = getArcadeData();
    const userCounts = data.users[currentUser]?.playCounts || {};
    let maxGame = 'NONE';
    let maxCount = 0;
    for (const [game, count] of Object.entries(userCounts)) {
        if (count > maxCount) {
            maxCount = count;
            maxGame = game.toUpperCase();
        }
    }
    document.getElementById('mostPlayedDisplay').innerText = maxGame + (maxCount > 0 ? ` (${maxCount} PLAYS)` : '');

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
        error.innerText = 'PLAYER NAME CANNOT BE EMPTY.';
        return;
    }

    const data = getArcadeData();
    let targetUser = currentUser;

    if (newName !== currentUser) {
        if (data.users[newName]) {
            error.innerText = 'NAME ALREADY TAKEN!';
            return;
        }
        data.users[newName] = data.users[currentUser];
        delete data.users[currentUser];
        targetUser = newName;
        setCurrentUser(newName);
        data.lastUser = newName;
    }

    data.users[targetUser].avatar = newAvatarIdx;
    saveArcadeData(data);

    updateUserDisplay(targetUser, () => openProfileModal());
    onProfileUpdatedCallback?.(targetUser);
    modal.classList.remove('open');
}

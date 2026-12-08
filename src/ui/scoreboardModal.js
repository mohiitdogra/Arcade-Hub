import { getArcadeData, getCurrentUser } from '../core/storage.js';
import { closeDropdownMenu } from './navbar.js';

function ensureScoreboardModal() {
    let modal = document.getElementById('scoreboardModal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'scoreboardModal';
    modal.className = 'dynamic-modal';
    modal.innerHTML = `
        <div class="dynamic-modal-card retro-panel">
            <h2 class="retro-modal-title">HALL OF FAME</h2>
            <div id="scoreboardPlayerLabel" class="scoreboard-sub"></div>
            <div id="scoresList" class="scores-list"></div>
            <button id="closeScoreboardBtn" type="button" class="btn-secondary" style="width: 100%; margin-top: 1.25rem;">CLOSE</button>
        </div>
    `;
    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('open');
    });
    document.getElementById('closeScoreboardBtn').onclick = () => modal.classList.remove('open');
    return modal;
}

export function openScoreboardModal() {
    const modal = ensureScoreboardModal();
    closeDropdownMenu();

    const list = document.getElementById('scoresList');
    const sub = document.getElementById('scoreboardPlayerLabel');
    list.innerHTML = '';

    const currentUser = getCurrentUser();
    if (sub) sub.innerText = currentUser ? `PILOT: ${currentUser}` : 'NO PILOT SELECTED';

    const data = getArcadeData();
    const userScores = currentUser ? (data.users[currentUser]?.scores || {}) : {};
    const keys = Object.keys(userScores);

    if (keys.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'score-empty';
        empty.innerText = 'NO HIGH SCORES YET. INSERT COIN & PLAY!';
        list.appendChild(empty);
    } else {
        keys.sort((a, b) => (userScores[b] || 0) - (userScores[a] || 0)).forEach((game, idx) => {
            const row = document.createElement('div');
            row.className = 'score-row';
            row.innerHTML = `
                <span class="score-rank">#${idx + 1} ${game.toUpperCase()}</span>
                <span class="score-pts">${userScores[game] || 0}</span>
            `;
            list.appendChild(row);
        });
    }

    modal.classList.add('open');
}

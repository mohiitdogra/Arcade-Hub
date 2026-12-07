import { getArcadeData, getCurrentUser } from '../core/storage.js';
import { closeDropdownMenu } from './navbar.js';

function ensureScoreboardModal() {
    let modal = document.getElementById('scoreboardModal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'scoreboardModal';
    modal.className = 'dynamic-modal';
    modal.innerHTML = `
        <div class="dynamic-modal-card">
            <h2>High Scores</h2>
            <div id="scoresList" style="display: flex; flex-direction: column; gap: 0.5rem;"></div>
            <button id="closeScoreboardBtn" type="button" style="width: 100%; margin-top: 1.5rem; background: #334155; color: white; border-radius: 0.5rem; clip-path: none;">Close</button>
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
    list.innerHTML = '';

    const currentUser = getCurrentUser();
    const data = getArcadeData();
    const userScores = data.users[currentUser]?.scores || {};
    const keys = Object.keys(userScores);

    if (keys.length === 0) {
        const empty = document.createElement('div');
        empty.style.cssText = 'text-align: center; color: #94a3b8; padding: 1rem;';
        empty.innerText = 'No scores recorded yet. Play a game!';
        list.appendChild(empty);
    } else {
        keys.sort((a, b) => (userScores[b] || 0) - (userScores[a] || 0)).forEach(game => {
            const row = document.createElement('div');
            row.className = 'score-row';
            row.innerHTML = `<span style="text-transform: capitalize;">${game}</span><span style="color: #fbbf24; font-weight: bold;">${userScores[game] || 0}</span>`;
            list.appendChild(row);
        });
    }

    modal.classList.add('open');
}

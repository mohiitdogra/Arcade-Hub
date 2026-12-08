import { GAMES_REGISTRY } from '../data/gamesRegistry.js';
import { getHighScore, getCurrentUser } from '../core/storage.js';
import { switchTab } from '../core/theme.js';

const CATEGORY_TAGS = {
    retro: '8-BIT',
    brain: 'LOGIC',
    newera: 'ARCADE+'
};

export function refreshLibraryStatus() {
    const playerNameEl = document.getElementById('stripPlayerName');
    const gameCountEl = document.getElementById('stripGameCount');
    const currentUser = getCurrentUser();

    if (playerNameEl) {
        playerNameEl.innerText = currentUser ? `1UP: ${currentUser}` : '1UP: SELECT PILOT';
    }
    if (gameCountEl) {
        gameCountEl.innerText = `CARTRIDGES: ${GAMES_REGISTRY.length}`;
    }

    document.querySelectorAll('.game-card[data-game-id]').forEach(card => {
        const id = card.dataset.gameId;
        const hiEl = card.querySelector('.cartridge-hiscore');
        if (hiEl) {
            const hi = getHighScore(id);
            hiEl.innerText = `HI ${hi}`;
        }
    });
}

export function initLibraryView(onSelectGame) {
    const grids = {
        retro: document.getElementById('retroGrid'),
        brain: document.getElementById('brainGrid'),
        newera: document.getElementById('newEraGrid')
    };

    Object.values(grids).forEach(g => {
        if (g) g.innerHTML = '';
    });

    GAMES_REGISTRY.forEach((game, idx) => {
        const grid = grids[game.category];
        if (!grid) return;

        const card = document.createElement('div');
        card.className = 'game-card';
        card.dataset.gameId = game.id;
        card.style.setProperty('--card-idx', String(idx % 8));
        card.innerHTML = `
            <div class="cartridge-top-bar">
                <span class="cartridge-tag">${CATEGORY_TAGS[game.category] || 'ARCADE'}</span>
                <span class="cartridge-hiscore">HI ${getHighScore(game.id)}</span>
            </div>
            <div class="cartridge-stage">
                <div class="card-deco ${game.decoClass}">${game.decoHtml}</div>
                <div class="game-logo ${game.logoClass}">${game.logoHtml}</div>
            </div>
            <p class="cartridge-desc">${game.description}</p>
            <button type="button" class="btn-primary cartridge-play-btn">▶ PLAY</button>
        `;
        card.querySelector('.cartridge-play-btn').onclick = () => onSelectGame(game.id);
        grid.appendChild(card);
    });

    document.getElementById('tabRetro')?.addEventListener('click', () => switchTab('retro'));
    document.getElementById('tabBrain')?.addEventListener('click', () => switchTab('brain'));
    document.getElementById('tabNewEra')?.addEventListener('click', () => switchTab('newera'));

    refreshLibraryStatus();
}

import { GAMES_REGISTRY } from '../data/gamesRegistry.js';
import { switchTab } from '../core/theme.js';

export function initLibraryView(onSelectGame) {
    const grids = {
        retro: document.getElementById('retroGrid'),
        brain: document.getElementById('brainGrid'),
        newera: document.getElementById('newEraGrid')
    };

    Object.values(grids).forEach(g => {
        if (g) g.innerHTML = '';
    });

    GAMES_REGISTRY.forEach(game => {
        const grid = grids[game.category];
        if (!grid) return;

        const card = document.createElement('div');
        card.className = 'game-card';
        card.innerHTML = `
            <div class="card-deco ${game.decoClass}">${game.decoHtml}</div>
            <div class="game-logo ${game.logoClass}">${game.logoHtml}</div>
            <p>${game.description}</p>
            <button type="button" class="btn-primary">Play Now</button>
        `;
        card.querySelector('button').onclick = () => onSelectGame(game.id);
        grid.appendChild(card);
    });

    document.getElementById('tabRetro')?.addEventListener('click', () => switchTab('retro'));
    document.getElementById('tabBrain')?.addEventListener('click', () => switchTab('brain'));
    document.getElementById('tabNewEra')?.addEventListener('click', () => switchTab('newera'));
}

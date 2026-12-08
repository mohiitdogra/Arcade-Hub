/**
 * Animated Retro Game Over / Stage Clear modal controller.
 */

export function showGameOverModal({ score, highScore, isNewHigh, win = false, subtitle = '', onRetry, onExit }) {
    const modal = document.getElementById('gameOverModal');
    const title = document.getElementById('gameOverTitle');
    const msg = document.getElementById('gameOverMessage');
    if (!modal || !title || !msg) return;

    if (win) {
        title.innerHTML = 'YOU WIN!'.split('').map(char => {
            if (char === ' ') return '<span style="display:inline-block; width: 0.75rem;">&nbsp;</span>';
            return `<span class="game-over-char">${char}</span>`;
        }).join('');
    } else {
        const gameText = 'GAME'.split('').map(char => `<span class="game-char">${char}</span>`).join('');
        const overText = 'OVER'.split('').map(char => `<span class="over-char-wrapper"><span class="over-char">${char}</span></span>`).join('');
        title.innerHTML = `${gameText}<span style="display:inline-block; width: 0.75rem;">&nbsp;</span>${overText}`;
    }

    let html = subtitle ? `<div class="gameover-subtitle">${subtitle}</div>` : '';
    html += `<div class="gameover-stat-line">SCORE <span>${score}</span></div>`;
    html += `<div class="gameover-stat-line">HI-SCORE <span class="hi-val">${highScore}</span></div>`;
    if (isNewHigh) {
        html += `<div class="new-record-banner">★ NEW HIGH SCORE! ★</div>`;
    }
    msg.innerHTML = html;

    modal.classList.add('show');

    const retryBtn = document.getElementById('retryBtn');
    const exitBtn = document.getElementById('exitBtn');
    if (retryBtn) {
        retryBtn.onclick = () => {
            modal.classList.remove('show');
            if (onRetry) onRetry();
        };
    }
    if (exitBtn) {
        exitBtn.onclick = () => {
            modal.classList.remove('show');
            if (onExit) onExit();
        };
    }
}

export function hideGameOverModal() {
    const modal = document.getElementById('gameOverModal');
    if (modal) modal.classList.remove('show');
}

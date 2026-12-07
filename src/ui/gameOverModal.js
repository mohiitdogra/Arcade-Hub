/**
 * Animated Game Over / Win modal controller.
 */

export function showGameOverModal({ score, highScore, isNewHigh, win = false, subtitle = '', onRetry, onExit }) {
    const modal = document.getElementById('gameOverModal');
    const title = document.getElementById('gameOverTitle');
    const msg = document.getElementById('gameOverMessage');
    if (!modal || !title || !msg) return;

    if (win) {
        title.innerHTML = 'YOU WIN!'.split('').map(char => {
            if (char === ' ') return '<span style="display:inline-block; width: 1rem;">&nbsp;</span>';
            const delay = Math.random() * 1;
            const duration = 2 + Math.random() * 1.5;
            return `<span class="game-over-char" style="animation: gameOverFloat ${duration}s ease-in-out ${delay}s infinite;">${char}</span>`;
        }).join('');
    } else {
        const gameText = 'GAME'.split('').map(char => {
            const delay = Math.random() * 1;
            const duration = 2 + Math.random() * 1.5;
            return `<span class="game-char" style="animation: gameOverFloat ${duration}s ease-in-out ${delay}s infinite;">${char}</span>`;
        }).join('');

        const overText = 'OVER'.split('').map(char => {
            const floatDelay = Math.random() * 1;
            const floatDuration = 2 + Math.random() * 1.5;
            const glitchDuration = 3 + Math.random() * 2;
            return `<span class="over-char-wrapper" style="animation: gameOverFloat ${floatDuration}s ease-in-out ${floatDelay}s infinite;"><span class="over-char" style="animation-duration: ${glitchDuration}s;">${char}</span></span>`;
        }).join('');

        title.innerHTML = `${gameText}<span style="display:inline-block; width: 1rem;">&nbsp;</span>${overText}`;
    }

    let html = subtitle ? `<div style="margin-bottom: 0.5rem; color: #94a3b8;">${subtitle}</div>` : '';
    html += `Score: <span style="color:white">${score}</span><br>High Score: <span style="color:var(--accent)">${highScore}</span>`;
    if (isNewHigh) {
        html += `<br><br><span style="color:#fbbf24">🏆 New High Score!</span>`;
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

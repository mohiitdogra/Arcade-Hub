import { getHighScore, saveHighScore, incrementPlayCount, getCurrentUser } from './storage.js';
import { playMusic, stopMusic } from './audio.js';
import { clearParticles, createParticles, drawParticles } from './particles.js';
import { getActiveGridId, setActiveGridId } from './theme.js';
import { showGameOverModal, hideGameOverModal } from '../ui/gameOverModal.js';
import { getGameById } from '../data/gamesRegistry.js';
import { setupTouchControls, teardownTouchControls, getCanvasCoords, isFlagModeActive } from './touchControls.js';
import { openPlayerSetupModal } from './playerSession.js';

let currentGameType = '';
let activeCleanup = null;
let loadTimerId = null;
let onExitRefreshCallback = null;

// Tracked resources for automatic teardown on retry/exit
const activeTimers = {
    intervals: new Set(),
    timeouts: new Set(),
    rafs: new Set(),
    listeners: []
};

export function setOnExitRefresh(cb) {
    onExitRefreshCallback = cb;
}

export function getCurrentGameType() {
    return currentGameType;
}

export function setCurrentGameType(gameType) {
    currentGameType = gameType;
    const highEl = document.getElementById('highScoreDisplay');
    if (highEl) highEl.innerText = `HI-SCORE: ${getHighScore(gameType)}`;
}

export function cleanupActiveGame() {
    if (loadTimerId) {
        clearTimeout(loadTimerId);
        loadTimerId = null;
    }

    if (activeCleanup) {
        try {
            activeCleanup();
        } catch (e) {
            console.error('Error during game cleanup:', e);
        }
        activeCleanup = null;
    }

    activeTimers.intervals.forEach(id => clearInterval(id));
    activeTimers.intervals.clear();

    activeTimers.timeouts.forEach(id => clearTimeout(id));
    activeTimers.timeouts.clear();

    activeTimers.rafs.forEach(id => cancelAnimationFrame(id));
    activeTimers.rafs.clear();

    activeTimers.listeners.forEach(({ target, event, handler, options }) => {
        target.removeEventListener(event, handler, options);
    });
    activeTimers.listeners.length = 0;

    document.onkeydown = null;
    document.onkeyup = null;

    const canvas = document.getElementById('gameCanvas');
    if (canvas) {
        canvas.onclick = null;
        canvas.onmousedown = null;
        canvas.onmousemove = null;
        canvas.oncontextmenu = null;
        canvas.classList.remove('hidden');
    }

    document.getElementById('c4-container')?.remove();
    document.getElementById('pioLeaderboard')?.classList.add('hidden');
    document.getElementById('invadersModeModal')?.remove();
    teardownTouchControls();
    clearParticles();
}

function createGameContext(gameType) {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('gameScore');

    return {
        gameType,
        canvas,
        ctx,
        setScore(score) {
            if (scoreEl) scoreEl.innerText = `Score: ${score}`;
        },
        setControlsText(html) {
            const controlsEl = document.getElementById('gameControlsDisplay');
            if (controlsEl) controlsEl.innerHTML = `<p>${html}</p>`;
        },
        setHighScoreKey(key) {
            setCurrentGameType(key);
        },
        setInterval(fn, ms) {
            const id = window.setInterval(fn, ms);
            activeTimers.intervals.add(id);
            return id;
        },
        clearInterval(id) {
            window.clearInterval(id);
            activeTimers.intervals.delete(id);
        },
        setTimeout(fn, ms) {
            const id = window.setTimeout(fn, ms);
            activeTimers.timeouts.add(id);
            return id;
        },
        clearTimeout(id) {
            window.clearTimeout(id);
            activeTimers.timeouts.delete(id);
        },
        requestAnimationFrame(fn) {
            const id = window.requestAnimationFrame(fn);
            activeTimers.rafs.add(id);
            return id;
        },
        on(target, event, handler, options) {
            target.addEventListener(event, handler, options);
            activeTimers.listeners.push({ target, event, handler, options });
        },
        getCanvasCoords(event) {
            return getCanvasCoords(canvas, event);
        },
        isFlagModeActive,
        createParticles,
        drawParticles: () => drawParticles(ctx),
        endGame(score, win = false, subtitle = '') {
            endGame(score, win, subtitle);
        },
        exitToLibrary() {
            exitToLibrary();
        }
    };
}

export function endGame(score, win = false, subtitle = '') {
    cleanupActiveGame();
    const numericScore = Number(score) || 0;
    const isNewHigh = saveHighScore(currentGameType, numericScore);
    const highScore = getHighScore(currentGameType);

    showGameOverModal({
        score: numericScore,
        highScore,
        isNewHigh,
        win,
        subtitle,
        onRetry: () => {
            const baseId = currentGameType.startsWith('invaders') ? 'invaders' : currentGameType;
            loadGame(baseId, currentGameType);
        },
        onExit: () => {
            exitToLibrary();
        }
    });
}

export function exitToLibrary() {
    cleanupActiveGame();
    hideGameOverModal();
    document.getElementById('activeGameContainer')?.classList.add('hidden');

    document.querySelectorAll('.game-grid').forEach(grid => grid.classList.add('hidden'));
    const gridToRestore = document.getElementById(getActiveGridId()) || document.getElementById('retroGrid');
    gridToRestore?.classList.remove('hidden');

    onExitRefreshCallback?.();
    playMusic();
}

export async function loadGame(gameType, explicitVariant = null) {
    // Require choosing a player name & avatar before playing
    if (!getCurrentUser()) {
        openPlayerSetupModal({
            allowClose: true,
            onComplete: () => loadGame(gameType, explicitVariant)
        });
        return;
    }

    stopMusic();
    cleanupActiveGame();
    hideGameOverModal();

    const gameDef = getGameById(gameType);
    if (!gameDef) return;

    currentGameType = explicitVariant || gameType;
    if (gameDef.category === 'retro') setActiveGridId('retroGrid');
    else if (gameDef.category === 'brain') setActiveGridId('brainGrid');
    else if (gameDef.category === 'newera') setActiveGridId('newEraGrid');

    document.querySelectorAll('.game-grid').forEach(grid => grid.classList.add('hidden'));
    const overlay = document.getElementById('activeGameContainer');
    overlay?.classList.remove('hidden');

    // Trigger lightweight CRT boot animation on bezel
    const bezel = document.querySelector('.arcade-bezel');
    if (bezel) {
        bezel.classList.remove('crt-boot');
        void bezel.offsetWidth;
        bezel.classList.add('crt-boot');
    }

    const titleEl = document.getElementById('activeGameTitle');
    if (titleEl) titleEl.innerText = gameDef.title || gameType.toUpperCase();

    const loader = document.getElementById('gameLoadingOverlay');
    loader?.classList.remove('hidden');

    incrementPlayCount(gameType);

    const scoreEl = document.getElementById('gameScore');
    if (scoreEl) scoreEl.innerText = 'Score: 0';
    const highEl = document.getElementById('highScoreDisplay');
    if (highEl) highEl.innerText = `HI-SCORE: ${getHighScore(currentGameType)}`;

    const controlsEl = document.getElementById('gameControlsDisplay');
    if (controlsEl) controlsEl.innerHTML = `<p>${gameDef.controls}</p>`;

    const canvas = document.getElementById('gameCanvas');
    if (canvas) {
        canvas.width = 800;
        canvas.height = 600;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    setupTouchControls(gameDef.touchProfile, canvas);

    loadTimerId = setTimeout(async () => {
        loadTimerId = null;
        loader?.classList.add('hidden');
        try {
            const mod = await gameDef.loader();
            const context = createGameContext(currentGameType);
            const cleanup = mod.default(context, explicitVariant);
            if (typeof cleanup === 'function') {
                activeCleanup = cleanup;
            }
        } catch (err) {
            console.error(`Failed to start game "${gameType}":`, err);
        }
    }, 260);
}

export function initGameRunner() {
    const backBtn = document.getElementById('backToLibrary');
    if (backBtn) {
        backBtn.onclick = exitToLibrary;
    }
}

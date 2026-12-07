/**
 * Mobile-friendly virtual arcade controls, swipe gestures, and scaled canvas coordinates.
 */

const KEY_CODES = {
    ArrowUp: 'ArrowUp',
    ArrowDown: 'ArrowDown',
    ArrowLeft: 'ArrowLeft',
    ArrowRight: 'ArrowRight',
    ' ': 'Space',
    Enter: 'Enter',
    Backspace: 'Backspace'
};

let touchModeEnabled = null; // null = auto-detect mobile/coarse pointer
let flagModeActive = false;
let cleanupCurrentControls = null;

export function isMobileOrTouchDevice() {
    return window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 900;
}

export function isTouchControlsVisible() {
    return touchModeEnabled === null ? isMobileOrTouchDevice() : touchModeEnabled;
}

export function isFlagModeActive() {
    return flagModeActive;
}

export function setFlagModeActive(val) {
    flagModeActive = Boolean(val);
}

/**
 * Convert mouse, pointer, or touch event coordinates to internal 800x600 canvas space.
 */
export function getCanvasCoords(canvas, event) {
    const rect = canvas.getBoundingClientRect();
    let clientX = event.clientX;
    let clientY = event.clientY;

    if (event.touches && event.touches.length > 0) {
        clientX = event.touches[0].clientX;
        clientY = event.touches[0].clientY;
    } else if (event.changedTouches && event.changedTouches.length > 0) {
        clientX = event.changedTouches[0].clientX;
        clientY = event.changedTouches[0].clientY;
    }

    const scaleX = rect.width ? canvas.width / rect.width : 1;
    const scaleY = rect.height ? canvas.height / rect.height : 1;
    return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY
    };
}

export function dispatchVirtualKey(type, key) {
    const code = KEY_CODES[key] || (key.length === 1 ? `Key${key.toUpperCase()}` : key);
    const evt = new KeyboardEvent(type, {
        key,
        code,
        bubbles: true,
        cancelable: true
    });
    document.dispatchEvent(evt);
    // Also support legacy direct handlers if any module uses document.onkeydown/onkeyup
    if (type === 'keydown' && typeof document.onkeydown === 'function') {
        document.onkeydown(evt);
    } else if (type === 'keyup' && typeof document.onkeyup === 'function') {
        document.onkeyup(evt);
    }
}

function createHoldButton(label, key, extraClass = '') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `touch-btn ${extraClass}`.trim();
    btn.innerHTML = label;

    let active = false;
    const press = (e) => {
        e.preventDefault();
        if (active) return;
        active = true;
        btn.classList.add('pressed');
        dispatchVirtualKey('keydown', key);
    };
    const release = (e) => {
        if (e) e.preventDefault();
        if (!active) return;
        active = false;
        btn.classList.remove('pressed');
        dispatchVirtualKey('keyup', key);
    };

    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('pointerleave', release);
    return btn;
}

function renderDpad(container, actionConfig = null) {
    const layout = document.createElement('div');
    layout.className = 'touch-pad-layout';

    const dpad = document.createElement('div');
    dpad.className = 'touch-dpad';

    const up = createHoldButton('▲', 'ArrowUp', 'touch-dpad-up');
    const left = createHoldButton('◀', 'ArrowLeft', 'touch-dpad-left');
    const right = createHoldButton('▶', 'ArrowRight', 'touch-dpad-right');
    const down = createHoldButton('▼', 'ArrowDown', 'touch-dpad-down');

    dpad.append(up, left, right, down);
    layout.appendChild(dpad);

    if (actionConfig) {
        const actionBtn = createHoldButton(actionConfig.label, actionConfig.key, 'touch-btn-action');
        layout.appendChild(actionBtn);
    } else {
        layout.style.justifyContent = 'center';
    }

    container.appendChild(layout);
}

function renderLeftRightAction(container, actionConfig = { label: 'FIRE', key: ' ' }) {
    const layout = document.createElement('div');
    layout.className = 'touch-pad-layout';

    const lr = document.createElement('div');
    lr.className = 'touch-lr-group';
    lr.append(createHoldButton('◀', 'ArrowLeft'), createHoldButton('▶', 'ArrowRight'));
    layout.appendChild(lr);

    if (actionConfig) {
        layout.appendChild(createHoldButton(actionConfig.label, actionConfig.key, 'touch-btn-action'));
    } else {
        layout.style.justifyContent = 'center';
    }

    container.appendChild(layout);
}

function renderUpDown(container) {
    const ud = document.createElement('div');
    ud.className = 'touch-ud-group';
    ud.append(createHoldButton('▲ UP', 'ArrowUp', 'touch-btn-wide'), createHoldButton('▼ DOWN', 'ArrowDown', 'touch-btn-wide'));
    container.appendChild(ud);
}

function renderTapAction(container, label = 'JUMP / TAP', key = ' ') {
    container.appendChild(createHoldButton(label, key, 'touch-btn-action touch-btn-wide'));
}

function renderFlagToggle(container) {
    flagModeActive = false;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'touch-btn touch-btn-toggle touch-btn-wide';
    const syncText = () => {
        btn.classList.toggle('active', flagModeActive);
        btn.innerText = flagModeActive ? '🚩 Flag Mode: ON' : '🔍 Reveal Mode (Tap to Flag)';
    };
    syncText();
    btn.onclick = () => {
        flagModeActive = !flagModeActive;
        syncText();
    };
    container.appendChild(btn);
}

function renderWordleKeyboard(container) {
    const kb = document.createElement('div');
    kb.className = 'touch-keyboard';
    const rows = [
        ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
        ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
        ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫']
    ];

    rows.forEach(row => {
        const rEl = document.createElement('div');
        rEl.className = 'touch-kb-row';
        row.forEach(label => {
            const keyBtn = document.createElement('button');
            keyBtn.type = 'button';
            keyBtn.className = 'touch-kb-key' + (label.length > 1 ? ' wide' : '');
            keyBtn.innerText = label;
            keyBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const mapped = label === 'ENTER' ? 'Enter' : label === '⌫' ? 'Backspace' : label;
                dispatchVirtualKey('keydown', mapped);
            });
            rEl.appendChild(keyBtn);
        });
        kb.appendChild(rEl);
    });

    container.appendChild(kb);
}

function renderSudokuPad(container) {
    const kb = document.createElement('div');
    kb.className = 'touch-keyboard';
    const row = document.createElement('div');
    row.className = 'touch-kb-row';
    for (let n = 1; n <= 9; n++) {
        const keyBtn = document.createElement('button');
        keyBtn.type = 'button';
        keyBtn.className = 'touch-kb-key';
        keyBtn.innerText = String(n);
        keyBtn.addEventListener('click', (e) => {
            e.preventDefault();
            dispatchVirtualKey('keydown', String(n));
        });
        row.appendChild(keyBtn);
    }
    kb.appendChild(row);
    container.appendChild(kb);
}

function renderMobileTypingInput(container) {
    const bar = document.createElement('div');
    bar.className = 'mobile-typing-bar';
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'mobile-typing-input';
    input.placeholder = 'Tap here to type letters...';
    input.autocomplete = 'off';
    input.autocapitalize = 'characters';
    input.spellcheck = false;

    input.addEventListener('input', () => {
        const val = input.value;
        if (val) {
            for (const ch of val) {
                if (/[a-zA-Z]/.test(ch)) {
                    dispatchVirtualKey('keydown', ch.toUpperCase());
                }
            }
            input.value = '';
        }
    });

    bar.appendChild(input);
    container.appendChild(bar);
}

function attachSwipeGestures(canvas) {
    let startX = 0;
    let startY = 0;
    let tracking = false;

    const onTouchStart = (e) => {
        if (e.touches.length !== 1) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        tracking = true;
    };

    const onTouchEnd = (e) => {
        if (!tracking || !e.changedTouches.length) return;
        tracking = false;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        const absX = Math.abs(dx);
        const absY = Math.abs(dy);
        if (Math.max(absX, absY) < 24) return;

        const key = absX > absY
            ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft')
            : (dy > 0 ? 'ArrowDown' : 'ArrowUp');
        dispatchVirtualKey('keydown', key);
        setTimeout(() => dispatchVirtualKey('keyup', key), 60);
    };

    canvas.addEventListener('touchstart', onTouchStart, { passive: true });
    canvas.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
        canvas.removeEventListener('touchstart', onTouchStart);
        canvas.removeEventListener('touchend', onTouchEnd);
    };
}

export function setupTouchControls(touchProfile, canvas) {
    teardownTouchControls();

    const container = document.getElementById('touchControls');
    const toggleBtn = document.getElementById('toggleTouchControlsBtn');
    if (!container) return;

    container.innerHTML = '';
    flagModeActive = false;

    const hasControls = touchProfile && touchProfile !== 'none';
    if (toggleBtn) {
        toggleBtn.classList.toggle('hidden', !hasControls);
        toggleBtn.classList.toggle('active', hasControls && isTouchControlsVisible());
        toggleBtn.onclick = () => {
            touchModeEnabled = !isTouchControlsVisible();
            toggleBtn.classList.toggle('active', touchModeEnabled);
            container.classList.toggle('hidden', !touchModeEnabled);
        };
    }

    if (!hasControls) {
        container.classList.add('hidden');
        return;
    }

    let swipeCleanup = null;
    switch (touchProfile) {
        case 'dpad':
            renderDpad(container);
            if (canvas) swipeCleanup = attachSwipeGestures(canvas);
            break;
        case 'dpad-turbo':
            renderDpad(container, { label: 'TURBO', key: ' ' });
            if (canvas) swipeCleanup = attachSwipeGestures(canvas);
            break;
        case 'tetris':
            renderDpad(container, { label: 'ROTATE', key: ' ' });
            break;
        case 'platformer':
            renderLeftRightAction(container, { label: 'JUMP', key: ' ' });
            break;
        case 'lr-shoot':
            renderLeftRightAction(container, { label: 'SHOOT', key: ' ' });
            break;
        case 'lr':
            renderLeftRightAction(container, null);
            break;
        case 'ud':
            renderUpDown(container);
            break;
        case 'tap':
            renderTapAction(container, 'JUMP / FLAP', ' ');
            break;
        case 'flag':
            renderFlagToggle(container);
            break;
        case 'wordle':
            renderWordleKeyboard(container);
            break;
        case 'sudoku':
            renderSudokuPad(container);
            break;
        case 'typing':
            renderMobileTypingInput(container);
            break;
    }

    container.classList.toggle('hidden', !isTouchControlsVisible());

    cleanupCurrentControls = () => {
        if (swipeCleanup) swipeCleanup();
        container.innerHTML = '';
        container.classList.add('hidden');
        flagModeActive = false;
    };
}

export function teardownTouchControls() {
    if (cleanupCurrentControls) {
        cleanupCurrentControls();
        cleanupCurrentControls = null;
    }
}

import { playTone } from '../../core/audio.js';

export default function startWordleGame(context) {
    const { canvas, ctx } = context;
    const words = [
        'ALERT', 'ARGUE', 'BEACH', 'BREAD', 'BRUSH', 'CHAIR', 'CHEST', 'CHORD', 'CLICK', 'CLOCK', 'CLOUD',
        'DANCE', 'DIARY', 'DRINK', 'DRIVE', 'EARTH', 'FEAST', 'FIELD', 'FRUIT', 'GLASS', 'GRAPE', 'GREEN',
        'GHOST', 'HEART', 'HOUSE', 'JUICE', 'LIGHT', 'LEMON', 'MELON', 'MONEY', 'MUSIC', 'NIGHT', 'OCEAN',
        'PARTY', 'PIANO', 'PILOT', 'PLANE', 'PLANT', 'PLATE', 'PHONE', 'POWER', 'QUIET', 'RADIO', 'RIVER',
        'ROBOT', 'SHIRT', 'SHOES', 'SMILE', 'SNAKE', 'SPACE', 'SPOON', 'STORM', 'TABLE', 'TIGER', 'TOAST',
        'TOUCH', 'TRAIN', 'TRUCK', 'VOICE', 'WATER', 'WATCH', 'WHALE', 'WORLD', 'WRITE', 'YOUTH', 'ZEBRA'
    ];
    const target = words[Math.floor(Math.random() * words.length)];

    const rows = 6;
    const cols = 5;
    const cellSize = 60;
    const gap = 10;
    const boardW = cols * cellSize + (cols - 1) * gap;
    const boardH = rows * cellSize + (rows - 1) * gap;
    const offsetX = (canvas.width - boardW) / 2;
    const offsetY = (canvas.height - boardH) / 2;

    const grid = Array(6).fill().map(() => Array(5).fill('').map(() => ({ char: '', state: 'empty' })));
    let currentRow = 0;
    let currentCol = 0;
    let gameOver = false;
    let message = '';
    let shake = 0;

    const scoreEl = document.getElementById('gameScore');
    if (scoreEl) scoreEl.innerText = 'Target: ?????';

    const playSound = (type) => {
        if (type === 'type') playTone({ freq: 800, duration: 0.05, type: 'sine', volume: 0.05 });
        else if (type === 'enter') playTone({ freq: 400, endFreq: 600, duration: 0.1, type: 'triangle', volume: 0.05 });
        else if (type === 'win') playTone({ freq: 400, endFreq: 800, duration: 0.3, type: 'sine', volume: 0.1 });
        else if (type === 'error') playTone({ freq: 150, endFreq: 100, duration: 0.2, type: 'sawtooth', volume: 0.1 });
    };

    context.on(document, 'keydown', (e) => {
        if (gameOver) return;
        if (e.key === 'Enter') {
            if (currentCol === 5) {
                const guess = grid[currentRow].map(c => c.char).join('');
                if (words.includes(guess)) {
                    const targetChars = target.split('');
                    const guessChars = guess.split('');

                    for (let i = 0; i < 5; i++) {
                        if (guessChars[i] === targetChars[i]) {
                            grid[currentRow][i].state = 'correct';
                            targetChars[i] = null;
                            guessChars[i] = null;
                            context.createParticles(offsetX + i * (cellSize + gap) + cellSize / 2, offsetY + currentRow * (cellSize + gap) + cellSize / 2, '#22c55e');
                        }
                    }

                    for (let i = 0; i < 5; i++) {
                        if (guessChars[i] !== null) {
                            const idx = targetChars.indexOf(guessChars[i]);
                            if (idx !== -1) {
                                grid[currentRow][i].state = 'present';
                                targetChars[idx] = null;
                                context.createParticles(offsetX + i * (cellSize + gap) + cellSize / 2, offsetY + currentRow * (cellSize + gap) + cellSize / 2, '#eab308');
                            } else {
                                grid[currentRow][i].state = 'absent';
                            }
                        }
                    }

                    playSound('enter');
                    if (guess === target) {
                        gameOver = true;
                        message = 'SPLENDID!';
                        playSound('win');
                        context.setTimeout(() => context.endGame(1000 - currentRow * 100, true), 1500);
                    } else {
                        currentRow++;
                        currentCol = 0;
                        if (currentRow >= 6) {
                            gameOver = true;
                            message = target;
                            context.setTimeout(() => context.endGame(0, false, `Word was ${target}`), 2000);
                        }
                    }
                } else {
                    shake = 10;
                    message = 'Not in word list';
                    playSound('error');
                    context.setTimeout(() => (message = ''), 1000);
                }
            } else {
                shake = 5;
                message = 'Too short';
                playSound('error');
                context.setTimeout(() => (message = ''), 1000);
            }
        } else if (e.key === 'Backspace') {
            if (currentCol > 0) {
                currentCol--;
                grid[currentRow][currentCol].char = '';
                playSound('type');
            }
        } else if (e.key.length === 1 && /^[a-z]$/i.test(e.key)) {
            if (currentCol < 5) {
                grid[currentRow][currentCol].char = e.key.toUpperCase();
                currentCol++;
                playSound('type');
            }
        }
    });

    context.setInterval(() => {
        if (shake > 0) shake *= 0.9;
        if (shake < 0.5) shake = 0;

        ctx.save();
        ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const cell = grid[r][c];
                const x = offsetX + c * (cellSize + gap);
                const y = offsetY + r * (cellSize + gap);
                let color = '#1e293b';
                let borderColor = '#334155';
                if (cell.state === 'correct') { color = '#22c55e'; borderColor = '#22c55e'; }
                else if (cell.state === 'present') { color = '#eab308'; borderColor = '#eab308'; }
                else if (cell.state === 'absent') { color = '#475569'; borderColor = '#475569'; }
                else if (cell.char !== '') { borderColor = '#94a3b8'; }

                ctx.fillStyle = color;
                ctx.fillRect(x, y, cellSize, cellSize);
                ctx.strokeStyle = borderColor;
                ctx.lineWidth = 2;
                ctx.strokeRect(x, y, cellSize, cellSize);

                if (cell.char) {
                    ctx.fillStyle = '#fff';
                    ctx.font = 'bold 30px "Orbitron"';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(cell.char, x + cellSize / 2, y + cellSize / 2);
                }
            }
        }

        if (message) {
            ctx.fillStyle = '#fff';
            ctx.font = '20px "Orbitron"';
            ctx.textAlign = 'center';
            ctx.fillText(message, canvas.width / 2, offsetY - 30);
        }

        context.drawParticles();
        ctx.restore();
    }, 30);
}

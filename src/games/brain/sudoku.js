import { playTone } from '../../core/audio.js';

export default function startSudokuGame(context) {
    const { canvas, ctx } = context;
    const cellSize = 50;
    const gridSize = 9;
    const boardSize = gridSize * cellSize;
    const offsetX = (canvas.width - boardSize) / 2;
    const offsetY = (canvas.height - boardSize) / 2;

    let grid = Array(9).fill().map(() => Array(9).fill(0));
    let solution = Array(9).fill().map(() => Array(9).fill(0));
    let initial = Array(9).fill().map(() => Array(9).fill(false));
    let selected = { r: -1, c: -1 };
    let mistakes = 0;

    const scoreEl = document.getElementById('gameScore');
    if (scoreEl) scoreEl.innerText = 'Mistakes: 0/3';

    const playSound = (type) => {
        if (type === 'select') playTone({ freq: 400, endFreq: 100, duration: 0.1, type: 'sine', volume: 0.05 });
        else if (type === 'correct') playTone({ freq: 600, endFreq: 1200, duration: 0.1, type: 'triangle', volume: 0.1 });
        else if (type === 'wrong') playTone({ freq: 150, endFreq: 50, duration: 0.3, type: 'sawtooth', volume: 0.2 });
    };

    const isValid = (g, r, c, num) => {
        for (let k = 0; k < 9; k++) if (g[r][k] === num) return false;
        for (let k = 0; k < 9; k++) if (g[k][c] === num) return false;
        const startR = Math.floor(r / 3) * 3;
        const startC = Math.floor(c / 3) * 3;
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (g[startR + i][startC + j] === num) return false;
            }
        }
        return true;
    };

    const generate = () => {
        const g = Array(9).fill().map(() => Array(9).fill(0));
        for (let i = 0; i < 9; i += 3) {
            const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
            let idx = 0;
            for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) g[i + r][i + c] = nums[idx++];
        }
        const solve = (board) => {
            for (let r = 0; r < 9; r++) {
                for (let c = 0; c < 9; c++) {
                    if (board[r][c] === 0) {
                        for (let num = 1; num <= 9; num++) {
                            if (isValid(board, r, c, num)) {
                                board[r][c] = num;
                                if (solve(board)) return true;
                                board[r][c] = 0;
                            }
                        }
                        return false;
                    }
                }
            }
            return true;
        };
        solve(g);
        solution = g.map(row => [...row]);
        let attempts = 40;
        while (attempts > 0) {
            const r = Math.floor(Math.random() * 9);
            const c = Math.floor(Math.random() * 9);
            if (g[r][c] !== 0) {
                g[r][c] = 0;
                attempts--;
            }
        }
        grid = g;
        initial = grid.map(row => row.map(val => val !== 0));
    };
    generate();

    context.on(canvas, 'click', (e) => {
        const { x, y } = context.getCanvasCoords(e);
        if (x >= offsetX && x <= offsetX + 9 * cellSize && y >= offsetY && y <= offsetY + 9 * cellSize) {
            selected.c = Math.floor((x - offsetX) / cellSize);
            selected.r = Math.floor((y - offsetY) / cellSize);
            playSound('select');
        } else {
            selected = { r: -1, c: -1 };
        }
    });

    context.on(document, 'keydown', (e) => {
        if (selected.r === -1) return;
        if (e.key === 'ArrowUp') selected.r = Math.max(0, selected.r - 1);
        if (e.key === 'ArrowDown') selected.r = Math.min(8, selected.r + 1);
        if (e.key === 'ArrowLeft') selected.c = Math.max(0, selected.c - 1);
        if (e.key === 'ArrowRight') selected.c = Math.min(8, selected.c + 1);

        if (!initial[selected.r][selected.c] && e.key >= '1' && e.key <= '9') {
            const num = parseInt(e.key, 10);
            if (num === solution[selected.r][selected.c]) {
                grid[selected.r][selected.c] = num;
                initial[selected.r][selected.c] = true;
                context.createParticles(
                    offsetX + selected.c * cellSize + cellSize / 2,
                    offsetY + selected.r * cellSize + cellSize / 2,
                    '#22c55e'
                );
                playSound('correct');
                let full = true;
                for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (grid[r][c] === 0) full = false;
                if (full) context.endGame(1000 - mistakes * 100, true);
            } else {
                mistakes++;
                if (scoreEl) scoreEl.innerText = `Mistakes: ${mistakes}/3`;
                context.createParticles(
                    offsetX + selected.c * cellSize + cellSize / 2,
                    offsetY + selected.r * cellSize + cellSize / 2,
                    '#ef4444'
                );
                playSound('wrong');
                if (mistakes >= 3) context.endGame(0, false);
            }
        }
    });

    context.setInterval(() => {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(offsetX, offsetY, boardSize, boardSize);

        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const x = offsetX + c * cellSize;
                const y = offsetY + r * cellSize;

                if (selected.r === r && selected.c === c) {
                    ctx.fillStyle = '#334155';
                    ctx.fillRect(x, y, cellSize, cellSize);
                }

                ctx.strokeStyle = '#475569';
                ctx.lineWidth = 1;
                ctx.strokeRect(x, y, cellSize, cellSize);

                if (grid[r][c] !== 0) {
                    ctx.fillStyle = initial[r][c] ? '#94a3b8' : '#38bdf8';
                    ctx.font = '30px "Orbitron"';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(grid[r][c], x + cellSize / 2, y + cellSize / 2);
                }
            }
        }

        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        for (let i = 0; i <= 3; i++) {
            ctx.beginPath();
            ctx.moveTo(offsetX + i * 3 * cellSize, offsetY);
            ctx.lineTo(offsetX + i * 3 * cellSize, offsetY + boardSize);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(offsetX, offsetY + i * 3 * cellSize);
            ctx.lineTo(offsetX + boardSize, offsetY + i * 3 * cellSize);
            ctx.stroke();
        }
        context.drawParticles();
    }, 30);
}

import { playTone } from '../../core/audio.js';

export default function startMinesweeperGame(context) {
    const { canvas, ctx } = context;
    const cols = 16;
    const rows = 12;
    const totalMines = 30;

    const cellSize = 40;
    const boardW = cols * cellSize;
    const boardH = rows * cellSize;
    const offsetX = (canvas.width - boardW) / 2;
    const offsetY = (canvas.height - boardH) / 2;

    const grid = [];
    let gameOver = false;
    let firstClick = true;
    let flags = 0;

    const scoreEl = document.getElementById('gameScore');
    if (scoreEl) scoreEl.innerText = `Mines: ${totalMines}`;

    const playSound = (type) => {
        if (type === 'click') playTone({ freq: 800, endFreq: 400, duration: 0.05, type: 'sine', volume: 0.05 });
        else if (type === 'flag') playTone({ freq: 600, endFreq: 800, duration: 0.05, type: 'triangle', volume: 0.05 });
        else if (type === 'boom') playTone({ freq: 100, endFreq: 20, duration: 0.5, type: 'sawtooth', volume: 0.25 });
    };

    for (let y = 0; y < rows; y++) {
        const row = [];
        for (let x = 0; x < cols; x++) row.push({ x, y, mine: false, revealed: false, flagged: false, count: 0 });
        grid.push(row);
    }

    function placeMines(safeX, safeY) {
        let placed = 0;
        while (placed < totalMines) {
            const x = Math.floor(Math.random() * cols);
            const y = Math.floor(Math.random() * rows);
            if (Math.abs(x - safeX) <= 1 && Math.abs(y - safeY) <= 1) continue;
            if (!grid[y][x].mine) {
                grid[y][x].mine = true;
                placed++;
            }
        }
        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                if (grid[y][x].mine) continue;
                let count = 0;
                for (let dy = -1; dy <= 1; dy++) {
                    for (let dx = -1; dx <= 1; dx++) {
                        if (y + dy >= 0 && y + dy < rows && x + dx >= 0 && x + dx < cols && grid[y + dy][x + dx].mine) {
                            count++;
                        }
                    }
                }
                grid[y][x].count = count;
            }
        }
    }

    function reveal(x, y) {
        if (x < 0 || x >= cols || y < 0 || y >= rows || grid[y][x].revealed || grid[y][x].flagged) return;
        grid[y][x].revealed = true;
        context.createParticles(offsetX + x * cellSize + cellSize / 2, offsetY + y * cellSize + cellSize / 2, '#38bdf8');
        if (grid[y][x].count === 0) {
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) reveal(x + dx, y + dy);
        }
    }

    function checkWin() {
        let revealedCount = 0;
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (grid[y][x].revealed) revealedCount++;
        if (revealedCount === cols * rows - totalMines) {
            gameOver = true;
            context.endGame(1000 + flags * 10, true);
        }
    }

    context.on(canvas, 'mousedown', (e) => {
        if (gameOver) return;
        const { x: mx, y: my } = context.getCanvasCoords(e);
        if (mx >= offsetX && mx < offsetX + boardW && my >= offsetY && my < offsetY + boardH) {
            const cx = Math.floor((mx - offsetX) / cellSize);
            const cy = Math.floor((my - offsetY) / cellSize);
            const cell = grid[cy][cx];
            const isFlagAction = e.button === 2 || (e.button === 0 && context.isFlagModeActive());

            if (isFlagAction) {
                if (!cell.revealed) {
                    cell.flagged = !cell.flagged;
                    flags += cell.flagged ? 1 : -1;
                    if (scoreEl) scoreEl.innerText = `Mines: ${totalMines - flags}`;
                    playSound('flag');
                }
            } else if (e.button === 0) {
                if (cell.flagged || cell.revealed) return;
                if (firstClick) {
                    placeMines(cx, cy);
                    firstClick = false;
                }
                if (cell.mine) {
                    cell.revealed = true;
                    gameOver = true;
                    playSound('boom');
                    context.createParticles(offsetX + cx * cellSize + cellSize / 2, offsetY + cy * cellSize + cellSize / 2, '#ef4444');
                    grid.forEach(row => row.forEach(c => { if (c.mine) c.revealed = true; }));
                    context.setTimeout(() => context.endGame(0), 1000);
                } else {
                    reveal(cx, cy);
                    playSound('click');
                    checkWin();
                }
            }
        }
    });

    context.on(canvas, 'contextmenu', (e) => e.preventDefault());

    context.setInterval(() => {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(offsetX, offsetY, boardW, boardH);

        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                const cell = grid[y][x];
                const px = offsetX + x * cellSize;
                const py = offsetY + y * cellSize;
                ctx.strokeStyle = '#334155';
                ctx.lineWidth = 1;
                ctx.strokeRect(px, py, cellSize, cellSize);

                if (!cell.revealed) {
                    ctx.fillStyle = '#334155';
                    ctx.fillRect(px + 1, py + 1, cellSize - 2, cellSize - 2);
                    ctx.fillStyle = 'rgba(255,255,255,0.1)';
                    ctx.beginPath();
                    ctx.moveTo(px, py);
                    ctx.lineTo(px + cellSize, py);
                    ctx.lineTo(px, py + cellSize);
                    ctx.fill();
                    if (cell.flagged) {
                        ctx.fillStyle = '#ef4444';
                        ctx.font = '20px Arial';
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        ctx.fillText('🚩', px + cellSize / 2, py + cellSize / 2);
                    }
                } else {
                    ctx.fillStyle = '#0f172a';
                    ctx.fillRect(px + 1, py + 1, cellSize - 2, cellSize - 2);
                    if (cell.mine) {
                        ctx.fillStyle = '#ef4444';
                        ctx.beginPath();
                        ctx.arc(px + cellSize / 2, py + cellSize / 2, cellSize / 3, 0, Math.PI * 2);
                        ctx.fill();
                    } else if (cell.count > 0) {
                        const colors = [null, '#38bdf8', '#22c55e', '#ef4444', '#a855f7', '#fbbf24', '#f472b6', '#fff', '#94a3b8'];
                        ctx.fillStyle = colors[cell.count];
                        ctx.font = 'bold 20px "Orbitron"';
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        ctx.fillText(cell.count, px + cellSize / 2, py + cellSize / 2);
                    }
                }
            }
        }
        context.drawParticles();
    }, 30);
}

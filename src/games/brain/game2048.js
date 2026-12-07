import { playTone } from '../../core/audio.js';

export default function start2048Game(context) {
    const { canvas, ctx } = context;
    const size = 4;
    const gap = 15;
    const boardSize = Math.min(canvas.width, canvas.height) - 100;
    const cellSize = (boardSize - (size + 1) * gap) / size;
    const offsetX = (canvas.width - boardSize) / 2;
    const offsetY = (canvas.height - boardSize) / 2;

    const grid = Array(size).fill().map(() => Array(size).fill(0));
    let score = 0;
    let over = false;

    context.setScore(0);

    const playSound = (type) => {
        if (type === 'move') playTone({ freq: 100, endFreq: 50, duration: 0.1, type: 'sine', volume: 0.05 });
        else if (type === 'merge') playTone({ freq: 300, endFreq: 600, duration: 0.1, type: 'triangle', volume: 0.1 });
    };

    function getTileColor(val) {
        const colors = {
            2: '#38bdf8', 4: '#818cf8', 8: '#c084fc', 16: '#f472b6',
            32: '#f87171', 64: '#fbbf24', 128: '#34d399', 256: '#22c55e',
            512: '#0ea5e9', 1024: '#6366f1', 2048: '#d946ef'
        };
        return colors[val] || '#facc15';
    }

    function spawn() {
        const empty = [];
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (grid[r][c] === 0) empty.push({ r, c });
            }
        }
        if (empty.length > 0) {
            const spot = empty[Math.floor(Math.random() * empty.length)];
            grid[spot.r][spot.c] = Math.random() < 0.9 ? 2 : 4;
            context.createParticles(
                offsetX + gap + spot.c * (cellSize + gap) + cellSize / 2,
                offsetY + gap + spot.r * (cellSize + gap) + cellSize / 2,
                '#fff'
            );
        }
    }

    spawn();
    spawn();

    function draw() {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#1e293b';
        ctx.fillRect(offsetX, offsetY, boardSize, boardSize);

        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                const val = grid[r][c];
                const x = offsetX + gap + c * (cellSize + gap);
                const y = offsetY + gap + r * (cellSize + gap);

                ctx.fillStyle = '#334155';
                ctx.fillRect(x, y, cellSize, cellSize);

                if (val !== 0) {
                    const color = getTileColor(val);
                    ctx.shadowBlur = 15;
                    ctx.shadowColor = color;
                    ctx.fillStyle = color;
                    ctx.fillRect(x, y, cellSize, cellSize);
                    ctx.shadowBlur = 0;

                    ctx.fillStyle = val > 4 ? '#fff' : '#0f172a';
                    ctx.font = `bold ${val > 100 ? 30 : 40}px "Orbitron"`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(val, x + cellSize / 2, y + cellSize / 2);
                }
            }
        }
        context.drawParticles();
    }

    function move(dir) {
        if (over) return;
        let moved = false;
        let mergedScore = 0;

        let vector = { x: 0, y: 0 };
        if (dir === 'ArrowLeft') vector = { x: -1, y: 0 };
        else if (dir === 'ArrowRight') vector = { x: 1, y: 0 };
        else if (dir === 'ArrowUp') vector = { x: 0, y: -1 };
        else if (dir === 'ArrowDown') vector = { x: 0, y: 1 };

        const traversals = { x: [0, 1, 2, 3], y: [0, 1, 2, 3] };
        if (vector.x === 1) traversals.x.reverse();
        if (vector.y === 1) traversals.y.reverse();

        const merged = Array(size).fill().map(() => Array(size).fill(false));

        traversals.x.forEach(c => {
            traversals.y.forEach(r => {
                if (grid[r][c] === 0) return;

                const tileVal = grid[r][c];
                let farthest = { x: c, y: r };
                let check = { x: c + vector.x, y: r + vector.y };

                while (check.x >= 0 && check.x < size && check.y >= 0 && check.y < size && grid[check.y][check.x] === 0) {
                    farthest = check;
                    check = { x: check.x + vector.x, y: check.y + vector.y };
                }

                const nextPos = check;
                if (
                    nextPos.x >= 0 && nextPos.x < size &&
                    nextPos.y >= 0 && nextPos.y < size &&
                    grid[nextPos.y][nextPos.x] === tileVal &&
                    !merged[nextPos.y][nextPos.x]
                ) {
                    grid[nextPos.y][nextPos.x] *= 2;
                    grid[r][c] = 0;
                    merged[nextPos.y][nextPos.x] = true;
                    score += grid[nextPos.y][nextPos.x];
                    mergedScore += grid[nextPos.y][nextPos.x];
                    moved = true;

                    const mx = offsetX + gap + nextPos.x * (cellSize + gap) + cellSize / 2;
                    const my = offsetY + gap + nextPos.y * (cellSize + gap) + cellSize / 2;
                    context.createParticles(mx, my, getTileColor(grid[nextPos.y][nextPos.x]));
                } else if (farthest.x !== c || farthest.y !== r) {
                    grid[farthest.y][farthest.x] = tileVal;
                    grid[r][c] = 0;
                    moved = true;
                }
            });
        });

        if (moved) {
            spawn();
            context.setScore(score);
            if (mergedScore > 0) playSound('merge');
            else playSound('move');

            let canMove = false;
            for (let r = 0; r < size; r++) {
                for (let c = 0; c < size; c++) {
                    if (grid[r][c] === 0) canMove = true;
                    if (c < size - 1 && grid[r][c] === grid[r][c + 1]) canMove = true;
                    if (r < size - 1 && grid[r][c] === grid[r + 1][c]) canMove = true;
                }
            }
            if (!canMove) {
                over = true;
                context.setTimeout(() => context.endGame(score), 1000);
            }
        }
    }

    context.on(document, 'keydown', (e) => {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
            e.preventDefault();
            move(e.code);
        }
    });

    context.setInterval(draw, 30);
}

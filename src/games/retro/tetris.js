import { playTone } from '../../core/audio.js';

export default function startTetrisGame(context) {
    const { canvas, ctx } = context;
    const COLS = 10;
    const ROWS = 20;
    const BLOCK_SIZE = 30;
    const OFFSET_X = (canvas.width - COLS * BLOCK_SIZE) / 2;
    const OFFSET_Y = (canvas.height - ROWS * BLOCK_SIZE) / 2;

    const COLORS = [
        null,
        '#06b6d4', '#3b82f6', '#f97316', '#eab308', '#22c55e', '#a855f7', '#ef4444'
    ];

    function createPiece(type) {
        if (type === 'I') return [[0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0]];
        if (type === 'L') return [[0, 3, 0], [0, 3, 0], [0, 3, 3]];
        if (type === 'J') return [[0, 2, 0], [0, 2, 0], [2, 2, 0]];
        if (type === 'O') return [[4, 4], [4, 4]];
        if (type === 'Z') return [[7, 7, 0], [0, 7, 7], [0, 0, 0]];
        if (type === 'S') return [[0, 5, 5], [5, 5, 0], [0, 0, 0]];
        return [[0, 6, 0], [6, 6, 6], [0, 0, 0]];
    }

    const arena = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    let score = 0;
    const player = { pos: { x: 0, y: 0 }, matrix: null };
    let nextPiece = null;
    let dropCounter = 0;
    const dropInterval = 1000;
    let lastTime = 0;

    function collide(ar, pl) {
        const [m, o] = [pl.matrix, pl.pos];
        for (let y = 0; y < m.length; ++y) {
            for (let x = 0; x < m[y].length; ++x) {
                if (m[y][x] !== 0 && (ar[y + o.y] && ar[y + o.y][x + o.x]) !== 0) return true;
            }
        }
        return false;
    }

    function playClearSound() {
        playTone({ freq: 400, endFreq: 1200, duration: 0.1, type: 'square', volume: 0.1 });
    }

    function drawBlock(x, y, value) {
        ctx.fillStyle = COLORS[value];
        ctx.fillRect(x * BLOCK_SIZE + OFFSET_X, y * BLOCK_SIZE + OFFSET_Y, BLOCK_SIZE, BLOCK_SIZE);
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.strokeRect(x * BLOCK_SIZE + OFFSET_X, y * BLOCK_SIZE + OFFSET_Y, BLOCK_SIZE, BLOCK_SIZE);
    }

    function draw() {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.strokeRect(OFFSET_X - 2, OFFSET_Y - 2, COLS * BLOCK_SIZE + 4, ROWS * BLOCK_SIZE + 4);

        arena.forEach((row, y) => row.forEach((value, x) => { if (value !== 0) drawBlock(x, y, value); }));
        player.matrix.forEach((row, y) => row.forEach((value, x) => { if (value !== 0) drawBlock(x + player.pos.x, y + player.pos.y, value); }));

        if (nextPiece) {
            const previewX = OFFSET_X + COLS * BLOCK_SIZE + 30;
            const previewY = OFFSET_Y + 30;
            ctx.fillStyle = '#38bdf8';
            ctx.font = '20px "Orbitron", sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText('NEXT', previewX, previewY - 10);

            nextPiece.forEach((row, y) => {
                row.forEach((value, x) => {
                    if (value !== 0) {
                        ctx.fillStyle = COLORS[value];
                        ctx.fillRect(previewX + x * BLOCK_SIZE, previewY + y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
                        ctx.lineWidth = 2;
                        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
                        ctx.strokeRect(previewX + x * BLOCK_SIZE, previewY + y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
                    }
                });
            });
        }
    }

    function merge(ar, pl) {
        pl.matrix.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) ar[y + pl.pos.y][x + pl.pos.x] = value;
            });
        });
    }

    function rotate(matrix, dir) {
        for (let y = 0; y < matrix.length; ++y) {
            for (let x = 0; x < y; ++x) {
                [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
            }
        }
        if (dir > 0) matrix.forEach(row => row.reverse());
        else matrix.reverse();
    }

    function arenaSweep() {
        let rowCount = 1;
        let cleared = false;
        outer: for (let y = arena.length - 1; y > 0; --y) {
            for (let x = 0; x < arena[y].length; ++x) if (arena[y][x] === 0) continue outer;
            const row = arena.splice(y, 1)[0].fill(0);
            arena.unshift(row);
            ++y;
            score += rowCount * 10;
            rowCount *= 2;
            cleared = true;
        }
        if (cleared) playClearSound();
    }

    function playerReset() {
        const pieces = 'ILJOTSZ';
        if (nextPiece === null) nextPiece = createPiece(pieces[(pieces.length * Math.random()) | 0]);
        player.matrix = nextPiece;
        nextPiece = createPiece(pieces[(pieces.length * Math.random()) | 0]);
        player.pos.y = 0;
        player.pos.x = ((arena[0].length / 2) | 0) - ((player.matrix[0].length / 2) | 0);
        if (collide(arena, player)) context.endGame(score);
    }

    function playerDrop() {
        player.pos.y++;
        if (collide(arena, player)) {
            player.pos.y--;
            merge(arena, player);
            playerReset();
            arenaSweep();
            context.setScore(score);
        }
        dropCounter = 0;
    }

    function playerMove(dir) {
        player.pos.x += dir;
        if (collide(arena, player)) player.pos.x -= dir;
    }

    function playerRotate(dir) {
        const pos = player.pos.x;
        let offset = 1;
        rotate(player.matrix, dir);
        while (collide(arena, player)) {
            player.pos.x += offset;
            offset = -(offset + (offset > 0 ? 1 : -1));
            if (offset > player.matrix[0].length) {
                rotate(player.matrix, -dir);
                player.pos.x = pos;
                return;
            }
        }
    }

    context.on(document, 'keydown', (event) => {
        if (event.key === 'ArrowLeft') { event.preventDefault(); playerMove(-1); }
        else if (event.key === 'ArrowRight') { event.preventDefault(); playerMove(1); }
        else if (event.key === 'ArrowDown') { event.preventDefault(); playerDrop(); }
        else if (event.key === 'ArrowUp' || event.code === 'Space' || event.key === ' ') {
            event.preventDefault();
            playerRotate(1);
        }
    });

    playerReset();
    context.setScore(score);

    context.setInterval(() => {
        const now = Date.now();
        if (!lastTime) lastTime = now;
        const deltaTime = now - lastTime;
        lastTime = now;
        dropCounter += deltaTime;
        if (dropCounter > dropInterval) playerDrop();
        draw();
    }, 20);
}

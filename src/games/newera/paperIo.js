export default function startPaperIoGame(context) {
    const { canvas, ctx } = context;

    const pioState = {
        active: true,
        grid: [],
        cols: 180,
        rows: 160,
        cellSize: 20,
        entities: [],
        colors: ['#00000000', '#38bdf8', '#f43f5e', '#a855f7', '#22c55e', '#fbbf24', '#ef4444', '#3b82f6'],
        lastTime: performance.now(),
        tickAccumulator: 0,
        tickRate: 80,
        mmCanvas: document.createElement('canvas'),
        mmCtx: null,
        mmImageData: null,
        rgbColors: [],
        playerScore: 0
    };

    document.getElementById('pioLeaderboard')?.classList.remove('hidden');

    pioState.grid = Array(pioState.rows).fill().map(() => Array(pioState.cols).fill(0));
    pioState.mmCanvas.width = pioState.cols;
    pioState.mmCanvas.height = pioState.rows;
    pioState.mmCtx = pioState.mmCanvas.getContext('2d');
    pioState.mmImageData = pioState.mmCtx.createImageData(pioState.cols, pioState.rows);

    pioState.rgbColors = pioState.colors.map(c => {
        if (c === '#00000000') return [0, 0, 0, 0];
        const bigint = parseInt(c.slice(1), 16);
        return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255, 255];
    });

    function spawnPioEntity(id, x, y, isPlayer) {
        for (let r = y - 1; r <= y + 1; r++) {
            for (let c = x - 1; c <= x + 1; c++) {
                if (r >= 0 && r < pioState.rows && c >= 0 && c < pioState.cols) {
                    pioState.grid[r][c] = id;
                }
            }
        }
        pioState.entities.push({
            id, x, y, dx: 1, dy: 0, nextDx: 1, nextDy: 0,
            trail: [], isPlayer, alive: true, score: 0
        });
    }

    spawnPioEntity(1, Math.floor(pioState.cols / 2), Math.floor(pioState.rows / 2), true);
    for (let i = 0; i < 5; i++) {
        spawnPioEntity(
            i + 2,
            Math.floor(Math.random() * (pioState.cols - 10)) + 5,
            Math.floor(Math.random() * (pioState.rows - 10)) + 5,
            false
        );
    }

    context.setScore(0);

    context.on(document, 'keydown', (e) => {
        if (!pioState.active) return;
        const p = pioState.entities.find(ent => ent.isPlayer);
        if (!p || !p.alive) return;

        if (e.key === 'ArrowUp' && p.dy !== 1) { p.nextDx = 0; p.nextDy = -1; e.preventDefault(); }
        else if (e.key === 'ArrowDown' && p.dy !== -1) { p.nextDx = 0; p.nextDy = 1; e.preventDefault(); }
        else if (e.key === 'ArrowLeft' && p.dx !== 1) { p.nextDx = -1; p.nextDy = 0; e.preventDefault(); }
        else if (e.key === 'ArrowRight' && p.dx !== -1) { p.nextDx = 1; p.nextDy = 0; e.preventDefault(); }
    });

    function capturePioTerritory(e) {
        e.trail.forEach(t => (pioState.grid[t.y][t.x] = e.id));
        const visited = Array(pioState.rows).fill().map(() => Array(pioState.cols).fill(false));
        const queue = [];

        for (let r = 0; r < pioState.rows; r++) {
            [0, pioState.cols - 1].forEach(c => {
                if (pioState.grid[r][c] !== e.id) { queue.push({ r, c }); visited[r][c] = true; }
            });
        }
        for (let c = 0; c < pioState.cols; c++) {
            [0, pioState.rows - 1].forEach(r => {
                if (pioState.grid[r][c] !== e.id && !visited[r][c]) { queue.push({ r, c }); visited[r][c] = true; }
            });
        }

        let head = 0;
        while (head < queue.length) {
            const { r, c } = queue[head++];
            [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([dr, dc]) => {
                const nr = r + dr;
                const nc = c + dc;
                if (nr >= 0 && nr < pioState.rows && nc >= 0 && nc < pioState.cols && !visited[nr][nc] && pioState.grid[nr][nc] !== e.id) {
                    visited[nr][nc] = true;
                    queue.push({ r: nr, c: nc });
                }
            });
        }

        for (let r = 0; r < pioState.rows; r++) {
            for (let c = 0; c < pioState.cols; c++) {
                if (!visited[r][c] && pioState.grid[r][c] !== e.id) pioState.grid[r][c] = e.id;
            }
        }
        e.trail = [];
    }

    function killPioEntity(e) {
        e.alive = false;
        for (let r = 0; r < pioState.rows; r++) {
            for (let c = 0; c < pioState.cols; c++) {
                if (pioState.grid[r][c] === e.id) pioState.grid[r][c] = 0;
            }
        }
        if (e.isPlayer) {
            pioState.active = false;
            context.endGame(pioState.playerScore, false, 'Territory Conquered!');
        } else {
            context.setTimeout(() => {
                if (pioState.active) {
                    spawnPioEntity(
                        e.id,
                        Math.floor(Math.random() * (pioState.cols - 4)) + 2,
                        Math.floor(Math.random() * (pioState.rows - 4)) + 2,
                        false
                    );
                }
            }, 2000);
        }
    }

    function pioAI(e) {
        const dirs = [{ dx: 0, dy: -1 }, { dx: 0, dy: 1 }, { dx: -1, dy: 0 }, { dx: 1, dy: 0 }];
        const valid = dirs.filter(d => !(d.dx === -e.dx && d.dy === -e.dy));
        let best = null;
        let maxScore = -Infinity;
        const player = pioState.entities.find(ent => ent.isPlayer && ent.alive);

        valid.forEach(m => {
            const nx = e.x + m.dx;
            const ny = e.y + m.dy;
            let score = Math.random() * 10;

            if (nx < 0 || nx >= pioState.cols || ny < 0 || ny >= pioState.rows) {
                score = -99999;
            } else if (e.trail.some(t => t.x === nx && t.y === ny)) {
                score = -99999;
            } else {
                const cellId = pioState.grid[ny][nx];
                const isMyTerritory = cellId === e.id;
                const isPlayerTerritory = player && cellId === player.id;

                if (!isMyTerritory) {
                    score += 20;
                    if (isPlayerTerritory) score += 60;
                }
                if (e.trail.length > 0) {
                    if (isMyTerritory) score += 50 + (e.trail.length * 5);
                    if (e.trail.length > 12 && isMyTerritory) score += 1000;
                }
                pioState.entities.forEach(o => {
                    if (o !== e && o.alive && o.trail.some(t => t.x === nx && t.y === ny)) {
                        score += 5000;
                    }
                });

                let closestEnemyDist = Infinity;
                pioState.entities.forEach(o => {
                    if (o !== e && o.alive) {
                        const d = Math.abs(o.x - nx) + Math.abs(o.y - ny);
                        if (d < closestEnemyDist) closestEnemyDist = d;
                    }
                });
                if (e.trail.length > 0 && closestEnemyDist < 10) {
                    score += isMyTerritory ? 3000 : -200;
                }
                pioState.entities.forEach(o => {
                    if (o !== e && o.alive && o.x === nx && o.y === ny) score -= 2000;
                });
            }

            if (score > maxScore) {
                maxScore = score;
                best = m;
            }
        });

        if (best) {
            e.nextDx = best.dx;
            e.nextDy = best.dy;
        }
    }

    function updatePioLeaderboard() {
        const counts = {};
        const total = pioState.rows * pioState.cols;

        for (let r = 0; r < pioState.rows; r++) {
            for (let c = 0; c < pioState.cols; c++) {
                const id = pioState.grid[r][c];
                if (id !== 0) counts[id] = (counts[id] || 0) + 1;
            }
        }

        const leaderboard = pioState.entities.filter(e => e.alive).map(e => {
            const count = counts[e.id] || 0;
            const percent = ((count / total) * 100).toFixed(2);
            return { id: e.id, percent, isPlayer: e.isPlayer, count };
        }).sort((a, b) => parseFloat(b.percent) - parseFloat(a.percent));

        const list = document.getElementById('pioLeaderboardList');
        if (!list) return;
        list.innerHTML = '';

        leaderboard.forEach((entry, index) => {
            const li = document.createElement('li');
            li.style.display = 'flex';
            li.style.justifyContent = 'space-between';
            li.style.marginBottom = '4px';
            li.style.color = '#fff';
            if (entry.isPlayer) {
                li.style.fontWeight = 'bold';
                li.style.color = '#38bdf8';
                pioState.playerScore = entry.count * 10;
                context.setScore(pioState.playerScore);
            }
            const color = pioState.colors[entry.id % pioState.colors.length] || '#fff';
            const colorBox = `<span style="display:inline-block; width:10px; height:10px; background:${color}; margin-right:8px; border-radius:2px; vertical-align: middle;"></span>`;
            const name = entry.isPlayer ? 'You' : `Bot ${entry.id}`;
            li.innerHTML = `<span>${colorBox}${index + 1}. ${name}</span> <span>${entry.percent}%</span>`;
            list.appendChild(li);
        });
    }

    function pioUpdate() {
        pioState.entities.forEach(e => {
            if (!e.alive || !pioState.active) return;
            if (!e.isPlayer) pioAI(e);

            e.dx = e.nextDx;
            e.dy = e.nextDy;
            const nx = e.x + e.dx;
            const ny = e.y + e.dy;

            if (nx < 0 || nx >= pioState.cols || ny < 0 || ny >= pioState.rows) return;

            if (e.trail.some(t => t.x === nx && t.y === ny)) {
                if (e.isPlayer) {
                    killPioEntity(e);
                    return;
                }
            }

            pioState.entities.forEach(other => {
                if (other !== e && other.alive && other.trail.some(t => t.x === nx && t.y === ny)) {
                    killPioEntity(other);
                }
            });

            e.x = nx;
            e.y = ny;

            if (pioState.grid[ny][nx] === e.id) {
                if (e.trail.length > 0) capturePioTerritory(e);
            } else {
                e.trail.push({ x: nx, y: ny });
            }

            pioState.entities.forEach(other => {
                if (other !== e && other.alive && other.x === nx && other.y === ny) {
                    killPioEntity(e);
                    killPioEntity(other);
                }
            });
        });

        if (pioState.active) updatePioLeaderboard();
    }

    function pioDraw() {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const player = pioState.entities.find(e => e.isPlayer);
        let camX = 0;
        let camY = 0;
        if (player) {
            camX = player.x * pioState.cellSize - 400;
            camY = player.y * pioState.cellSize - 300;
            camX = Math.max(0, Math.min(camX, pioState.cols * pioState.cellSize - 800));
            camY = Math.max(0, Math.min(camY, pioState.rows * pioState.cellSize - 600));
        }

        ctx.save();
        ctx.translate(-camX, -camY);

        const startCol = Math.floor(camX / pioState.cellSize);
        const endCol = Math.min(pioState.cols, startCol + 42);
        const startRow = Math.floor(camY / pioState.cellSize);
        const endRow = Math.min(pioState.rows, startRow + 32);

        for (let r = startRow; r < endRow; r++) {
            for (let c = startCol; c < endCol; c++) {
                if (pioState.grid[r][c]) {
                    ctx.fillStyle = pioState.colors[pioState.grid[r][c] % pioState.colors.length] || pioState.colors[1];
                    ctx.globalAlpha = 0.4;
                    ctx.fillRect(c * pioState.cellSize, r * pioState.cellSize, pioState.cellSize, pioState.cellSize);
                    ctx.globalAlpha = 1;
                }
            }
        }

        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 4;
        ctx.strokeRect(0, 0, pioState.cols * pioState.cellSize, pioState.rows * pioState.cellSize);

        pioState.entities.forEach(e => {
            if (!e.alive) return;
            const color = pioState.colors[e.id % pioState.colors.length] || '#fff';
            ctx.fillStyle = color;
            e.trail.forEach(t => ctx.fillRect(t.x * pioState.cellSize, t.y * pioState.cellSize, pioState.cellSize, pioState.cellSize));
            ctx.fillStyle = '#fff';
            ctx.fillRect(e.x * pioState.cellSize, e.y * pioState.cellSize, pioState.cellSize, pioState.cellSize);
            ctx.fillStyle = color;
            ctx.fillRect(e.x * pioState.cellSize + 4, e.y * pioState.cellSize + 4, 12, 12);
        });
        ctx.restore();

        // Minimap
        const mmWidth = 150;
        const mmScale = mmWidth / (pioState.cols * pioState.cellSize);
        const mmHeight = (pioState.rows * pioState.cellSize) * mmScale;
        const mmX = 800 - mmWidth - 20;
        const mmY = 600 - mmHeight - 20;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
        ctx.fillRect(mmX, mmY, mmWidth, mmHeight);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 2;
        ctx.strokeRect(mmX, mmY, mmWidth, mmHeight);

        const imgData = pioState.mmImageData;
        const data = imgData.data;
        for (let r = 0; r < pioState.rows; r++) {
            for (let c = 0; c < pioState.cols; c++) {
                const id = pioState.grid[r][c];
                const color = pioState.rgbColors[id % pioState.rgbColors.length] || [0, 0, 0, 0];
                const idx = (r * pioState.cols + c) * 4;
                data[idx] = color[0];
                data[idx + 1] = color[1];
                data[idx + 2] = color[2];
                data[idx + 3] = color[3];
            }
        }
        pioState.mmCtx.putImageData(imgData, 0, 0);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(pioState.mmCanvas, mmX, mmY, mmWidth, mmHeight);
        ctx.imageSmoothingEnabled = true;

        pioState.entities.forEach(e => {
            if (!e.alive) return;
            ctx.fillStyle = pioState.colors[e.id % pioState.colors.length] || '#fff';
            e.trail.forEach(t => {
                const tx = mmX + (t.x * pioState.cellSize * mmScale);
                const ty = mmY + (t.y * pioState.cellSize * mmScale);
                ctx.fillRect(tx, ty, 2, 2);
            });
            const ex = mmX + (e.x * pioState.cellSize * mmScale);
            const ey = mmY + (e.y * pioState.cellSize * mmScale);
            ctx.fillStyle = e.isPlayer ? '#fff' : (pioState.colors[e.id % pioState.colors.length] || '#f00');
            ctx.beginPath();
            ctx.arc(ex, ey, e.isPlayer ? 4 : 3, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    function pioGameLoop(timestamp) {
        if (!pioState.active) return;
        const dt = timestamp - pioState.lastTime;
        pioState.lastTime = timestamp;
        pioState.tickAccumulator += dt;

        if (pioState.tickAccumulator >= pioState.tickRate) {
            pioUpdate();
            pioState.tickAccumulator -= pioState.tickRate;
        }
        if (pioState.active) {
            pioDraw();
            context.requestAnimationFrame(pioGameLoop);
        }
    }

    context.requestAnimationFrame(pioGameLoop);

    return () => {
        pioState.active = false;
        document.getElementById('pioLeaderboard')?.classList.add('hidden');
    };
}

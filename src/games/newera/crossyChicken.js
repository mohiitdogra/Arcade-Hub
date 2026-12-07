export default function startChickenCrossyGame(context) {
    const { canvas, ctx } = context;
    const TILE_SIZE = 40;
    const VIEW_ANGLE = 0.6;

    let score = 0;
    let gameOver = false;
    const lanes = [];

    const player = {
        gx: 0,
        gy: 0,
        x: 0,
        y: 0,
        z: 0,
        targetGx: 0,
        targetGy: 0,
        state: 'idle',
        jumpProgress: 0,
        facing: 'up'
    };

    let cameraY = 0;
    context.setScore(0);

    function drawCube(c, x, y, z, w, h, d, color, faceColor) {
        const topFaceH = d * VIEW_ANGLE;
        const bottomY = y - z;
        const sideColor = faceColor || color;
        const topColor = faceColor || color;

        c.fillStyle = sideColor;
        c.fillRect(x - w / 2, bottomY - h, w, h);

        c.fillStyle = topColor;
        c.beginPath();
        c.moveTo(x - w / 2, bottomY - h);
        c.lineTo(x + w / 2, bottomY - h);
        c.lineTo(x + w / 2, bottomY - h - topFaceH);
        c.lineTo(x - w / 2, bottomY - h - topFaceH);
        c.closePath();
        c.fill();
    }

    function createLane(index) {
        let type = 'grass';
        if (index > 3) {
            const r = Math.random();
            if (r < 0.4) type = 'road';
            else if (r < 0.7) type = 'water';
            else if (r < 0.8) type = 'rail';
        }

        const lane = {
            index,
            type,
            y: index * TILE_SIZE,
            entities: [],
            speed: (Math.random() * 2 + 2) * (Math.random() < 0.5 ? 1 : -1),
            timer: 0
        };

        if (type === 'grass') {
            for (let i = -5; i < 6; i++) {
                if (Math.random() < 0.2 && (index !== 0 || i !== 0)) {
                    lane.entities.push({ type: 'tree', gx: i, x: i * TILE_SIZE });
                }
            }
        }
        return lane;
    }

    for (let i = 0; i < 20; i++) lanes.push(createLane(i));

    const handleKeyDown = (e) => {
        if (gameOver || player.state === 'jumping') return;

        let moved = false;
        if (e.key === 'ArrowUp') { player.targetGy++; player.facing = 'up'; moved = true; }
        else if (e.key === 'ArrowDown') { player.targetGy--; player.facing = 'down'; moved = true; }
        else if (e.key === 'ArrowLeft') { player.targetGx--; player.facing = 'left'; moved = true; }
        else if (e.key === 'ArrowRight') { player.targetGx++; player.facing = 'right'; moved = true; }

        if (moved) {
            e.preventDefault();
            const targetLane = lanes.find(l => l.index === player.targetGy);
            if (targetLane && targetLane.type === 'grass') {
                const obs = targetLane.entities.find(ent => Math.round(ent.gx) === player.targetGx);
                if (obs) {
                    player.targetGx = player.gx;
                    player.targetGy = player.gy;
                    return;
                }
            }

            player.state = 'jumping';
            player.jumpProgress = 0;
            score = Math.max(score, player.targetGy);
            context.setScore(score);
        }
    };

    context.on(document, 'keydown', handleKeyDown);

    context.setInterval(() => {
        if (!gameOver) {
            if (player.state === 'jumping') {
                player.jumpProgress += 0.15;
                if (player.jumpProgress >= 1) {
                    player.state = 'idle';
                    player.gx = player.targetGx;
                    player.gy = player.targetGy;
                    player.z = 0;

                    const lane = lanes.find(l => l.index === player.gy);
                    if (lane && lane.type === 'water') {
                        let onLog = false;
                        lane.entities.forEach(e => {
                            if (player.x > e.x - e.w / 2 && player.x < e.x + e.w / 2) onLog = true;
                        });
                        if (!onLog) {
                            gameOver = true;
                            context.setTimeout(() => context.endGame(score), 1000);
                        }
                    }
                } else {
                    player.x = (player.gx * (1 - player.jumpProgress) + player.targetGx * player.jumpProgress) * TILE_SIZE;
                    player.z = Math.sin(player.jumpProgress * Math.PI) * 20;
                }
            } else {
                player.x = player.gx * TILE_SIZE;
                const lane = lanes.find(l => l.index === player.gy);
                if (lane && (lane.type === 'water' || lane.type === 'log')) {
                    let onLog = false;
                    lane.entities.forEach(e => {
                        if (player.x > e.x - e.w / 2 && player.x < e.x + e.w / 2) {
                            onLog = true;
                            player.x += lane.speed;
                            player.gx = player.x / TILE_SIZE;
                            player.targetGx = player.gx;
                        }
                    });
                    if (!onLog && lane.type === 'water') {
                        gameOver = true;
                        context.setTimeout(() => context.endGame(score), 1000);
                    }
                }
            }

            const targetCamY = player.gy * TILE_SIZE;
            cameraY += (targetCamY - cameraY) * 0.1;

            if (lanes[lanes.length - 1].index < player.gy + 15) {
                lanes.push(createLane(lanes[lanes.length - 1].index + 1));
            }
            if (lanes[0].index < player.gy - 5) lanes.shift();

            lanes.forEach(l => {
                if (l.type === 'road' || l.type === 'water') {
                    l.entities.forEach(e => (e.x += l.speed));
                    if (Math.random() < 0.02 && l.entities.length < 3) {
                        const w = l.type === 'water' ? 60 : 40;
                        const startX = l.speed > 0 ? -400 : 400;
                        let clear = true;
                        l.entities.forEach(e => { if (Math.abs(e.x - startX) < 100) clear = false; });
                        if (clear) {
                            const type = l.type === 'water' ? 'log' : 'car';
                            const entity = { x: startX, w, type };
                            if (type === 'car') {
                                const colors = ['#ef4444', '#3b82f6', '#eab308', '#a855f7', '#f97316', '#14b8a6', '#f43f5e'];
                                entity.color = colors[Math.floor(Math.random() * colors.length)];
                            }
                            l.entities.push(entity);
                        }
                    }
                    l.entities = l.entities.filter(e => e.x > -500 && e.x < 500);

                    if (l.type === 'road' && l.index === player.gy && Math.abs(player.z) < 5) {
                        l.entities.forEach(e => {
                            if (Math.abs(player.x - e.x) < 30 && !gameOver) {
                                gameOver = true;
                                context.setTimeout(() => context.endGame(score), 1000);
                            }
                        });
                    }
                }
            });
        }

        ctx.fillStyle = '#87ceeb';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const cx = canvas.width / 2;
        const cy = canvas.height / 2 + 100;

        lanes.forEach(l => {
            const sy = cy - (l.y - cameraY);

            if (l.type === 'grass') ctx.fillStyle = '#86efac';
            else if (l.type === 'road') ctx.fillStyle = '#475569';
            else if (l.type === 'water') {
                const time = Date.now() * 0.002;
                const cVal = Math.floor(200 + Math.sin(time + l.index * 0.5) * 30);
                ctx.fillStyle = `rgb(56, 189, ${cVal})`;
            } else if (l.type === 'rail') ctx.fillStyle = '#78350f';

            const depth = TILE_SIZE * VIEW_ANGLE;
            ctx.fillRect(0, sy, canvas.width, TILE_SIZE);

            if (l.type === 'water') {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
                const waveOffset = (Date.now() / 20) % 40;
                for (let wx = -40; wx < canvas.width; wx += 40) {
                    ctx.fillRect(wx + waveOffset, sy + 5, 20, 2);
                    ctx.fillRect(wx - waveOffset + 20, sy + 25, 10, 2);
                }
            }

            ctx.fillStyle = 'rgba(0,0,0,0.1)';
            ctx.fillRect(0, sy + TILE_SIZE, canvas.width, depth);

            l.entities.forEach(e => {
                const sx = cx + e.x;
                if (e.type === 'tree') {
                    drawCube(ctx, sx, sy + TILE_SIZE, 0, 30, 40, 30, '#166534', '#22c55e');
                } else if (e.type === 'car') {
                    ctx.fillStyle = 'rgba(0,0,0,0.2)';
                    ctx.fillRect(sx - 20, sy + TILE_SIZE - 2, 40, 10);
                    drawCube(ctx, sx, sy + TILE_SIZE, 0, 40, 12, 30, e.color, e.color);
                    drawCube(ctx, sx, sy + TILE_SIZE, 12, 24, 8, 20, '#94a3b8', '#cbd5e1');
                    ctx.fillStyle = '#0f172a';
                    ctx.fillRect(sx - 16, sy + TILE_SIZE - 2, 8, 6);
                    ctx.fillRect(sx + 8, sy + TILE_SIZE - 2, 8, 6);
                    const isRight = l.speed > 0;
                    ctx.fillStyle = '#facc15';
                    ctx.fillRect(sx + (isRight ? 18 : -20), sy + TILE_SIZE - 8, 2, 4);
                    ctx.fillStyle = '#ef4444';
                    ctx.fillRect(sx + (isRight ? -20 : 18), sy + TILE_SIZE - 8, 2, 4);
                } else if (e.type === 'log') {
                    drawCube(ctx, sx, sy + TILE_SIZE, -5, e.w, 10, 30, '#78350f', '#92400e');
                    ctx.fillStyle = 'rgba(0,0,0,0.3)';
                    ctx.fillRect(sx - e.w / 2 + 10, sy + TILE_SIZE - 15, e.w - 20, 2);
                    ctx.fillRect(sx - e.w / 2 + 5, sy + TILE_SIZE - 10, e.w - 10, 2);
                }
            });

            if (Math.round(player.gy) === l.index || (player.state === 'jumping' && Math.round(player.targetGy) === l.index)) {
                const py = player.state === 'jumping'
                    ? (player.gy * (1 - player.jumpProgress) + player.targetGy * player.jumpProgress) * TILE_SIZE
                    : player.gy * TILE_SIZE;
                const psy = cy - (py - cameraY) + TILE_SIZE;
                const psx = cx + player.x;

                ctx.fillStyle = 'rgba(0,0,0,0.3)';
                ctx.fillRect(psx - 15, psy - 10, 30, 10);

                drawCube(ctx, psx, psy, player.z, 20, 20, 20, '#fff', '#f1f5f9');
                ctx.fillStyle = '#ef4444';
                ctx.fillRect(psx - 2, psy - player.z - 25, 4, 5);
                ctx.fillStyle = '#f97316';
                if (player.facing === 'right') ctx.fillRect(psx + 10, psy - player.z - 15, 5, 5);
                else if (player.facing === 'left') ctx.fillRect(psx - 15, psy - player.z - 15, 5, 5);
                else ctx.fillRect(psx - 2, psy - player.z - 15, 4, 5);
            }
        });

        if (gameOver) {
            ctx.fillStyle = 'rgba(0,0,0,0.5)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#fff';
            ctx.font = '40px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText('SPLAT!', canvas.width / 2, canvas.height / 2);
        }
    }, 30);
}

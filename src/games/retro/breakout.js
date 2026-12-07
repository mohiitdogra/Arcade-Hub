import { playTone } from '../../core/audio.js';

export default function startBreakoutGame(context) {
    const { canvas, ctx } = context;
    const paddle = { x: canvas.width / 2 - 60, w: 120, h: 15, color: '#38bdf8' };
    let balls = [{ x: canvas.width / 2, y: canvas.height - 40, dx: 0, dy: 0, r: 8, active: false, type: 'normal' }];
    let bricks = [];
    const powerUps = [];
    let score = 0;
    let level = 1;
    let lives = 3;
    let shake = 0;
    let combo = 0;

    let leftPressed = false;
    let rightPressed = false;
    let mouseX = null;

    const scoreEl = document.getElementById('gameScore');

    const playSound = (type) => {
        if (type === 'hit') playTone({ freq: 400, endFreq: 100, duration: 0.1, type: 'triangle', volume: 0.1 });
        else if (type === 'brick') playTone({ freq: 600 + Math.random() * 200, endFreq: 100, duration: 0.15, type: 'square', volume: 0.1 });
        else if (type === 'powerup') playTone({ freq: 800, endFreq: 1200, duration: 0.2, type: 'sine', volume: 0.1 });
    };

    function createLevel(lvl) {
        bricks = [];
        const rows = 5 + Math.min(5, lvl);
        const cols = 8;
        const padding = 10;
        const offsetTop = 50;
        const offsetLeft = 35;
        const brickW = (canvas.width - offsetLeft * 2 - padding * (cols - 1)) / cols;
        const brickH = 20;

        for (let c = 0; c < cols; c++) {
            for (let r = 0; r < rows; r++) {
                let active = true;
                if (lvl % 2 === 0 && (c + r) % 2 === 0) active = false;
                if (lvl > 2 && r > 2 && c > 2 && c < cols - 3) active = false;

                if (active) {
                    let type = 'normal';
                    let hp = 1;
                    if (Math.random() < 0.1 * lvl) { type = 'hard'; hp = 2; }
                    if (Math.random() < 0.05) type = 'explosive';

                    let color = `hsl(${c * 40 + r * 10}, 70%, 50%)`;
                    if (type === 'hard') color = '#94a3b8';
                    if (type === 'explosive') color = '#ef4444';

                    bricks.push({
                        x: offsetLeft + c * (brickW + padding),
                        y: offsetTop + r * (brickH + padding),
                        w: brickW,
                        h: brickH,
                        status: 1,
                        type,
                        hp,
                        color
                    });
                }
            }
        }
    }

    createLevel(level);

    function launchBall() {
        balls.forEach(b => {
            if (!b.active) {
                b.active = true;
                b.dx = 4 * (Math.random() > 0.5 ? 1 : -1);
                b.dy = -6;
            }
        });
    }

    context.on(document, 'keydown', (e) => {
        if (e.key === 'ArrowLeft') { leftPressed = true; mouseX = null; }
        if (e.key === 'ArrowRight') { rightPressed = true; mouseX = null; }
        if (e.code === 'Space') { e.preventDefault(); launchBall(); }
    });
    context.on(document, 'keyup', (e) => {
        if (e.key === 'ArrowLeft') leftPressed = false;
        if (e.key === 'ArrowRight') rightPressed = false;
    });
    context.on(canvas, 'pointermove', (e) => {
        if (e.pointerType === 'mouse' || e.buttons > 0 || e.pointerType === 'touch') {
            const { x } = context.getCanvasCoords(e);
            mouseX = x;
        }
    });
    context.on(canvas, 'pointerdown', (e) => {
        const { x } = context.getCanvasCoords(e);
        mouseX = x;
        launchBall();
    });

    context.setInterval(() => {
        if (shake > 0) shake *= 0.9;
        if (shake < 0.5) shake = 0;

        ctx.save();
        ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.4)';
        ctx.fillRect(-10, -10, canvas.width + 20, canvas.height + 20);

        if (mouseX !== null) {
            paddle.x = mouseX - paddle.w / 2;
        } else {
            if (leftPressed) paddle.x -= 7;
            if (rightPressed) paddle.x += 7;
        }
        paddle.x = Math.max(0, Math.min(canvas.width - paddle.w, paddle.x));

        ctx.shadowBlur = 20;
        ctx.shadowColor = paddle.color;
        ctx.fillStyle = paddle.color;
        ctx.fillRect(paddle.x, canvas.height - paddle.h - 10, paddle.w, paddle.h);
        ctx.shadowBlur = 0;

        for (let i = balls.length - 1; i >= 0; i--) {
            const b = balls[i];
            if (!b.active) {
                b.x = paddle.x + paddle.w / 2;
                b.y = canvas.height - paddle.h - 10 - b.r;
                ctx.beginPath();
                ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
                ctx.fillStyle = '#fff';
                ctx.fill();
                continue;
            }

            b.x += b.dx;
            b.y += b.dy;

            if (b.x + b.r > canvas.width || b.x - b.r < 0) {
                b.dx = -b.dx;
                playSound('hit');
            }
            if (b.y - b.r < 0) {
                b.dy = -b.dy;
                playSound('hit');
            } else if (b.y + b.r > canvas.height) {
                balls.splice(i, 1);
                combo = 0;
                continue;
            }

            if (
                b.y + b.r > canvas.height - paddle.h - 10 &&
                b.y - b.r < canvas.height - 10 &&
                b.x > paddle.x &&
                b.x < paddle.x + paddle.w
            ) {
                let hitPoint = b.x - (paddle.x + paddle.w / 2);
                hitPoint = hitPoint / (paddle.w / 2);
                const angle = hitPoint * (Math.PI / 3);
                let speed = Math.sqrt(b.dx * b.dx + b.dy * b.dy);
                speed = Math.min(15, speed * 1.02);

                b.dx = speed * Math.sin(angle);
                b.dy = -speed * Math.cos(angle);
                playSound('hit');
                shake = 3;
                combo = 0;
                context.createParticles(b.x, canvas.height - paddle.h - 10, paddle.color);
            }

            for (let j = 0; j < bricks.length; j++) {
                const br = bricks[j];
                if (br.status === 1 && b.x > br.x && b.x < br.x + br.w && b.y > br.y && b.y < br.y + br.h) {
                    if (b.type !== 'fire') b.dy = -b.dy;
                    br.hp--;
                    shake = 2;
                    playSound('brick');

                    if (br.hp <= 0) {
                        br.status = 0;
                        score += 10 * (combo + 1);
                        combo++;
                        context.createParticles(br.x + br.w / 2, br.y + br.h / 2, br.color);

                        if (br.type === 'explosive') {
                            bricks.forEach(nbr => {
                                if (nbr.status === 1 && Math.abs(nbr.x - br.x) <= br.w + 15 && Math.abs(nbr.y - br.y) <= br.h + 15) {
                                    nbr.hp = 0;
                                    nbr.status = 0;
                                    score += 10;
                                    context.createParticles(nbr.x + nbr.w / 2, nbr.y + nbr.h / 2, '#fca5a5');
                                }
                            });
                            shake = 10;
                        }

                        if (Math.random() < 0.15) {
                            const types = ['wide', 'multi', 'fire'];
                            powerUps.push({
                                x: br.x + br.w / 2,
                                y: br.y + br.h / 2,
                                type: types[Math.floor(Math.random() * types.length)],
                                dy: 3
                            });
                        }
                    } else {
                        context.createParticles(br.x + br.w / 2, br.y + br.h / 2, '#fff');
                    }
                    break;
                }
            }

            ctx.shadowBlur = b.type === 'fire' ? 20 : 10;
            ctx.shadowColor = b.type === 'fire' ? '#ef4444' : '#fff';
            ctx.fillStyle = b.type === 'fire' ? '#ef4444' : '#fff';
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }

        for (let i = powerUps.length - 1; i >= 0; i--) {
            const p = powerUps[i];
            p.y += p.dy;

            ctx.fillStyle = p.type === 'wide' ? '#22c55e' : p.type === 'multi' ? '#eab308' : '#ef4444';
            ctx.beginPath();
            ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(p.type[0].toUpperCase(), p.x, p.y + 4);

            if (p.y > canvas.height - paddle.h - 20 && p.y < canvas.height && p.x > paddle.x && p.x < paddle.x + paddle.w) {
                playSound('powerup');
                if (p.type === 'wide') {
                    paddle.w = Math.min(200, paddle.w + 40);
                    context.setTimeout(() => (paddle.w = 120), 10000);
                } else if (p.type === 'multi') {
                    const refBall = balls.find(b => b.active) || { x: paddle.x + paddle.w / 2, y: canvas.height - 40 };
                    balls.push({ x: refBall.x, y: refBall.y, dx: -3, dy: -5, r: 8, active: true, type: 'normal' });
                    balls.push({ x: refBall.x, y: refBall.y, dx: 3, dy: -5, r: 8, active: true, type: 'normal' });
                } else if (p.type === 'fire') {
                    balls.forEach(b => (b.type = 'fire'));
                    context.setTimeout(() => balls.forEach(b => (b.type = 'normal')), 5000);
                }
                powerUps.splice(i, 1);
            } else if (p.y > canvas.height) {
                powerUps.splice(i, 1);
            }
        }

        let activeBricks = 0;
        bricks.forEach(b => {
            if (b.status === 1) {
                activeBricks++;
                ctx.shadowBlur = 10;
                ctx.shadowColor = b.color;
                ctx.fillStyle = b.color;
                ctx.fillRect(b.x, b.y, b.w, b.h);
                ctx.fillStyle = 'rgba(255,255,255,0.2)';
                ctx.fillRect(b.x, b.y, b.w, b.h / 2);
                if (b.type === 'hard') {
                    ctx.strokeStyle = '#fff';
                    ctx.lineWidth = 2;
                    ctx.strokeRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4);
                }
                ctx.shadowBlur = 0;
            }
        });

        context.drawParticles();
        ctx.restore();

        if (scoreEl) scoreEl.innerText = `Score: ${score} | Lives: ${lives} | Level: ${level}`;

        if (activeBricks === 0) {
            level++;
            balls.forEach(b => { b.active = false; b.dx = 0; b.dy = 0; });
            balls = [balls[0]];
            createLevel(level);
            playSound('powerup');
        }

        if (balls.length === 0) {
            lives--;
            if (lives > 0) {
                balls.push({ x: canvas.width / 2, y: canvas.height - 40, dx: 0, dy: 0, r: 8, active: false, type: 'normal' });
            } else {
                context.endGame(score);
            }
        }
    }, 20);
}

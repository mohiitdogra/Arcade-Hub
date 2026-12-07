import { playTone } from '../../core/audio.js';

export default function startPlatformerGame(context) {
    const { canvas, ctx } = context;
    const gravity = 0.6;
    const friction = 0.8;
    const jumpStrength = 14;

    const player = {
        x: 100, y: 100, w: 30, h: 30,
        vx: 0, vy: 0,
        grounded: false,
        facingRight: true
    };

    let cameraX = 0;
    let score = 0;
    let levelWidth = 0;

    const blocks = [];
    const enemies = [];
    const coins = [];
    const decorations = [];
    let flag = null;

    const keys = {};
    context.on(document, 'keydown', (e) => {
        keys[e.code] = true;
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(e.code)) e.preventDefault();
    });
    context.on(document, 'keyup', (e) => {
        keys[e.code] = false;
    });

    const playSound = (type) => {
        if (type === 'jump') playTone({ freq: 150, endFreq: 300, duration: 0.1, type: 'square', volume: 0.1 });
        else if (type === 'coin') playTone({ freq: 1200, endFreq: 1600, duration: 0.2, type: 'sine', volume: 0.1 });
        else if (type === 'stomp') playTone({ freq: 200, endFreq: 50, duration: 0.1, type: 'sawtooth', volume: 0.1 });
        else if (type === 'die') playTone({ freq: 300, endFreq: 100, duration: 0.5, type: 'triangle', volume: 0.2 });
    };

    function initLevel() {
        let x = 0;
        const groundY = canvas.height - 50;

        for (let i = 0; i < 10; i++) {
            blocks.push({ x, y: groundY, w: 50, h: 50, type: 'ground' });
            x += 50;
        }

        for (let i = 0; i < 40; i++) {
            const type = Math.random();
            if (type < 0.2) {
                x += 100 + Math.random() * 50;
            } else if (type < 0.4) {
                const h = 100 + Math.random() * 100;
                blocks.push({ x, y: groundY - h, w: 150, h: 20, type: 'brick' });
                if (Math.random() < 0.5) {
                    coins.push({ x: x + 50, y: groundY - h - 40 });
                    coins.push({ x: x + 100, y: groundY - h - 40 });
                }
                if (Math.random() < 0.3) {
                    enemies.push({ x: x + 20, y: groundY - 40, w: 30, h: 30, vx: -2, type: 'goomba' });
                }
                blocks.push({ x, y: groundY, w: 150, h: 50, type: 'ground' });
                x += 150;
            } else if (type < 0.6) {
                const h = 60 + Math.random() * 60;
                blocks.push({ x, y: groundY - h, w: 60, h: h + 50, type: 'pipe' });
                blocks.push({ x, y: groundY, w: 60, h: 50, type: 'ground' });
                x += 60;
            } else {
                const len = 200 + Math.random() * 300;
                blocks.push({ x, y: groundY, w: len, h: 50, type: 'ground' });
                if (Math.random() < 0.7) {
                    enemies.push({ x: x + len / 2, y: groundY - 40, w: 30, h: 30, vx: -2, type: 'goomba' });
                }
                if (Math.random() < 0.5) {
                    blocks.push({ x: x + 50, y: groundY - 120, w: 40, h: 40, type: 'qblock' });
                    coins.push({ x: x + 50, y: groundY - 120 });
                }
                x += len;
            }
        }

        x += 100;
        for (let i = 0; i < 10; i++) {
            blocks.push({ x, y: groundY, w: 50, h: 50, type: 'ground' });
            if (i === 5) flag = { x: x + 25, y: groundY - 300, w: 5, h: 300 };
            x += 50;
        }

        for (let i = 0; i < 50; i++) {
            decorations.push({
                x: Math.random() * x,
                y: Math.random() * (canvas.height / 2),
                w: 60 + Math.random() * 60,
                h: 30 + Math.random() * 20,
                type: 'cloud'
            });
        }
        levelWidth = x;
    }

    initLevel();
    context.setScore(0);

    context.setInterval(() => {
        if (keys.ArrowLeft) { player.vx -= 1; player.facingRight = false; }
        if (keys.ArrowRight) { player.vx += 1; player.facingRight = true; }
        if ((keys.Space || keys.ArrowUp) && player.grounded) {
            player.vy = -jumpStrength;
            player.grounded = false;
            playSound('jump');
        }

        player.vx *= friction;
        player.vy += gravity;

        player.x += player.vx;
        blocks.forEach(b => {
            if (player.x < b.x + b.w && player.x + player.w > b.x && player.y < b.y + b.h && player.y + player.h > b.y) {
                if (player.vx > 0) player.x = b.x - player.w;
                else if (player.vx < 0) player.x = b.x + b.w;
                player.vx = 0;
            }
        });

        player.y += player.vy;
        player.grounded = false;
        blocks.forEach(b => {
            if (player.x < b.x + b.w && player.x + player.w > b.x && player.y < b.y + b.h && player.y + player.h > b.y) {
                if (player.vy > 0) {
                    player.y = b.y - player.h;
                    player.grounded = true;
                    player.vy = 0;
                } else if (player.vy < 0) {
                    player.y = b.y + b.h;
                    player.vy = 0;
                    if (b.type === 'qblock') {
                        score += 10;
                        context.setScore(score);
                        playSound('coin');
                        context.createParticles(b.x + b.w / 2, b.y + b.h / 2, '#fbbf24');
                        b.type = 'empty';
                    }
                }
            }
        });

        let targetCamX = player.x - canvas.width / 3;
        targetCamX = Math.max(0, Math.min(targetCamX, levelWidth - canvas.width));
        cameraX += (targetCamX - cameraX) * 0.1;

        if (player.y > canvas.height) {
            context.endGame(score);
            return;
        }

        for (let i = enemies.length - 1; i >= 0; i--) {
            const e = enemies[i];
            e.x += e.vx;
            let onGround = false;
            blocks.forEach(b => {
                if (e.x < b.x + b.w && e.x + e.w > b.x && e.y < b.y + b.h && e.y + e.h > b.y) e.vx *= -1;
                if (e.x + e.w / 2 > b.x && e.x + e.w / 2 < b.x + b.w && Math.abs((e.y + e.h) - b.y) < 5) onGround = true;
            });
            if (!onGround) e.vx *= -1;

            if (player.x < e.x + e.w && player.x + player.w > e.x && player.y < e.y + e.h && player.y + player.h > e.y) {
                if (player.vy > 0 && player.y + player.h < e.y + e.h / 2 + 10) {
                    enemies.splice(i, 1);
                    player.vy = -8;
                    score += 100;
                    context.setScore(score);
                    playSound('stomp');
                    context.createParticles(e.x + e.w / 2, e.y + e.h / 2, '#7f1d1d');
                } else {
                    playSound('die');
                    context.endGame(score);
                    return;
                }
            }
        }

        for (let i = coins.length - 1; i >= 0; i--) {
            const c = coins[i];
            if (player.x < c.x + 20 && player.x + player.w > c.x && player.y < c.y + 20 && player.y + player.h > c.y) {
                coins.splice(i, 1);
                score += 50;
                playSound('coin');
                context.setScore(score);
            }
        }

        if (flag && player.x > flag.x) {
            score += 1000;
            context.endGame(score, true);
            return;
        }

        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.save();
        ctx.translate(-cameraX, 0);

        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        decorations.forEach(d => {
            ctx.beginPath(); ctx.arc(d.x, d.y, d.w / 2, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y - 10, d.w / 3, 0, Math.PI * 2); ctx.fill();
        });

        blocks.forEach(b => {
            if (b.x + b.w < cameraX || b.x > cameraX + canvas.width) return;
            if (b.type === 'ground') ctx.fillStyle = '#22c55e';
            else if (b.type === 'brick') ctx.fillStyle = '#b45309';
            else if (b.type === 'pipe') ctx.fillStyle = '#15803d';
            else if (b.type === 'qblock') ctx.fillStyle = '#fbbf24';
            else if (b.type === 'empty') ctx.fillStyle = '#78350f';

            ctx.fillRect(b.x, b.y, b.w, b.h);
            ctx.strokeStyle = 'rgba(0,0,0,0.1)';
            ctx.lineWidth = 2;
            ctx.strokeRect(b.x, b.y, b.w, b.h);

            if (b.type === 'qblock') {
                ctx.fillStyle = '#000';
                ctx.font = '20px Arial';
                ctx.fillText('?', b.x + 10, b.y + 28);
            }
        });

        if (flag) {
            ctx.fillStyle = '#fff';
            ctx.fillRect(flag.x, flag.y, flag.w, flag.h);
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.moveTo(flag.x + flag.w, flag.y);
            ctx.lineTo(flag.x + 40, flag.y + 15);
            ctx.lineTo(flag.x + flag.w, flag.y + 30);
            ctx.fill();
        }

        ctx.fillStyle = '#fbbf24';
        coins.forEach(c => {
            ctx.beginPath();
            ctx.arc(c.x + 10, c.y + 10, 8, 0, Math.PI * 2);
            ctx.fill();
        });

        enemies.forEach(e => {
            ctx.fillStyle = '#7f1d1d';
            ctx.fillRect(e.x, e.y, e.w, e.h);
            ctx.fillStyle = '#fff';
            ctx.fillRect(e.x + 5, e.y + 5, 8, 8);
            ctx.fillRect(e.x + 18, e.y + 5, 8, 8);
            ctx.fillStyle = '#000';
            ctx.fillRect(e.x + 7, e.y + 7, 3, 3);
            ctx.fillRect(e.x + 20, e.y + 7, 3, 3);
        });

        ctx.fillStyle = '#ef4444';
        ctx.fillRect(player.x, player.y, player.w, player.h);
        ctx.fillStyle = '#b91c1c';
        if (player.facingRight) ctx.fillRect(player.x + 15, player.y, 20, 5);
        else ctx.fillRect(player.x - 5, player.y, 20, 5);
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(player.x + 5, player.y + 20, 20, 10);

        context.drawParticles();
        ctx.restore();
    }, 20);
}

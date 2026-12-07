import { playTone } from '../../core/audio.js';

export default function startDoodleGame(context) {
    const { canvas, ctx } = context;
    const player = {
        x: canvas.width / 2,
        y: canvas.height / 2,
        w: 40,
        h: 40,
        vx: 0,
        vy: 0,
        dir: 1,
        state: 'normal'
    };

    let platforms = [];
    const bullets = [];
    const monsters = [];
    let blackHoles = [];
    let score = 0;
    const gravity = 0.4;
    let isGameOver = false;
    let jetpackFuel = 0;

    const keys = {};

    const playSound = (type) => {
        if (type === 'jump') playTone({ freq: 300, endFreq: 600, duration: 0.1, type: 'sine', volume: 0.1 });
        else if (type === 'shoot') playTone({ freq: 800, endFreq: 200, duration: 0.1, type: 'square', volume: 0.05 });
        else if (type === 'jetpack') playTone({ freq: 100, duration: 0.1, type: 'sawtooth', volume: 0.05 });
        else if (type === 'break') playTone({ freq: 200, endFreq: 50, duration: 0.2, type: 'sawtooth', volume: 0.1 });
    };

    function shoot() {
        bullets.push({ x: player.x + player.w / 2, y: player.y, vx: 0, vy: -15 });
        playSound('shoot');
    }

    context.on(document, 'keydown', (e) => {
        keys[e.code] = true;
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(e.code)) e.preventDefault();
        if ((e.code === 'Space' || e.code === 'ArrowUp') && !isGameOver) shoot();
    });
    context.on(document, 'keyup', (e) => {
        keys[e.code] = false;
    });

    context.on(canvas, 'pointermove', (e) => {
        if (e.buttons > 0 || e.pointerType === 'touch') {
            const { x } = context.getCanvasCoords(e);
            const targetX = x - player.w / 2;
            player.dir = targetX >= player.x ? 1 : -1;
            player.x = targetX;
        }
    });

    for (let i = 0; i < 10; i++) {
        platforms.push({ x: Math.random() * (canvas.width - 60), y: canvas.height - i * 80, w: 60, h: 15, type: 'normal' });
    }
    platforms[0].x = canvas.width / 2 - 30;
    platforms[0].y = canvas.height - 50;

    context.setInterval(() => {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (keys.ArrowLeft) { player.vx -= 1; player.dir = -1; }
        if (keys.ArrowRight) { player.vx += 1; player.dir = 1; }
        player.vx *= 0.9;
        player.x += player.vx;

        if (player.x < -player.w) player.x = canvas.width;
        if (player.x > canvas.width) player.x = -player.w;

        if (player.state === 'jetpack') {
            player.vy -= 1.5;
            jetpackFuel--;
            playSound('jetpack');
            context.createParticles(player.x + player.w / 2, player.y + player.h, '#f87171');
            if (jetpackFuel <= 0) player.state = 'normal';
        } else {
            player.vy += gravity;
        }
        player.y += player.vy;

        if (player.y < canvas.height / 2) {
            const diff = canvas.height / 2 - player.y;
            player.y = canvas.height / 2;
            score += Math.floor(diff);
            context.setScore(score);

            platforms.forEach(p => (p.y += diff));
            monsters.forEach(m => (m.y += diff));
            bullets.forEach(b => (b.y += diff));
            blackHoles.forEach(bh => (bh.y += diff));
        }

        platforms = platforms.filter(p => p.y < canvas.height + 50);

        while (platforms.length < 12) {
            const lastY = Math.min(...platforms.map(p => p.y));
            let type = 'normal';
            const r = Math.random();
            if (r < 0.2) type = 'moving';
            else if (r < 0.3) type = 'breakable';
            else if (r < 0.35) type = 'spring';
            else if (r < 0.38) type = 'jetpack';

            platforms.push({
                x: Math.random() * (canvas.width - 60),
                y: lastY - (60 + Math.random() * 40),
                w: 60,
                h: 15,
                type,
                dx: type === 'moving' ? (Math.random() < 0.5 ? 2 : -2) : 0
            });

            if (Math.random() < 0.05) {
                monsters.push({
                    x: Math.random() * (canvas.width - 40),
                    y: lastY - (100 + Math.random() * 50),
                    w: 40,
                    h: 40,
                    vx: Math.random() < 0.5 ? 1 : -1
                });
            }

            if (Math.random() < 0.01) {
                blackHoles.push({
                    x: Math.random() * (canvas.width - 50),
                    y: lastY - (200 + Math.random() * 100),
                    angle: 0
                });
            }
        }

        platforms.forEach(p => {
            if (p.type === 'moving') {
                p.x += p.dx;
                if (p.x < 0 || p.x + p.w > canvas.width) p.dx *= -1;
            }

            if (
                player.vy > 0 &&
                player.x + player.w * 0.8 > p.x &&
                player.x + player.w * 0.2 < p.x + p.w &&
                player.y + player.h > p.y &&
                player.y + player.h < p.y + p.h + player.vy + 5
            ) {
                if (p.type === 'breakable') {
                    p.y = canvas.height + 100;
                    playSound('break');
                    context.createParticles(p.x + p.w / 2, p.y, '#78350f');
                    player.vy = -5;
                } else {
                    player.vy = -12;
                    playSound('jump');
                    context.createParticles(player.x + player.w / 2, player.y + player.h, '#38bdf8');
                    if (p.type === 'spring') {
                        player.vy = -20;
                        context.createParticles(p.x + p.w / 2, p.y, '#fbbf24');
                    }
                    if (p.type === 'jetpack') {
                        player.state = 'jetpack';
                        jetpackFuel = 100;
                        p.type = 'normal';
                    }
                }
            }

            ctx.shadowBlur = 10;
            if (p.type === 'normal' || p.type === 'spring' || p.type === 'jetpack') { ctx.fillStyle = '#22c55e'; ctx.shadowColor = '#22c55e'; }
            else if (p.type === 'moving') { ctx.fillStyle = '#38bdf8'; ctx.shadowColor = '#38bdf8'; }
            else if (p.type === 'breakable') { ctx.fillStyle = '#78350f'; ctx.shadowColor = '#78350f'; }

            ctx.fillRect(p.x, p.y, p.w, p.h);
            if (p.type === 'spring') { ctx.fillStyle = '#fbbf24'; ctx.fillRect(p.x + 20, p.y - 10, 20, 10); }
            if (p.type === 'jetpack') { ctx.fillStyle = '#ef4444'; ctx.fillRect(p.x + 20, p.y - 20, 20, 20); }
            ctx.shadowBlur = 0;
        });

        for (let i = monsters.length - 1; i >= 0; i--) {
            const m = monsters[i];
            m.x += m.vx;
            if (m.x < 0 || m.x + m.w > canvas.width) m.vx *= -1;

            ctx.shadowBlur = 15;
            ctx.shadowColor = '#ef4444';
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(m.x, m.y, m.w, m.h);
            ctx.fillStyle = '#fff';
            ctx.fillRect(m.x + 5, m.y + 10, 10, 10);
            ctx.fillRect(m.x + 25, m.y + 10, 10, 10);
            ctx.shadowBlur = 0;

            if (player.x < m.x + m.w && player.x + player.w > m.x && player.y < m.y + m.h && player.y + player.h > m.y) {
                if (player.vy > 0 && player.y + player.h < m.y + 20) {
                    monsters.splice(i, 1);
                    player.vy = -12;
                    playSound('break');
                    context.createParticles(m.x + m.w / 2, m.y + m.h / 2, '#ef4444');
                } else if (player.state !== 'jetpack') {
                    isGameOver = true;
                    context.endGame(score);
                    return;
                }
            }
        }

        for (let i = blackHoles.length - 1; i >= 0; i--) {
            const bh = blackHoles[i];
            bh.angle += 0.1;

            ctx.save();
            ctx.translate(bh.x, bh.y);
            ctx.rotate(bh.angle);
            const grad = ctx.createRadialGradient(0, 0, 5, 0, 0, 40);
            grad.addColorStop(0, '#000');
            grad.addColorStop(0.4, '#7c3aed');
            grad.addColorStop(1, 'transparent');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(0, 0, 40, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(0, 0, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(0, 0, 10, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();

            const dx = bh.x - (player.x + player.w / 2);
            const dy = bh.y - (player.y + player.h / 2);
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 150) {
                const force = 200 / (dist * dist + 1);
                player.vx += dx * force;
                player.vy += dy * force;
                if (Math.random() < 0.2) context.createParticles(player.x + player.w / 2, player.y + player.h / 2, '#a78bfa');
            }
            if (dist < 20) {
                isGameOver = true;
                context.endGame(score);
                return;
            }
        }
        blackHoles = blackHoles.filter(bh => bh.y < canvas.height + 100);

        for (let i = bullets.length - 1; i >= 0; i--) {
            const b = bullets[i];
            b.y += b.vy;
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(b.x - 2, b.y, 4, 10);

            let hit = false;
            for (let mi = monsters.length - 1; mi >= 0; mi--) {
                const m = monsters[mi];
                if (b.x > m.x && b.x < m.x + m.w && b.y > m.y && b.y < m.y + m.h) {
                    monsters.splice(mi, 1);
                    hit = true;
                    context.createParticles(m.x + m.w / 2, m.y + m.h / 2, '#ef4444');
                    playSound('break');
                    break;
                }
            }
            if (hit || b.y < -50) bullets.splice(i, 1);
        }

        ctx.save();
        ctx.translate(player.x + player.w / 2, player.y + player.h / 2);
        if (player.dir === -1) ctx.scale(-1, 1);
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#00f3ff';
        ctx.fillStyle = '#00f3ff';
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(8, -5, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(15, -5, 3, 0, Math.PI * 2);
        ctx.fill();
        if (player.state === 'jetpack') {
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(-25, -10, 10, 25);
        }
        ctx.restore();
        ctx.shadowBlur = 0;

        context.drawParticles();

        if (player.y > canvas.height + 50) {
            isGameOver = true;
            context.endGame(score);
        }
    }, 20);
}

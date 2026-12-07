import { playTone } from '../../core/audio.js';

export default function startDodgeGame(context) {
    const { canvas, ctx } = context;
    const player = { x: canvas.width / 2, y: canvas.height - 80, w: 30, h: 40, dx: 0, speed: 6, tilt: 0, shielded: false };
    let enemies = [];
    const powerUps = [];
    let score = 0;
    let gameSpeed = 1;
    let shake = 0;
    let leftPressed = false;
    let rightPressed = false;

    context.setScore(0);

    const playSound = (type) => {
        if (type === 'powerup') playTone({ freq: 600, endFreq: 1200, duration: 0.2, type: 'sine', volume: 0.1 });
        else if (type === 'explode') playTone({ freq: 100, endFreq: 20, duration: 0.4, type: 'sawtooth', volume: 0.2 });
    };

    context.on(document, 'keydown', (e) => {
        if (e.key === 'ArrowLeft') leftPressed = true;
        if (e.key === 'ArrowRight') rightPressed = true;
    });
    context.on(document, 'keyup', (e) => {
        if (e.key === 'ArrowLeft') leftPressed = false;
        if (e.key === 'ArrowRight') rightPressed = false;
    });

    context.on(canvas, 'pointermove', (e) => {
        if (e.buttons > 0 || e.pointerType === 'touch') {
            const { x } = context.getCanvasCoords(e);
            const prevX = player.x;
            player.x = Math.max(0, Math.min(canvas.width - player.w, x - player.w / 2));
            player.tilt = Math.max(-0.3, Math.min(0.3, (player.x - prevX) * 0.04));
        }
    });

    context.setInterval(() => {
        if (shake > 0) shake *= 0.9;
        if (shake < 0.5) shake = 0;

        ctx.save();
        ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.5)';
        ctx.fillRect(-10, -10, canvas.width + 20, canvas.height + 20);

        if (leftPressed) { player.dx = -player.speed; player.tilt = -0.3; }
        else if (rightPressed) { player.dx = player.speed; player.tilt = 0.3; }
        else { player.dx *= 0.8; player.tilt *= 0.8; }

        player.x += player.dx;
        player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));

        ctx.save();
        ctx.translate(player.x + player.w / 2, player.y + player.h / 2);
        ctx.rotate(player.tilt);

        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(-5, 15);
        ctx.lineTo(0, 15 + Math.random() * 20);
        ctx.lineTo(5, 15);
        ctx.fill();

        ctx.shadowBlur = 15;
        ctx.shadowColor = player.shielded ? '#22c55e' : '#38bdf8';
        ctx.fillStyle = player.shielded ? '#22c55e' : '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(0, -20);
        ctx.lineTo(15, 20);
        ctx.lineTo(0, 15);
        ctx.lineTo(-15, 20);
        ctx.closePath();
        ctx.fill();

        if (player.shielded) {
            ctx.strokeStyle = '#22c55e';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, 30, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();
        ctx.shadowBlur = 0;

        if (Math.random() < 0.05 + score * 0.0005) {
            const type = Math.random();
            enemies.push({
                x: Math.random() * canvas.width,
                y: -30,
                s: (Math.random() * 3 + 2) * gameSpeed,
                r: Math.random() * 15 + 10,
                rot: 0,
                vRot: (Math.random() - 0.5) * 0.2,
                type: type > 0.9 ? 'homing' : 'normal'
            });
        }

        if (Math.random() < 0.002) {
            powerUps.push({ x: Math.random() * canvas.width, y: -20, type: Math.random() > 0.5 ? 'shield' : 'nuke' });
        }

        for (let i = enemies.length - 1; i >= 0; i--) {
            const e = enemies[i];
            e.y += e.s;
            e.rot += e.vRot;

            if (e.type === 'homing') {
                if (e.x < player.x) e.x += 1;
                else e.x -= 1;
                ctx.fillStyle = '#a855f7';
                ctx.shadowColor = '#a855f7';
            } else {
                ctx.fillStyle = '#f87171';
                ctx.shadowColor = '#f87171';
            }

            ctx.save();
            ctx.translate(e.x, e.y);
            ctx.rotate(e.rot);
            ctx.shadowBlur = 10;
            ctx.beginPath();
            for (let j = 0; j < 6; j++) {
                const angle = (j / 6) * Math.PI * 2;
                const r = e.r * (0.8 + Math.random() * 0.4);
                ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
            }
            ctx.fill();
            ctx.restore();
            ctx.shadowBlur = 0;

            if (e.y > canvas.height) {
                enemies.splice(i, 1);
                score++;
                if (score % 20 === 0) gameSpeed += 0.1;
                context.setScore(score);
                continue;
            }

            const dist = Math.hypot(e.x - (player.x + player.w / 2), e.y - (player.y + player.h / 2));
            if (dist < e.r + 15) {
                if (player.shielded) {
                    player.shielded = false;
                    enemies.splice(i, 1);
                    context.createParticles(e.x, e.y, '#f87171');
                    playSound('explode');
                    shake = 10;
                } else {
                    playSound('explode');
                    context.createParticles(player.x, player.y, '#38bdf8');
                    ctx.restore();
                    context.endGame(score);
                    return;
                }
            }
        }

        for (let i = powerUps.length - 1; i >= 0; i--) {
            const p = powerUps[i];
            p.y += 3;
            ctx.fillStyle = p.type === 'shield' ? '#22c55e' : '#eab308';
            ctx.beginPath();
            ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(p.type === 'shield' ? 'S' : 'N', p.x, p.y + 4);

            if (Math.hypot(p.x - (player.x + player.w / 2), p.y - (player.y + player.h / 2)) < 25) {
                playSound('powerup');
                if (p.type === 'shield') player.shielded = true;
                if (p.type === 'nuke') {
                    enemies.forEach(e => context.createParticles(e.x, e.y, '#f87171'));
                    score += enemies.length * 5;
                    enemies = [];
                    shake = 20;
                    playSound('explode');
                }
                powerUps.splice(i, 1);
            } else if (p.y > canvas.height) {
                powerUps.splice(i, 1);
            }
        }

        context.drawParticles();
        ctx.restore();
    }, 20);
}

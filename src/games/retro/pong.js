import { playTone } from '../../core/audio.js';

export default function startPongGame(context) {
    const { canvas, ctx } = context;
    let paddleH = 80;
    const paddleW = 15;
    const originalPaddleH = 80;
    let p1Y = canvas.height / 2 - paddleH / 2;
    let aiY = canvas.height / 2 - paddleH / 2;
    const aiSpeed = 5;
    const balls = [{ x: canvas.width / 2, y: canvas.height / 2, dx: 5, dy: (Math.random() - 0.5) * 6, s: 10, isReal: true, isFireball: false, trail: [], color: '#fff' }];
    let score = 0;
    let upPressed = false;
    let downPressed = false;
    const powerUps = [];
    let paddleTimer = 0;
    let paddleBlink = false;
    let shake = 0;
    let aiError = 0;

    context.setScore(0);

    context.on(document, 'keydown', (e) => {
        if (e.key === 'ArrowUp') { upPressed = true; e.preventDefault(); }
        if (e.key === 'ArrowDown') { downPressed = true; e.preventDefault(); }
    });

    context.on(document, 'keyup', (e) => {
        if (e.key === 'ArrowUp') upPressed = false;
        if (e.key === 'ArrowDown') downPressed = false;
    });

    context.on(canvas, 'pointermove', (e) => {
        if (e.buttons > 0 || e.pointerType === 'touch') {
            const { y } = context.getCanvasCoords(e);
            p1Y = Math.max(0, Math.min(canvas.height - paddleH, y - paddleH / 2));
        }
    });

    const playHitSound = (freq) => {
        playTone({ freq, endFreq: freq / 2, duration: 0.1, type: 'triangle', volume: 0.1 });
    };

    context.setInterval(() => {
        if (shake > 0) shake *= 0.9;
        if (shake < 0.5) shake = 0;

        if (upPressed) p1Y -= 8;
        if (downPressed) p1Y += 8;
        p1Y = Math.max(0, Math.min(canvas.height - paddleH, p1Y));

        if (Math.random() < 0.003) {
            powerUps.push({
                x: Math.random() * (canvas.width - 300) + 150,
                y: Math.random() * (canvas.height - 100) + 50,
                type: ['fireball', 'fakeball', 'long', 'short'][Math.floor(Math.random() * 4)],
                r: 15,
                angle: 0
            });
        }

        if (paddleTimer > 0) {
            paddleTimer -= 20;
            if (paddleTimer < 2000) paddleBlink = true;
            if (paddleTimer <= 0) {
                paddleH = originalPaddleH;
                paddleBlink = false;
            }
        }

        ctx.save();
        ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

        ctx.fillStyle = 'rgba(5, 11, 20, 0.4)';
        ctx.fillRect(-10, -10, canvas.width + 20, canvas.height + 20);

        ctx.strokeStyle = 'rgba(0, 243, 255, 0.1)';
        ctx.lineWidth = 4;
        ctx.setLineDash([20, 20]);
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, 0);
        ctx.lineTo(canvas.width / 2, canvas.height);
        ctx.stroke();
        ctx.setLineDash([]);

        powerUps.forEach(p => {
            p.angle += 0.05;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle);
            ctx.beginPath();
            for (let j = 0; j < 5; j++) {
                ctx.lineTo(Math.cos(j * Math.PI * 0.4) * p.r, Math.sin(j * Math.PI * 0.4) * p.r);
                ctx.lineTo(Math.cos(j * Math.PI * 0.4 + Math.PI * 0.2) * (p.r / 2), Math.sin(j * Math.PI * 0.4 + Math.PI * 0.2) * (p.r / 2));
            }
            ctx.closePath();

            if (p.type === 'fireball') { ctx.fillStyle = '#ef4444'; ctx.shadowColor = '#ef4444'; }
            else if (p.type === 'fakeball') { ctx.fillStyle = '#94a3b8'; ctx.shadowColor = '#94a3b8'; }
            else if (p.type === 'long') { ctx.fillStyle = '#22c55e'; ctx.shadowColor = '#22c55e'; }
            else if (p.type === 'short') { ctx.fillStyle = '#eab308'; ctx.shadowColor = '#eab308'; }

            ctx.shadowBlur = 15;
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.restore();

            ctx.fillStyle = '#fff';
            ctx.font = 'bold 12px "Orbitron"';
            ctx.textAlign = 'center';
            ctx.fillText(p.type === 'fakeball' ? '?' : p.type[0].toUpperCase(), p.x, p.y + 40);
        });

        for (let i = balls.length - 1; i >= 0; i--) {
            const b = balls[i];
            b.trail.push({ x: b.x, y: b.y });
            if (b.trail.length > 10) b.trail.shift();

            if (Math.abs(b.dx) < 18 && !b.isFireball) {
                b.dx *= 1.0005;
                b.dy *= 1.0005;
            }

            b.x += b.dx;
            b.y += b.dy;

            if (b.y <= b.s || b.y >= canvas.height - b.s) {
                b.dy *= -1;
                playHitSound(200);
                shake = 5;
                context.createParticles(b.x, b.y, b.color);
            }

            if (b.dx < 0 && b.x - b.s < paddleW && b.y > p1Y && b.y < p1Y + paddleH) {
                b.dx = Math.abs(b.dx);
                const hitPoint = b.y - (p1Y + paddleH / 2);
                b.dy = hitPoint * 0.3;
                b.x = paddleW + b.s + 1;
                score += 10;
                context.setScore(score);
                playHitSound(400);
                shake = 8;
                context.createParticles(b.x, b.y, '#00f3ff');
                b.dx *= 1.05;
                aiError = (Math.random() - 0.5) * 120;
            }

            if (b.dx > 0 && b.x + b.s > canvas.width - paddleW && b.y > aiY && b.y < aiY + paddleH) {
                b.dx = -Math.abs(b.dx);
                const hitPoint = b.y - (aiY + paddleH / 2);
                b.dy = hitPoint * 0.3;
                b.x = canvas.width - paddleW - b.s - 1;
                playHitSound(300);
                context.createParticles(b.x, b.y, '#bc13fe');
            }

            for (let j = powerUps.length - 1; j >= 0; j--) {
                const p = powerUps[j];
                const dist = Math.hypot(b.x - p.x, b.y - p.y);
                if (dist < p.r + b.s) {
                    playHitSound(600);
                    context.createParticles(p.x, p.y, '#fff');
                    if (p.type === 'fireball') {
                        b.isFireball = true;
                        b.color = '#ef4444';
                        b.dx *= 1.5;
                        b.dy *= 1.5;
                        context.setTimeout(() => {
                            if (b) { b.isFireball = false; b.color = '#fff'; b.dx /= 1.5; b.dy /= 1.5; }
                        }, 5000);
                    } else if (p.type === 'fakeball') {
                        for (let k = 0; k < 2; k++) {
                            balls.push({
                                x: b.x,
                                y: b.y,
                                dx: b.dx * (0.8 + Math.random() * 0.4),
                                dy: b.dy + (Math.random() * 4 - 2),
                                s: b.s,
                                isReal: false,
                                isFireball: false,
                                trail: [],
                                color: '#94a3b8'
                            });
                        }
                    } else if (p.type === 'long') {
                        paddleH = originalPaddleH * 1.5;
                        paddleTimer = 10000;
                    } else if (p.type === 'short') {
                        paddleH = originalPaddleH * 0.5;
                        paddleTimer = 10000;
                    }
                    powerUps.splice(j, 1);
                }
            }

            if (b.x < -50) {
                if (b.isReal) {
                    ctx.restore();
                    context.endGame(score);
                    return;
                }
                balls.splice(i, 1);
                continue;
            }

            if (b.x > canvas.width + 50) {
                if (b.isReal) {
                    b.x = canvas.width / 2;
                    b.y = canvas.height / 2;
                    b.dx = -6;
                    b.dy = (Math.random() - 0.5) * 6;
                    b.isFireball = false;
                    b.color = '#fff';
                    score += 100;
                    context.setScore(score);
                    playHitSound(800);
                    shake = 15;
                } else {
                    balls.splice(i, 1);
                    continue;
                }
            }

            ctx.beginPath();
            for (let k = 0; k < b.trail.length; k++) ctx.lineTo(b.trail[k].x, b.trail[k].y);
            ctx.strokeStyle = b.color;
            ctx.lineWidth = b.s;
            ctx.lineCap = 'round';
            ctx.globalAlpha = 0.3;
            ctx.stroke();
            ctx.globalAlpha = 1.0;

            ctx.shadowBlur = b.isFireball ? 30 : 15;
            ctx.shadowColor = b.color;
            ctx.fillStyle = b.color;
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.s, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }

        const targetBall = balls.find(b => b.isReal && b.dx > 0) || balls[0];
        let targetY = canvas.height / 2;

        if (targetBall && targetBall.dx > 0) {
            const timeToHit = (canvas.width - paddleW - targetBall.x) / targetBall.dx;
            let predictedY = targetBall.y + targetBall.dy * timeToHit;
            while (predictedY < 0 || predictedY > canvas.height) {
                if (predictedY < 0) predictedY = -predictedY;
                if (predictedY > canvas.height) predictedY = 2 * canvas.height - predictedY;
            }
            targetY = predictedY - paddleH / 2 + aiError;
        }

        const dy = targetY - aiY;
        if (Math.abs(dy) > aiSpeed) aiY += Math.sign(dy) * (aiSpeed + score / 500);
        else aiY = targetY;
        aiY = Math.max(0, Math.min(canvas.height - paddleH, aiY));

        ctx.shadowBlur = 20;
        ctx.shadowColor = '#00f3ff';
        ctx.fillStyle = paddleBlink && Math.floor(Date.now() / 100) % 2 === 0 ? '#ef4444' : '#00f3ff';
        ctx.fillRect(0, p1Y, paddleW, paddleH);

        ctx.shadowColor = '#bc13fe';
        ctx.fillStyle = '#bc13fe';
        ctx.fillRect(canvas.width - paddleW, aiY, paddleW, paddleH);

        ctx.shadowBlur = 0;
        context.drawParticles();
        ctx.restore();
    }, 30);
}

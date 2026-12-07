import { playTone } from '../../core/audio.js';

export default function startFlappyGame(context) {
    const { canvas, ctx } = context;
    const bird = {
        x: 80,
        y: canvas.height / 2,
        w: 30,
        h: 30,
        dy: 0,
        gravity: 0.6,
        jump: -8,
        rotation: 0,
        trail: [],
        color: '#fbbf24'
    };
    const pipes = [];
    let score = 0;
    let frame = 0;
    let gameSpeed = 3;
    let isGameOver = false;
    let shake = 0;
    let bgOffset = 0;
    const thrusterParticles = [];

    context.setScore(0);

    const playSound = (type) => {
        if (type === 'jump') playTone({ freq: 300, endFreq: 500, duration: 0.1, type: 'sine', volume: 0.1 });
        else if (type === 'score') playTone({ freq: 600, endFreq: 800, duration: 0.1, type: 'triangle', volume: 0.1 });
        else if (type === 'crash') playTone({ freq: 100, endFreq: 30, duration: 0.3, type: 'sawtooth', volume: 0.2 });
    };

    const jump = () => {
        if (isGameOver) return;
        bird.dy = bird.jump;
        playSound('jump');
        for (let i = 0; i < 5; i++) {
            thrusterParticles.push({
                x: bird.x - 10,
                y: bird.y + (Math.random() - 0.5) * 10,
                vx: -2 - Math.random(),
                vy: (Math.random() - 0.5) * 2,
                life: 1.0
            });
        }
    };

    context.on(document, 'keydown', (e) => {
        if (e.code === 'Space' || e.code === 'ArrowUp') {
            e.preventDefault();
            jump();
        }
    });
    context.on(canvas, 'pointerdown', (e) => {
        e.preventDefault();
        jump();
    });

    function triggerGameOver() {
        if (isGameOver) return;
        isGameOver = true;
        playSound('crash');
        shake = 20;
        context.createParticles(bird.x, bird.y, '#fbbf24');
        context.setTimeout(() => context.endGame(score), 500);
    }

    context.setInterval(() => {
        if (shake > 0) shake *= 0.9;
        if (shake < 0.5) shake = 0;

        ctx.save();
        if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        bgOffset -= gameSpeed * 0.5;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        for (let i = 0; i < 20; i++) {
            let x = (bgOffset + i * 100) % canvas.width;
            if (x < 0) x += canvas.width;
            const y = (i * 439) % canvas.height;
            ctx.fillRect(x, y, 2, 2);
        }

        bird.dy += bird.gravity;
        bird.y += bird.dy;
        bird.rotation = Math.min(Math.PI / 4, Math.max(-Math.PI / 4, bird.dy * 0.1));

        bird.trail.push({ x: bird.x, y: bird.y, rot: bird.rotation });
        if (bird.trail.length > 15) bird.trail.shift();

        ctx.lineWidth = 2;
        for (let i = 0; i < bird.trail.length - 1; i++) {
            const p1 = bird.trail[i];
            const p2 = bird.trail[i + 1];
            const alpha = i / bird.trail.length;
            ctx.strokeStyle = `rgba(251, 191, 36, ${alpha * 0.5})`;
            ctx.beginPath();
            ctx.moveTo(p1.x - (bird.trail.length - i) * gameSpeed, p1.y);
            ctx.lineTo(p2.x - (bird.trail.length - (i + 1)) * gameSpeed, p2.y);
            ctx.stroke();
        }

        for (let i = thrusterParticles.length - 1; i >= 0; i--) {
            const tp = thrusterParticles[i];
            tp.x += tp.vx;
            tp.y += tp.vy;
            tp.life -= 0.08;
            ctx.globalAlpha = Math.max(0, tp.life);
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(tp.x, tp.y, 2.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
            if (tp.life <= 0) thrusterParticles.splice(i, 1);
        }

        ctx.save();
        ctx.translate(bird.x, bird.y);
        ctx.rotate(bird.rotation);

        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(-12, -3);
        ctx.lineTo(-18, 0);
        ctx.lineTo(-12, 3);
        ctx.fill();

        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.roundRect(-12, -7, 24, 14, [4, 12, 12, 4]);
        ctx.fill();

        ctx.fillStyle = '#0ea5e9';
        ctx.beginPath();
        ctx.roundRect(0, -4, 6, 4, 1);
        ctx.fill();
        ctx.restore();

        if (frame % Math.floor(2000 / (gameSpeed * 10)) === 0) {
            const gap = Math.max(120, 180 - score * 2);
            const minTop = 50;
            const maxTop = canvas.height - gap - 50;
            const topH = Math.random() * (maxTop - minTop) + minTop;
            const moving = score >= 10;
            const moveSpeed = moving ? (Math.random() + 1) * (Math.random() < 0.5 ? 1 : -1) : 0;

            pipes.push({ x: canvas.width, w: 60, topH, gap, passed: false, moving, moveSpeed });
        }

        for (let i = pipes.length - 1; i >= 0; i--) {
            const p = pipes[i];
            p.x -= gameSpeed;

            if (p.moving) {
                p.topH += p.moveSpeed;
                if (p.topH < 30 || p.topH > canvas.height - p.gap - 30) p.moveSpeed *= -1;
            }

            ctx.fillStyle = '#475569';
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 2;

            ctx.beginPath();
            ctx.roundRect(p.x, 0, p.w, p.topH, [0, 0, 4, 4]);
            ctx.fill();
            ctx.stroke();

            ctx.beginPath();
            ctx.roundRect(p.x, p.topH + p.gap, p.w, canvas.height - (p.topH + p.gap), [4, 4, 0, 0]);
            ctx.fill();
            ctx.stroke();

            const br = 10;
            if (bird.x + br > p.x && bird.x - br < p.x + p.w) {
                if (bird.y - br < p.topH || bird.y + br > p.topH + p.gap) {
                    triggerGameOver();
                }
            }

            if (!p.passed && p.x + p.w < bird.x) {
                score++;
                p.passed = true;
                context.setScore(score);
                playSound('score');
                if (score % 5 === 0) gameSpeed += 0.5;
            }

            if (p.x + p.w < 0) pipes.splice(i, 1);
        }

        if (bird.y + 10 > canvas.height || bird.y - 10 < 0) {
            triggerGameOver();
        }

        context.drawParticles();
        ctx.restore();
        frame++;
    }, 20);
}

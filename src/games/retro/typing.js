import { playTone } from '../../core/audio.js';

export default function startTypingGame(context) {
    const { canvas, ctx } = context;
    let words = [];
    let score = 0;
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let health = 100;
    let nukeCharge = 0;
    let level = 1;
    let spawnRate = 0.02;
    const laserBeams = [];

    const scoreEl = document.getElementById('gameScore');
    if (scoreEl) scoreEl.innerText = 'Score: 0 | HP: 100%';

    const playSound = (type) => {
        if (type === 'shoot') playTone({ freq: 800, endFreq: 100, duration: 0.1, type: 'square', volume: 0.05 });
        else if (type === 'nuke') playTone({ freq: 100, endFreq: 50, duration: 1.0, type: 'sawtooth', volume: 0.2 });
    };

    context.on(document, 'keydown', (e) => {
        // Ignore keystrokes coming from typing inside unrelated fields except our mobile bar
        if (e.code === 'Space' && nukeCharge >= 100) {
            e.preventDefault();
            words.forEach(w => context.createParticles(w.x, w.y, '#ef4444'));
            score += words.length * 10;
            words = [];
            nukeCharge = 0;
            playSound('nuke');
            if (scoreEl) scoreEl.innerText = `Score: ${score} | HP: ${health}%`;
            return;
        }

        const key = e.key.toUpperCase();
        const idx = words.findIndex(w => w.char === key);
        if (idx !== -1) {
            const wordX = words[idx].x;
            const wordY = words[idx].y;
            words.splice(idx, 1);
            score += 10;
            nukeCharge = Math.min(100, nukeCharge + 5);
            laserBeams.push({ x: wordX, y: wordY, life: 1.0 });
            context.createParticles(wordX, wordY, '#22c55e');
            playSound('shoot');

            if (score % 100 === 0) {
                level++;
                spawnRate += 0.005;
            }
            if (scoreEl) scoreEl.innerText = `Score: ${score} | HP: ${health}%`;
        }
    });

    context.setInterval(() => {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (Math.random() < spawnRate) {
            words.push({
                char: chars[Math.floor(Math.random() * 26)],
                x: Math.random() * (canvas.width - 40) + 20,
                y: 0,
                speed: 2 + level * 0.2
            });
        }

        for (let i = laserBeams.length - 1; i >= 0; i--) {
            const l = laserBeams[i];
            ctx.strokeStyle = `rgba(56, 189, 248, ${l.life})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(canvas.width / 2, canvas.height);
            ctx.lineTo(l.x, l.y);
            ctx.stroke();
            l.life -= 0.1;
            if (l.life <= 0) laserBeams.splice(i, 1);
        }

        ctx.shadowBlur = 10;
        ctx.shadowColor = '#22c55e';
        ctx.fillStyle = '#22c55e';
        ctx.font = 'bold 30px "Orbitron"';
        ctx.textAlign = 'center';

        for (let i = words.length - 1; i >= 0; i--) {
            const w = words[i];
            w.y += w.speed;
            ctx.fillText(w.char, w.x, w.y);

            if (w.y > canvas.height) {
                words.splice(i, 1);
                health -= 10;
                context.createParticles(w.x, canvas.height, '#ef4444');
                if (scoreEl) scoreEl.innerText = `Score: ${score} | HP: ${health}%`;
                if (health <= 0) {
                    context.endGame(score);
                    return;
                }
            }
        }
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height, 40, Math.PI, 0);
        ctx.fill();

        ctx.fillStyle = '#334155';
        ctx.fillRect(canvas.width / 2 - 100, canvas.height - 20, 200, 10);
        ctx.fillStyle = nukeCharge >= 100 ? '#ef4444' : '#fbbf24';
        ctx.fillRect(canvas.width / 2 - 100, canvas.height - 20, 200 * (nukeCharge / 100), 10);
        if (nukeCharge >= 100) {
            ctx.fillStyle = '#fff';
            ctx.font = '12px Arial';
            ctx.fillText('PRESS SPACE', canvas.width / 2, canvas.height - 25);
        }

        context.drawParticles();
    }, 30);
}

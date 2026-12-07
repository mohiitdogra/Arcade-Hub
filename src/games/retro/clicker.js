import { playTone } from '../../core/audio.js';

export default function startClickerGame(context) {
    const { canvas, ctx } = context;
    const targets = [];
    let score = 0;
    let timeLeft = 30;
    let combo = 0;
    const floatingTexts = [];

    const scoreEl = document.getElementById('gameScore');
    if (scoreEl) scoreEl.innerText = `Score: 0 | Time: ${timeLeft}`;

    const playSound = (type) => {
        if (type === 'hit') playTone({ freq: 800 + combo * 50, endFreq: 40, duration: 0.1, type: 'sine', volume: 0.1 });
        else if (type === 'bad') playTone({ freq: 150, endFreq: 50, duration: 0.3, type: 'sawtooth', volume: 0.2 });
    };

    function spawnTarget() {
        const r = Math.random();
        let type = 'normal';
        if (r < 0.1) type = 'golden';
        else if (r < 0.3) type = 'bomb';

        targets.push({
            x: Math.random() * (canvas.width - 60) + 30,
            y: Math.random() * (canvas.height - 60) + 30,
            r: 30,
            maxR: 30,
            life: 1.0,
            type
        });
    }

    for (let i = 0; i < 3; i++) spawnTarget();

    context.on(canvas, 'pointerdown', (e) => {
        e.preventDefault();
        const { x: clickX, y: clickY } = context.getCanvasCoords(e);

        let hit = false;
        for (let i = targets.length - 1; i >= 0; i--) {
            const t = targets[i];
            const dist = Math.hypot(clickX - t.x, clickY - t.y);
            if (dist < t.r) {
                hit = true;
                if (t.type === 'bomb') {
                    score = Math.max(0, score - 10);
                    combo = 0;
                    playSound('bad');
                    context.createParticles(t.x, t.y, '#ef4444');
                    floatingTexts.push({ x: t.x, y: t.y, text: '-10', color: '#ef4444', life: 1.0 });
                } else {
                    const pts = (t.type === 'golden' ? 5 : 1) * (1 + Math.floor(combo / 5));
                    score += pts;
                    combo++;
                    playSound('hit');
                    context.createParticles(t.x, t.y, t.type === 'golden' ? '#fbbf24' : '#f472b6');
                    floatingTexts.push({ x: t.x, y: t.y, text: `+${pts}`, color: '#fff', life: 1.0 });
                }
                targets.splice(i, 1);
                spawnTarget();
                if (Math.random() < 0.3) spawnTarget();
                break;
            }
        }
        if (!hit) combo = 0;
    });

    context.setInterval(() => {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (let i = targets.length - 1; i >= 0; i--) {
            const t = targets[i];
            t.life -= 0.01 + score * 0.0001;
            t.r = t.maxR * t.life;

            if (t.life <= 0) {
                targets.splice(i, 1);
                spawnTarget();
                if (t.type !== 'bomb') combo = 0;
                continue;
            }

            const color = t.type === 'bomb' ? '#ef4444' : t.type === 'golden' ? '#fbbf24' : '#f472b6';
            ctx.shadowBlur = 15;
            ctx.shadowColor = color;
            ctx.strokeStyle = color;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(t.x, t.y, t.r * 0.5, 0, Math.PI * 2);
            ctx.fill();

            if (t.type === 'bomb') {
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 20px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('!', t.x, t.y);
            }
            ctx.shadowBlur = 0;
        }

        for (let i = floatingTexts.length - 1; i >= 0; i--) {
            const ft = floatingTexts[i];
            ft.y -= 1;
            ft.life -= 0.02;
            ctx.globalAlpha = Math.max(0, ft.life);
            ctx.fillStyle = ft.color;
            ctx.font = 'bold 20px "Orbitron"';
            ctx.textAlign = 'center';
            ctx.fillText(ft.text, ft.x, ft.y);
            ctx.globalAlpha = 1.0;
            if (ft.life <= 0) floatingTexts.splice(i, 1);
        }

        context.drawParticles();

        timeLeft -= 0.05;
        if (scoreEl) scoreEl.innerText = `Score: ${score} | Combo: x${combo} | Time: ${Math.ceil(timeLeft)}`;
        if (timeLeft <= 0) {
            context.endGame(score);
        }
    }, 30);
}

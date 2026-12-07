import { playTone } from '../../core/audio.js';

export default function startStroopGame(context) {
    const { canvas, ctx } = context;
    let score = 0;
    let timeLeft = 30;
    let currentWord = '';
    let currentColor = { name: 'RED', hex: '#ef4444' };
    let options = [];

    const colors = [
        { name: 'RED', hex: '#ef4444' },
        { name: 'BLUE', hex: '#3b82f6' },
        { name: 'GREEN', hex: '#22c55e' },
        { name: 'YELLOW', hex: '#eab308' },
        { name: 'PURPLE', hex: '#a855f7' },
        { name: 'ORANGE', hex: '#f97316' }
    ];

    const scoreEl = document.getElementById('gameScore');
    if (scoreEl) scoreEl.innerText = 'Score: 0 | Time: 30';

    const playSound = (type) => {
        if (type === 'correct') playTone({ freq: 600, endFreq: 1200, duration: 0.1, type: 'sine', volume: 0.1 });
        else if (type === 'wrong') playTone({ freq: 150, endFreq: 50, duration: 0.3, type: 'sawtooth', volume: 0.2 });
    };

    function nextRound() {
        const wordIdx = Math.floor(Math.random() * colors.length);
        currentWord = colors[wordIdx].name;

        let colorIdx = Math.floor(Math.random() * colors.length);
        if (Math.random() > 0.3 && colorIdx === wordIdx) {
            colorIdx = (colorIdx + 1) % colors.length;
        }
        currentColor = colors[colorIdx];

        const pool = colors.map(c => c.name).filter(n => n !== currentColor.name).sort(() => Math.random() - 0.5);
        options = [currentColor.name, pool[0], pool[1], pool[2]].sort(() => Math.random() - 0.5);
    }

    nextRound();

    context.on(canvas, 'click', (e) => {
        const { x, y } = context.getCanvasCoords(e);
        const btnW = 250;
        const btnH = 80;
        const gap = 20;
        const startX = (canvas.width - (btnW * 2 + gap)) / 2;
        const startY = canvas.height - 200;

        for (let i = 0; i < 4; i++) {
            const r = Math.floor(i / 2);
            const c = i % 2;
            const bx = startX + c * (btnW + gap);
            const by = startY + r * (btnH + gap);

            if (x > bx && x < bx + btnW && y > by && y < by + btnH) {
                if (options[i] === currentColor.name) {
                    score += 10;
                    timeLeft += 1;
                    playSound('correct');
                    context.createParticles(bx + btnW / 2, by + btnH / 2, '#22c55e');
                    nextRound();
                } else {
                    score = Math.max(0, score - 5);
                    timeLeft -= 2;
                    playSound('wrong');
                    context.createParticles(bx + btnW / 2, by + btnH / 2, '#ef4444');
                }
                if (scoreEl) scoreEl.innerText = `Score: ${score} | Time: ${Math.ceil(timeLeft)}`;
            }
        }
    });

    context.setInterval(() => {
        timeLeft -= 0.05;
        if (timeLeft <= 0) {
            context.endGame(score);
            return;
        }

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#334155';
        ctx.fillRect(0, 0, canvas.width, 10);
        ctx.fillStyle = timeLeft > 10 ? '#38bdf8' : '#ef4444';
        ctx.fillRect(0, 0, Math.min(canvas.width, canvas.width * (timeLeft / 30)), 10);

        ctx.fillStyle = currentColor.hex;
        ctx.font = 'bold 80px "Orbitron"';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowBlur = 20;
        ctx.shadowColor = currentColor.hex;
        ctx.fillText(currentWord, canvas.width / 2, canvas.height / 2 - 120);
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#fff';
        ctx.font = '20px Arial';
        ctx.fillText('What color is the text?', canvas.width / 2, canvas.height / 2 - 40);

        const btnW = 250;
        const btnH = 80;
        const gap = 20;
        const startX = (canvas.width - (btnW * 2 + gap)) / 2;
        const startY = canvas.height - 200;

        for (let i = 0; i < 4; i++) {
            const r = Math.floor(i / 2);
            const c = i % 2;
            const bx = startX + c * (btnW + gap);
            const by = startY + r * (btnH + gap);
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(bx, by, btnW, btnH);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2;
            ctx.strokeRect(bx, by, btnW, btnH);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 30px "Orbitron"';
            ctx.fillText(options[i], bx + btnW / 2, by + btnH / 2);
        }

        if (scoreEl) scoreEl.innerText = `Score: ${score} | Time: ${Math.ceil(timeLeft)}`;
        context.drawParticles();
    }, 50);
}

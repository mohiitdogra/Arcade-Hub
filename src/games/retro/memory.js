import { playTone } from '../../core/audio.js';

export default function startMemoryGame(context) {
    const { canvas, ctx } = context;
    const cols = 4;
    const rows = 4;
    const w = canvas.width / cols;
    const h = canvas.height / rows;
    const colors = ['#f87171', '#fbbf24', '#34d399', '#38bdf8', '#818cf8', '#c084fc', '#f472b6', '#e2e8f0'];
    const cards = [...colors, ...colors]
        .sort(() => Math.random() - 0.5)
        .map(c => ({ color: c, flipped: false, matched: false, scale: 1, animating: false }));

    let flippedCards = [];
    let score = 0;
    let moves = 0;

    const scoreEl = document.getElementById('gameScore');
    if (scoreEl) scoreEl.innerText = 'Pairs: 0 | Moves: 0';

    const playSound = (type) => {
        if (type === 'flip') playTone({ freq: 400, endFreq: 600, duration: 0.1, type: 'triangle', volume: 0.05 });
        else if (type === 'match') playTone({ freq: 600, endFreq: 800, duration: 0.25, type: 'sine', volume: 0.1 });
    };

    context.setInterval(() => {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        cards.forEach((c, i) => {
            const x = (i % cols) * w;
            const y = Math.floor(i / cols) * h;
            const cx = x + w / 2;
            const cy = y + h / 2;

            if (c.animating) {
                if (c.scale > 0) c.scale -= 0.2;
                else { c.scale = 1; c.animating = false; }
            }

            ctx.save();
            ctx.translate(cx, cy);
            const currentScale = c.animating ? c.scale : 1;
            ctx.scale(currentScale, 1);

            if (c.flipped || c.matched) {
                ctx.shadowBlur = 15;
                ctx.shadowColor = c.color;
                ctx.fillStyle = c.color;
                ctx.fillRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10);
                ctx.fillStyle = 'rgba(255,255,255,0.3)';
                ctx.beginPath();
                ctx.arc(0, 0, 20, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;
            } else {
                ctx.fillStyle = '#1e293b';
                ctx.fillRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10);
                ctx.strokeStyle = '#38bdf8';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(-w / 2 + 15, -h / 2 + 15);
                ctx.lineTo(w / 2 - 15, h / 2 - 15);
                ctx.moveTo(w / 2 - 15, -h / 2 + 15);
                ctx.lineTo(-w / 2 + 15, h / 2 - 15);
                ctx.stroke();
                ctx.strokeRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20);
            }
            ctx.restore();
        });

        context.drawParticles();
    }, 20);

    context.on(canvas, 'click', (e) => {
        if (flippedCards.length >= 2) return;
        const { x: clickX, y: clickY } = context.getCanvasCoords(e);
        const idx = Math.floor(clickX / w) + Math.floor(clickY / h) * cols;

        if (cards[idx] && !cards[idx].flipped && !cards[idx].matched) {
            cards[idx].flipped = true;
            cards[idx].animating = true;
            cards[idx].scale = 1;
            flippedCards.push(idx);
            playSound('flip');

            if (flippedCards.length === 2) {
                moves++;
                context.setTimeout(() => {
                    if (cards[flippedCards[0]].color === cards[flippedCards[1]].color) {
                        cards[flippedCards[0]].matched = true;
                        cards[flippedCards[1]].matched = true;
                        score++;
                        playSound('match');

                        const c1 = cards[flippedCards[0]];
                        const x1 = (flippedCards[0] % cols) * w + w / 2;
                        const y1 = Math.floor(flippedCards[0] / cols) * h + h / 2;
                        context.createParticles(x1, y1, c1.color);

                        if (scoreEl) scoreEl.innerText = `Pairs: ${score} | Moves: ${moves}`;
                        if (score === 8) context.endGame(score, true);
                    } else {
                        cards[flippedCards[0]].flipped = false;
                        cards[flippedCards[1]].flipped = false;
                        cards[flippedCards[0]].animating = true;
                        cards[flippedCards[1]].animating = true;
                    }
                    flippedCards = [];
                }, 800);
            }
        }
    });
}

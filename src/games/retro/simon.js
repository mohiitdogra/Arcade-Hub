import { playTone } from '../../core/audio.js';

export default function startSimonGame(context) {
    const { canvas, ctx } = context;
    const pads = [
        { x: canvas.width / 2 - 105, y: canvas.height / 2 - 105, w: 100, h: 100, color: '#ef4444', freq: 261.63, key: 'ArrowUp' },
        { x: canvas.width / 2 + 5, y: canvas.height / 2 - 105, w: 100, h: 100, color: '#22c55e', freq: 329.63, key: 'ArrowRight' },
        { x: canvas.width / 2 - 105, y: canvas.height / 2 + 5, w: 100, h: 100, color: '#3b82f6', freq: 392.00, key: 'ArrowLeft' },
        { x: canvas.width / 2 + 5, y: canvas.height / 2 + 5, w: 100, h: 100, color: '#eab308', freq: 523.25, key: 'ArrowDown' }
    ];

    const sequence = [];
    let playerStep = 0;
    let state = 'playing';
    let litPad = -1;
    let litTimer = 0;
    let score = 0;
    let playIndex = 0;
    let playTimer = 30;

    context.setScore(0);

    const playPadTone = (freq) => {
        playTone({ freq, duration: 0.3, type: 'sine', volume: 0.1 });
    };

    const nextRound = () => {
        score++;
        context.setScore(score);
        sequence.push(Math.floor(Math.random() * 4));
        playerStep = 0;
        playIndex = 0;
        state = 'playing';
        playTimer = 30;
    };

    sequence.push(Math.floor(Math.random() * 4));

    const handleInput = (idx) => {
        if (state !== 'input') return;
        litPad = idx;
        litTimer = 10;
        playPadTone(pads[idx].freq);
        context.createParticles(pads[idx].x + pads[idx].w / 2, pads[idx].y + pads[idx].h / 2, pads[idx].color);

        if (idx === sequence[playerStep]) {
            playerStep++;
            if (playerStep >= sequence.length) {
                state = 'idle';
                context.setTimeout(nextRound, 800);
            }
        } else {
            context.endGame(score);
        }
    };

    context.on(document, 'keydown', (e) => {
        if (state !== 'input') return;
        const idx = pads.findIndex(p => p.key === e.code);
        if (idx !== -1) {
            e.preventDefault();
            handleInput(idx);
        }
    });

    context.on(canvas, 'click', (e) => {
        if (state !== 'input') return;
        const { x, y } = context.getCanvasCoords(e);
        const idx = pads.findIndex(p => x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h);
        if (idx !== -1) handleInput(idx);
    });

    context.setInterval(() => {
        if (state === 'playing') {
            playTimer--;
            if (playTimer <= 0) {
                if (litPad !== -1) {
                    litPad = -1;
                    playTimer = 10;
                    playIndex++;
                    if (playIndex >= sequence.length) state = 'input';
                } else {
                    litPad = sequence[playIndex];
                    playPadTone(pads[litPad].freq);
                    litTimer = 20;
                    playTimer = 20;
                }
            }
        } else if (litPad !== -1) {
            litTimer--;
            if (litTimer <= 0) litPad = -1;
        }

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        pads.forEach((p, i) => {
            const isLit = i === litPad;
            ctx.shadowBlur = isLit ? 30 : 0;
            ctx.shadowColor = p.color;
            ctx.fillStyle = isLit ? '#fff' : p.color;
            ctx.globalAlpha = isLit ? 1 : 0.4;
            ctx.fillRect(p.x, p.y, p.w, p.h);
            ctx.globalAlpha = 1;
            ctx.shadowBlur = 0;

            if (state === 'input') {
                ctx.fillStyle = 'rgba(255,255,255,0.8)';
                ctx.font = 'bold 20px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                let arrow = '';
                if (p.key === 'ArrowUp') arrow = '↑';
                if (p.key === 'ArrowDown') arrow = '↓';
                if (p.key === 'ArrowLeft') arrow = '←';
                if (p.key === 'ArrowRight') arrow = '→';
                ctx.fillText(arrow, p.x + p.w / 2, p.y + p.h / 2);
            }
        });

        ctx.fillStyle = '#fff';
        ctx.font = '24px "Orbitron"';
        ctx.textAlign = 'center';
        if (state === 'playing') ctx.fillText('WATCH', canvas.width / 2, 50);
        else if (state === 'input') ctx.fillText('REPEAT', canvas.width / 2, 50);

        context.drawParticles();
    }, 30);
}

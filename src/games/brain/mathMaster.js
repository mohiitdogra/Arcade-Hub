import { playTone } from '../../core/audio.js';

export default function startMathGame(context) {
    const { canvas, ctx } = context;
    let score = 0;
    let timeLeft = 20;
    let difficulty = 1;
    let question = '';
    let correctAnswer = 0;
    let options = [];

    const scoreEl = document.getElementById('gameScore');
    if (scoreEl) scoreEl.innerText = 'Score: 0 | Time: 20';

    const playSound = (type) => {
        if (type === 'correct') playTone({ freq: 600, endFreq: 1200, duration: 0.1, type: 'sine', volume: 0.1 });
        else if (type === 'wrong') playTone({ freq: 150, endFreq: 50, duration: 0.3, type: 'sawtooth', volume: 0.2 });
    };

    function evalExpr(a, op1, b, op2 = null, c = null) {
        const apply = (x, op, y) => (op === '+' ? x + y : op === '-' ? x - y : x * y);
        if (op2 === null) return apply(a, op1, b);
        if (op2 === '*' && op1 !== '*') return apply(a, op1, b * c);
        return apply(apply(a, op1, b), op2, c);
    }

    function generateQuestion() {
        const ops = ['+', '-', '*'];
        const maxNum = difficulty < 4 ? 9 : 20;

        const n1 = Math.floor(Math.random() * maxNum) + 1;
        const n2 = Math.floor(Math.random() * maxNum) + 1;
        const op1 = ops[Math.floor(Math.random() * ops.length)];

        if (difficulty > 5 && Math.random() < 0.5) {
            const n3 = Math.floor(Math.random() * maxNum) + 1;
            const op2 = ops[Math.floor(Math.random() * ops.length)];
            question = `${n1} ${op1} ${n2} ${op2} ${n3}`;
            correctAnswer = evalExpr(n1, op1, n2, op2, n3);
        } else {
            question = `${n1} ${op1} ${n2}`;
            correctAnswer = evalExpr(n1, op1, n2);
        }

        options = [correctAnswer];
        while (options.length < 3) {
            const offset = Math.floor(Math.random() * 10) + 1;
            const fake = Math.random() < 0.5 ? correctAnswer + offset : correctAnswer - offset;
            if (!options.includes(fake)) options.push(fake);
        }
        options.sort(() => Math.random() - 0.5);
    }

    generateQuestion();

    context.on(canvas, 'click', (e) => {
        const { x, y } = context.getCanvasCoords(e);
        const btnW = 200;
        const btnH = 80;
        const gap = 30;
        const totalW = btnW * 3 + gap * 2;
        const startX = (canvas.width - totalW) / 2;
        const btnY = canvas.height - 180;

        for (let i = 0; i < 3; i++) {
            const bx = startX + i * (btnW + gap);
            if (x > bx && x < bx + btnW && y > btnY && y < btnY + btnH) {
                if (options[i] === correctAnswer) {
                    score += 10;
                    timeLeft += 5;
                    difficulty++;
                    playSound('correct');
                    context.createParticles(bx + btnW / 2, btnY + btnH / 2, '#22c55e');
                    generateQuestion();
                } else {
                    score = Math.max(0, score - 5);
                    timeLeft = Math.max(0, timeLeft - 2);
                    playSound('wrong');
                    context.createParticles(bx + btnW / 2, btnY + btnH / 2, '#ef4444');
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
        ctx.fillStyle = timeLeft > 5 ? '#38bdf8' : '#ef4444';
        ctx.fillRect(0, 0, Math.min(canvas.width, canvas.width * (timeLeft / 30)), 10);

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 80px "Orbitron"';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(question, canvas.width / 2, canvas.height / 2 - 80);

        const btnW = 200;
        const btnH = 80;
        const gap = 30;
        const totalW = btnW * 3 + gap * 2;
        const startX = (canvas.width - totalW) / 2;
        const btnY = canvas.height - 180;

        for (let i = 0; i < 3; i++) {
            const bx = startX + i * (btnW + gap);
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(bx, btnY, btnW, btnH);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 3;
            ctx.strokeRect(bx, btnY, btnW, btnH);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 40px "Orbitron"';
            ctx.fillText(options[i], bx + btnW / 2, btnY + btnH / 2);
        }

        if (scoreEl) scoreEl.innerText = `Score: ${score} | Time: ${Math.ceil(timeLeft)}`;
        context.drawParticles();
    }, 50);
}

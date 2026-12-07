import { playTone } from '../../core/audio.js';

export default function startCyclesGame(context) {
    const { canvas, ctx } = context;
    const gridSize = 10;
    const cols = Math.floor(canvas.width / gridSize);
    const rows = Math.floor(canvas.height / gridSize);

    let grid = Array(cols).fill().map(() => Array(rows).fill(0));
    const p1 = { x: 10, y: Math.floor(rows / 2), dx: 1, dy: 0, color: '#00f3ff', dead: false, turbo: 100, nextDx: 1, nextDy: 0 };
    const ai = { x: cols - 10, y: Math.floor(rows / 2), dx: -1, dy: 0, color: '#ef4444', dead: false, turbo: 100 };
    let score = 0;
    let gameOver = false;
    let shake = 0;
    let frameCount = 0;
    let stopped = false;

    const scoreEl = document.getElementById('gameScore');
    if (scoreEl) scoreEl.innerText = `Wins: ${score}`;

    const playSound = (type) => {
        if (type === 'turn') playTone({ freq: 200, endFreq: 100, duration: 0.1, type: 'triangle', volume: 0.05 });
        else if (type === 'crash') playTone({ freq: 100, endFreq: 20, duration: 0.5, type: 'sawtooth', volume: 0.25 });
        else if (type === 'turbo') playTone({ freq: 400, endFreq: 600, duration: 0.1, type: 'square', volume: 0.05 });
    };

    let spacePressed = false;
    context.on(document, 'keydown', (e) => {
        if (gameOver) return;
        if (e.code === 'ArrowUp' && p1.dy === 0) { p1.nextDx = 0; p1.nextDy = -1; }
        else if (e.code === 'ArrowDown' && p1.dy === 0) { p1.nextDx = 0; p1.nextDy = 1; }
        else if (e.code === 'ArrowLeft' && p1.dx === 0) { p1.nextDx = -1; p1.nextDy = 0; }
        else if (e.code === 'ArrowRight' && p1.dx === 0) { p1.nextDx = 1; p1.nextDy = 0; }
        else if (e.code === 'Space') spacePressed = true;

        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    });

    context.on(document, 'keyup', (e) => {
        if (e.code === 'Space') spacePressed = false;
    });

    function resetRound() {
        grid = Array(cols).fill().map(() => Array(rows).fill(0));
        p1.x = 10; p1.y = Math.floor(rows / 2); p1.dx = 1; p1.dy = 0; p1.nextDx = 1; p1.nextDy = 0; p1.dead = false; p1.turbo = 100;
        ai.x = cols - 10; ai.y = Math.floor(rows / 2); ai.dx = -1; ai.dy = 0; ai.dead = false; ai.turbo = 100;
        gameOver = false;
        shake = 0;
    }

    function checkCollision(x, y) {
        return x < 0 || x >= cols || y < 0 || y >= rows || grid[x][y] !== 0;
    }

    function aiLogic() {
        const moves = [{ dx: 0, dy: -1 }, { dx: 0, dy: 1 }, { dx: -1, dy: 0 }, { dx: 1, dy: 0 }];
        const validMoves = moves.filter(m => !(m.dx === -ai.dx && m.dy === -ai.dy));
        let bestMove = null;
        let maxScore = -9999;

        validMoves.forEach(m => {
            let moveScore = 0;
            const nx = ai.x + m.dx;
            const ny = ai.y + m.dy;

            if (checkCollision(nx, ny)) {
                moveScore = -1000;
            } else {
                let space = 0;
                let tx = nx;
                let ty = ny;
                while (!checkCollision(tx, ty) && space < 20) {
                    space++;
                    tx += m.dx;
                    ty += m.dy;
                }
                moveScore += space * 10;
                moveScore -= Math.abs(p1.x - nx) + Math.abs(p1.y - ny);
            }

            if (moveScore > maxScore) {
                maxScore = moveScore;
                bestMove = m;
            }
        });

        if (bestMove) {
            ai.dx = bestMove.dx;
            ai.dy = bestMove.dy;
        }
    }

    function updateBike(bike, isPlayer) {
        if (bike.dead) return;

        if (isPlayer) {
            if (bike.dx !== bike.nextDx || bike.dy !== bike.nextDy) playSound('turn');
            bike.dx = bike.nextDx;
            bike.dy = bike.nextDy;
        }

        let steps = 1;
        if (isPlayer && spacePressed && bike.turbo > 0) {
            steps = 2;
            bike.turbo -= 2;
            playSound('turbo');
        } else if (bike.turbo < 100) {
            bike.turbo += 0.2;
        }

        for (let i = 0; i < steps; i++) {
            if (!checkCollision(bike.x, bike.y)) grid[bike.x][bike.y] = isPlayer ? 1 : 2;
            bike.x += bike.dx;
            bike.y += bike.dy;

            if (checkCollision(bike.x, bike.y)) {
                bike.dead = true;
                shake = 20;
                playSound('crash');
                context.createParticles(bike.x * gridSize, bike.y * gridSize, bike.color);

                if (!gameOver) {
                    gameOver = true;
                    if (!isPlayer && !p1.dead) {
                        score++;
                        if (scoreEl) scoreEl.innerText = `Wins: ${score}`;
                        context.setTimeout(resetRound, 2000);
                    } else if (isPlayer) {
                        context.setTimeout(() => context.endGame(score), 2000);
                    }
                }
                break;
            }
        }
    }

    function gameLoop() {
        if (stopped) return;
        if (!gameOver) {
            aiLogic();
            updateBike(p1, true);
            updateBike(ai, false);
        }

        if (shake > 0) shake *= 0.9;
        ctx.save();
        ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

        ctx.fillStyle = '#050b14';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        frameCount++;
        ctx.strokeStyle = `rgba(0, 243, 255, ${0.05 + Math.sin(frameCount * 0.05) * 0.02})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x <= canvas.width; x += gridSize * 2) { ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); }
        for (let y = 0; y <= canvas.height; y += gridSize * 2) { ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); }
        ctx.stroke();

        for (let x = 0; x < cols; x++) {
            for (let y = 0; y < rows; y++) {
                if (grid[x][y] !== 0) {
                    ctx.fillStyle = grid[x][y] === 1 ? '#00f3ff' : '#ef4444';
                    ctx.shadowBlur = 10;
                    ctx.shadowColor = ctx.fillStyle;
                    ctx.fillRect(x * gridSize, y * gridSize, gridSize, gridSize);
                    ctx.shadowBlur = 0;
                }
            }
        }

        if (!p1.dead) { ctx.fillStyle = '#fff'; ctx.fillRect(p1.x * gridSize, p1.y * gridSize, gridSize, gridSize); }
        if (!ai.dead) { ctx.fillStyle = '#fff'; ctx.fillRect(ai.x * gridSize, ai.y * gridSize, gridSize, gridSize); }

        ctx.fillStyle = '#334155';
        ctx.fillRect(10, 10, 100, 5);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(10, 10, p1.turbo, 5);

        context.drawParticles();
        ctx.restore();

        context.setTimeout(gameLoop, 30);
    }

    gameLoop();
    return () => {
        stopped = true;
    };
}

export default function startTicTacToeGame(context) {
    const { canvas, ctx } = context;

    let board = Array(9).fill(null);
    let wave = 1;
    let score = 0;
    let gameActive = true;
    let playerTurn = true;

    context.setScore(0);

    const wins = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    function checkWin(b, player) {
        return wins.some(c => b[c[0]] === player && b[c[1]] === player && b[c[2]] === player);
    }

    function minimax(b, depth, isMaximizing) {
        if (checkWin(b, 'O')) return 10 - depth;
        if (checkWin(b, 'X')) return depth - 10;
        if (!b.includes(null)) return 0;

        if (isMaximizing) {
            let bestScore = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (b[i] === null) {
                    b[i] = 'O';
                    bestScore = Math.max(bestScore, minimax(b, depth + 1, false));
                    b[i] = null;
                }
            }
            return bestScore;
        }
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (b[i] === null) {
                b[i] = 'X';
                bestScore = Math.min(bestScore, minimax(b, depth + 1, true));
                b[i] = null;
            }
        }
        return bestScore;
    }

    function findBestMove(b, player, isHard) {
        const opponent = player === 'O' ? 'X' : 'O';
        for (let i = 0; i < 9; i++) {
            if (b[i] === null) {
                b[i] = player;
                if (checkWin(b, player)) { b[i] = null; return i; }
                b[i] = null;
            }
        }
        for (let i = 0; i < 9; i++) {
            if (b[i] === null) {
                b[i] = opponent;
                if (checkWin(b, opponent)) { b[i] = null; return i; }
                b[i] = null;
            }
        }
        if (isHard) {
            let bestScore = -Infinity;
            let move = -1;
            for (let i = 0; i < 9; i++) {
                if (b[i] === null) {
                    b[i] = player;
                    const s = minimax(b, 0, false);
                    b[i] = null;
                    if (s > bestScore) { bestScore = s; move = i; }
                }
            }
            if (move !== -1) return move;
        }
        const avail = b.map((v, i) => (v === null ? i : null)).filter(v => v !== null);
        return avail[Math.floor(Math.random() * avail.length)];
    }

    function drawTTT() {
        const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#a855f7';

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = accentColor;
        ctx.font = 'bold 24px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(`WAVE ${wave}`, canvas.width / 2, 50);

        const gridSize = 300;
        const cellSize = gridSize / 3;
        const startX = (canvas.width - gridSize) / 2;
        const startY = (canvas.height - gridSize) / 2 + 20;

        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(startX + cellSize, startY); ctx.lineTo(startX + cellSize, startY + gridSize);
        ctx.moveTo(startX + cellSize * 2, startY); ctx.lineTo(startX + cellSize * 2, startY + gridSize);
        ctx.moveTo(startX, startY + cellSize); ctx.lineTo(startX + gridSize, startY + cellSize);
        ctx.moveTo(startX, startY + cellSize * 2); ctx.lineTo(startX + gridSize, startY + cellSize * 2);
        ctx.stroke();

        board.forEach((cell, i) => {
            if (!cell) return;
            const r = Math.floor(i / 3);
            const c = i % 3;
            const cx = startX + c * cellSize + cellSize / 2;
            const cy = startY + r * cellSize + cellSize / 2;

            ctx.lineWidth = 6;
            if (cell === 'X') {
                ctx.strokeStyle = '#ec4899';
                const s = cellSize / 4;
                ctx.beginPath();
                ctx.moveTo(cx - s, cy - s); ctx.lineTo(cx + s, cy + s);
                ctx.moveTo(cx + s, cy - s); ctx.lineTo(cx - s, cy + s);
                ctx.stroke();
            } else {
                ctx.strokeStyle = '#22d3ee';
                ctx.beginPath();
                ctx.arc(cx, cy, cellSize / 4, 0, Math.PI * 2);
                ctx.stroke();
            }
        });
    }

    function startWave() {
        board = Array(9).fill(null);
        gameActive = true;
        playerTurn = true;
        drawTTT();
    }

    function checkTTTResult(player) {
        if (checkWin(board, player)) {
            gameActive = false;
            if (player === 'X') {
                score += 100 * wave;
                context.setScore(score);
                ctx.fillStyle = '#4ade80';
                ctx.font = 'bold 28px "Orbitron", sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('WAVE CLEARED!', canvas.width / 2, canvas.height / 2);
                context.setTimeout(() => { wave++; startWave(); }, 1500);
            } else {
                context.endGame(score, false, `You reached Wave ${wave}`);
            }
        } else if (!board.includes(null)) {
            gameActive = false;
            ctx.fillStyle = '#fbbf24';
            ctx.font = 'bold 28px "Orbitron", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('DRAW', canvas.width / 2, canvas.height / 2);
            context.setTimeout(startWave, 1500);
        }
    }

    function aiTTTMove() {
        if (!gameActive) return;
        let idx = -1;
        if (wave === 1) {
            const avail = board.map((v, i) => (v === null ? i : null)).filter(v => v !== null);
            idx = avail[Math.floor(Math.random() * avail.length)];
        } else if (wave === 2) {
            idx = findBestMove(board, 'O', false);
        } else {
            idx = findBestMove(board, 'O', true);
        }

        if (idx !== -1 && idx !== undefined) {
            board[idx] = 'O';
            drawTTT();
            checkTTTResult('O');
            playerTurn = true;
        }
    }

    context.on(canvas, 'mousedown', (e) => {
        if (!gameActive || !playerTurn) return;
        const { x, y } = context.getCanvasCoords(e);
        const gridSize = 300;
        const cellSize = gridSize / 3;
        const startX = (canvas.width - gridSize) / 2;
        const startY = (canvas.height - gridSize) / 2 + 20;

        if (x < startX || x > startX + gridSize || y < startY || y > startY + gridSize) return;
        const col = Math.floor((x - startX) / cellSize);
        const row = Math.floor((y - startY) / cellSize);
        const idx = row * 3 + col;

        if (!board[idx]) {
            board[idx] = 'X';
            drawTTT();
            checkTTTResult('X');
            if (gameActive) {
                playerTurn = false;
                context.setTimeout(aiTTTMove, 600);
            }
        }
    });

    startWave();
}

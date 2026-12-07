export default function startConnect4Game(context) {
    const { canvas } = context;
    canvas.classList.add('hidden');

    let c4Container = document.getElementById('c4-container');
    if (!c4Container) {
        c4Container = document.createElement('div');
        c4Container.id = 'c4-container';
        c4Container.style.cssText = 'display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; padding: 12px;';
        canvas.parentNode.appendChild(c4Container);
    }

    const rows = 6;
    const cols = 7;
    const board = Array(rows).fill().map(() => Array(cols).fill(0));
    let currentPlayer = 1;
    let gameOver = false;
    let isAnimating = false;

    const scoreEl = document.getElementById('gameScore');
    if (scoreEl) scoreEl.innerText = 'Turn: Red';

    function checkWin(r, c) {
        const player = board[r][c];
        const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];
        for (const [dr, dc] of directions) {
            let count = 1;
            for (let i = 1; i < 4; i++) {
                const nr = r + dr * i;
                const nc = c + dc * i;
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc] === player) count++;
                else break;
            }
            for (let i = 1; i < 4; i++) {
                const nr = r - dr * i;
                const nc = c - dc * i;
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc] === player) count++;
                else break;
            }
            if (count >= 4) return true;
        }
        return false;
    }

    function aiMove() {
        if (gameOver) return;
        const getRow = (c) => {
            for (let r = rows - 1; r >= 0; r--) if (board[r][c] === 0) return r;
            return -1;
        };

        for (let c = 0; c < cols; c++) {
            const r = getRow(c);
            if (r !== -1) {
                board[r][c] = 2;
                if (checkWin(r, c)) { board[r][c] = 0; dropPiece(c); return; }
                board[r][c] = 0;
            }
        }

        for (let c = 0; c < cols; c++) {
            const r = getRow(c);
            if (r !== -1) {
                board[r][c] = 1;
                if (checkWin(r, c)) { board[r][c] = 0; dropPiece(c); return; }
                board[r][c] = 0;
            }
        }

        const validCols = [];
        for (let c = 0; c < cols; c++) {
            const r = getRow(c);
            if (r !== -1) {
                let safe = true;
                if (r > 0) {
                    board[r][c] = 2;
                    board[r - 1][c] = 1;
                    if (checkWin(r - 1, c)) safe = false;
                    board[r - 1][c] = 0;
                    board[r][c] = 0;
                }
                if (safe) validCols.push(c);
            }
        }

        if (validCols.length === 0) {
            for (let c = 0; c < cols; c++) if (board[0][c] === 0) validCols.push(c);
        }

        const priority = [3, 2, 4, 1, 5, 0, 6];
        for (const p of priority) {
            if (validCols.includes(p)) { dropPiece(p); return; }
        }
    }

    function dropPiece(col) {
        if (isAnimating || gameOver) return;

        let r = -1;
        for (let i = rows - 1; i >= 0; i--) {
            if (board[i][col] === 0) { r = i; break; }
        }
        if (r === -1) return;

        isAnimating = true;
        const boardEl = document.getElementById('c4-game-board');
        const firstSlot = boardEl?.querySelector('.c4-slot');
        const slotSize = firstSlot ? firstSlot.offsetWidth : 60;
        const styles = boardEl ? getComputedStyle(boardEl) : null;
        const pad = styles ? parseFloat(styles.paddingLeft) || 10 : 10;
        const gap = styles ? parseFloat(styles.gap) || 8 : 8;
        const stride = slotSize + gap;

        const piece = document.createElement('div');
        piece.className = `c4-slot ${currentPlayer === 1 ? 'p1' : 'p2'}`;
        piece.style.position = 'absolute';
        piece.style.left = `${pad + col * stride}px`;
        piece.style.top = `-${slotSize + 10}px`;
        piece.style.transition = 'top 0.5s cubic-bezier(0.5, 0, 0.5, 1)';
        piece.style.zIndex = '5';
        boardEl?.appendChild(piece);

        void piece.offsetHeight;
        piece.style.top = `${pad + r * stride}px`;

        context.setTimeout(() => {
            if (piece.parentNode) piece.remove();
            board[r][col] = currentPlayer;
            renderBoard();

            if (checkWin(r, col)) {
                gameOver = true;
                if (scoreEl) scoreEl.innerText = `${currentPlayer === 1 ? 'Red' : 'Yellow'} Wins!`;
                context.setTimeout(() => context.endGame(currentPlayer === 1 ? 100 : 0, currentPlayer === 1), 1000);
            } else if (board.every(row => row.every(cell => cell !== 0))) {
                gameOver = true;
                if (scoreEl) scoreEl.innerText = 'Draw!';
                context.setTimeout(() => context.endGame(50, true), 1000);
            } else {
                currentPlayer = currentPlayer === 1 ? 2 : 1;
                if (scoreEl) scoreEl.innerText = `Turn: ${currentPlayer === 1 ? 'Red' : 'Yellow'}`;
                isAnimating = false;
                if (currentPlayer === 2) context.setTimeout(aiMove, 200);
            }
        }, 500);
    }

    function renderBoard() {
        let html = '<div id="c4-game-board" style="position: relative;"><div class="c4-board-overlay"></div>';
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                let classNames = 'c4-slot';
                if (board[r][c] === 1) classNames += ' p1';
                if (board[r][c] === 2) classNames += ' p2';
                html += `<div class="${classNames}" data-col="${c}"></div>`;
            }
        }
        html += '</div>';
        c4Container.innerHTML = html;

        c4Container.querySelectorAll('.c4-slot').forEach(slot => {
            slot.onclick = () => {
                if (gameOver || currentPlayer !== 1 || isAnimating) return;
                dropPiece(parseInt(slot.dataset.col, 10));
            };
        });
    }

    renderBoard();

    return () => {
        document.getElementById('c4-container')?.remove();
        canvas.classList.remove('hidden');
    };
}

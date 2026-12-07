export default function startChessGame(context) {
    const { canvas, ctx } = context;
    const boardSize = 400;
    const tileSize = boardSize / 8;
    const offsetX = (canvas.width - boardSize) / 2;
    const offsetY = (canvas.height - boardSize) / 2;

    const pieces = {
        r: '♜', n: '♞', b: '♝', q: '♛', k: '♚', p: '♟',
        R: '♖', N: '♘', B: '♗', Q: '♕', K: '♔', P: '♙'
    };

    const board = [
        ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
        ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
        ['', '', '', '', '', '', '', ''],
        ['', '', '', '', '', '', '', ''],
        ['', '', '', '', '', '', '', ''],
        ['', '', '', '', '', '', '', ''],
        ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
        ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']
    ];

    let selected = null;
    let turn = 'white';

    const scoreEl = document.getElementById('gameScore');
    if (scoreEl) scoreEl.innerText = 'Turn: White';

    context.on(canvas, 'click', (e) => {
        const { x, y } = context.getCanvasCoords(e);
        if (x >= offsetX && x < offsetX + boardSize && y >= offsetY && y < offsetY + boardSize) {
            const c = Math.floor((x - offsetX) / tileSize);
            const r = Math.floor((y - offsetY) / tileSize);

            if (selected) {
                if (selected.r === r && selected.c === c) {
                    selected = null;
                } else {
                    const piece = board[selected.r][selected.c];
                    const target = board[r][c];
                    const isWhite = piece === piece.toUpperCase();
                    const isTargetWhite = target !== '' && target === target.toUpperCase();

                    if (target === '' || isWhite !== isTargetWhite) {
                        board[r][c] = piece;
                        board[selected.r][selected.c] = '';
                        selected = null;
                        turn = turn === 'white' ? 'black' : 'white';
                        if (scoreEl) scoreEl.innerText = `Turn: ${turn.charAt(0).toUpperCase() + turn.slice(1)}`;
                    } else if (isWhite === isTargetWhite) {
                        selected = { r, c };
                    }
                }
            } else {
                const piece = board[r][c];
                if (piece !== '') {
                    const isWhite = piece === piece.toUpperCase();
                    if ((turn === 'white' && isWhite) || (turn === 'black' && !isWhite)) selected = { r, c };
                }
            }
        }
    });

    context.setInterval(() => {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const isDark = (r + c) % 2 === 1;
                ctx.fillStyle = isDark ? '#475569' : '#94a3b8';
                if (selected && selected.r === r && selected.c === c) ctx.fillStyle = '#38bdf8';
                ctx.fillRect(offsetX + c * tileSize, offsetY + r * tileSize, tileSize, tileSize);

                const piece = board[r][c];
                if (piece) {
                    ctx.fillStyle = piece === piece.toUpperCase() ? '#fff' : '#000';
                    ctx.font = '40px Arial';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(pieces[piece] || piece, offsetX + c * tileSize + tileSize / 2, offsetY + r * tileSize + tileSize / 2);
                }
            }
        }
    }, 50);
}

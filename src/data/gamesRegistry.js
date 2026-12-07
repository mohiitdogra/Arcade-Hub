/**
 * Single source of truth for all games across Retro, Brain, and New Era categories.
 */

export const GAMES_REGISTRY = [
    // --- RETRO GAMES ---
    {
        id: 'tetris',
        category: 'retro',
        logoClass: 'logo-tetris',
        logoHtml: '<span>T</span><span>E</span><span>T</span><span>R</span><span>I</span><span>S</span>',
        decoClass: 'tetris-deco',
        decoHtml: '<div class="t-piece"></div><div class="l-piece"></div><div class="s-piece"></div>',
        description: 'Stack the blocks and clear lines.',
        controls: '<strong>← →</strong> to Move, <strong>↓</strong> to Speed Up, <strong>Space</strong> to Rotate.',
        touchProfile: 'tetris',
        loader: () => import('../games/retro/tetris.js')
    },
    {
        id: 'invaders',
        category: 'retro',
        logoClass: 'logo-invaders',
        logoHtml: 'SPACE <span style="font-size:1.2em; vertical-align:middle;">👾</span> INVADERS',
        decoClass: 'invader-deco',
        decoHtml: '<div class="ufo-icon"></div>',
        description: 'Defend the galaxy from pixelated aliens.',
        controls: '<strong>← →</strong> to Move, <strong>Space</strong> to Shoot.',
        touchProfile: 'lr-shoot',
        loader: () => import('../games/retro/invaders.js')
    },
    {
        id: 'snake',
        category: 'retro',
        logoClass: 'logo-snake',
        logoHtml: 'NEON SNAKE',
        decoClass: 'snake-deco',
        decoHtml: '<div class="snake-pixel"></div><div class="snake-food-pixel"></div>',
        description: 'The classic game with a cyberpunk twist.',
        controls: '<strong>Arrow Keys</strong> or <strong>Swipe</strong> to change direction.',
        touchProfile: 'dpad',
        loader: () => import('../games/retro/snake.js')
    },
    {
        id: 'pong',
        category: 'retro',
        logoClass: '',
        logoHtml: '<span class="logo-pong">CYBER PONG</span>',
        decoClass: 'pong-deco',
        decoHtml: '<div class="pong-ball-anim"></div><div class="pong-paddle-left"></div><div class="pong-paddle-right"></div>',
        description: 'Reflect the ball and defeat the AI.',
        controls: '<strong>↑ ↓</strong> or <strong>Drag</strong> on screen to move paddle.',
        touchProfile: 'ud',
        loader: () => import('../games/retro/pong.js')
    },
    {
        id: 'breakout',
        category: 'retro',
        logoClass: 'logo-brick',
        logoHtml: 'NEON BRICK',
        decoClass: 'brick-deco',
        decoHtml: '<div class="brick-ball-anim"></div><div class="brick-row"><span></span><span></span><span></span></div>',
        description: 'Smash all the bricks in this retro classic.',
        controls: '<strong>← →</strong> or <strong>Drag</strong> on screen to move paddle.',
        touchProfile: 'lr',
        loader: () => import('../games/retro/breakout.js')
    },
    {
        id: 'flappy',
        category: 'retro',
        logoClass: 'logo-gravity',
        logoHtml: 'GRAVITY JUMP',
        decoClass: 'gravity-deco',
        decoHtml: '<div class="g-ship"></div><div class="g-obstacle top"></div><div class="g-obstacle bottom"></div>',
        description: 'Navigate obstacles with perfect timing.',
        controls: '<strong>Space</strong> or <strong>Tap</strong> anywhere to Jump.',
        touchProfile: 'tap',
        loader: () => import('../games/retro/flappy.js')
    },
    {
        id: 'dodge',
        category: 'retro',
        logoClass: 'logo-meteor',
        logoHtml: 'METEOR DODGE',
        decoClass: 'meteor-deco',
        decoHtml: '<div class="meteor-anim m1"></div><div class="meteor-anim m2"></div><div class="meteor-anim m3"></div>',
        description: 'Survive the falling debris from space.',
        controls: '<strong>← →</strong> or <strong>Drag</strong> to dodge meteors.',
        touchProfile: 'lr',
        loader: () => import('../games/retro/dodge.js')
    },
    {
        id: 'clicker',
        category: 'retro',
        logoClass: 'logo-aim',
        logoHtml: 'AIM MASTER',
        decoClass: 'aim-deco',
        decoHtml: '<div class="aim-crosshair"></div>',
        description: 'Test your reflexes by clicking targets.',
        controls: '<strong>Click / Tap</strong> the targets as fast as you can!',
        touchProfile: 'none',
        loader: () => import('../games/retro/clicker.js')
    },
    {
        id: 'memory',
        category: 'retro',
        logoClass: 'logo-memory',
        logoHtml: 'MEMORY GRID',
        decoClass: 'memory-deco',
        decoHtml: '<div class="mem-grid"><div class="mem-tile"></div><div class="mem-tile"></div><div class="mem-tile"></div><div class="mem-tile"></div></div>',
        description: 'Find the matching pairs of colors.',
        controls: '<strong>Click / Tap</strong> cards to find matching pairs.',
        touchProfile: 'none',
        loader: () => import('../games/retro/memory.js')
    },
    {
        id: 'typing',
        category: 'retro',
        logoClass: 'logo-word',
        logoHtml: 'WORD RAIN',
        decoClass: 'word-deco',
        decoHtml: '<div class="rain-char c1">A</div><div class="rain-char c2">M</div><div class="rain-char c3">Z</div><div class="rain-char c4">R</div>',
        description: 'Type the falling letters before they hit.',
        controls: '<strong>Type</strong> the falling letters.',
        touchProfile: 'typing',
        loader: () => import('../games/retro/typing.js')
    },
    {
        id: 'doodle',
        category: 'retro',
        logoClass: 'logo-doodle',
        logoHtml: 'DOODLE JUMP',
        decoClass: 'doodle-deco',
        decoHtml: '<div class="doodle-char"></div><div class="doodle-platforms"><div class="d-plat p1"></div><div class="d-plat p2"></div><div class="d-plat p3"></div></div>',
        description: 'Jump higher and higher into the neon void.',
        controls: '<strong>← →</strong> to Move, <strong>Space</strong> or <strong>↑</strong> to Shoot.',
        touchProfile: 'lr-shoot',
        loader: () => import('../games/retro/doodle.js')
    },
    {
        id: 'simon',
        category: 'retro',
        logoClass: '',
        logoHtml: '<span class="logo-simon"><span style="color:#ef4444">S</span><span style="color:#22c55e">I</span><span style="color:#3b82f6">M</span><span style="color:#eab308">O</span>N</span>',
        decoClass: 'simon-deco',
        decoHtml: '<div class="s-pad red"></div><div class="s-pad green"></div><div class="s-pad blue"></div><div class="s-pad yellow"></div>',
        description: 'Memorize and repeat the color sequence.',
        controls: '<strong>Click / Tap</strong> the pads or use <strong>Arrow Keys</strong>.',
        touchProfile: 'dpad',
        loader: () => import('../games/retro/simon.js')
    },
    {
        id: 'platformer',
        category: 'retro',
        logoClass: 'logo-bros',
        logoHtml: 'SUPER PIXEL BROS',
        decoClass: 'mario-deco',
        decoHtml: '<div class="mario-char"></div><div class="mario-block">?</div>',
        description: 'Run, jump, and collect coins in this platformer.',
        controls: '<strong>← →</strong> to Move, <strong>Space</strong> or <strong>↑</strong> to Jump.',
        touchProfile: 'platformer',
        loader: () => import('../games/retro/platformer.js')
    },

    // --- BRAIN GAMES ---
    {
        id: '2048',
        category: 'brain',
        logoClass: 'logo-2048',
        logoHtml: '2048',
        decoClass: 't2048-deco',
        decoHtml: '<div class="t2048-grid"><div class="t2048-cell"></div><div class="t2048-cell"></div><div class="t2048-cell"></div><div class="t2048-cell"></div><div class="t2048-tile t-val-2 t-move-1">2</div><div class="t2048-tile t-val-2 t-move-2">2</div><div class="t2048-tile t-val-4 t-res-1">4</div><div class="t2048-tile t-val-4 t-move-3">4</div><div class="t2048-tile t-val-4 t-move-4">4</div><div class="t2048-tile t-val-8 t-res-2">8</div></div>',
        description: 'Join the numbers and get to the 2048 tile!',
        controls: '<strong>Arrow Keys</strong> or <strong>Swipe</strong> to Slide Tiles.',
        touchProfile: 'dpad',
        loader: () => import('../games/brain/game2048.js')
    },
    {
        id: 'sudoku',
        category: 'brain',
        logoClass: 'logo-sudoku',
        logoHtml: 'SUDOKU',
        decoClass: 'sudoku-deco',
        decoHtml: '<div class="sudoku-grid"><div class="sudoku-cell">1</div><div class="sudoku-cell"></div><div class="sudoku-cell">5</div><div class="sudoku-cell"></div><div class="sudoku-cell">9</div><div class="sudoku-cell"></div><div class="sudoku-cell">4</div><div class="sudoku-cell"></div><div class="sudoku-cell">2</div></div>',
        description: 'Fill the grid so every row, column, and box contains 1-9.',
        controls: '<strong>Tap / Click</strong> cell & number pad to fill.',
        touchProfile: 'sudoku',
        loader: () => import('../games/brain/sudoku.js')
    },
    {
        id: 'minesweeper',
        category: 'brain',
        logoClass: 'logo-mines',
        logoHtml: 'MINE<br>SWEEPER',
        decoClass: 'mines-deco',
        decoHtml: '<div class="mine-icon"></div><div class="flag-icon"></div>',
        description: 'Clear the minefield without detonating any mines.',
        controls: '<strong>Click</strong> to Reveal, <strong>Right Click</strong> (or Flag Mode) to Flag.',
        touchProfile: 'flag',
        loader: () => import('../games/brain/minesweeper.js')
    },
    {
        id: 'wordle',
        category: 'brain',
        logoClass: 'logo-wordle',
        logoHtml: 'WORDLE',
        decoClass: 'wordle-deco',
        decoHtml: '<div class="wordle-row"><div class="w-box"></div><div class="w-box"></div><div class="w-box"></div><div class="w-box"></div><div class="w-box"></div></div>',
        description: 'Guess the 5-letter word in 6 tries.',
        controls: '<strong>Type</strong> letters, <strong>Enter</strong> to submit.',
        touchProfile: 'wordle',
        loader: () => import('../games/brain/wordle.js')
    },
    {
        id: 'tictactoe',
        category: 'brain',
        logoClass: 'logo-ttt',
        logoHtml: '<span class="x">TIC</span>&nbsp;<span class="o">TAC</span>&nbsp;<span class="x">TOE</span>',
        decoClass: 'ttt-deco',
        decoHtml: '<div class="ttt-grid-anim"><div class="ttt-cell"><span class="ttt-mark tm-1">X</span></div><div class="ttt-cell"></div><div class="ttt-cell"><span class="ttt-mark tm-2">O</span></div><div class="ttt-cell"></div><div class="ttt-cell"><span class="ttt-mark tm-3">X</span></div><div class="ttt-cell"></div><div class="ttt-cell"></div><div class="ttt-cell"></div><div class="ttt-cell"></div></div>',
        description: 'Classic X\'s and O\'s against the AI.',
        controls: '<strong>Click / Tap</strong> a square to place X.',
        touchProfile: 'none',
        loader: () => import('../games/brain/tictactoe.js')
    },
    {
        id: 'math',
        category: 'brain',
        logoClass: 'logo-math',
        logoHtml: 'MATH MASTER',
        decoClass: 'math-deco',
        decoHtml: '<div class="math-sym ms1">+</div><div class="math-sym ms2">×</div><div class="math-sym ms3">=</div>',
        description: 'Solve equations before time runs out.',
        controls: '<strong>Click / Tap</strong> the correct answer.',
        touchProfile: 'none',
        loader: () => import('../games/brain/mathMaster.js')
    },
    {
        id: 'chess',
        category: 'brain',
        logoClass: 'logo-chess',
        logoHtml: 'CHESS',
        decoClass: 'chess-deco',
        decoHtml: '<div class="chess-board-bg"></div><div class="cp-knight">♞</div>',
        description: 'Strategic warfare on 64 squares.',
        controls: '<strong>Click / Tap</strong> to select and move pieces.',
        touchProfile: 'none',
        loader: () => import('../games/brain/chess.js')
    },
    {
        id: 'connect4',
        category: 'brain',
        logoClass: 'logo-connect4',
        logoHtml: 'CONNECT<br>FOUR',
        decoClass: 'connect4-deco',
        decoHtml: '<div class="c4-board"><div class="c4-hole"></div><div class="c4-hole"></div><div class="c4-hole"></div><div class="c4-hole"></div><div class="c4-hole"></div><div class="c4-hole"></div><div class="c4-hole"></div><div class="c4-hole"></div><div class="c4-hole"></div><div class="c4-hole"></div><div class="c4-hole"></div><div class="c4-hole"></div></div><div class="c4-disc cd1"></div><div class="c4-disc cd2"></div><div class="c4-disc cd3"></div>',
        description: 'Strategy & Tactics',
        controls: '<strong>Click / Tap</strong> columns to drop pieces.',
        touchProfile: 'none',
        loader: () => import('../games/brain/connect4.js')
    },
    {
        id: 'stroop',
        category: 'brain',
        logoClass: 'logo-stroop',
        logoHtml: '<span>S</span><span>T</span><span>R</span><span>O</span><span>O</span><span>P</span>',
        decoClass: 'stroop-deco',
        decoHtml: '<div class="stroop-word sw1">RED</div><div class="stroop-word sw2">BLUE</div><div class="stroop-word sw3">GREEN</div>',
        description: 'Match the ink color, not the word!',
        controls: '<strong>Click / Tap</strong> the button matching the <strong>text color</strong>.',
        touchProfile: 'none',
        loader: () => import('../games/brain/stroop.js')
    },

    // --- NEW ERA GAMES ---
    {
        id: 'crossy',
        category: 'newera',
        logoClass: 'logo-crossy',
        logoHtml: 'CROSSY<br>CHICKEN',
        decoClass: 'crossy-deco',
        decoHtml: '<div class="c-chicken-container"><div class="cube"><div class="face front"></div><div class="face back"></div><div class="face right"></div><div class="face left"></div><div class="face top"></div><div class="face bottom"></div><div class="beak"></div><div class="comb"></div></div></div>',
        description: 'Why did the chicken cross the road? To get the high score!',
        controls: '<strong>Arrow Keys</strong> or <strong>Swipe</strong> to Hop. Avoid cars and water!',
        touchProfile: 'dpad',
        loader: () => import('../games/newera/crossyChicken.js')
    },
    {
        id: 'paperio',
        category: 'newera',
        logoClass: 'logo-paperio',
        logoHtml: '<span style="color:#38bdf8">P</span><span style="color:#f43f5e">A</span><span style="color:#a855f7">P</span><span style="color:#22c55e">E</span><span style="color:#fbbf24">R</span><span style="color:#fff">.</span><span style="color:#ef4444">I</span><span style="color:#3b82f6">O</span>',
        decoClass: 'paperio-deco',
        decoHtml: '<div class="pio-anim-box"><div class="pio-dot"></div><div class="pio-line pl-t"></div><div class="pio-line pl-r"></div><div class="pio-line pl-b"></div><div class="pio-line pl-l"></div><div class="pio-f"></div></div>',
        description: 'Conquer territory and eliminate opponents.',
        controls: '<strong>Arrow Keys</strong> or <strong>Swipe</strong> to Move. Enclose space to capture!',
        touchProfile: 'dpad',
        loader: () => import('../games/newera/paperIo.js')
    },
    {
        id: 'cycles',
        category: 'newera',
        logoClass: 'logo-cycles',
        logoHtml: 'CYBER CYCLES',
        decoClass: 'cycles-deco',
        decoHtml: '<div class="cycle-trail"></div><div class="cycle-trail enemy"></div>',
        description: 'Outmaneuver the AI lightcycle and cut off its path!',
        controls: '<strong>Arrow Keys</strong> or <strong>Swipe</strong> to Turn, <strong>Space</strong> for Turbo.',
        touchProfile: 'dpad-turbo',
        loader: () => import('../games/newera/cyberCycles.js')
    }
];

export function getGameById(id) {
    return GAMES_REGISTRY.find(g => g.id === id) || null;
}

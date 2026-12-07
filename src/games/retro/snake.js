import { playTone } from '../../core/audio.js';

export default function startSnakeGame(context) {
    const { canvas, ctx } = context;
    const gridSize = 20;
    const tileCountX = Math.floor(canvas.width / gridSize);
    const tileCountY = Math.floor(canvas.height / gridSize);

    const snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    const obstacles = [];

    const getNewFood = () => {
        let valid = false;
        let newFood = {};
        while (!valid) {
            newFood = { x: Math.floor(Math.random() * tileCountX), y: Math.floor(Math.random() * tileCountY) };
            valid = true;
            for (const part of snake) {
                if (part.x === newFood.x && part.y === newFood.y) { valid = false; break; }
            }
            if (valid) {
                for (const obs of obstacles) {
                    if (obs.x === newFood.x && obs.y === newFood.y) { valid = false; break; }
                }
            }
        }
        const r = Math.random();
        if (r < 0.1) newFood.type = 'golden';
        else if (r < 0.3) newFood.type = 'bonus';
        else newFood.type = 'normal';
        return newFood;
    };

    let food = getNewFood();
    let dx = 1;
    let dy = 0;
    let nextDx = 1;
    let nextDy = 0;
    let score = 0;
    let level = 1;
    let speed = 100;
    let gameRunning = true;

    const scoreEl = document.getElementById('gameScore');
    if (scoreEl) scoreEl.innerText = `Score: ${score} | Level: ${level}`;

    context.on(document, 'keydown', (event) => {
        switch (event.key) {
            case 'ArrowLeft': event.preventDefault(); if (dx !== 1) { nextDx = -1; nextDy = 0; } break;
            case 'ArrowUp': event.preventDefault(); if (dy !== 1) { nextDx = 0; nextDy = -1; } break;
            case 'ArrowRight': event.preventDefault(); if (dx !== -1) { nextDx = 1; nextDy = 0; } break;
            case 'ArrowDown': event.preventDefault(); if (dy !== -1) { nextDx = 0; nextDy = 1; } break;
        }
    });

    const playSound = (type) => {
        if (type === 'eat') playTone({ freq: 600, endFreq: 1200, duration: 0.1, type: 'sine', volume: 0.1 });
        else if (type === 'die') playTone({ freq: 150, endFreq: 50, duration: 0.4, type: 'sawtooth', volume: 0.2 });
    };

    const addObstacles = (count) => {
        for (let i = 0; i < count; i++) {
            let valid = false;
            let obs = {};
            let attempts = 0;
            while (!valid && attempts < 100) {
                obs = { x: Math.floor(Math.random() * tileCountX), y: Math.floor(Math.random() * tileCountY) };
                valid = true;
                for (const part of snake) if (part.x === obs.x && part.y === obs.y) valid = false;
                if (obs.x === food.x && obs.y === food.y) valid = false;
                for (const o of obstacles) if (o.x === obs.x && o.y === obs.y) valid = false;
                if (Math.abs(obs.x - snake[0].x) < 4 && Math.abs(obs.y - snake[0].y) < 4) valid = false;
                attempts++;
            }
            if (valid) obstacles.push(obs);
        }
    };

    function gameLoop() {
        if (!gameRunning) return;

        dx = nextDx;
        dy = nextDy;
        const head = { x: snake[0].x + dx, y: snake[0].y + dy };

        if (head.x < 0 || head.x >= tileCountX || head.y < 0 || head.y >= tileCountY) {
            playSound('die');
            gameRunning = false;
            context.endGame(score);
            return;
        }
        for (const obs of obstacles) {
            if (head.x === obs.x && head.y === obs.y) {
                playSound('die');
                gameRunning = false;
                context.endGame(score);
                return;
            }
        }
        for (let i = 0; i < snake.length; i++) {
            if (head.x === snake[i].x && head.y === snake[i].y) {
                playSound('die');
                gameRunning = false;
                context.endGame(score);
                return;
            }
        }

        snake.unshift(head);

        if (head.x === food.x && head.y === food.y) {
            let pColor = '#f87171';
            if (food.type === 'golden') { score += 50; pColor = '#fbbf24'; }
            else if (food.type === 'bonus') { score += 5; pColor = '#38bdf8'; }
            else score += 10;

            const newLevel = Math.floor(score / 50) + 1;
            if (newLevel > level) {
                level = newLevel;
                addObstacles(2);
            }
            speed = Math.max(40, 100 - (level - 1) * 5);

            if (scoreEl) scoreEl.innerText = `Score: ${score} | Level: ${level}`;
            playSound('eat');
            context.createParticles(food.x * gridSize + gridSize / 2, food.y * gridSize + gridSize / 2, pColor);
            food = getNewFood();
        } else {
            snake.pop();
        }

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.05)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i <= tileCountX; i++) { ctx.moveTo(i * gridSize, 0); ctx.lineTo(i * gridSize, canvas.height); }
        for (let i = 0; i <= tileCountY; i++) { ctx.moveTo(0, i * gridSize); ctx.lineTo(canvas.width, i * gridSize); }
        ctx.stroke();

        ctx.fillStyle = '#475569';
        obstacles.forEach(obs => {
            ctx.fillRect(obs.x * gridSize, obs.y * gridSize, gridSize, gridSize);
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(obs.x * gridSize + 4, obs.y * gridSize + 4);
            ctx.lineTo(obs.x * gridSize + gridSize - 4, obs.y * gridSize + gridSize - 4);
            ctx.moveTo(obs.x * gridSize + gridSize - 4, obs.y * gridSize + 4);
            ctx.lineTo(obs.x * gridSize + 4, obs.y * gridSize + gridSize - 4);
            ctx.stroke();
        });

        const pulse = Math.sin(Date.now() / 100) * 3;
        ctx.shadowBlur = 15 + pulse;
        let foodColor = '#f87171';
        if (food.type === 'golden') foodColor = '#fbbf24';
        if (food.type === 'bonus') foodColor = '#38bdf8';

        ctx.shadowColor = foodColor;
        ctx.fillStyle = foodColor;
        ctx.beginPath();
        ctx.arc(food.x * gridSize + gridSize / 2, food.y * gridSize + gridSize / 2, gridSize / 2 - 4, 0, Math.PI * 2);
        ctx.fill();

        if (food.type === 'bonus') {
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('+5', food.x * gridSize + gridSize / 2, food.y * gridSize + gridSize / 2 + 1);
        }
        ctx.shadowBlur = 0;

        snake.forEach((part, index) => {
            const isHead = index === 0;
            ctx.shadowBlur = isHead ? 20 : 10;
            ctx.shadowColor = isHead ? '#00f3ff' : '#38bdf8';
            ctx.fillStyle = isHead ? '#e0f2fe' : '#38bdf8';

            const x = part.x * gridSize;
            const y = part.y * gridSize;
            ctx.fillRect(x + 1, y + 1, gridSize - 2, gridSize - 2);

            if (isHead) {
                ctx.fillStyle = '#000';
                let ex1, ey1, ex2, ey2;
                if (dx === 1) { ex1 = x + 14; ey1 = y + 5; ex2 = x + 14; ey2 = y + 13; }
                else if (dx === -1) { ex1 = x + 4; ey1 = y + 5; ex2 = x + 4; ey2 = y + 13; }
                else if (dy === -1) { ex1 = x + 5; ey1 = y + 4; ex2 = x + 13; ey2 = y + 4; }
                else { ex1 = x + 5; ey1 = y + 14; ex2 = x + 13; ey2 = y + 14; }
                ctx.fillRect(ex1, ey1, 3, 3);
                ctx.fillRect(ex2, ey2, 3, 3);
            }
        });
        ctx.shadowBlur = 0;

        context.drawParticles();
        context.setTimeout(gameLoop, speed);
    }

    gameLoop();
    return () => { gameRunning = false; };
}

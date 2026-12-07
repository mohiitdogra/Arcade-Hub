function runInvaders(context, mode) {
    const { canvas, ctx } = context;
    const isEndless = mode === 'endless';
    const isBossRush = mode === 'boss';

    const player = { x: canvas.width / 2 - 15, y: canvas.height - 30, w: 30, h: 20, hp: 100, maxHp: 100 };
    let bullets = [];
    let enemyBullets = [];
    let aliens = [];
    let boss = null;
    let powerUps = [];
    let score = 0;
    let wave = 1;
    const activePowerups = { speed: 0, big: 0, shield: 0 };
    const keys = {};
    let bossTextTimer = 0;
    let endlessSpeed = 1;
    let endlessTimer = 0;
    let lastShotTime = 0;

    const bgStars = Array.from({ length: 100 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        s: Math.random() * 2,
        a: Math.random()
    }));

    const scoreEl = document.getElementById('gameScore');
    if (scoreEl) scoreEl.innerText = 'Score: 0 | Wave: 1';

    function spawnWave() {
        aliens = [];
        bullets = [];
        enemyBullets = [];
        powerUps = [];

        if (isBossRush || wave % 5 === 0) {
            const scale = isBossRush ? wave : wave / 5;
            boss = {
                x: canvas.width / 2 - 50,
                y: 50,
                w: 100,
                h: 80,
                hp: 100 * scale,
                maxHp: 100 * scale,
                dx: 2 + scale * 0.5,
                color: `hsl(${Math.random() * 360}, 70%, 60%)`,
                shootTimer: 0
            };
            bossTextTimer = 100;
        } else {
            boss = null;
            const count = 5 + wave * 2;
            for (let i = 0; i < count; i++) {
                const size = 20 + Math.random() * 15;
                aliens.push({
                    x: Math.random() * (canvas.width - size),
                    y: -Math.random() * 300 - 50,
                    w: size,
                    h: size,
                    dx: (Math.random() - 0.5) * 1.5,
                    dy: 1 + wave * 0.2,
                    shape: wave % 3,
                    color: `hsl(${wave * 50}, 70%, 50%)`,
                    hp: 1 + Math.floor(wave / 5)
                });
            }
        }
    }

    if (!isEndless) spawnWave();

    context.on(document, 'keydown', (e) => {
        keys[e.code] = true;
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(e.code)) e.preventDefault();
    });
    context.on(document, 'keyup', (e) => {
        keys[e.code] = false;
    });

    // Touch-drag aiming on canvas for mobile convenience
    context.on(canvas, 'pointermove', (e) => {
        if (e.buttons > 0 || e.pointerType === 'touch') {
            const { x } = context.getCanvasCoords(e);
            player.x = Math.max(0, Math.min(canvas.width - player.w, x - player.w / 2));
        }
    });

    context.setInterval(() => {
        const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        grad.addColorStop(0, '#020617');
        grad.addColorStop(1, '#172554');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const speed = Date.now() < activePowerups.speed ? 16 : 8;
        if (keys.ArrowLeft) player.x -= speed;
        if (keys.ArrowRight) player.x += speed;
        player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));

        if (keys.Space || keys.ArrowUp) {
            if (Date.now() - lastShotTime > 250) {
                const bW = Date.now() < activePowerups.big ? 12 : 4;
                bullets.push({
                    x: player.x + player.w / 2 - bW / 2,
                    y: player.y,
                    w: bW,
                    h: 10,
                    dmg: Date.now() < activePowerups.big ? 5 : 1
                });
                lastShotTime = Date.now();
            }
        }

        bgStars.forEach(s => {
            ctx.fillStyle = `rgba(255, 255, 255, ${s.a})`;
            ctx.fillRect(s.x, s.y, s.s, s.s);
        });

        if (bossTextTimer > 0) {
            bossTextTimer--;
            if (Math.floor(Date.now() / 100) % 2 === 0) {
                ctx.fillStyle = '#ef4444';
                ctx.font = '30px "Segoe UI"';
                ctx.textAlign = 'center';
                ctx.fillText('WARNING: BOSS FIGHT', canvas.width / 2, canvas.height / 2);
            }
        }

        if (isEndless) {
            endlessTimer++;
            if (endlessTimer > Math.max(10, 60 - endlessSpeed * 5)) {
                endlessTimer = 0;
                const size = 20 + Math.random() * 15;
                aliens.push({
                    x: Math.random() * (canvas.width - size),
                    y: -50,
                    w: size,
                    h: size,
                    dx: (Math.random() - 0.5) * (1 + endlessSpeed * 0.2),
                    dy: (1 + Math.random()) * (1 + endlessSpeed * 0.1),
                    shape: Math.floor(Math.random() * 3),
                    color: `hsl(${Math.random() * 360}, 70%, 50%)`,
                    hp: 1 + Math.floor(endlessSpeed / 3)
                });
            }
            endlessSpeed += 0.001;
            if (scoreEl) scoreEl.innerText = `Score: ${score} | Speed: ${endlessSpeed.toFixed(1)}`;
        } else {
            if (!boss && aliens.length === 0) {
                wave++;
                if (scoreEl) scoreEl.innerText = `Score: ${score} | Wave: ${wave}`;
                spawnWave();
            } else if (boss && boss.hp <= 0) {
                score += 1000 * (wave / 5);
                context.createParticles(boss.x + boss.w / 2, boss.y + boss.h / 2, boss.color);
                boss = null;
                wave++;
                player.hp = player.maxHp;
                if (scoreEl) scoreEl.innerText = `Score: ${score} | Wave: ${wave}`;
                spawnWave();
            }
        }

        ctx.fillStyle = '#f87171';
        for (let i = bullets.length - 1; i >= 0; i--) {
            const b = bullets[i];
            b.y -= 5;
            ctx.fillRect(b.x, b.y, b.w, b.h);
            if (b.y < 0) bullets.splice(i, 1);
        }

        for (let i = enemyBullets.length - 1; i >= 0; i--) {
            const b = enemyBullets[i];
            b.x += b.vx;
            b.y += b.vy;
            ctx.fillStyle = b.color;
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            ctx.fill();

            if (b.x > player.x && b.x < player.x + player.w && b.y > player.y && b.y < player.y + player.h) {
                if (Date.now() < activePowerups.shield) {
                    enemyBullets.splice(i, 1);
                } else {
                    player.hp -= 10;
                    enemyBullets.splice(i, 1);
                    context.createParticles(player.x + player.w / 2, player.y + player.h / 2, '#ef4444');
                    if (player.hp <= 0) { context.endGame(score); return; }
                }
            } else if (b.y > canvas.height || b.x < 0 || b.x > canvas.width) {
                enemyBullets.splice(i, 1);
            }
        }

        ctx.font = '20px Arial';
        for (let i = powerUps.length - 1; i >= 0; i--) {
            const p = powerUps[i];
            p.y += 3;
            if (p.type === 'speed') { ctx.fillStyle = '#fbbf24'; ctx.fillText('⚡', p.x, p.y); }
            else if (p.type === 'big') { ctx.fillStyle = '#c084fc'; ctx.fillText('★', p.x, p.y); }
            else if (p.type === 'heal') { ctx.fillStyle = '#22c55e'; ctx.fillText('♥', p.x, p.y); }
            else if (p.type === 'nuke') { ctx.fillStyle = '#ef4444'; ctx.fillText('☢️', p.x, p.y); }
            else if (p.type === 'shield') { ctx.fillStyle = '#06b6d4'; ctx.fillText('🛡️', p.x, p.y); }

            if (p.x < player.x + player.w && p.x + 20 > player.x && p.y < player.y + player.h && p.y + 20 > player.y) {
                if (p.type === 'speed') activePowerups.speed = Date.now() + 10000;
                if (p.type === 'big') activePowerups.big = Date.now() + 10000;
                if (p.type === 'heal') player.hp = Math.min(player.maxHp, player.hp + 30);
                if (p.type === 'shield') activePowerups.shield = Date.now() + 5000;
                if (p.type === 'nuke') {
                    aliens.forEach(a => {
                        context.createParticles(a.x + a.w / 2, a.y + a.h / 2, a.color);
                        score += 100;
                    });
                    aliens = [];
                    if (boss) {
                        boss.hp -= 50;
                        context.createParticles(boss.x + boss.w / 2, boss.y + boss.h / 2, boss.color);
                    }
                    if (scoreEl) scoreEl.innerText = `Score: ${score} | Wave: ${wave}`;
                }
                context.createParticles(player.x, player.y, '#fff');
                powerUps.splice(i, 1);
            } else if (p.y > canvas.height) {
                powerUps.splice(i, 1);
            }
        }

        if (boss) {
            boss.x += boss.dx;
            if (boss.x <= 0 || boss.x + boss.w >= canvas.width) boss.dx *= -1;
            boss.shootTimer++;
            if (boss.shootTimer > 40) {
                boss.shootTimer = 0;
                const angle = Math.atan2(player.y - (boss.y + boss.h), player.x - (boss.x + boss.w / 2));
                enemyBullets.push({ x: boss.x + boss.w / 2, y: boss.y + boss.h, vx: Math.cos(angle) * 5, vy: Math.sin(angle) * 5, r: 8, color: boss.color });
                if (wave >= 10) {
                    enemyBullets.push({ x: boss.x + boss.w / 2, y: boss.y + boss.h, vx: -3, vy: 4, r: 6, color: '#fff' });
                    enemyBullets.push({ x: boss.x + boss.w / 2, y: boss.y + boss.h, vx: 3, vy: 4, r: 6, color: '#fff' });
                }
            }

            ctx.fillStyle = boss.color;
            ctx.fillRect(boss.x, boss.y, boss.w, boss.h);

            ctx.fillStyle = 'white';
            ctx.beginPath(); ctx.arc(boss.x + boss.w * 0.3, boss.y + boss.h * 0.4, 10, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(boss.x + boss.w * 0.7, boss.y + boss.h * 0.4, 10, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = 'black';
            ctx.beginPath(); ctx.arc(boss.x + boss.w * 0.3, boss.y + boss.h * 0.4, 4, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(boss.x + boss.w * 0.7, boss.y + boss.h * 0.4, 4, 0, Math.PI * 2); ctx.fill();

            ctx.fillStyle = '#334155'; ctx.fillRect(canvas.width / 2 - 100, 10, 200, 10);
            ctx.fillStyle = '#ef4444'; ctx.fillRect(canvas.width / 2 - 100, 10, 200 * (boss.hp / boss.maxHp), 10);

            for (let j = bullets.length - 1; j >= 0; j--) {
                const b = bullets[j];
                if (b.x < boss.x + boss.w && b.x + b.w > boss.x && b.y < boss.y + boss.h && b.y + b.h > boss.y) {
                    boss.hp -= b.dmg;
                    context.createParticles(b.x, b.y, boss.color);
                    bullets.splice(j, 1);
                }
            }
        } else {
            for (let i = aliens.length - 1; i >= 0; i--) {
                const a = aliens[i];
                a.x += a.dx;
                a.y += a.dy;
                if (a.x <= 0 || a.x + a.w >= canvas.width) a.dx *= -1;
                if (a.y + a.h >= player.y - 10) { context.endGame(score); return; }

                if (wave > 3 && Math.random() < 0.005) {
                    enemyBullets.push({ x: a.x + a.w / 2, y: a.y + a.h, vx: 0, vy: 4, r: 4, color: '#fff' });
                }

                ctx.fillStyle = a.color;
                if (a.shape === 1) { ctx.beginPath(); ctx.arc(a.x + a.w / 2, a.y + a.h / 2, a.w / 2, 0, Math.PI * 2); ctx.fill(); }
                else if (a.shape === 2) { ctx.beginPath(); ctx.moveTo(a.x + a.w / 2, a.y); ctx.lineTo(a.x + a.w, a.y + a.h); ctx.lineTo(a.x, a.y + a.h); ctx.fill(); }
                else ctx.fillRect(a.x, a.y, a.w, a.h);

                ctx.fillStyle = 'white';
                ctx.beginPath(); ctx.arc(a.x + a.w * 0.3, a.y + a.h * 0.4, a.w * 0.15, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.arc(a.x + a.w * 0.7, a.y + a.h * 0.4, a.w * 0.15, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = 'black';
                ctx.beginPath(); ctx.arc(a.x + a.w * 0.3, a.y + a.h * 0.4, a.w * 0.05, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.arc(a.x + a.w * 0.7, a.y + a.h * 0.4, a.w * 0.05, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.arc(a.x + a.w * 0.5, a.y + a.h * 0.7, a.w * 0.1, 0, Math.PI * 2); ctx.fill();

                for (let j = bullets.length - 1; j >= 0; j--) {
                    const b = bullets[j];
                    if (b.x < a.x + a.w && b.x + b.w > a.x && b.y < a.y + a.h && b.y + b.h > a.y) {
                        a.hp -= b.dmg;
                        bullets.splice(j, 1);
                        if (a.hp <= 0) {
                            context.createParticles(a.x + a.w / 2, a.y + a.h / 2, a.color);
                            aliens.splice(i, 1);
                            score += 100;
                            if (scoreEl) scoreEl.innerText = `Score: ${score} | Wave: ${wave}`;
                            if (Math.random() < 0.1) {
                                const type = Math.random();
                                let pType = 'shield';
                                if (type < 0.2) pType = 'speed';
                                else if (type < 0.4) pType = 'big';
                                else if (type < 0.6) pType = 'heal';
                                else if (type < 0.8) pType = 'nuke';
                                powerUps.push({ x: a.x, y: a.y, type: pType });
                            }
                        }
                        break;
                    }
                }

                if (aliens[i] && a.y + a.h > player.y && a.x < player.x + player.w && a.x + a.w > player.x) {
                    if (Date.now() < activePowerups.shield) {
                        context.createParticles(a.x + a.w / 2, a.y + a.h / 2, a.color);
                        aliens.splice(i, 1);
                        score += 100;
                        if (scoreEl) scoreEl.innerText = `Score: ${score} | Wave: ${wave}`;
                    } else {
                        context.endGame(score);
                        return;
                    }
                }
            }
        }

        ctx.shadowBlur = 15;
        ctx.shadowColor = '#38bdf8';
        ctx.fillStyle = Date.now() < activePowerups.speed ? '#fbbf24' : '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(player.x + player.w / 2, player.y);
        ctx.lineTo(player.x + player.w, player.y + player.h);
        ctx.lineTo(player.x, player.y + player.h);
        ctx.fill();
        ctx.shadowBlur = 0;

        if (Date.now() < activePowerups.shield) {
            ctx.strokeStyle = '#06b6d4';
            ctx.lineWidth = 2;
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#06b6d4';
            ctx.beginPath();
            ctx.arc(player.x + player.w / 2, player.y + player.h / 2, 25, 0, Math.PI * 2);
            ctx.stroke();
            ctx.shadowBlur = 0;
        }

        ctx.fillStyle = '#334155';
        ctx.fillRect(10, canvas.height - 10, 100, 5);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(10, canvas.height - 10, Math.max(0, 100 * (player.hp / player.maxHp)), 5);

        context.drawParticles();
    }, 30);
}

export default function startInvadersGame(context, explicitVariant = null) {
    if (explicitVariant === 'invaders-endless') {
        context.setHighScoreKey('invaders-endless');
        runInvaders(context, 'endless');
        return;
    }
    if (explicitVariant === 'invaders-boss') {
        context.setHighScoreKey('invaders-boss');
        runInvaders(context, 'boss');
        return;
    }

    const modal = document.createElement('div');
    modal.id = 'invadersModeModal';
    modal.className = 'dynamic-modal open';

    const card = document.createElement('div');
    card.className = 'dynamic-modal-card';
    card.style.textAlign = 'center';
    card.innerHTML = '<h2>Select Mode</h2>';

    const launchMode = (label, mode, key) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mode-btn';
        btn.innerText = label;
        btn.onclick = () => {
            modal.remove();
            context.setHighScoreKey(key);
            runInvaders(context, mode);
        };
        return btn;
    };

    card.appendChild(launchMode('Normal Mode', 'normal', 'invaders'));
    card.appendChild(launchMode('Endless Mode', 'endless', 'invaders-endless'));
    card.appendChild(launchMode('Boss Battle', 'boss', 'invaders-boss'));

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.innerText = 'Cancel';
    cancelBtn.style.cssText = 'margin-top: 0.75rem; background: transparent; color: #94a3b8; text-decoration: underline; clip-path: none;';
    cancelBtn.onclick = () => {
        modal.remove();
        context.exitToLibrary();
    };
    card.appendChild(cancelBtn);

    modal.appendChild(card);
    document.body.appendChild(modal);

    return () => {
        modal.remove();
    };
}

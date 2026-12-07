/**
 * Homepage floating title, canvas particles, interactive UFO, and Auth Aliens.
 */

let ufoIntervalId = null;

export function initHeroLetters() {
    const letters = document.querySelectorAll('.floating-text span');
    letters.forEach((letter) => {
        const randomDelay = Math.random() * 2;
        const randomDuration = 2 + Math.random() * 2;
        letter.style.animationDelay = `${randomDelay}s`;
        letter.style.animationDuration = `${randomDuration}s`;
    });
}

export function initHomePageAnimation() {
    if (document.getElementById('homeBgCanvas')) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'homeBgCanvas';
    canvas.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: -2; background: #020617; transition: opacity 1s;';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    const shapes = [];

    function resize() {
        if (!document.getElementById('homeBgCanvas')) {
            window.removeEventListener('resize', resize);
            return;
        }
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    const colors = ['#f87171', '#fbbf24', '#34d399', '#38bdf8', '#818cf8', '#c084fc'];
    for (let i = 0; i < 50; i++) {
        shapes.push({
            x: Math.random() * width,
            y: Math.random() * height,
            size: Math.random() * 20 + 5,
            dx: (Math.random() - 0.5) * 1,
            dy: (Math.random() - 0.5) * 1,
            rot: Math.random() * Math.PI * 2,
            dRot: (Math.random() - 0.5) * 0.02,
            type: Math.floor(Math.random() * 3),
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }

    function animate() {
        if (!document.getElementById('homeBgCanvas')) return;
        ctx.fillStyle = 'rgba(2, 6, 23, 0.1)';
        ctx.fillRect(0, 0, width, height);

        shapes.forEach(s => {
            s.x += s.dx;
            s.y += s.dy;
            s.rot += s.dRot;

            if (s.x < -50) s.x = width + 50;
            if (s.x > width + 50) s.x = -50;
            if (s.y < -50) s.y = height + 50;
            if (s.y > height + 50) s.y = -50;

            ctx.save();
            ctx.translate(s.x, s.y);
            ctx.rotate(s.rot);
            ctx.fillStyle = s.color;
            ctx.shadowBlur = 15;
            ctx.shadowColor = s.color;
            ctx.beginPath();
            if (s.type === 0) {
                ctx.fillRect(-s.size / 2, -s.size / 2, s.size, s.size);
            } else if (s.type === 1) {
                ctx.moveTo(0, -s.size);
                ctx.lineTo(s.size, s.size);
                ctx.lineTo(-s.size, s.size);
                ctx.fill();
            } else {
                ctx.arc(0, 0, s.size / 2, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        });

        requestAnimationFrame(animate);
    }
    animate();
}

export function stopHomePageDecorations() {
    const bg = document.getElementById('homeBgCanvas');
    if (bg) {
        bg.style.opacity = '0';
        setTimeout(() => bg.remove(), 1000);
    }
    const ufo = document.querySelector('.ufo-container');
    if (ufo) ufo.style.display = 'none';
    if (ufoIntervalId) {
        clearInterval(ufoIntervalId);
        ufoIntervalId = null;
    }
}

export function initUfoController() {
    const ufo = document.querySelector('.ufo-container');
    if (!ufo) return;

    if (!ufo.querySelector('.ufo-beam')) {
        const beam = document.createElement('div');
        beam.className = 'ufo-beam';
        ufo.querySelector('.ufo-ship')?.appendChild(beam);
    }
    const beam = ufo.querySelector('.ufo-beam');
    let isAbducting = false;

    function wander() {
        if (isAbducting || ufo.style.display === 'none') return;
        const x = Math.random() * Math.max(100, window.innerWidth - 100);
        const y = Math.random() * Math.max(100, window.innerHeight - 100);
        const rot = (Math.random() - 0.5) * 30;
        const scale = 0.8 + Math.random() * 0.4;

        ufo.style.transition = 'transform 4s ease-in-out';
        ufo.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${scale})`;

        setTimeout(wander, 4000 + Math.random() * 2000);
    }

    function getTarget() {
        const elements = document.querySelectorAll('h1, h2, p, button, a, span');
        const visible = Array.from(elements).filter(el => {
            const r = el.getBoundingClientRect();
            return r.top > 0 && r.bottom < window.innerHeight && r.left > 0 && r.right < window.innerWidth && el.offsetParent !== null;
        });

        if (visible.length === 0) return null;

        for (let i = 0; i < 10; i++) {
            const el = visible[Math.floor(Math.random() * visible.length)];
            if (el.classList.contains('abduct-target') || (el.tagName === 'SPAN' && el.parentElement?.classList.contains('floating-text'))) {
                return el;
            }

            const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
            const nodes = [];
            let n;
            while ((n = walker.nextNode())) {
                if (n.textContent.trim().length > 0) nodes.push(n);
            }

            if (nodes.length > 0) {
                const node = nodes[Math.floor(Math.random() * nodes.length)];
                const text = node.textContent;
                const charIdx = Math.floor(Math.random() * text.length);
                if (text[charIdx].trim() === '') continue;

                const span = document.createElement('span');
                span.textContent = text[charIdx];
                span.className = 'abduct-target';
                span.style.display = 'inline-block';
                span.style.transition = 'transform 0.5s, opacity 0.5s';

                const before = document.createTextNode(text.substring(0, charIdx));
                const after = document.createTextNode(text.substring(charIdx + 1));

                node.parentNode.insertBefore(before, node);
                node.parentNode.insertBefore(span, node);
                node.parentNode.insertBefore(after, node);
                node.parentNode.removeChild(node);
                return span;
            }
        }
        return null;
    }

    function abduct() {
        if (isAbducting || ufo.style.display === 'none') return;
        const target = getTarget();
        if (!target) return;

        isAbducting = true;
        const rect = target.getBoundingClientRect();
        const tx = rect.left + rect.width / 2 - 30;
        const ty = rect.top - 60;

        ufo.style.transition = 'transform 1.5s ease-in-out';
        ufo.style.transform = `translate(${tx}px, ${ty}px) scale(1)`;

        setTimeout(() => {
            if (beam) {
                beam.style.height = '60px';
                beam.style.opacity = '1';
            }
            setTimeout(() => {
                target.style.transform = 'translateY(-40px) scale(0)';
                target.style.opacity = '0';
                setTimeout(() => {
                    if (beam) {
                        beam.style.height = '0';
                        beam.style.opacity = '0';
                    }
                    setTimeout(() => {
                        isAbducting = false;
                        wander();
                        setTimeout(() => {
                            target.style.transform = '';
                            target.style.opacity = '1';
                        }, 2000);
                    }, 500);
                }, 500);
            }, 500);
        }, 1500);
    }

    wander();
    if (!ufoIntervalId) {
        ufoIntervalId = setInterval(() => {
            if (!isAbducting && !document.hidden && ufo.style.display !== 'none' && Math.random() < 0.4) {
                abduct();
            }
        }, 3500);
    }
}

export function initAuthAliens() {
    const modal = document.getElementById('authModal');
    if (!modal) return;
    const content = modal.firstElementChild;
    if (!content || document.getElementById('alienContainer')) return;

    content.classList.add('auth-modal-content');

    const leftPanel = document.createElement('div');
    leftPanel.className = 'auth-left-panel';
    while (content.firstChild) leftPanel.appendChild(content.firstChild);

    const rememberDiv = document.createElement('div');
    rememberDiv.className = 'auth-remember-row';
    rememberDiv.innerHTML = `<input type="checkbox" id="rememberMeCheck"><label for="rememberMeCheck">Remember Me</label>`;

    const sBtn = leftPanel.querySelector('#authSubmit');
    if (sBtn) leftPanel.insertBefore(rememberDiv, sBtn);
    else leftPanel.appendChild(rememberDiv);

    const rightPanel = document.createElement('div');
    rightPanel.id = 'alienContainer';
    rightPanel.className = 'alien-panel';
    rightPanel.innerHTML = `
    <svg width="100%" height="100%" viewBox="130 70 280 230" xmlns="http://www.w3.org/2000/svg" style="overflow: visible;">
      <defs>
        <style>
          @keyframes alienWobble { 0% { transform: rotate(-2deg); } 100% { transform: rotate(2deg); } }
          .alien-group { animation: alienWobble 2s infinite ease-in-out alternate; transform-box: fill-box; transform-origin: center bottom; }
          .eye-group { transition: transform 0.2s; transform-box: fill-box; transform-origin: center center; }
          .alien-pupil { transition: transform 0.1s; }
          .alien-mouth { transition: d 0.2s; }
        </style>
      </defs>
      <g id="yellow" class="alien-group" style="animation-delay: 0s;">
        <path d="M140 280 L140 220 Q140 180 180 180 Q220 180 220 220 L220 280 Z" fill="#FFC107"/>
        <g class="eye-group"><circle cx="165" cy="225" r="10" fill="white"/><circle cx="165" cy="225" r="5" fill="black" class="alien-pupil"/></g>
        <g class="eye-group"><circle cx="195" cy="225" r="10" fill="white"/><circle cx="195" cy="225" r="5" fill="black" class="alien-pupil"/></g>
        <path d="M165 255 Q180 265 195 255" stroke="black" stroke-width="3" fill="none" stroke-linecap="round" class="alien-mouth"/>
      </g>
      <g id="green" class="alien-group" style="animation-delay: 0.5s;">
        <rect x="210" y="80" width="50" height="200" rx="25" fill="#4CAF50"/>
        <g class="eye-group"><circle cx="235" cy="110" r="7" fill="white"/><circle cx="235" cy="110" r="3" fill="black" class="alien-pupil"/></g>
        <g class="eye-group"><circle cx="225" cy="140" r="7" fill="white"/><circle cx="225" cy="140" r="3" fill="black" class="alien-pupil"/></g>
        <g class="eye-group"><circle cx="245" cy="170" r="7" fill="white"/><circle cx="245" cy="170" r="3" fill="black" class="alien-pupil"/></g>
        <path d="M225 210 Q235 218 245 210" stroke="#1B5E20" stroke-width="3" fill="none" stroke-linecap="round" class="alien-mouth"/>
      </g>
      <g id="blue" class="alien-group" style="animation-delay: 1s;">
        <path d="M265 280 L265 180 Q265 150 300 150 Q335 150 335 180 L335 280 Z" fill="#42A5F5"/>
        <g class="eye-group"><circle cx="300" cy="195" r="18" fill="white"/><circle cx="300" cy="195" r="9" fill="black" class="alien-pupil"/></g>
        <path d="M288 235 Q300 245 312 235" stroke="black" stroke-width="3" fill="none" stroke-linecap="round" class="alien-mouth"/>
      </g>
      <g id="pink" class="alien-group" style="animation-delay: 1.5s;">
        <path d="M330 280 L330 200 L365 160 L400 200 L400 280 Z" fill="#EC407A"/>
        <g class="eye-group"><ellipse cx="350" cy="215" rx="8" ry="5" fill="white" transform="rotate(-15 350 215)"/><circle cx="350" cy="215" r="3" fill="black" class="alien-pupil"/></g>
        <g class="eye-group"><ellipse cx="380" cy="215" rx="8" ry="5" fill="white" transform="rotate(15 380 215)"/><circle cx="380" cy="215" r="3" fill="black" class="alien-pupil"/></g>
        <path d="M355 250 Q365 258 375 250" stroke="black" stroke-width="2" fill="none" stroke-linecap="round" class="alien-mouth"/>
      </g>
    </svg>`;

    content.appendChild(leftPanel);
    content.appendChild(rightPanel);

    const userInput = document.getElementById('username');
    const passInput = document.getElementById('password');
    const closeBtn = document.getElementById('closeModal');
    const pupils = rightPanel.querySelectorAll('.alien-pupil');
    const eyeGroups = rightPanel.querySelectorAll('.eye-group');

    document.addEventListener('pointermove', (e) => {
        if (!modal.classList.contains('show')) return;
        pupils.forEach(p => {
            const rect = p.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
            const dist = Math.min(3, Math.hypot(e.clientX - cx, e.clientY - cy) / 20);
            p.style.transform = `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px)`;
        });
    });

    if (userInput) {
        userInput.addEventListener('focus', () => eyeGroups.forEach(g => (g.style.transform = 'scale(1.2)')));
        userInput.addEventListener('blur', () => eyeGroups.forEach(g => (g.style.transform = 'scale(1)')));
    }

    if (passInput) {
        passInput.addEventListener('focus', () => {
            eyeGroups.forEach(g => {
                g.style.transform = 'scaleY(0.1)';
                const pupil = g.querySelector('.alien-pupil');
                if (pupil) pupil.style.opacity = '0';
            });
        });
        passInput.addEventListener('blur', () => {
            eyeGroups.forEach(g => {
                g.style.transform = 'scaleY(1)';
                const pupil = g.querySelector('.alien-pupil');
                if (pupil) pupil.style.opacity = '1';
            });
        });
    }

    if (closeBtn) {
        const mouths = rightPanel.querySelectorAll('.alien-mouth');
        const originalD = Array.from(mouths).map(m => m.getAttribute('d'));
        closeBtn.addEventListener('mouseenter', () => {
            mouths[0].setAttribute('d', 'M165 265 Q180 255 195 265');
            mouths[1].setAttribute('d', 'M225 218 Q235 210 245 218');
            mouths[2].setAttribute('d', 'M288 245 Q300 235 312 245');
            mouths[3].setAttribute('d', 'M355 258 Q365 250 375 258');
        });
        closeBtn.addEventListener('mouseleave', () => {
            mouths.forEach((m, i) => m.setAttribute('d', originalD[i]));
        });
    }
}

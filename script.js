/* =================================================================
   GIRISH LADE — DOCUMENTARY PORTFOLIO
   Interactions · Animations · JS
   ================================================================= */
(() => {
    'use strict';

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* -------------------------------------------------------------
       1. PRELOADER
    ------------------------------------------------------------- */
    const preloader = document.getElementById('preloader');
    const plCount = document.getElementById('pl-count');
    const plBar = document.getElementById('pl-bar-fill');
    let prog = 0;

    const runLoader = () => {
        const step = () => {
            prog += Math.random() * 9 + 3;
            if (prog >= 100) prog = 100;
            plCount.textContent = String(Math.floor(prog)).padStart(2, '0');
            plBar.style.width = prog + '%';
            if (prog < 100) {
                setTimeout(step, 120 + Math.random() * 120);
            } else {
                setTimeout(() => {
                    preloader.classList.add('done');
                    document.body.classList.add('loaded');
                    startIntro();
                }, 400);
            }
        };
        step();
    };
    window.addEventListener('load', runLoader);
    // Fallback in case load already fired
    if (document.readyState === 'complete') runLoader();

    /* -------------------------------------------------------------
       2. HERO INTRO SEQUENCE
    ------------------------------------------------------------- */
    function startIntro() {
        const title = document.querySelector('.hero-title');
        const subtitle = document.getElementById('hero-subtitle');
        if (title) title.classList.add('in');
        if (subtitle) subtitle.classList.add('in');
    }

    /* -------------------------------------------------------------
       3. SCROLL PROGRESS + NAV STATE + HIDE ON SCROLL DOWN
    ------------------------------------------------------------- */
    const progressFill = document.getElementById('progress-fill');
    const nav = document.getElementById('nav');
    let lastY = 0;

    const onScroll = () => {
        const y = window.scrollY;
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? (y / docH) * 100 : 0;
        if (progressFill) progressFill.style.width = pct + '%';

        nav.classList.toggle('scrolled', y > 40);

        // hide nav when scrolling down, show when up (only past hero)
        if (y > lastY && y > 600) nav.classList.add('hidden');
        else nav.classList.remove('hidden');
        lastY = y;

        updateSceneDots(y);
        updateTimelineProgress();
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    /* -------------------------------------------------------------
       4. CUSTOM CURSOR
    ------------------------------------------------------------- */
    const cursor = document.getElementById('cursor');
    const cursorDot = cursor.querySelector('.cursor-dot');
    const cursorRing = cursor.querySelector('.cursor-ring');
    const cursorLabel = document.getElementById('cursor-label');
    let mx = 0, my = 0, rx = 0, ry = 0;

    window.addEventListener('mousemove', (e) => {
        mx = e.clientX; my = e.clientY;
        cursorDot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
        cursorLabel.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    });

    if (!prefersReduced) {
        const ringLoop = () => {
            rx += (mx - rx) * 0.18;
            ry += (my - ry) * 0.18;
            cursorRing.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
            requestAnimationFrame(ringLoop);
        };
        ringLoop();
    } else {
        cursorRing.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    }

    // hover labels
    const hoverTargets = document.querySelectorAll('[data-cursor]');
    hoverTargets.forEach((el) => {
        el.addEventListener('mouseenter', () => {
            document.body.classList.add('cursor-hover');
            const label = el.getAttribute('data-cursor');
            if (label && label !== '') cursorLabel.textContent = label.toUpperCase();
            else cursorLabel.textContent = 'VIEW';
        });
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });

    /* -------------------------------------------------------------
       5. REVEAL ON SCROLL (Intersection Observer)
    ------------------------------------------------------------- */
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });

    document.querySelectorAll('[data-reveal]').forEach((el) => revealObserver.observe(el));

    // Subtitle lines (staggered)
    const subBlocks = document.querySelectorAll('[data-subtitles]');
    const subObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const lines = entry.target.querySelectorAll('.sub-line');
                lines.forEach((l, i) => setTimeout(() => l.classList.add('in'), i * 350));
                subObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.4 });
    subBlocks.forEach((b) => subObserver.observe(b));

    // Credits roll
    const credits = document.getElementById('credits-roll');
    if (credits) {
        const cObs = new IntersectionObserver((e) => {
            e.forEach((en) => { if (en.isIntersecting) { credits.classList.add('in'); cObs.unobserve(credits); } });
        }, { threshold: 0.3 });
        cObs.observe(credits);
    }

    /* -------------------------------------------------------------
       6. COUNT-UP STATS
    ------------------------------------------------------------- */
    const counters = document.querySelectorAll('.stat-num');
    const countObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const target = parseInt(el.getAttribute('data-count'), 10);
            const dur = 1500;
            const start = performance.now();
            const tick = (now) => {
                const p = Math.min((now - start) / dur, 1);
                const val = Math.floor((1 - Math.pow(1 - p, 3)) * target);
                el.textContent = val;
                if (p < 1) requestAnimationFrame(tick);
                else el.textContent = target;
            };
            requestAnimationFrame(tick);
            countObserver.unobserve(el);
        });
    }, { threshold: 0.6 });
    counters.forEach((c) => countObserver.observe(c));

    /* -------------------------------------------------------------
       7. SKILL METERS
    ------------------------------------------------------------- */
    const meters = document.querySelectorAll('[data-meter]');
    const meterObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const m = entry.target;
            m.style.width = m.getAttribute('data-meter') + '%';
            meterObserver.unobserve(m);
        });
    }, { threshold: 0.5 });
    meters.forEach((m) => meterObserver.observe(m));

    /* -------------------------------------------------------------
       8. 3D TILT CARDS
    ------------------------------------------------------------- */
    if (!prefersReduced && window.matchMedia('(pointer:fine)').matches) {
        const tiltEls = document.querySelectorAll('[data-tilt]');
        tiltEls.forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const r = card.getBoundingClientRect();
                const px = (e.clientX - r.left) / r.width - 0.5;
                const py = (e.clientY - r.top) / r.height - 0.5;
                card.style.transform = `perspective(900px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg) translateY(-4px)`;
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'perspective(900px) rotateY(0) rotateX(0) translateY(0)';
            });
        });

        // Magnetic buttons
        const magnets = document.querySelectorAll('.magnetic');
        magnets.forEach((btn) => {
            btn.addEventListener('mousemove', (e) => {
                const r = btn.getBoundingClientRect();
                const x = e.clientX - r.left - r.width / 2;
                const y = e.clientY - r.top - r.height / 2;
                btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
            });
            btn.addEventListener('mouseleave', () => { btn.style.transform = 'translate(0,0)'; });
        });
    }

    /* -------------------------------------------------------------
       9. ROTATING HERO SUBTITLE
    ------------------------------------------------------------- */
    const rotWords = ['Founder', 'AI Innovator', 'Builder', 'Problem Solver', 'Cloud Architect'];
    const rotEl = document.getElementById('sub-rotate');
    if (rotEl && !prefersReduced) {
        let ri = 0;
        setInterval(() => {
            rotEl.style.opacity = '0';
            rotEl.style.transform = 'translateY(8px)';
            rotEl.style.transition = '0.3s ease';
            setTimeout(() => {
                ri = (ri + 1) % rotWords.length;
                rotEl.textContent = rotWords[ri];
                rotEl.style.opacity = '1';
                rotEl.style.transform = 'translateY(0)';
            }, 300);
        }, 2600);
    }

    /* -------------------------------------------------------------
       10. SCENE NAV DOTS (active state via sections)
    ------------------------------------------------------------- */
    const scenes = Array.from(document.querySelectorAll('[data-scene]'));
    const dots = Array.from(document.querySelectorAll('.scene-dot'));
    const navLinks = Array.from(document.querySelectorAll('.nav-links a'));

    function updateSceneDots(y) {
        const mid = y + window.innerHeight / 2;
        let activeId = scenes[0]?.id;
        scenes.forEach((s) => {
            if (s.offsetTop <= mid) activeId = s.id;
        });
        dots.forEach((d) => d.classList.toggle('active', d.getAttribute('href') === '#' + activeId));
        navLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + activeId));
    }

    /* -------------------------------------------------------------
       11. TIMELINE PROGRESS
    ------------------------------------------------------------- */
    const tlTrack = document.getElementById('timeline-track');
    const tlFill = document.getElementById('tl-progress-fill');
    function updateTimelineProgress() {
        if (!tlTrack || !tlFill) return;
        const r = tlTrack.getBoundingClientRect();
        const vh = window.innerHeight;
        const total = r.height + vh * 0.5;
        const passed = Math.min(Math.max(vh * 0.5 - r.top, 0), total);
        const pct = (passed / total) * 100;
        tlFill.style.height = pct + '%';
    }

    /* -------------------------------------------------------------
       12. TIMELINE ITEMS REVEAL
    ------------------------------------------------------------- */
    const tlItems = document.querySelectorAll('.tl-item');
    const tlObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) { entry.target.classList.add('in'); tlObserver.unobserve(entry.target); }
        });
    }, { threshold: 0.3 });
    tlItems.forEach((t) => tlObserver.observe(t));

    /* -------------------------------------------------------------
       13. SMOOTH ANCHOR SCROLL
    ------------------------------------------------------------- */
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
        a.addEventListener('click', (e) => {
            const id = a.getAttribute('href');
            if (id === '#') return;
            const target = document.querySelector(id);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
                nav.classList.remove('menu-open');
            }
        });
    });

    /* -------------------------------------------------------------
       14. MOBILE MENU
    ------------------------------------------------------------- */
    const burger = document.getElementById('nav-burger');
    burger?.addEventListener('click', () => nav.classList.toggle('menu-open'));

    /* -------------------------------------------------------------
       15. HERO PARALLAX
    ------------------------------------------------------------- */
    const heroBg = document.getElementById('hero-bg');
    const parallaxEls = document.querySelectorAll('[data-parallax]');
    if (!prefersReduced) {
        window.addEventListener('scroll', () => {
            const y = window.scrollY;
            if (heroBg && y < window.innerHeight) {
                heroBg.style.transform = `translateY(${y * 0.3}px) scale(1.05)`;
            }
            parallaxEls.forEach((el) => {
                const s = parseFloat(el.getAttribute('data-parallax')) || 0.1;
                el.style.transform = `translateY(${y * s}px)`;
            });
        }, { passive: true });
    }

    /* -------------------------------------------------------------
       16. DOCUMENTARY TIMECODE
    ------------------------------------------------------------- */
    const tcEl = document.getElementById('timecode');
    let f = 0, s = 0, m = 0, h = 1;
    const pad = (n) => String(n).padStart(2, '0');
    const tickTC = () => {
        f++;
        if (f >= 24) { f = 0; s++; if (s >= 60) { s = 0; m++; if (m >= 60) { m = 0; h++; } } }
        if (tcEl) tcEl.textContent = `${pad(h)}:${pad(m)}:${pad(s)}:${pad(f)}`;
        setTimeout(tickTC, 1000 / 24);
    };
    tickTC();

    /* -------------------------------------------------------------
       17. PARTICLE FIELD (canvas)
    ------------------------------------------------------------- */
    const canvas = document.createElement('canvas');
    canvas.id = 'field';
    Object.assign(canvas.style, {
        position: 'fixed', inset: '0', width: '100%', height: '100%',
        zIndex: '1', pointerEvents: 'none'
    });
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    let W, H, particles = [];

    const resize = () => {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    if (!prefersReduced) {
        class P {
            constructor() { this.reset(true); }
            reset(init) {
                this.x = Math.random() * W;
                this.y = init ? Math.random() * H : H + 10;
                this.r = Math.random() * 1.6 + 0.4;
                this.spd = Math.random() * 0.5 + 0.15;
                this.o = Math.random() * 0.5 + 0.1;
                this.c = Math.random() > 0.78 ? '232,176,75' : '0,229,255';
            }
            update() {
                this.y -= this.spd;
                if (this.y < -10) this.reset(false);
            }
            draw() {
                ctx.beginPath();
                ctx.fillStyle = `rgba(${this.c},${this.o})`;
                ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        const count = Math.min(Math.floor(W / 18), 120);
        for (let i = 0; i < count; i++) particles.push(new P());
        const loop = () => {
            ctx.clearRect(0, 0, W, H);
            particles.forEach((p) => { p.update(); p.draw(); });
            requestAnimationFrame(loop);
        };
        loop();

        // pointer parallax on field
        window.addEventListener('mousemove', (e) => {
            const dx = (e.clientX / W - 0.5) * 12;
            const dy = (e.clientY / H - 0.5) * 12;
            canvas.style.transform = `translate(${dx}px, ${dy}px)`;
        });
    }

    // initial call
    onScroll();
})();

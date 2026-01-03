/**
 * Motion Graphics - Interactive Experience with Explore Mode
 * Complete navigation, demos, and Kinetic Typography Explore Mode
 */

// ============================================
// CONFIGURATION
// ============================================
const CONFIG = {
    shapes: { count: 12, types: ['circle', 'triangle', 'hexagon', 'square', 'ring'], minSize: 30, maxSize: 90 },
    particles: { count: 25, colors: ['#a855f7', '#3b82f6', '#06b6d4', '#ec4899', '#10b981'] },
    parallax: { intensity: 0.02, smoothing: 0.1 }
};

// ============================================
// STATE
// ============================================
const state = {
    currentSection: 'hero',
    isTransitioning: false,
    mouse: { x: window.innerWidth / 2, y: window.innerHeight / 2, targetX: window.innerWidth / 2, targetY: window.innerHeight / 2 },
    shapes: [],
    isAnimating: true,
    kineticStyle: 'bounce',
    demoParticles: [],
    // Explore mode state
    explore: {
        text: 'MOTION',
        animType: 'bounce',
        speed: 2,        // 1=slow, 2=medium, 3=fast
        intensity: 2,    // 1=low, 2=medium, 3=high
        direction: 'down',
        spacing: 0,
        loop: true
    }
};

let DOM = {};

// ============================================
// UTILITIES
// ============================================
const random = (min, max) => Math.random() * (max - min) + min;
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const lerp = (a, b, t) => a + (b - a) * t;
const delay = ms => new Promise(r => setTimeout(r, ms));

// ============================================
// SHAPES SYSTEM
// ============================================
function createShape(container, index) {
    const shape = document.createElement('div');
    const type = CONFIG.shapes.types[randomInt(0, CONFIG.shapes.types.length - 1)];
    const size = random(CONFIG.shapes.minSize, CONFIG.shapes.maxSize);
    const x = random(5, 95), y = random(5, 95);
    const duration = random(15, 30), d = random(0, 5);
    const opacity = random(0.3, 0.6);

    shape.className = `floating-shape shape-${type}`;
    shape.style.cssText = `left:${x}%;top:${y}%;width:${type !== 'triangle' ? size + 'px' : '0'};height:${type !== 'triangle' ? size + 'px' : '0'};--shape-opacity:${opacity};animation-duration:${duration}s;animation-delay:${d}s;`;

    if (type === 'triangle') {
        const s = size / 2;
        shape.style.borderLeftWidth = s + 'px';
        shape.style.borderRightWidth = s + 'px';
        shape.style.borderBottomWidth = (s * 1.73) + 'px';
    }

    container.appendChild(shape);
    setTimeout(() => shape.style.opacity = opacity, d * 1000);
    state.shapes.push({ element: shape, parallaxFactor: random(0.3, 1.5), floatOffset: random(0, Math.PI * 2) });
}

function initShapes() {
    const layers = [DOM.shapesLayer, DOM.exploreShapesLayer].filter(Boolean);
    layers.forEach(layer => { for (let i = 0; i < CONFIG.shapes.count; i++) createShape(layer, i); });
}

function updateShapes(timestamp) {
    const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    const ox = (state.mouse.x - cx) * CONFIG.parallax.intensity;
    const oy = (state.mouse.y - cy) * CONFIG.parallax.intensity;
    state.shapes.forEach(s => {
        const px = ox * s.parallaxFactor, py = oy * s.parallaxFactor;
        const fx = Math.sin(timestamp / 3000 + s.floatOffset) * 10;
        const fy = Math.cos(timestamp / 2500 + s.floatOffset) * 10;
        s.element.style.transform = `translate(${px + fx}px, ${py + fy}px)`;
    });
}

// ============================================
// PARTICLES
// ============================================
function createParticle(layer, initialDelay = 0) {
    const p = document.createElement('div');
    p.className = 'particle';
    const x = random(0, 100), size = random(2, 5), dur = random(10, 18);
    const color = CONFIG.particles.colors[randomInt(0, CONFIG.particles.colors.length - 1)];
    p.style.cssText = `left:${x}%;bottom:-10px;width:${size}px;height:${size}px;background:${color};box-shadow:0 0 ${size * 3}px ${color};animation:particleRise ${dur}s linear ${initialDelay}s forwards;`;
    layer.appendChild(p);
    setTimeout(() => { if (p.parentNode) { p.remove(); if (state.isAnimating) createParticle(layer, 0); } }, (dur + initialDelay) * 1000);
}

function initParticles() {
    if (DOM.particlesLayer) for (let i = 0; i < CONFIG.particles.count; i++) createParticle(DOM.particlesLayer, random(0, 8));
}

// ============================================
// NAVIGATION
// ============================================
function showSection(sectionId) {
    if (state.isTransitioning) return;
    state.isTransitioning = true;

    const overlay = DOM.transitionOverlay;
    overlay.classList.remove('reverse');
    overlay.classList.add('active');

    setTimeout(() => {
        ['hero', 'exploreSection', 'kineticSection', 'kineticExploreSection', 'particlesSection', 'transformsSection', 'transitionsSection'].forEach(id => {
            const el = document.getElementById(id);
            if (el) { el.classList.remove('section-active', 'section-exit'); if (id === 'hero' && sectionId !== 'hero') el.classList.add('section-hidden'); }
        });

        const target = document.getElementById(sectionId);
        if (target) { target.classList.remove('section-hidden'); target.classList.add('section-active'); }
        if (sectionId === 'hero') DOM.hero?.classList.remove('section-hidden');

        state.currentSection = sectionId;
        if (sectionId === 'particlesSection') initParticlesDemo();
        if (sectionId === 'kineticExploreSection') initExplorePreview();

        setTimeout(() => {
            overlay.classList.remove('active');
            overlay.classList.add('reverse');
            setTimeout(() => { overlay.classList.remove('reverse'); state.isTransitioning = false; }, 600);
        }, 100);
    }, 500);
}

function handleCardClick(e) {
    const card = e.target.closest('.feature-card');
    if (!card) return;
    const map = { 'kinetic': 'kineticSection', 'particles': 'particlesSection', 'transforms': 'transformsSection', 'transitions': 'transitionsSection' };
    if (map[card.dataset.section]) showSection(map[card.dataset.section]);
}

function handleBackClick(e) {
    const btn = e.target.closest('.section-back-btn');
    if (!btn) return;
    const back = btn.dataset.back;
    if (back === 'explore') showSection('exploreSection');
    else if (back === 'kinetic') showSection('kineticSection');
}

// ============================================
// KINETIC TYPOGRAPHY DEMO
// ============================================
async function playKineticDemo() {
    const container = DOM.kineticDemoText;
    if (!container) return;
    container.innerHTML = '';
    const text = 'MOTION';

    text.split('').forEach((char, i) => {
        const span = document.createElement('span');
        span.className = 'kinetic-letter';
        span.textContent = char;
        span.style.animationDelay = `${i * 100}ms`;
        container.appendChild(span);
    });

    const letters = container.querySelectorAll('.kinetic-letter');
    for (let i = 0; i < letters.length; i++) { letters[i].classList.add('animate-in'); await delay(100); }
    await delay(600);

    letters.forEach((letter, i) => {
        letter.classList.remove('animate-in');
        letter.style.opacity = '1';
        letter.style.transform = 'translateY(0)';
        letter.style.animationDelay = `${i * 120}ms`;
        letter.classList.add(`style-${state.kineticStyle}`);
    });
}

function changeKineticStyle(style) {
    state.kineticStyle = style;
    document.querySelectorAll('[data-kinetic-style]').forEach(btn => btn.classList.toggle('active', btn.dataset.kineticStyle === style));
    const letters = DOM.kineticDemoText?.querySelectorAll('.kinetic-letter');
    if (letters?.length) {
        letters.forEach((letter, i) => {
            letter.classList.remove('style-bounce', 'style-wave', 'style-rotate');
            letter.style.animationDelay = `${i * 120}ms`;
            letter.classList.add(`style-${style}`);
        });
    }
}

// ============================================
// EXPLORE MODE
// ============================================
function initExplorePreview() {
    updateExplorePreview();
}

function updateExplorePreview() {
    const container = DOM.explorePreviewText;
    if (!container) return;

    const { text, animType, speed, intensity, direction, spacing, loop } = state.explore;
    container.innerHTML = '';
    container.style.gap = `${spacing}px`;

    const speedClass = speed === 1 ? 'speed-slow' : speed === 3 ? 'speed-fast' : '';
    const intensityClass = intensity === 1 ? 'intensity-low' : intensity === 3 ? 'intensity-high' : '';
    const dirClass = direction !== 'down' ? `dir-${direction}` : '';
    const loopClass = loop ? '' : 'no-loop';

    text.split('').forEach((char, i) => {
        const span = document.createElement('span');
        span.className = 'kinetic-letter';
        span.textContent = char === ' ' ? '\u00A0' : char;
        span.style.opacity = '1';
        span.style.transform = 'translateY(0)';
        span.style.animationDelay = `${i * 100}ms`;

        // Apply style classes
        span.classList.add(`style-${animType}`);
        if (speedClass) span.classList.add(speedClass);
        if (intensityClass) span.classList.add(intensityClass);
        if (dirClass) span.classList.add(dirClass);
        if (loopClass) span.classList.add(loopClass);

        container.appendChild(span);
    });
}

async function playExploreAnimation() {
    const container = DOM.explorePreviewText;
    if (!container) return;

    // Reset and replay
    container.innerHTML = '';
    const { text, animType, speed, intensity, direction, spacing, loop } = state.explore;
    container.style.gap = `${spacing}px`;

    const speedClass = speed === 1 ? 'speed-slow' : speed === 3 ? 'speed-fast' : '';
    const intensityClass = intensity === 1 ? 'intensity-low' : intensity === 3 ? 'intensity-high' : '';
    const dirClass = direction !== 'down' ? `dir-${direction}` : '';
    const loopClass = loop ? '' : 'no-loop';

    // Create letters
    text.split('').forEach((char, i) => {
        const span = document.createElement('span');
        span.className = 'kinetic-letter';
        span.textContent = char === ' ' ? '\u00A0' : char;
        span.style.animationDelay = `${i * 80}ms`;
        container.appendChild(span);
    });

    // Animate in
    const letters = container.querySelectorAll('.kinetic-letter');
    for (let i = 0; i < letters.length; i++) { letters[i].classList.add('animate-in'); await delay(80); }
    await delay(500);

    // Apply style
    letters.forEach((letter, i) => {
        letter.classList.remove('animate-in');
        letter.style.opacity = '1';
        letter.style.transform = 'translateY(0)';
        letter.style.animationDelay = `${i * 100}ms`;
        letter.classList.add(`style-${animType}`);
        if (speedClass) letter.classList.add(speedClass);
        if (intensityClass) letter.classList.add(intensityClass);
        if (dirClass) letter.classList.add(dirClass);
        if (loopClass) letter.classList.add(loopClass);
    });
}

function updateSpeedLabel() {
    const val = state.explore.speed;
    const labels = { 1: 'Slow', 2: 'Medium', 3: 'Fast' };
    const el = document.getElementById('speedValue');
    if (el) el.textContent = labels[val];
}

function updateIntensityLabel() {
    const val = state.explore.intensity;
    const labels = { 1: 'Low', 2: 'Medium', 3: 'High' };
    const el = document.getElementById('intensityValue');
    if (el) el.textContent = labels[val];
}

function updateSpacingLabel() {
    const el = document.getElementById('spacingValue');
    if (el) el.textContent = `${state.explore.spacing}px`;
}

function initExploreControls() {
    // Text input
    const textInput = document.getElementById('exploreTextInput');
    if (textInput) {
        textInput.addEventListener('input', (e) => {
            state.explore.text = e.target.value.toUpperCase() || 'MOTION';
            updateExplorePreview();
        });
    }

    // Animation type buttons
    document.querySelectorAll('[data-anim]').forEach(btn => {
        btn.addEventListener('click', () => {
            state.explore.animType = btn.dataset.anim;
            document.querySelectorAll('[data-anim]').forEach(b => b.classList.toggle('active', b === btn));
            updateExplorePreview();
        });
    });

    // Speed slider
    const speedSlider = document.getElementById('speedSlider');
    if (speedSlider) {
        speedSlider.addEventListener('input', (e) => {
            state.explore.speed = parseInt(e.target.value);
            updateSpeedLabel();
            updateExplorePreview();
        });
    }

    // Intensity slider
    const intensitySlider = document.getElementById('intensitySlider');
    if (intensitySlider) {
        intensitySlider.addEventListener('input', (e) => {
            state.explore.intensity = parseInt(e.target.value);
            updateIntensityLabel();
            updateExplorePreview();
        });
    }

    // Direction buttons
    document.querySelectorAll('[data-dir]').forEach(btn => {
        btn.addEventListener('click', () => {
            state.explore.direction = btn.dataset.dir;
            document.querySelectorAll('[data-dir]').forEach(b => b.classList.toggle('active', b === btn));
            updateExplorePreview();
        });
    });

    // Spacing slider
    const spacingSlider = document.getElementById('spacingSlider');
    if (spacingSlider) {
        spacingSlider.addEventListener('input', (e) => {
            state.explore.spacing = parseInt(e.target.value);
            updateSpacingLabel();
            updateExplorePreview();
        });
    }

    // Loop toggle
    document.querySelectorAll('[data-loop]').forEach(btn => {
        btn.addEventListener('click', () => {
            state.explore.loop = btn.dataset.loop === 'on';
            document.querySelectorAll('[data-loop]').forEach(b => b.classList.toggle('active', b.dataset.loop === (state.explore.loop ? 'on' : 'off')));
            updateExplorePreview();
        });
    });

    // Play button
    const playBtn = document.getElementById('explorePlayBtn');
    if (playBtn) playBtn.addEventListener('click', playExploreAnimation);

    // Open explore mode button
    const openBtn = document.getElementById('openExploreMode');
    if (openBtn) openBtn.addEventListener('click', () => showSection('kineticExploreSection'));
}

// ============================================
// PARTICLES DEMO
// ============================================
function initParticlesDemo() {
    const stage = DOM.particlesStage;
    if (!stage) return;
    stage.innerHTML = '';
    state.demoParticles = [];

    for (let i = 0; i < 50; i++) {
        const p = document.createElement('div');
        p.className = 'demo-particle';
        const size = random(4, 20);
        const x = random(10, 90), y = random(10, 90);
        const color = CONFIG.particles.colors[randomInt(0, CONFIG.particles.colors.length - 1)];
        p.style.cssText = `left:${x}%;top:${y}%;width:${size}px;height:${size}px;background:${color};box-shadow:0 0 ${size * 2}px ${color};`;
        stage.appendChild(p);
        state.demoParticles.push({ el: p, speed: random(0.5, 2) });
    }
}

function updateParticlesDemo() {
    if (state.currentSection !== 'particlesSection') return;
    const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    state.demoParticles.forEach(p => {
        const dx = (state.mouse.x - cx) * 0.03 * p.speed;
        const dy = (state.mouse.y - cy) * 0.03 * p.speed;
        p.el.style.transform = `translate(${dx}px, ${dy}px)`;
    });
}

// ============================================
// EASING DEMO
// ============================================
function playEasingDemo() {
    const balls = document.querySelectorAll('.easing-ball');
    balls.forEach(ball => { ball.classList.remove('animate'); ball.style.left = '0'; });
    setTimeout(() => balls.forEach(ball => ball.classList.add('animate')), 50);
}

// ============================================
// MOUSE & CURSOR
// ============================================
function handleMouseMove(e) {
    state.mouse.targetX = e.clientX;
    state.mouse.targetY = e.clientY;
    DOM.cursorFollower?.classList.add('active');
}

function updateCursor() {
    state.mouse.x = lerp(state.mouse.x, state.mouse.targetX, CONFIG.parallax.smoothing);
    state.mouse.y = lerp(state.mouse.y, state.mouse.targetY, CONFIG.parallax.smoothing);
    if (DOM.cursorFollower) {
        DOM.cursorFollower.style.left = state.mouse.x + 'px';
        DOM.cursorFollower.style.top = state.mouse.y + 'px';
    }
}

// ============================================
// CARD HOVER
// ============================================
function initCardHover() {
    document.querySelectorAll('.feature-card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mouse-x', ((e.clientX - rect.left) / rect.width) * 100 + '%');
            card.style.setProperty('--mouse-y', ((e.clientY - rect.top) / rect.height) * 100 + '%');
        });
    });
}

// ============================================
// ANIMATION LOOP
// ============================================
function animate(timestamp) {
    if (!state.isAnimating) return;
    updateCursor();
    updateShapes(timestamp);
    updateParticlesDemo();
    requestAnimationFrame(animate);
}

// ============================================
// INIT
// ============================================
function initDOM() {
    DOM = {
        hero: document.getElementById('hero'),
        exploreSection: document.getElementById('exploreSection'),
        shapesLayer: document.getElementById('shapesLayer'),
        exploreShapesLayer: document.getElementById('exploreShapesLayer'),
        particlesLayer: document.getElementById('particlesLayer'),
        cursorFollower: document.getElementById('cursorFollower'),
        ctaBtn: document.getElementById('ctaBtn'),
        backBtn: document.getElementById('backBtn'),
        transitionOverlay: document.getElementById('transitionOverlay'),
        cardsGrid: document.getElementById('cardsGrid'),
        kineticDemoText: document.getElementById('kineticDemoText'),
        kineticPlayBtn: document.getElementById('kineticPlayBtn'),
        particlesStage: document.getElementById('particlesStage'),
        easingPlayBtn: document.getElementById('easingPlayBtn'),
        explorePreviewText: document.getElementById('explorePreviewText')
    };
}

function init() {
    console.log('🎬 Motion Graphics with Explore Mode');

    initDOM();
    initShapes();
    initParticles();
    initCardHover();
    initExploreControls();

    // Navigation
    DOM.ctaBtn?.addEventListener('click', () => showSection('exploreSection'));
    DOM.backBtn?.addEventListener('click', () => showSection('hero'));
    DOM.cardsGrid?.addEventListener('click', handleCardClick);
    document.querySelectorAll('.section-back-btn').forEach(btn => btn.addEventListener('click', handleBackClick));

    // Kinetic demo
    DOM.kineticPlayBtn?.addEventListener('click', playKineticDemo);
    document.querySelectorAll('[data-kinetic-style]').forEach(btn => {
        btn.addEventListener('click', () => changeKineticStyle(btn.dataset.kineticStyle));
    });

    // Easing demo
    DOM.easingPlayBtn?.addEventListener('click', playEasingDemo);

    // Mouse
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', () => DOM.cursorFollower?.classList.remove('active'));
    document.addEventListener('touchmove', e => {
        if (e.touches[0]) { state.mouse.targetX = e.touches[0].clientX; state.mouse.targetY = e.touches[0].clientY; }
    }, { passive: true });

    // Window
    window.addEventListener('resize', () => {
        state.mouse.x = state.mouse.targetX = window.innerWidth / 2;
        state.mouse.y = state.mouse.targetY = window.innerHeight / 2;
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) state.isAnimating = false;
        else { state.isAnimating = true; requestAnimationFrame(animate); }
    });

    // Keyboard
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            if (state.currentSection === 'kineticExploreSection') showSection('kineticSection');
            else if (state.currentSection.includes('Section') && state.currentSection !== 'exploreSection') showSection('exploreSection');
            else if (state.currentSection === 'exploreSection') showSection('hero');
        }
    });

    requestAnimationFrame(animate);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();

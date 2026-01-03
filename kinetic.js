/**
 * Kinetic Typography Animation Controller
 * 
 * Features:
 * - Text splitting into individual letter spans
 * - Staggered animation timing
 * - Multiple animation styles (bounce, wave, rotate, glitch)
 * - Play/pause/reset controls
 * - Smooth looping animations
 */

// ============================================
// CONFIGURATION
// ============================================

const CONFIG = {
    staggerDelay: 100,      // Delay between each letter (ms)
    entryDuration: 800,     // Entry animation duration (ms)
    defaultStyle: 'bounce', // Default animation style
    stylePrefix: 'style-'   // CSS class prefix for styles
};

// ============================================
// STATE MANAGEMENT
// ============================================

const state = {
    currentText: '',
    currentStyle: CONFIG.defaultStyle,
    isAnimating: false,
    isPaused: false,
    letters: []
};

// DOM references (initialized on DOMContentLoaded)
let DOM = {};

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Creates a delay promise
 */
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Sanitizes input text
 */
function sanitizeText(text) {
    return text.replace(/[<>]/g, '').toUpperCase().trim();
}

// ============================================
// LETTER CREATION
// ============================================

/**
 * Creates a single letter span element
 */
function createLetterElement(char, index) {
    const span = document.createElement('span');
    span.className = 'kinetic-letter';
    span.textContent = char === ' ' ? '\u00A0' : char;
    span.dataset.index = index;
    span.style.animationDelay = `${index * CONFIG.staggerDelay}ms`;
    return span;
}

/**
 * Splits text into individual letter elements
 */
function splitTextIntoLetters(text) {
    return text.split('').map((char, index) => createLetterElement(char, index));
}

// ============================================
// ANIMATION CONTROL
// ============================================

/**
 * Starts the kinetic typography animation
 */
async function startAnimation() {
    console.log('Starting animation...');

    // Get text from input
    const text = sanitizeText(DOM.textInput.value);
    console.log('Text to animate:', text);

    if (!text) {
        // Shake input to indicate error
        DOM.textInput.classList.add('shake');
        setTimeout(() => DOM.textInput.classList.remove('shake'), 500);
        return;
    }

    state.currentText = text;
    state.isAnimating = true;
    state.isPaused = false;

    // Clear previous letters
    DOM.stageText.innerHTML = '';
    state.letters = [];

    // Create new letter elements
    state.letters = splitTextIntoLetters(text);
    console.log('Created', state.letters.length, 'letters');

    // Add letters to stage
    state.letters.forEach(letter => {
        DOM.stageText.appendChild(letter);
    });

    // Fade out input section
    DOM.inputSection.style.opacity = '0.3';
    DOM.inputSection.style.pointerEvents = 'none';

    // Show controls
    DOM.controls.classList.add('visible');

    // Trigger entry animations with stagger
    for (let i = 0; i < state.letters.length; i++) {
        state.letters[i].classList.add('animate-in');
        await delay(CONFIG.staggerDelay);
    }

    // Wait for entry animations to complete
    await delay(CONFIG.entryDuration);

    // Apply looping animation style
    applyAnimationStyle(state.currentStyle);
    console.log('Animation started with style:', state.currentStyle);
}

/**
 * Applies the selected animation style to all letters
 */
function applyAnimationStyle(style) {
    const styleClass = CONFIG.stylePrefix + style;

    state.letters.forEach((letter, index) => {
        // Remove all style classes
        letter.classList.remove('style-bounce', 'style-wave', 'style-rotate', 'style-glitch', 'animate-in');

        // Add new style with staggered delay
        letter.style.animationDelay = `${index * (CONFIG.staggerDelay * 1.2)}ms`;
        letter.classList.add(styleClass);

        // Handle pause state
        if (state.isPaused) {
            letter.classList.add('paused');
        }
    });
}

/**
 * Toggles animation pause state
 */
function togglePause() {
    state.isPaused = !state.isPaused;

    const iconPause = DOM.pauseBtn.querySelector('.icon-pause');
    const iconPlay = DOM.pauseBtn.querySelector('.icon-play');

    if (state.isPaused) {
        state.letters.forEach(letter => letter.classList.add('paused'));
        iconPause.classList.add('hidden');
        iconPlay.classList.remove('hidden');
    } else {
        state.letters.forEach(letter => letter.classList.remove('paused'));
        iconPause.classList.remove('hidden');
        iconPlay.classList.add('hidden');
    }
}

/**
 * Resets the animation to initial state
 */
function resetAnimation() {
    console.log('Resetting animation...');

    state.isAnimating = false;
    state.isPaused = false;
    state.letters = [];

    // Clear stage
    DOM.stageText.innerHTML = '';

    // Hide controls
    DOM.controls.classList.remove('visible');

    // Show input section
    DOM.inputSection.style.opacity = '1';
    DOM.inputSection.style.pointerEvents = 'auto';

    // Reset pause button icon
    const iconPause = DOM.pauseBtn.querySelector('.icon-pause');
    const iconPlay = DOM.pauseBtn.querySelector('.icon-play');
    if (iconPause) iconPause.classList.remove('hidden');
    if (iconPlay) iconPlay.classList.add('hidden');

    // Focus input
    DOM.textInput.focus();
}

/**
 * Changes the animation style
 */
function changeStyle(style) {
    state.currentStyle = style;

    // Update active button
    DOM.styleButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.style === style);
    });

    // Apply new style if animating
    if (state.isAnimating && state.letters.length > 0) {
        applyAnimationStyle(style);
    }
}

// ============================================
// EVENT HANDLERS
// ============================================

/**
 * Handles animate button click
 */
function handleAnimateClick(e) {
    console.log('Animate button clicked!');
    e.preventDefault();

    if (state.isAnimating) {
        resetAnimation();
        setTimeout(startAnimation, 150);
    } else {
        startAnimation();
    }
}

/**
 * Handles keyboard input
 */
function handleKeydown(e) {
    if (e.key === 'Enter' && !state.isAnimating) {
        e.preventDefault();
        startAnimation();
    }
    if (e.key === 'Escape' && state.isAnimating) {
        resetAnimation();
    }
    if (e.key === ' ' && state.isAnimating && document.activeElement !== DOM.textInput) {
        e.preventDefault();
        togglePause();
    }
}

/**
 * Handles style button clicks
 */
function handleStyleClick(e) {
    const btn = e.target.closest('.style-btn');
    if (btn && btn.dataset.style) {
        changeStyle(btn.dataset.style);
    }
}

// ============================================
// INITIALIZATION
// ============================================

/**
 * Initializes DOM references
 */
function initDOM() {
    DOM = {
        textInput: document.getElementById('textInput'),
        animateBtn: document.getElementById('animateBtn'),
        stageText: document.getElementById('stageText'),
        controls: document.getElementById('controls'),
        resetBtn: document.getElementById('resetBtn'),
        pauseBtn: document.getElementById('pauseBtn'),
        styleButtons: document.querySelectorAll('.style-btn'),
        inputSection: document.getElementById('inputSection')
    };

    // Debug: Log DOM elements
    console.log('DOM Elements:', {
        textInput: !!DOM.textInput,
        animateBtn: !!DOM.animateBtn,
        stageText: !!DOM.stageText,
        controls: !!DOM.controls
    });
}

/**
 * Adds shake animation CSS
 */
function addShakeAnimation() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            20% { transform: translateX(-10px); }
            40% { transform: translateX(10px); }
            60% { transform: translateX(-10px); }
            80% { transform: translateX(10px); }
        }
        .text-input.shake {
            animation: shake 0.5s ease;
            border-color: #ec4899 !important;
        }
    `;
    document.head.appendChild(style);
}

/**
 * Main initialization function
 */
function init() {
    console.log('✨ Kinetic Typography - Initializing...');

    // Initialize DOM references
    initDOM();

    // Check if essential elements exist
    if (!DOM.animateBtn) {
        console.error('Animate button not found!');
        return;
    }

    // Add shake animation CSS
    addShakeAnimation();

    // ========== EVENT LISTENERS ==========

    // Animate button click
    DOM.animateBtn.addEventListener('click', handleAnimateClick);
    console.log('Click listener added to animate button');

    // Reset button
    if (DOM.resetBtn) {
        DOM.resetBtn.addEventListener('click', resetAnimation);
    }

    // Pause button
    if (DOM.pauseBtn) {
        DOM.pauseBtn.addEventListener('click', togglePause);
    }

    // Style buttons
    DOM.styleButtons.forEach(btn => {
        btn.addEventListener('click', handleStyleClick);
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeydown);

    // Hover effects on letters
    if (DOM.stageText) {
        DOM.stageText.addEventListener('mouseover', (e) => {
            if (e.target.classList.contains('kinetic-letter')) {
                e.target.style.transform = 'scale(1.3)';
                e.target.style.zIndex = '10';
            }
        });

        DOM.stageText.addEventListener('mouseout', (e) => {
            if (e.target.classList.contains('kinetic-letter')) {
                e.target.style.transform = '';
                e.target.style.zIndex = '';
            }
        });
    }

    // Focus input on load
    if (DOM.textInput) {
        DOM.textInput.focus();
    }

    // Set initial style
    changeStyle(CONFIG.defaultStyle);

    console.log('✨ Kinetic Typography - Ready!');
}

// ============================================
// START
// ============================================

// Wait for DOM to be ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    // DOM already loaded
    init();
}

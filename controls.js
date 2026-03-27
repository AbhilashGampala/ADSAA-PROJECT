/* ═══════════════════════════════════════════════════════════════
   Controls — UI bindings for Start, Pause, Reset, Step, Solve
   ═══════════════════════════════════════════════════════════════ */

const Controls = (() => {
    const elBoardSize = document.getElementById('board-size');
    const elBoardSizeDisplay = document.getElementById('board-size-display');
    const elAnimSpeed = document.getElementById('anim-speed');
    const elSpeedDisplay = document.getElementById('speed-display');

    const btnStart = document.getElementById('btn-start');
    const btnPause = document.getElementById('btn-pause');
    const btnReset = document.getElementById('btn-reset');
    const btnStep = document.getElementById('btn-step');
    const btnSolve = document.getElementById('btn-solve');
    const btnModeFirst = document.getElementById('btn-mode-first');
    const btnModeAll = document.getElementById('btn-mode-all');

    // Speed mapping: slider index → multiplier
    const SPEED_MAP = [0.5, 1, 2, 4];
    const SPEED_LABELS = ['0.5×', '1×', '2×', '4×'];

    // Base delay in ms at 1× speed
    const BASE_DELAY = 300;

    let onStart = null;
    let onPause = null;
    let onReset = null;
    let onStep = null;
    let onSolve = null;
    let onSizeChange = null;
    let onModeChange = null;

    function init({ start, pause, reset, step, solve, sizeChange, modeChange }) {
        onStart = start;
        onPause = pause;
        onReset = reset;
        onStep = step;
        onSolve = solve;
        onSizeChange = sizeChange;
        onModeChange = modeChange;

        // Board size slider
        elBoardSize.addEventListener('input', () => {
            const val = parseInt(elBoardSize.value);
            elBoardSizeDisplay.textContent = val;
            if (onSizeChange) onSizeChange(val);
        });

        // Speed slider
        elAnimSpeed.addEventListener('input', () => {
            const idx = parseInt(elAnimSpeed.value);
            elSpeedDisplay.textContent = SPEED_LABELS[idx];
        });

        // Buttons
        btnStart.addEventListener('click', () => { if (onStart) onStart(); });
        btnPause.addEventListener('click', () => { if (onPause) onPause(); });
        btnReset.addEventListener('click', () => { if (onReset) onReset(); });
        btnStep.addEventListener('click', () => { if (onStep) onStep(); });
        btnSolve.addEventListener('click', () => { if (onSolve) onSolve(); });

        // Mode toggle
        btnModeFirst.addEventListener('click', () => {
            btnModeFirst.classList.add('active');
            btnModeAll.classList.remove('active');
            if (onModeChange) onModeChange('first');
        });
        btnModeAll.addEventListener('click', () => {
            btnModeAll.classList.add('active');
            btnModeFirst.classList.remove('active');
            if (onModeChange) onModeChange('all');
        });
    }

    function getBoardSize() {
        return parseInt(elBoardSize.value);
    }

    function getDelay() {
        const idx = parseInt(elAnimSpeed.value);
        return BASE_DELAY / SPEED_MAP[idx];
    }

    function getMode() {
        return btnModeFirst.classList.contains('active') ? 'first' : 'all';
    }

    function setState(state) {
        // state: 'idle' | 'running' | 'paused' | 'complete'
        switch (state) {
            case 'idle':
                btnStart.disabled = false;
                btnPause.disabled = true;
                btnReset.disabled = false;
                btnStep.disabled = false;
                btnSolve.disabled = false;
                elBoardSize.disabled = false;
                btnModeFirst.disabled = false;
                btnModeAll.disabled = false;
                btnStart.innerHTML = '<span class="btn-icon">▶</span> Start';
                break;
            case 'running':
                btnStart.disabled = true;
                btnPause.disabled = false;
                btnReset.disabled = false;
                btnStep.disabled = true;
                btnSolve.disabled = true;
                elBoardSize.disabled = true;
                btnModeFirst.disabled = true;
                btnModeAll.disabled = true;
                break;
            case 'paused':
                btnStart.disabled = false;
                btnPause.disabled = true;
                btnReset.disabled = false;
                btnStep.disabled = false;
                btnSolve.disabled = false;
                elBoardSize.disabled = true;
                btnModeFirst.disabled = true;
                btnModeAll.disabled = true;
                btnStart.innerHTML = '<span class="btn-icon">▶</span> Resume';
                break;
            case 'complete':
                btnStart.disabled = true;
                btnPause.disabled = true;
                btnReset.disabled = false;
                btnStep.disabled = true;
                btnSolve.disabled = true;
                elBoardSize.disabled = false;
                btnModeFirst.disabled = false;
                btnModeAll.disabled = false;
                btnStart.innerHTML = '<span class="btn-icon">▶</span> Start';
                break;
        }
    }

    return { init, getBoardSize, getDelay, getMode, setState };
})();

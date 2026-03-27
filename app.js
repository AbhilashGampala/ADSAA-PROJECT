/* ═══════════════════════════════════════════════════════════════
   App — Main orchestrator tying all modules together
   ═══════════════════════════════════════════════════════════════ */

const App = (() => {
    let generator = null;
    let state = 'idle'; // idle, running, paused, complete
    let timeoutId = null;
    let lastSolutionCount = 0;
    let startTime = 0;
    let solveMode = 'all'; // 'first' | 'all'

    function init() {
        ParticleBackground.init();
        const n = Controls.getBoardSize();
        Board.create(n);
        CodePanel.init();
        Stats.reset();
        Controls.setState('idle');

        Controls.init({
            start: handleStart,
            pause: handlePause,
            reset: handleReset,
            step: handleStep,
            solve: handleSolve,
            sizeChange: handleSizeChange,
            modeChange: handleModeChange
        });
    }

    function handleSizeChange(n) {
        handleReset();
        Board.create(n);
    }

    function handleModeChange(mode) {
        solveMode = mode;
    }

    function handleStart() {
        if (state === 'idle') {
            // Fresh start
            const n = Controls.getBoardSize();
            Board.create(n);
            Stats.reset();
            CodePanel.init();
            lastSolutionCount = 0;
            generator = NQueensEngine.solve(n);
            startTime = performance.now();
            Stats.startTimer();
            state = 'running';
            Controls.setState('running');
            runLoop();
        } else if (state === 'paused') {
            // Resume
            state = 'running';
            Controls.setState('running');
            runLoop();
        }
    }

    function handlePause() {
        if (state === 'running') {
            state = 'paused';
            Controls.setState('paused');
            if (timeoutId) {
                clearTimeout(timeoutId);
                timeoutId = null;
            }
        }
    }

    function handleReset() {
        state = 'idle';
        if (timeoutId) {
            clearTimeout(timeoutId);
            timeoutId = null;
        }
        generator = null;
        lastSolutionCount = 0;
        const n = Controls.getBoardSize();
        Board.create(n);
        Stats.reset();
        CodePanel.init();
        Controls.setState('idle');
    }

    function handleStep() {
        if (state === 'idle') {
            // Initialize generator first
            const n = Controls.getBoardSize();
            Board.create(n);
            Stats.reset();
            CodePanel.init();
            lastSolutionCount = 0;
            generator = NQueensEngine.solve(n);
            startTime = performance.now();
            Stats.startTimer();
            state = 'paused';
            Controls.setState('paused');
        }
        if (state === 'paused' && generator) {
            executeStep();
        }
    }

    function handleSolve() {
        if (state === 'running') return;

        const n = Controls.getBoardSize();
        Board.create(n);
        Stats.reset();
        CodePanel.init();
        lastSolutionCount = 0;

        const start = performance.now();
        const result = NQueensEngine.solveAll(n);
        const elapsed = performance.now() - start;

        const solutions = solveMode === 'first' && result.solutions.length > 0
            ? [result.solutions[0]]
            : result.solutions;

        // Display first solution on board
        if (solutions.length > 0) {
            Board.renderSolution(solutions[0]);
        }

        // Update stats
        Stats.setFinalTime(elapsed);
        document.getElementById('stat-solutions').textContent = solutions.length;
        document.getElementById('stat-steps').textContent = result.steps;
        document.getElementById('stat-backtracks').textContent = result.backtracks;

        // Add solutions to gallery and tuples
        solutions.forEach((sol, i) => {
            Stats.addSolutionToGallery(sol, i + 1);
            Stats.addSolutionTuple(sol, i + 1);
        });

        // Highlight first tuple
        if (solutions.length > 0) {
            Stats.highlightTuple(1);
        }

        CodePanel.highlightStep('solution');

        state = 'complete';
        Controls.setState('complete');
    }

    function executeStep() {
        if (!generator) return;

        const result = generator.next();
        if (result.done) {
            state = 'complete';
            Controls.setState('complete');
            Stats.stopTimer();
            return;
        }

        const step = result.value;
        processStep(step);

        if (step.type === 'done') {
            state = 'complete';
            Controls.setState('complete');
            Stats.stopTimer();
        }
    }

    function processStep(step) {
        Board.clearHighlights();
        Stats.updateFromStep(step);
        CodePanel.highlightStep(step.type);

        switch (step.type) {
            case 'try':
                Board.highlightChecking(step.row, step.col);
                break;

            case 'place':
                Board.placeQueen(step.row, step.col);
                break;

            case 'conflict':
                Board.highlightConflict(step.row, step.col);
                Board.showAttacks(step.board, step.row, step.col);
                break;

            case 'backtrack':
                Board.removeQueen(step.row, step.col);
                break;

            case 'solution':
                // A solution was found — update gallery + tuples
                if (step.solutionCount > lastSolutionCount) {
                    const latestSolution = step.solutions[step.solutions.length - 1];
                    Stats.addSolutionToGallery(latestSolution, step.solutionCount);
                    Stats.addSolutionTuple(latestSolution, step.solutionCount);
                    Stats.highlightTuple(step.solutionCount);
                    lastSolutionCount = step.solutionCount;
                    // Briefly render solution state
                    Board.renderSolution(latestSolution);

                    // In 'first' mode, stop after the first solution
                    if (solveMode === 'first') {
                        state = 'complete';
                        Controls.setState('complete');
                        Stats.stopTimer();
                        if (timeoutId) {
                            clearTimeout(timeoutId);
                            timeoutId = null;
                        }
                    }
                }
                break;

            case 'done':
                // Final state
                break;
        }
    }

    function runLoop() {
        if (state !== 'running' || !generator) return;

        const result = generator.next();
        if (result.done) {
            state = 'complete';
            Controls.setState('complete');
            Stats.stopTimer();
            return;
        }

        const step = result.value;
        processStep(step);

        if (step.type === 'done') {
            state = 'complete';
            Controls.setState('complete');
            Stats.stopTimer();
            return;
        }

        const delay = Controls.getDelay();
        timeoutId = setTimeout(runLoop, delay);
    }

    // Initialize on DOM ready
    document.addEventListener('DOMContentLoaded', init);

    return { init };
})();

/* ═══════════════════════════════════════════════════════════════
   Statistics & Algorithm State Panel
   ═══════════════════════════════════════════════════════════════ */

const Stats = (() => {
    // Algorithm state elements
    const elRow = document.getElementById('info-row');
    const elCol = document.getElementById('info-col');
    const elDepth = document.getElementById('info-depth');
    const elBacktrack = document.getElementById('info-backtrack');

    // Statistics elements
    const elSolutions = document.getElementById('stat-solutions');
    const elSteps = document.getElementById('stat-steps');
    const elBacktracks = document.getElementById('stat-backtracks');
    const elTime = document.getElementById('stat-time');

    // Recursion stack
    const elStack = document.getElementById('recursion-stack');

    // Solutions gallery
    const elGallery = document.getElementById('solutions-gallery');

    // Solutions tuples
    const elTuples = document.getElementById('solutions-tuples');

    let startTime = null;
    let timerInterval = null;

    function startTimer() {
        startTime = performance.now();
        timerInterval = setInterval(() => {
            const elapsed = (performance.now() - startTime) / 1000;
            elTime.textContent = elapsed.toFixed(2) + 's';
        }, 50);
    }

    function stopTimer() {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
    }

    function updateFromStep(step) {
        // Algorithm state
        if (step.row >= 0) {
            elRow.textContent = step.row;
            elCol.textContent = step.col >= 0 ? step.col : '—';
        }
        elDepth.textContent = step.depth;

        const isBacktracking = step.type === 'backtrack';
        elBacktrack.textContent = isBacktracking ? 'YES' : 'NO';
        elBacktrack.className = 'info-value ' + (isBacktracking ? 'status-yes' : 'status-no');

        // Statistics
        elSolutions.textContent = step.solutionCount;
        elSteps.textContent = step.steps;
        elBacktracks.textContent = step.backtracks;

        // Recursion stack
        updateStack(step.board, step.depth);
    }

    function updateStack(board, depth) {
        elStack.innerHTML = '';
        let hasFrames = false;
        for (let r = 0; r < board.length; r++) {
            if (board[r] !== -1) {
                hasFrames = true;
                const frame = document.createElement('span');
                frame.className = 'stack-frame' + (r === depth - 1 ? ' active' : '');
                frame.textContent = `R${r}:C${board[r]}`;
                elStack.appendChild(frame);
            }
        }
        if (!hasFrames) {
            const empty = document.createElement('div');
            empty.className = 'stack-empty';
            empty.textContent = 'Stack empty';
            elStack.appendChild(empty);
        }
    }

    function addSolutionToGallery(queens, index) {
        // Remove "empty" message
        const empty = elGallery.querySelector('.gallery-empty');
        if (empty) empty.remove();

        const n = queens.length;
        const mini = document.createElement('div');
        mini.className = 'solution-mini';
        mini.style.gridTemplateColumns = `repeat(${n}, 8px)`;

        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                const cell = document.createElement('div');
                cell.className = 'mini-cell ' + (queens[r] === c ? 'queen-cell' : 'empty');
                mini.appendChild(cell);
            }
        }

        const label = document.createElement('div');
        label.className = 'solution-label';
        label.textContent = `#${index}`;
        mini.appendChild(label);

        // Click to show solution on main board
        mini.addEventListener('click', () => {
            Board.renderSolution(queens);
        });

        elGallery.appendChild(mini);
        // Auto-scroll to latest
        elGallery.scrollTop = elGallery.scrollHeight;
    }

    function setFinalTime(ms) {
        elTime.textContent = (ms / 1000).toFixed(2) + 's';
    }

    function reset() {
        elRow.textContent = '—';
        elCol.textContent = '—';
        elDepth.textContent = '—';
        elBacktrack.textContent = 'NO';
        elBacktrack.className = 'info-value status-no';
        elSolutions.textContent = '0';
        elSteps.textContent = '0';
        elBacktracks.textContent = '0';
        elTime.textContent = '0.00s';
        elStack.innerHTML = '<div class="stack-empty">Stack empty — press Start</div>';
        elGallery.innerHTML = '<div class="gallery-empty">No solutions found yet</div>';
        elTuples.innerHTML = '<div class="tuples-empty">No solutions found yet — press Start</div>';
        stopTimer();
        startTime = null;
    }

    function addSolutionTuple(queens, index) {
        // Remove empty message
        const empty = elTuples.querySelector('.tuples-empty');
        if (empty) empty.remove();

        // Convert 0-indexed columns → 1-indexed tuple string
        const tupleStr = '(' + queens.map(c => c + 1).join(', ') + ')';

        const entry = document.createElement('div');
        entry.className = 'tuple-entry';
        entry.dataset.index = index;
        entry.style.animationDelay = `${Math.min(index * 30, 200)}ms`;

        const badge = document.createElement('span');
        badge.className = 'tuple-index';
        badge.textContent = '#' + index;

        const text = document.createElement('span');
        text.className = 'tuple-text';
        text.textContent = tupleStr;

        entry.appendChild(badge);
        entry.appendChild(text);

        // Click to render this solution on the board
        const savedQueens = queens.slice();
        entry.addEventListener('click', () => {
            Board.renderSolution(savedQueens);
            highlightTuple(index);
        });

        elTuples.appendChild(entry);
        // Auto-scroll
        elTuples.scrollTop = elTuples.scrollHeight;
    }

    function highlightTuple(index) {
        const entries = elTuples.querySelectorAll('.tuple-entry');
        entries.forEach(e => {
            e.classList.toggle('active', parseInt(e.dataset.index) === index);
        });
    }

    return {
        startTimer,
        stopTimer,
        updateFromStep,
        addSolutionToGallery,
        addSolutionTuple,
        highlightTuple,
        setFinalTime,
        reset
    };
})();

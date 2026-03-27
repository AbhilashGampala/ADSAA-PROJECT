/* ═══════════════════════════════════════════════════════════════
   Pseudocode Panel — Live line highlighting
   ═══════════════════════════════════════════════════════════════ */

const CodePanel = (() => {
    const container = document.getElementById('pseudocode');

    const LINES = [
        'placeQueen(row):',                      // 0
        '    if row == N:',                       // 1
        '        ✔ solution found!',              // 2
        '        return',                         // 3
        '    for col in 0..N-1:',                 // 4
        '        if isSafe(row, col):',           // 5
        '            board[row] = col   ← place', // 6
        '            placeQueen(row + 1)',         // 7
        '            board[row] = -1    ← remove',// 8
        '        else:',                          // 9
        '            ✘ conflict at (row, col)',   // 10
    ];

    // Map engine step types to line indices + highlight class
    const STEP_MAP = {
        'try':       { line: 5, cls: 'active' },
        'place':     { line: 6, cls: 'highlight-green' },
        'conflict':  { line: 10, cls: 'highlight-red' },
        'backtrack': { line: 8, cls: 'active' },
        'solution':  { line: 2, cls: 'highlight-green' },
        'done':      { line: 0, cls: 'active' },
    };

    let lineEls = [];

    function init() {
        container.innerHTML = '';
        lineEls = LINES.map((text, i) => {
            const span = document.createElement('span');
            span.className = 'code-line';
            span.textContent = text;
            span.dataset.line = i;
            container.appendChild(span);
            return span;
        });
    }

    function clearHighlights() {
        lineEls.forEach(el => {
            el.classList.remove('active', 'highlight-green', 'highlight-red');
        });
    }

    function highlightStep(stepType) {
        clearHighlights();
        const mapping = STEP_MAP[stepType];
        if (mapping) {
            lineEls[mapping.line].classList.add(mapping.cls);
        }
    }

    function reset() {
        init();
    }

    return { init, highlightStep, clearHighlights, reset };
})();

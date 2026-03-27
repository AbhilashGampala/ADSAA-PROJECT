/* ═══════════════════════════════════════════════════════════════
   Chessboard Renderer — DOM-based board with animated states
   ═══════════════════════════════════════════════════════════════ */

const Board = (() => {
    const container = document.getElementById('chessboard');
    let n = 8;
    let cells = []; // 2D array [row][col]

    function create(size) {
        n = size;
        container.innerHTML = '';
        cells = [];

        // Compute cell size — responsive
        const maxBoardPx = Math.min(520, window.innerWidth - 100);
        const cellSize = Math.floor(maxBoardPx / n);

        container.style.gridTemplateColumns = `repeat(${n}, ${cellSize}px)`;
        container.style.gridTemplateRows = `repeat(${n}, ${cellSize}px)`;

        for (let r = 0; r < n; r++) {
            cells[r] = [];
            for (let c = 0; c < n; c++) {
                const cell = document.createElement('div');
                cell.className = `cell ${(r + c) % 2 === 0 ? 'cell-light' : 'cell-dark'}`;
                cell.dataset.row = r;
                cell.dataset.col = c;
                cell.id = `cell-${r}-${c}`;
                container.appendChild(cell);
                cells[r][c] = cell;
            }
        }
    }

    // Clear all state classes + content
    function clearAll() {
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                const cell = cells[r][c];
                cell.className = `cell ${(r + c) % 2 === 0 ? 'cell-light' : 'cell-dark'}`;
                cell.innerHTML = '';
            }
        }
    }

    // Clear only state classes (keep queens)
    function clearHighlights() {
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                const cell = cells[r][c];
                cell.classList.remove(
                    'state-safe', 'state-conflict', 'state-backtrack',
                    'state-checking', 'state-attack-row', 'state-attack-col', 'state-attack-diag'
                );
                // Keep queen class if queen exists
                if (cell.querySelector('.queen')) {
                    cell.classList.add('state-queen');
                } else {
                    cell.classList.remove('state-queen');
                }
            }
        }
    }

    function placeQueen(row, col) {
        const cell = cells[row][col];
        // Remove any existing queen first
        cell.innerHTML = '';
        const queen = document.createElement('span');
        queen.className = 'queen';
        queen.textContent = '♛';
        cell.appendChild(queen);
        cell.classList.add('state-safe', 'state-queen');
    }

    function removeQueen(row, col) {
        const cell = cells[row][col];
        const queen = cell.querySelector('.queen');
        if (queen) {
            queen.classList.add('removing');
            setTimeout(() => {
                cell.innerHTML = '';
                cell.classList.remove('state-queen', 'state-safe');
            }, 280);
        }
        cell.classList.add('state-backtrack');
    }

    function highlightConflict(row, col) {
        cells[row][col].classList.add('state-conflict');
    }

    function highlightChecking(row, col) {
        cells[row][col].classList.add('state-checking');
    }

    // Show attacked cells from queens array
    function showAttacks(queens, row, col) {
        // Mark the cells that would be in conflict
        for (let r = 0; r < row; r++) {
            const c = queens[r];
            if (c === -1) continue;
            if (c === col) {
                // Column conflict
                cells[row][col].classList.add('state-conflict');
            }
            if (Math.abs(c - col) === Math.abs(r - row)) {
                // Diagonal conflict
                cells[row][col].classList.add('state-conflict');
            }
        }
    }

    // Render a complete board state from queens array
    function renderState(queens) {
        clearAll();
        for (let r = 0; r < queens.length; r++) {
            if (queens[r] !== -1) {
                const cell = cells[r][queens[r]];
                const queen = document.createElement('span');
                queen.className = 'queen';
                queen.textContent = '♛';
                cell.appendChild(queen);
                cell.classList.add('state-queen');
            }
        }
    }

    // Render a final solution with green glow
    function renderSolution(queens) {
        renderState(queens);
        for (let r = 0; r < queens.length; r++) {
            if (queens[r] !== -1) {
                cells[r][queens[r]].classList.add('state-safe');
            }
        }
    }

    return {
        create,
        clearAll,
        clearHighlights,
        placeQueen,
        removeQueen,
        highlightConflict,
        highlightChecking,
        showAttacks,
        renderState,
        renderSolution,
        getSize: () => n
    };
})();

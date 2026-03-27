/* ═══════════════════════════════════════════════════════════════
   N-Queens Backtracking Engine — Generator-based step engine
   ═══════════════════════════════════════════════════════════════ */

const NQueensEngine = (() => {
    /*
     * Step types yielded by the generator:
     *   'try'        — about to check if (row, col) is safe
     *   'place'      — queen placed at (row, col) [safe]
     *   'conflict'   — conflict detected at (row, col) [unsafe]
     *   'backtrack'  — removing queen from (row, col)
     *   'solution'   — a complete solution found
     *   'done'       — algorithm finished
     */

    function isSafe(queens, row, col) {
        for (let r = 0; r < row; r++) {
            const c = queens[r];
            if (c === col) return false;                     // same column
            if (Math.abs(c - col) === Math.abs(r - row)) return false; // diagonal
        }
        return true;
    }

    function* solve(n) {
        const queens = new Array(n).fill(-1);
        const solutions = [];
        let steps = 0;
        let backtracks = 0;

        function* placeQueen(row) {
            if (row === n) {
                // Solution found!
                const solution = queens.slice();
                solutions.push(solution);
                steps++;
                yield {
                    type: 'solution',
                    row, col: -1,
                    board: queens.slice(),
                    depth: row,
                    solutionCount: solutions.length,
                    steps,
                    backtracks,
                    solutions: solutions.map(s => s.slice())
                };
                return;
            }

            for (let col = 0; col < n; col++) {
                steps++;
                // Yield 'try' step
                yield {
                    type: 'try',
                    row, col,
                    board: queens.slice(),
                    depth: row,
                    solutionCount: solutions.length,
                    steps,
                    backtracks,
                    solutions: solutions.map(s => s.slice())
                };

                if (isSafe(queens, row, col)) {
                    queens[row] = col;
                    steps++;
                    // Yield 'place' step
                    yield {
                        type: 'place',
                        row, col,
                        board: queens.slice(),
                        depth: row + 1,
                        solutionCount: solutions.length,
                        steps,
                        backtracks,
                        solutions: solutions.map(s => s.slice())
                    };

                    // Recurse
                    yield* placeQueen(row + 1);

                    // Backtrack
                    queens[row] = -1;
                    backtracks++;
                    steps++;
                    yield {
                        type: 'backtrack',
                        row, col,
                        board: queens.slice(),
                        depth: row,
                        solutionCount: solutions.length,
                        steps,
                        backtracks,
                        solutions: solutions.map(s => s.slice())
                    };
                } else {
                    // Yield 'conflict' step
                    yield {
                        type: 'conflict',
                        row, col,
                        board: queens.slice(),
                        depth: row,
                        solutionCount: solutions.length,
                        steps,
                        backtracks,
                        solutions: solutions.map(s => s.slice())
                    };
                }
            }
        }

        yield* placeQueen(0);

        // Done
        yield {
            type: 'done',
            row: -1, col: -1,
            board: queens.slice(),
            depth: 0,
            solutionCount: solutions.length,
            steps,
            backtracks,
            solutions: solutions.map(s => s.slice())
        };
    }

    // Solve all solutions instantly (no generator, returns array)
    function solveAll(n) {
        const queens = new Array(n).fill(-1);
        const solutions = [];
        let steps = 0;
        let backtracks = 0;

        function place(row) {
            if (row === n) {
                solutions.push(queens.slice());
                return;
            }
            for (let col = 0; col < n; col++) {
                steps++;
                if (isSafe(queens, row, col)) {
                    queens[row] = col;
                    place(row + 1);
                    queens[row] = -1;
                    backtracks++;
                }
            }
        }

        place(0);
        return { solutions, steps, backtracks };
    }

    return { solve, solveAll, isSafe };
})();

class TicTacToeGame {
    constructor() {
        this.board = Array(9).fill(null);
        this.currentPlayer = 'X';
        this.gameMode = 'player'; 
        this.gameActive = true;
        this.scores = { X: 0, O: 0, draws: 0 };
        this.particles = [];
        this.animationId = null;

        this.init();
    }

    init() {
        this.createBoard();
        this.setupEventListeners();
        this.updateStatus();
        this.loadScores();
        this.startParticleAnimation();
    }

    createBoard() {
        const gameBoard = document.getElementById('game-board');
        gameBoard.innerHTML = '';

        for (let i = 0; i < 9; i++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.index = i;
            cell.addEventListener('click', () => this.handleCellClick(i));
            gameBoard.appendChild(cell);
        }
    }

    setupEventListeners() {
        document.getElementById('reset-btn').addEventListener('click', () => this.resetGame());
        document.getElementById('player-mode').addEventListener('click', () => this.setGameMode('player'));
        document.getElementById('computer-mode').addEventListener('click', () => this.setGameMode('computer'));
        document.getElementById('clear-scores').addEventListener('click', () => this.clearScores());
    }

    handleCellClick(index) {
        if (!this.gameActive || this.board[index] !== null) return;

        this.makeMove(index, this.currentPlayer);

        // Computer move if in computer mode
        if (this.gameMode === 'computer' && this.currentPlayer === 'O' && this.gameActive) {
            setTimeout(() => {
                const computerMove = this.getComputerMove();
                if (computerMove !== null) {
                    this.makeMove(computerMove, 'O');
                }
            }, 500);
        }
    }

    makeMove(index, player) {
        if (this.board[index] !== null) return;

        this.board[index] = player;
        const cell = document.querySelector(`[data-index="${index}"]`);

        // Animate move
        cell.classList.add('placing');
        cell.textContent = player;
        setTimeout(() => cell.classList.remove('placing'), 200);

        const winner = this.checkWinner();
        if (winner) {
            this.endGame(winner);
        } else if (this.board.every(cell => cell !== null)) {
            this.endGame('draw');
        } else {
            this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
            this.updateStatus();
        }
    }

    getComputerMove() {
        const availableMoves = this.board
            .map((cell, index) => (cell === null ? index : null))
            .filter(val => val !== null);

        if (availableMoves.length === 0) return null;

        const lines = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];

        // Try to win
        for (let line of lines) {
            const [a, b, c] = line;
            if (this.board[a] === 'O' && this.board[b] === 'O' && this.board[c] === null) return c;
            if (this.board[a] === 'O' && this.board[c] === 'O' && this.board[b] === null) return b;
            if (this.board[b] === 'O' && this.board[c] === 'O' && this.board[a] === null) return a;
        }

        // Try to block
        for (let line of lines) {
            const [a, b, c] = line;
            if (this.board[a] === 'X' && this.board[b] === 'X' && this.board[c] === null) return c;
            if (this.board[a] === 'X' && this.board[c] === 'X' && this.board[b] === null) return b;
            if (this.board[b] === 'X' && this.board[c] === 'X' && this.board[a] === null) return a;
        }

        // Take center
        if (this.board[4] === null) return 4;

        // Take corners
        const corners = [0, 2, 6, 8];
        const availableCorners = corners.filter(corner => this.board[corner] === null);
        if (availableCorners.length > 0) {
            return availableCorners[Math.floor(Math.random() * availableCorners.length)];
        }

        // Random move
        return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    checkWinner() {
        const lines = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];

        for (let line of lines) {
            const [a, b, c] = line;
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                this.highlightWinningLine(line);
                return this.board[a];
            }
        }
        return null;
    }

    highlightWinningLine(line) {
        line.forEach(index => {
            const cell = document.querySelector(`[data-index="${index}"]`);
            cell.classList.add('winning-cell');
        });
    }

    endGame(result) {
        this.gameActive = false;

        if (result === 'draw') {
            this.scores.draws++;
            this.updateStatus("It's a Draw! 🤝");
        } else {
            this.scores[result]++;
            this.updateStatus(`${result} Wins! 🎉`);
        }

        this.saveScores();
        this.updateScoreDisplay();
    }

    updateStatus(message = null) {
        const status = document.getElementById('game-status');
        if (message) {
            status.textContent = message;
        } else if (this.gameActive) {
            status.textContent = `${this.currentPlayer}'s Turn`;
        }
    }

    updateScoreDisplay() {
        document.getElementById('score-x').textContent = this.scores.X;
        document.getElementById('score-o').textContent = this.scores.O;
        document.getElementById('score-draws').textContent = this.scores.draws;
    }

    setGameMode(mode) {
        this.gameMode = mode;
        document.getElementById('player-mode').classList.toggle('active', mode === 'player');
        document.getElementById('computer-mode').classList.toggle('active', mode === 'computer');
        this.resetGame();
    }

    resetGame() {
        this.board = Array(9).fill(null);
        this.currentPlayer = 'X';
        this.gameActive = true;

        const cells = document.querySelectorAll('.cell');
        cells.forEach(cell => {
            cell.textContent = '';
            cell.className = 'cell';
        });

        this.updateStatus();
    }

    clearScores() {
        this.scores = { X: 0, O: 0, draws: 0 };
        this.updateScoreDisplay();
        this.saveScores();
    }

    saveScores() {
        localStorage.setItem('ticTacToeScores', JSON.stringify(this.scores));
    }

    loadScores() {
        const saved = localStorage.getItem('ticTacToeScores');
        if (saved) {
            this.scores = JSON.parse(saved);
        }
        this.updateScoreDisplay();
    }

    startParticleAnimation() {
        const canvas = document.getElementById('particle-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            this.animationId = requestAnimationFrame(animate);
        };

        animate();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new TicTacToeGame();
});

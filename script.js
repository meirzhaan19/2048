// === Элементы страницы ===
const board = document.getElementById("game-board");
const scoreElem = document.getElementById("score");
const bestElem = document.getElementById("best");
const newGameBtn = document.getElementById("newGameBtn");
const soundBtn = document.getElementById("soundBtn");

const moveSound = document.getElementById("moveSound");
const mergeSound = document.getElementById("mergeSound");
const winSound = document.getElementById("winSound");

// === Настройки игры ===
const size = 4;
let boardData;
let score = 0;
let best = localStorage.getItem("bestScore") || 0;
let soundOn = true;

// === Инициализация ===
window.onload = () => {
    bestElem.textContent = best;
    startGame();
};

// === Запуск новой игры ===
newGameBtn.addEventListener("click", startGame);
soundBtn.addEventListener("click", toggleSound);

// === Управление клавишами ===
document.addEventListener("keydown", handleKey);
let touchStartX = 0;
let touchStartY = 0;

// === Сенсорное управление (для телефонов) ===
board.addEventListener("touchstart", e => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
});

board.addEventListener("touchend", e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;

    if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > 0) move("right");
        else move("left");
    } else {
        if (dy > 0) move("down");
        else move("up");
    }
});

// === Функция запуска игры ===
function startGame() {
    score = 0;
    scoreElem.textContent = score;
    boardData = Array(size).fill().map(() => Array(size).fill(0));
    addRandomTile();
    addRandomTile();
    updateBoard();
}

// === Включение / выключение звука ===
function toggleSound() {
    soundOn = !soundOn;
    soundBtn.textContent = soundOn ? "🔊 Звук: Вкл" : "🔇 Звук: Выкл";
}

// === Создание новой плитки ===
function addRandomTile() {
    let empty = [];
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (boardData[r][c] === 0) empty.push({ r, c });
        }
    }
    if (empty.length === 0) return;
    let { r, c } = empty[Math.floor(Math.random() * empty.length)];
    boardData[r][c] = Math.random() < 0.9 ? 2 : 4;
}

// === Обновление отображения ===
function updateBoard() {
    board.innerHTML = "";
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            const value = boardData[r][c];
            const tile = document.createElement("div");
            tile.classList.add("tile");
            if (value !== 0) {
                tile.dataset.value = value;
                tile.innerHTML = `<span>${value}</span>`;
            }
            board.appendChild(tile);
        }
    }
}

// === Обработка клавиш ===
function handleKey(e) {
    switch (e.key) {
        case "ArrowUp": move("up"); break;
        case "ArrowDown": move("down"); break;
        case "ArrowLeft": move("left"); break;
        case "ArrowRight": move("right"); break;
    }
}

// === Основная логика движения ===
function move(direction) {
    let moved = false;
    let mergedTiles = [];

    function moveRow(row) {
        let newRow = row.filter(v => v !== 0);
        for (let i = 0; i < newRow.length - 1; i++) {
            if (newRow[i] === newRow[i + 1]) {
                newRow[i] *= 2;
                score += newRow[i];
                mergedTiles.push(newRow[i]);
                newRow[i + 1] = 0;
                if (soundOn) mergeSound.play();
            }
        }
        newRow = newRow.filter(v => v !== 0);
        while (newRow.length < size) newRow.push(0);
        return newRow;
    }

    let oldBoard = JSON.stringify(boardData);

    if (direction === "left") {
        boardData = boardData.map(moveRow);
    } else if (direction === "right") {
        boardData = boardData.map(row => moveRow(row.reverse()).reverse());
    } else if (direction === "up") {
        boardData = rotateLeft(boardData);
        boardData = boardData.map(moveRow);
        boardData = rotateRight(boardData);
    } else if (direction === "down") {
        boardData = rotateLeft(boardData);
        boardData = boardData.map(row => moveRow(row.reverse()).reverse());
        boardData = rotateRight(boardData);
    }

    if (JSON.stringify(boardData) !== oldBoard) {
        moved = true;
    }

    if (moved) {
        if (soundOn) moveSound.play();
        addRandomTile();
        updateBoard();
        updateScore();
        checkWin();
        if (isGameOver()) alert("Игра окончена! Попробуй снова!");
    }
}

// === Обновление счёта ===
function updateScore() {
    scoreElem.textContent = score;
    if (score > best) {
        best = score;
        bestElem.textContent = best;
        localStorage.setItem("bestScore", best);
    }
}

// === Проверка победы ===
function checkWin() {
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (boardData[r][c] === 2048) {
                if (soundOn) winSound.play();
                setTimeout(() => alert("🎉 Поздравляем! Ты собрал 2048!"), 100);
            }
        }
    }
}

// === Проверка конца игры ===
function isGameOver() {
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (boardData[r][c] === 0) return false;
            if (r < size - 1 && boardData[r][c] === boardData[r + 1][c]) return false;
            if (c < size - 1 && boardData[r][c] === boardData[r][c + 1]) return false;
        }
    }
    return true;
}

// === Повороты матрицы (для движения вверх/вниз) ===
function rotateLeft(matrix) {
    return matrix[0].map((_, i) => matrix.map(row => row[i])).reverse();
}

function rotateRight(matrix) {
    return matrix[0].map((_, i) => matrix.map(row => row[i]).reverse());
}


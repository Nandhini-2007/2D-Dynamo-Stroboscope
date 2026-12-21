
// ========================================
// G1069: DYNAMO STROBOSCOPE
// PHASE 02 - CANVAS INITIALIZATION
// ========================================

// Get Canvas
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Canvas dimensions
const GAME_WIDTH = 900;
const GAME_HEIGHT = 500;

canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

// Game state variables
let gameRunning = true;
let currentLevel = 1;
let gameTime = 0;
let lastTime = 0;

// Game colors
const COLORS = {
    background: "#172b3a",
    ground: "#536878",
    player: "#ffcc66",
    gear: "#8799a5",
    text: "#00e5ff"
};

// ========================================
// INITIALIZE GAME
// ========================================

function initializeGame() {

    console.log("Dynamo Stroboscope Initialized");

    gameRunning = true;
    currentLevel = 1;
    gameTime = 0;

    updateLevelDisplay();
}

// ========================================
// DRAW BACKGROUND
// ========================================

function drawBackground() {

    ctx.fillStyle = COLORS.background;

    ctx.fillRect(
        0,
        0,
        GAME_WIDTH,
        GAME_HEIGHT
    );

    // Background decorative lines
    ctx.strokeStyle = "#244457";
    ctx.lineWidth = 2;

    for (let x = 0; x < GAME_WIDTH; x += 100) {

        ctx.beginPath();

        ctx.moveTo(x, 0);
        ctx.lineTo(x, GAME_HEIGHT);

        ctx.stroke();
    }
}

// ========================================
// DRAW GROUND
// ========================================

function drawGround() {

    ctx.fillStyle = COLORS.ground;

    ctx.fillRect(
        0,
        450,
        GAME_WIDTH,
        50
    );

    // Ground top border
    ctx.fillStyle = "#8ca5b5";

    ctx.fillRect(
        0,
        450,
        GAME_WIDTH,
        5
    );
}

// ========================================
// DRAW GEAR
// ========================================

function drawGear() {

    ctx.save();

    ctx.translate(450, 300);

    ctx.fillStyle = COLORS.gear;

    ctx.beginPath();

    ctx.arc(
        0,
        0,
        65,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Gear center
    ctx.fillStyle = "#172b3a";

    ctx.beginPath();

    ctx.arc(
        0,
        0,
        20,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.restore();
}

// ========================================
// DRAW PLAYER PLACEHOLDER
// ========================================

function drawPlayer() {

    ctx.fillStyle = COLORS.player;

    ctx.fillRect(
        100,
        400,
        30,
        50
    );
}

// ========================================
// DRAW GAME SCREEN
// ========================================

function drawGame() {

    drawBackground();

    drawGround();

    drawGear();

    drawPlayer();

    // Game title
    ctx.fillStyle = COLORS.text;

    ctx.font = "bold 25px Arial";

    ctx.textAlign = "center";

    ctx.fillText(
        "DYNAMO STROBOSCOPE",
        GAME_WIDTH / 2,
        65
    );
}

// ========================================
// UPDATE LEVEL DISPLAY
// ========================================

function updateLevelDisplay() {

    document.getElementById("level").innerText =
        "Level " + currentLevel;

    document.getElementById("status").innerText =
        "Game Ready";
}

// ========================================
// GAME UPDATE
// ========================================

function updateGame(deltaTime) {

    if (!gameRunning) {
        return;
    }

    gameTime += deltaTime;
}

// ========================================
// MAIN GAME LOOP
// ========================================

function gameLoop(timestamp) {

    // Calculate frame time
    let deltaTime = lastTime === 0
        ? 0
        : (timestamp - lastTime) / 1000;

    lastTime = timestamp;

    // Prevent unusually large frame jumps
    deltaTime = Math.min(deltaTime, 0.05);

    updateGame(deltaTime);

    drawGame();

    requestAnimationFrame(gameLoop);
}

// ========================================
// START GAME
// ========================================

initializeGame();

requestAnimationFrame(gameLoop);

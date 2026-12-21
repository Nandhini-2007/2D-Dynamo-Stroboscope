
// ==========================================
// G1069: DYNAMO STROBOSCOPE
// PHASE 03 - BACKGROUND ENVIRONMENT
// ==========================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = 900;
const GAME_HEIGHT = 500;

canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

// Game variables
let gameRunning = true;
let currentLevel = 1;
let gameTime = 0;
let lastTime = 0;

// Colors
const COLORS = {
    background: "#102536",
    wall: "#1d3d50",
    wallLight: "#31566a",
    metal: "#536878",
    water: "#087b91",
    light: "#00e5ff",
    player: "#ffcc66",
    gear: "#8799a5"
};

// ==========================================
// INITIALIZE GAME
// ==========================================

function initializeGame() {

    console.log("Dynamo Stroboscope Initialized - Phase 3");

    gameRunning = true;
    currentLevel = 1;
    gameTime = 0;

    updateLevelDisplay();
}

// ==========================================
// DRAW BACKGROUND
// ==========================================

function drawBackground() {

    // Main background gradient
    const gradient = ctx.createLinearGradient(
        0, 0, 0, GAME_HEIGHT
    );

    gradient.addColorStop(0, "#183b50");
    gradient.addColorStop(1, "#081722");

    ctx.fillStyle = gradient;

    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Industrial wall panels
    for (let x = 0; x < GAME_WIDTH; x += 120) {

        ctx.fillStyle = COLORS.wall;

        ctx.fillRect(x, 70, 100, 340);

        ctx.strokeStyle = COLORS.wallLight;
        ctx.lineWidth = 3;

        ctx.strokeRect(x, 70, 100, 340);

        // Wall bolts
        drawBolt(x + 10, 85);
        drawBolt(x + 90, 85);
        drawBolt(x + 10, 395);
        drawBolt(x + 90, 395);
    }

    // Ceiling
    ctx.fillStyle = "#243f50";

    ctx.fillRect(0, 0, GAME_WIDTH, 45);

    // Ceiling lights
    drawLights();
}

// ==========================================
// DRAW METAL BOLTS
// ==========================================

function drawBolt(x, y) {

    ctx.fillStyle = "#a5b7c1";

    ctx.beginPath();

    ctx.arc(x, y, 4, 0, Math.PI * 2);

    ctx.fill();
}

// ==========================================
// DRAW LIGHTS
// ==========================================

function drawLights() {

    for (let x = 100; x < GAME_WIDTH; x += 200) {

        // Light glow
        ctx.fillStyle = "rgba(0,229,255,0.12)";

        ctx.beginPath();

        ctx.arc(x, 45, 35, 0, Math.PI * 2);

        ctx.fill();

        // Light body
        ctx.fillStyle = COLORS.light;

        ctx.fillRect(x - 15, 35, 30, 8);
    }
}

// ==========================================
// DRAW WATER PIPES
// ==========================================

function drawPipes() {

    // Upper pipe
    ctx.fillStyle = "#526b78";

    ctx.fillRect(40, 115, 820, 22);

    // Pipe outline
    ctx.strokeStyle = "#9aabb5";

    ctx.lineWidth = 3;

    ctx.strokeRect(40, 115, 820, 22);

    // Vertical pipe
    ctx.fillStyle = "#405c6b";

    ctx.fillRect(770, 115, 35, 280);

    ctx.strokeStyle = "#8da5b1";

    ctx.strokeRect(770, 115, 35, 280);

    // Pipe joints
    ctx.fillStyle = "#9aabb5";

    ctx.fillRect(180, 110, 15, 32);
    ctx.fillRect(500, 110, 15, 32);
    ctx.fillRect(765, 180, 45, 12);
    ctx.fillRect(765, 300, 45, 12);
}

// ==========================================
// DRAW WATER
// ==========================================

function drawWater() {

    ctx.fillStyle = "#07536a";

    ctx.fillRect(0, 455, GAME_WIDTH, 45);

    // Animated water waves
    ctx.strokeStyle = "#19c7df";

    ctx.lineWidth = 2;

    for (let x = 0; x < GAME_WIDTH; x += 45) {

        const waveY =
            465 + Math.sin(gameTime * 3 + x * 0.03) * 5;

        ctx.beginPath();

        ctx.moveTo(x, waveY);

        ctx.quadraticCurveTo(
            x + 20,
            waveY - 8,
            x + 40,
            waveY
        );

        ctx.stroke();
    }
}

// ==========================================
// DRAW FLOOR
// ==========================================

function drawGround() {

    ctx.fillStyle = COLORS.metal;

    ctx.fillRect(0, 435, GAME_WIDTH, 20);

    ctx.fillStyle = "#93a7b3";

    ctx.fillRect(0, 435, GAME_WIDTH, 4);

    // Floor metal lines
    ctx.strokeStyle = "#344e5d";

    for (let x = 0; x < GAME_WIDTH; x += 60) {

        ctx.beginPath();

        ctx.moveTo(x, 440);

        ctx.lineTo(x + 30, 455);

        ctx.stroke();
    }
}

// ==========================================
// DRAW GEAR
// ==========================================

function drawGear() {

    ctx.save();

    ctx.translate(450, 320);

    ctx.fillStyle = COLORS.gear;

    ctx.strokeStyle = "#c3d0d8";

    ctx.lineWidth = 4;

    // Main gear
    ctx.beginPath();

    ctx.arc(0, 0, 65, 0, Math.PI * 2);

    ctx.fill();

    ctx.stroke();

    // Gear center
    ctx.fillStyle = "#172b3a";

    ctx.beginPath();

    ctx.arc(0, 0, 20, 0, Math.PI * 2);

    ctx.fill();

    // Gear center ring
    ctx.strokeStyle = "#00e5ff";

    ctx.beginPath();

    ctx.arc(0, 0, 28, 0, Math.PI * 2);

    ctx.stroke();

    ctx.restore();
}

// ==========================================
// DRAW PLAYER
// ==========================================

function drawPlayer() {

    ctx.fillStyle = COLORS.player;

    ctx.fillRect(100, 385, 30, 50);

    // Player eyes
    ctx.fillStyle = "#172b3a";

    ctx.fillRect(107, 395, 5, 5);

    ctx.fillRect(119, 395, 5, 5);
}

// ==========================================
// DRAW GAME TITLE
// ==========================================

function drawTitle() {

    ctx.fillStyle = COLORS.light;

    ctx.font = "bold 25px Arial";

    ctx.textAlign = "center";

    ctx.fillText(
        "DYNAMO STROBOSCOPE",
        GAME_WIDTH / 2,
        85
    );
}

// ==========================================
// UPDATE LEVEL DISPLAY
// ==========================================

function updateLevelDisplay() {

    document.getElementById("level").innerText =
        "Level " + currentLevel;

    document.getElementById("status").innerText =
        "Environment Ready";
}

// ==========================================
// UPDATE GAME
// ==========================================

function updateGame(deltaTime) {

    if (!gameRunning) return;

    gameTime += deltaTime;
}

// ==========================================
// DRAW COMPLETE SCENE
// ==========================================

function drawGame() {

    drawBackground();

    drawPipes();

    drawWater();

    drawGround();

    drawGear();

    drawPlayer();

    drawTitle();
}

// ==========================================
// GAME LOOP
// ==========================================

function gameLoop(timestamp) {

    let deltaTime = lastTime === 0
        ? 0
        : (timestamp - lastTime) / 1000;

    lastTime = timestamp;

    deltaTime = Math.min(deltaTime, 0.05);

    updateGame(deltaTime);

    drawGame();

    requestAnimationFrame(gameLoop);
}

// ==========================================
// START GAME
// ==========================================

initializeGame();

requestAnimationFrame(gameLoop);

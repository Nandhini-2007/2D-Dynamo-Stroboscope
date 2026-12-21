
// ==========================================
// G1069: DYNAMO STROBOSCOPE
// PHASE 06 - PLATFORM AND COLLISION
// ==========================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = 900;
const GAME_HEIGHT = 500;

canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

let gameRunning = true;
let currentLevel = 1;
let gameTime = 0;
let lastTime = 0;

const keys = {};

const COLORS = {
    background: "#102536",
    wall: "#1d3d50",
    wallLight: "#31566a",
    metal: "#536878",
    light: "#00e5ff",
    helmet: "#ffb52e",
    body: "#e67e22",
    skin: "#f2c49b",
    gear: "#8799a5"
};

// ==========================================
// PLAYER
// ==========================================

const player = {
    x: 100,
    y: 385,
    width: 30,
    height: 50,
    speed: 220,
    velocityX: 0,
    velocityY: 0,
    jumpPower: 420,
    gravity: 1100,
    onGround: false,
    previousY: 385
};

// ==========================================
// PLATFORMS
// ==========================================

const platforms = [
    {
        x: 0,
        y: 435,
        width: 900,
        height: 20,
        type: "ground"
    },
    {
        x: 190,
        y: 370,
        width: 140,
        height: 15,
        type: "metal"
    },
    {
        x: 390,
        y: 315,
        width: 140,
        height: 15,
        type: "metal"
    },
    {
        x: 600,
        y: 370,
        width: 150,
        height: 15,
        type: "metal"
    },
    {
        x: 760,
        y: 290,
        width: 120,
        height: 15,
        type: "metal"
    }
];

// ==========================================
// KEYBOARD INPUT
// ==========================================

document.addEventListener("keydown", function(event) {

    keys[event.key.toLowerCase()] = true;

    if (
        event.key === " " ||
        event.key.startsWith("Arrow")
    ) {
        event.preventDefault();
    }

});

document.addEventListener("keyup", function(event) {

    keys[event.key.toLowerCase()] = false;

});

// ==========================================
// INITIALIZE GAME
// ==========================================

function initializeGame() {

    console.log("Phase 06 - Platform Collision Initialized");

    gameRunning = true;
    currentLevel = 1;
    gameTime = 0;

    player.x = 100;
    player.y = 385;

    player.velocityX = 0;
    player.velocityY = 0;

    player.onGround = true;

    updateLevelDisplay();
}

// ==========================================
// BACKGROUND
// ==========================================

function drawBackground() {

    const gradient = ctx.createLinearGradient(
        0, 0, 0, GAME_HEIGHT
    );

    gradient.addColorStop(0, "#183b50");
    gradient.addColorStop(1, "#081722");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    for (let x = 0; x < GAME_WIDTH; x += 120) {

        ctx.fillStyle = COLORS.wall;
        ctx.fillRect(x, 70, 100, 340);

        ctx.strokeStyle = COLORS.wallLight;
        ctx.strokeRect(x, 70, 100, 340);
    }

    ctx.fillStyle = "#243f50";
    ctx.fillRect(0, 0, GAME_WIDTH, 45);

    drawLights();
}

// ==========================================
// LIGHTS
// ==========================================

function drawLights() {

    for (let x = 100; x < GAME_WIDTH; x += 200) {

        ctx.fillStyle = "rgba(0,229,255,0.12)";

        ctx.beginPath();
        ctx.arc(x, 45, 35, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = COLORS.light;
        ctx.fillRect(x - 15, 35, 30, 8);
    }
}

// ==========================================
// PIPES
// ==========================================

function drawPipes() {

    ctx.fillStyle = "#526b78";
    ctx.fillRect(40, 115, 820, 22);

    ctx.strokeStyle = "#9aabb5";
    ctx.lineWidth = 3;
    ctx.strokeRect(40, 115, 820, 22);

    ctx.fillStyle = "#405c6b";
    ctx.fillRect(770, 115, 35, 160);

    ctx.strokeStyle = "#8da5b1";
    ctx.strokeRect(770, 115, 35, 160);
}

// ==========================================
// WATER
// ==========================================

function drawWater() {

    ctx.fillStyle = "#07536a";
    ctx.fillRect(0, 455, GAME_WIDTH, 45);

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
// DRAW PLATFORMS
// ==========================================

function drawPlatforms() {

    platforms.forEach(function(platform) {

        if (platform.type === "ground") {

            ctx.fillStyle = "#536878";

        } else {

            ctx.fillStyle = "#718b9a";

        }

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );

        // Platform top highlight
        ctx.fillStyle = "#b4c8d3";

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            4
        );

        // Platform border
        ctx.strokeStyle = "#263e4c";
        ctx.lineWidth = 2;

        ctx.strokeRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );

        // Metal bolts
        if (platform.type !== "ground") {

            ctx.fillStyle = "#d6e1e7";

            ctx.beginPath();
            ctx.arc(platform.x + 12, platform.y + 9, 3, 0, Math.PI * 2);
            ctx.fill();

            ctx.beginPath();
            ctx.arc(platform.x + platform.width - 12, platform.y + 9, 3, 0, Math.PI * 2);
            ctx.fill();
        }

    });
}

// ==========================================
// GEAR
// ==========================================

function drawGear() {

    ctx.save();

    ctx.translate(450, 320);

    ctx.fillStyle = COLORS.gear;
    ctx.strokeStyle = "#c3d0d8";
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.arc(0, 0, 65, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#172b3a";

    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = COLORS.light;

    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
}

// ==========================================
// PLAYER HEAD
// ==========================================

function drawPlayerHead() {

    ctx.fillStyle = COLORS.skin;

    ctx.beginPath();

    ctx.arc(
        player.x + 15,
        player.y + 13,
        11,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Helmet
    ctx.fillStyle = COLORS.helmet;

    ctx.beginPath();

    ctx.arc(
        player.x + 15,
        player.y + 7,
        13,
        Math.PI,
        Math.PI * 2
    );

    ctx.fill();

    ctx.fillRect(
        player.x + 2,
        player.y + 6,
        26,
        4
    );

    // Eyes
    ctx.fillStyle = "#172b3a";

    ctx.fillRect(player.x + 10, player.y + 12, 3, 3);
    ctx.fillRect(player.x + 18, player.y + 12, 3, 3);
}

// ==========================================
// PLAYER BODY
// ==========================================

function drawPlayerBody() {

    ctx.fillStyle = COLORS.body;

    ctx.fillRect(
        player.x + 5,
        player.y + 24,
        20,
        19
    );

    // Safety vest
    ctx.fillStyle = "#f1c40f";

    ctx.fillRect(
        player.x + 12,
        player.y + 25,
        5,
        17
    );

    // Belt
    ctx.fillStyle = "#253746";

    ctx.fillRect(
        player.x + 5,
        player.y + 41,
        20,
        3
    );
}

// ==========================================
// PLAYER ARMS
// ==========================================

function drawPlayerArms() {

    ctx.strokeStyle = COLORS.skin;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";

    ctx.beginPath();

    ctx.moveTo(player.x + 6, player.y + 27);
    ctx.lineTo(player.x, player.y + 39);

    ctx.stroke();

    ctx.beginPath();

    ctx.moveTo(player.x + 24, player.y + 27);
    ctx.lineTo(player.x + 30, player.y + 39);

    ctx.stroke();
}

// ==========================================
// PLAYER LEGS
// ==========================================

function drawPlayerLegs() {

    ctx.strokeStyle = "#273b50";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";

    ctx.beginPath();

    ctx.moveTo(player.x + 10, player.y + 44);
    ctx.lineTo(player.x + 8, player.y + 50);

    ctx.stroke();

    ctx.beginPath();

    ctx.moveTo(player.x + 20, player.y + 44);
    ctx.lineTo(player.x + 23, player.y + 50);

    ctx.stroke();
}

// ==========================================
// DRAW PLAYER
// ==========================================

function drawPlayer() {

    drawPlayerLegs();
    drawPlayerBody();
    drawPlayerArms();
    drawPlayerHead();
}

// ==========================================
// COLLISION DETECTION
// ==========================================

function checkPlatformCollision() {

    player.onGround = false;

    platforms.forEach(function(platform) {

        const playerBottom = player.y + player.height;

        const playerRight = player.x + player.width;

        const platformRight = platform.x + platform.width;

        // Check horizontal overlap
        const horizontalCollision =
            playerRight > platform.x &&
            player.x < platformRight;

        // Check whether player is crossing the platform top
        const verticalCollision =
            playerBottom >= platform.y &&
            player.previousY + player.height <= platform.y;

        if (
            horizontalCollision &&
            verticalCollision &&
            player.velocityY >= 0
        ) {

            player.y = platform.y - player.height;

            player.velocityY = 0;

            player.onGround = true;

        }

    });

}

// ==========================================
// PLAYER MOVEMENT
// ==========================================

function updatePlayer(deltaTime) {

    player.previousY = player.y;

    // Horizontal movement
    player.velocityX = 0;

    if (keys["a"] || keys["arrowleft"]) {

        player.velocityX = -player.speed;

    }

    if (keys["d"] || keys["arrowright"]) {

        player.velocityX = player.speed;

    }

    // Jump
    if (
        (keys["w"] || keys["arrowup"] || keys[" "]) &&
        player.onGround
    ) {

        player.velocityY = -player.jumpPower;

        player.onGround = false;

    }

    // Move horizontally
    player.x += player.velocityX * deltaTime;

    // Apply gravity
    player.velocityY += player.gravity * deltaTime;

    // Move vertically
    player.y += player.velocityY * deltaTime;

    // Platform collision
    checkPlatformCollision();

    // Screen boundaries
    if (player.x < 0) {

        player.x = 0;

    }

    if (player.x + player.width > GAME_WIDTH) {

        player.x = GAME_WIDTH - player.width;

    }

}

// ==========================================
// TITLE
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
// LEVEL DISPLAY
// ==========================================

function updateLevelDisplay() {

    document.getElementById("level").innerText =
        "Level " + currentLevel;

    document.getElementById("status").innerText =
        "Platform Collision Active";
}

// ==========================================
// GAME UPDATE
// ==========================================

function updateGame(deltaTime) {

    if (!gameRunning) return;

    gameTime += deltaTime;

    updatePlayer(deltaTime);
}

// ==========================================
// DRAW GAME
// ==========================================

function drawGame() {

    drawBackground();

    drawPipes();

    drawWater();

    drawPlatforms();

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


// ==========================================
// G1069: DYNAMO STROBOSCOPE
// PHASE 07 - SPINNING GEAR MECHANICS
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
    gear: "#8799a5",
    gearDark: "#405665"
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
    { x: 0, y: 435, width: 900, height: 20, type: "ground" },
    { x: 190, y: 370, width: 140, height: 15, type: "metal" },
    { x: 390, y: 315, width: 140, height: 15, type: "metal" },
    { x: 600, y: 370, width: 150, height: 15, type: "metal" },
    { x: 760, y: 290, width: 120, height: 15, type: "metal" }
];

// ==========================================
// SPINNING GEARS
// ==========================================

const gears = [

    {
        x: 290,
        y: 290,
        radius: 38,
        teeth: 12,
        speed: 1.8,
        angle: 0,
        direction: 1
    },

    {
        x: 470,
        y: 235,
        radius: 45,
        teeth: 14,
        speed: 2.5,
        angle: 0,
        direction: -1
    },

    {
        x: 680,
        y: 290,
        radius: 40,
        teeth: 12,
        speed: 1.3,
        angle: 0,
        direction: 1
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

    console.log("Phase 07 - Spinning Gear Mechanics Initialized");

    gameRunning = true;
    currentLevel = 1;
    gameTime = 0;

    player.x = 100;
    player.y = 385;
    player.velocityX = 0;
    player.velocityY = 0;
    player.onGround = false;

    gears.forEach(function(gear) {
        gear.angle = 0;
    });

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
// PLATFORMS
// ==========================================

function drawPlatforms() {

    platforms.forEach(function(platform) {

        ctx.fillStyle =
            platform.type === "ground"
                ? "#536878"
                : "#718b9a";

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );

        ctx.fillStyle = "#b4c8d3";

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            4
        );

        ctx.strokeStyle = "#263e4c";
        ctx.lineWidth = 2;

        ctx.strokeRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );

        if (platform.type !== "ground") {

            ctx.fillStyle = "#d6e1e7";

            ctx.beginPath();
            ctx.arc(
                platform.x + 12,
                platform.y + 9,
                3,
                0,
                Math.PI * 2
            );
            ctx.fill();

            ctx.beginPath();
            ctx.arc(
                platform.x + platform.width - 12,
                platform.y + 9,
                3,
                0,
                Math.PI * 2
            );
            ctx.fill();
        }

    });
}

// ==========================================
// DRAW ONE SPINNING GEAR
// ==========================================

function drawGear(gear) {

    ctx.save();

    ctx.translate(gear.x, gear.y);

    // Rotate the gear
    ctx.rotate(gear.angle);

    const outerRadius = gear.radius;
    const innerRadius = gear.radius * 0.76;

    // Gear outer body
    ctx.fillStyle = COLORS.gear;
    ctx.strokeStyle = "#c6d5df";
    ctx.lineWidth = 3;

    ctx.beginPath();

    // Create gear teeth
    for (let i = 0; i < gear.teeth * 4; i++) {

        const angle =
            (i / (gear.teeth * 4)) * Math.PI * 2;

        const radius =
            i % 4 === 0 || i % 4 === 1
                ? outerRadius
                : innerRadius;

        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;

        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }

    }

    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner ring
    ctx.fillStyle = COLORS.gearDark;

    ctx.beginPath();
    ctx.arc(0, 0, gear.radius * 0.48, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#b8cbd5";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.arc(0, 0, gear.radius * 0.48, 0, Math.PI * 2);
    ctx.stroke();

    // Center hub
    ctx.fillStyle = "#172b3a";

    ctx.beginPath();
    ctx.arc(0, 0, gear.radius * 0.20, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = COLORS.light;
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.arc(0, 0, gear.radius * 0.20, 0, Math.PI * 2);
    ctx.stroke();

    // Center bolts
    ctx.fillStyle = "#e5edf2";

    for (let i = 0; i < 4; i++) {

        const angle = i * Math.PI / 2;

        const boltX = Math.cos(angle) * gear.radius * 0.34;
        const boltY = Math.sin(angle) * gear.radius * 0.34;

        ctx.beginPath();

        ctx.arc(
            boltX,
            boltY,
            3,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }

    ctx.restore();

    // Gear label
    ctx.fillStyle = "#d8faff";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "TURBINE",
        gear.x,
        gear.y + gear.radius + 18
    );
}

// ==========================================
// DRAW ALL GEARS
// ==========================================

function drawGears() {

    gears.forEach(function(gear) {
        drawGear(gear);
    });

}

// ==========================================
// UPDATE GEAR ROTATION
// ==========================================

function updateGears(deltaTime) {

    gears.forEach(function(gear) {

        gear.angle +=
            gear.speed * gear.direction * deltaTime;

        // Keep angle within a manageable range
        if (gear.angle > Math.PI * 2) {
            gear.angle -= Math.PI * 2;
        }

        if (gear.angle < -Math.PI * 2) {
            gear.angle += Math.PI * 2;
        }

    });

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

    ctx.fillStyle = "#f1c40f";

    ctx.fillRect(
        player.x + 12,
        player.y + 25,
        5,
        17
    );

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
// PLATFORM COLLISION
// ==========================================

function checkPlatformCollision() {

    player.onGround = false;

    platforms.forEach(function(platform) {

        const playerBottom = player.y + player.height;

        const playerRight = player.x + player.width;

        const platformRight = platform.x + platform.width;

        const horizontalCollision =
            playerRight > platform.x &&
            player.x < platformRight;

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

    player.velocityX = 0;

    if (keys["a"] || keys["arrowleft"]) {
        player.velocityX = -player.speed;
    }

    if (keys["d"] || keys["arrowright"]) {
        player.velocityX = player.speed;
    }

    if (
        (keys["w"] || keys["arrowup"] || keys[" "]) &&
        player.onGround
    ) {

        player.velocityY = -player.jumpPower;

        player.onGround = false;

    }

    player.x += player.velocityX * deltaTime;

    player.velocityY += player.gravity * deltaTime;

    player.y += player.velocityY * deltaTime;

    checkPlatformCollision();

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
        "Spinning Gears Active";

}

// ==========================================
// GAME UPDATE
// ==========================================

function updateGame(deltaTime) {

    if (!gameRunning) return;

    gameTime += deltaTime;

    updatePlayer(deltaTime);

    updateGears(deltaTime);

}

// ==========================================
// DRAW GAME
// ==========================================

function drawGame() {

    drawBackground();

    drawPipes();

    drawWater();

    drawPlatforms();

    drawGears();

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

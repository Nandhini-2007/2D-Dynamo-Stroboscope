
// ==========================================
// G1069: DYNAMO STROBOSCOPE
// PHASE 10 - SAFE BOARDING GAPS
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

// ==========================================
// COLORS
// ==========================================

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
    {
        x: 0,
        y: 435,
        width: 330,
        height: 20,
        type: "ground"
    },
    {
        x: 600,
        y: 435,
        width: 300,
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
// TURBINE GEARS
// ==========================================

const gears = [
    {
        x: 290,
        y: 290,
        radius: 38,
        teeth: 12,
        speed: 1.8,
        angle: 0,
        direction: 1,
        frozen: false,
        freezeTimer: 0,
        safeAngle: 0,
        safeGapWidth: 0.55,
        safeAligned: true
    },
    {
        x: 470,
        y: 235,
        radius: 45,
        teeth: 14,
        speed: 2.5,
        angle: 0,
        direction: -1,
        frozen: false,
        freezeTimer: 0,
        safeAngle: 0,
        safeGapWidth: 0.55,
        safeAligned: true
    },
    {
        x: 680,
        y: 290,
        radius: 40,
        teeth: 12,
        speed: 1.3,
        angle: 0,
        direction: 1,
        frozen: false,
        freezeTimer: 0,
        safeAngle: 0,
        safeGapWidth: 0.55,
        safeAligned: true
    }
];

// ==========================================
// STROBOSCOPE SETTINGS
// ==========================================

const strobe = {
    active: false,
    duration: 0.35,
    timer: 0,

    cooldown: 1.0,
    cooldownTimer: 0,

    radius: 150,

    energy: 100,
    maxEnergy: 100,

    energyCost: 25,
    energyRecharge: 18,

    flashX: 0,
    flashY: 0,
    flashAge: 0,

    gearFreezeDuration: 3
};

// ==========================================
// SAFE BOARDING BRIDGE
// ==========================================

const safeBridge = {
    x: 330,
    y: 435,
    width: 270,
    height: 20,
    active: false,
    timer: 0,
    duration: 3
};

// ==========================================
// KEYBOARD CONTROLS
// ==========================================

document.addEventListener("keydown", function(event) {

    const key = event.key.toLowerCase();

    keys[key] = true;

    if (
        event.key === " " ||
        event.key.startsWith("Arrow")
    ) {
        event.preventDefault();
    }

    if (key === "f" && !event.repeat) {
        activateStrobe();
    }

});

document.addEventListener("keyup", function(event) {

    keys[event.key.toLowerCase()] = false;

});

// ==========================================
// INITIALIZE GAME
// ==========================================

function initializeGame() {

    console.log("Phase 10 - Safe Boarding Gaps Initialized");

    gameRunning = true;
    currentLevel = 1;
    gameTime = 0;

    player.x = 100;
    player.y = 385;
    player.velocityX = 0;
    player.velocityY = 0;
    player.onGround = false;

    strobe.active = false;
    strobe.timer = 0;
    strobe.cooldownTimer = 0;
    strobe.energy = 100;

    safeBridge.active = false;
    safeBridge.timer = 0;

    gears.forEach(function(gear) {

        gear.angle = 0;
        gear.frozen = false;
        gear.freezeTimer = 0;
        gear.safeAligned = true;

    });

    updateLevelDisplay();

}

// ==========================================
// ACTIVATE STROBOSCOPE
// ==========================================

function activateStrobe() {

    if (strobe.cooldownTimer > 0) return;

    if (strobe.energy < strobe.energyCost) return;

    strobe.active = true;
    strobe.timer = strobe.duration;
    strobe.cooldownTimer = strobe.cooldown;

    strobe.energy -= strobe.energyCost;

    strobe.flashX = player.x + player.width / 2;
    strobe.flashY = player.y + player.height / 2;
    strobe.flashAge = 0;

    let frozenCount = 0;
    let bridgeActivated = false;

    gears.forEach(function(gear, index) {

        const dx = gear.x - strobe.flashX;
        const dy = gear.y - strobe.flashY;

        const distance = Math.sqrt(
            dx * dx + dy * dy
        );

        if (distance <= strobe.radius) {

            gear.frozen = true;
            gear.freezeTimer = strobe.gearFreezeDuration;

            frozenCount++;

            // Middle turbine controls the bridge
            if (index === 1 && gear.safeAligned) {

                safeBridge.active = true;
                safeBridge.timer = safeBridge.duration;

                bridgeActivated = true;

            }

        }

    });

    console.log("Frozen gears:", frozenCount);

    if (bridgeActivated) {

        console.log("Safe boarding bridge activated!");

    } else {

        console.log("Safe gap not aligned or middle gear out of range.");

    }

}

// ==========================================
// UPDATE STROBOSCOPE
// ==========================================

function updateStrobe(deltaTime) {

    if (strobe.active) {

        strobe.timer -= deltaTime;
        strobe.flashAge += deltaTime;

        if (strobe.timer <= 0) {

            strobe.active = false;
            strobe.timer = 0;

        }

    }

    if (strobe.cooldownTimer > 0) {

        strobe.cooldownTimer -= deltaTime;

        if (strobe.cooldownTimer < 0) {
            strobe.cooldownTimer = 0;
        }

    }

    if (!strobe.active) {

        strobe.energy +=
            strobe.energyRecharge * deltaTime;

        strobe.energy = Math.min(
            strobe.energy,
            strobe.maxEnergy
        );

    }

}

// ==========================================
// UPDATE GEAR FREEZE TIMERS
// ==========================================

function updateGearFreeze(deltaTime) {

    gears.forEach(function(gear) {

        if (gear.frozen) {

            gear.freezeTimer -= deltaTime;

            if (gear.freezeTimer <= 0) {

                gear.freezeTimer = 0;
                gear.frozen = false;

                console.log("Turbine gear resumed rotation.");

            }

        }

    });

}

// ==========================================
// UPDATE GEAR ROTATION
// ==========================================

function updateGears(deltaTime) {

    gears.forEach(function(gear) {

        if (gear.frozen) return;

        gear.angle +=
            gear.speed * gear.direction * deltaTime;

        gear.angle =
            (gear.angle + Math.PI * 2) % (Math.PI * 2);

    });

}

// ==========================================
// SAFE GAP DETECTION
// ==========================================

function checkSafeGap(gear) {

    const difference = Math.atan2(
        Math.sin(gear.angle - gear.safeAngle),
        Math.cos(gear.angle - gear.safeAngle)
    );

    return Math.abs(difference) <= gear.safeGapWidth;

}

// ==========================================
// UPDATE SAFE GAP STATUS
// ==========================================

function updateSafeGapStatus() {

    gears.forEach(function(gear) {

        gear.safeAligned = checkSafeGap(gear);

    });

}

// ==========================================
// UPDATE SAFE BRIDGE
// ==========================================

function updateSafeBridge(deltaTime) {

    if (!safeBridge.active) return;

    safeBridge.timer -= deltaTime;

    if (safeBridge.timer <= 0) {

        safeBridge.timer = 0;
        safeBridge.active = false;

        console.log("Safe boarding bridge deactivated.");

    }

}

// ==========================================
// DRAW BACKGROUND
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
// DRAW LIGHTS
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
// DRAW PIPES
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
// DRAW WATER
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

    });

}

// ==========================================
// DRAW SAFE BRIDGE
// ==========================================

function drawSafeBridge() {

    if (!safeBridge.active) {

        ctx.fillStyle = "rgba(255,40,40,0.22)";

        ctx.fillRect(
            safeBridge.x,
            safeBridge.y,
            safeBridge.width,
            safeBridge.height
        );

        ctx.fillStyle = "#ff7777";
        ctx.font = "13px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "DANGER ZONE",
            safeBridge.x + safeBridge.width / 2,
            safeBridge.y - 10
        );

        return;

    }

    ctx.save();

    ctx.shadowColor = "#00ffc8";
    ctx.shadowBlur = 15;

    ctx.fillStyle = "#00cfa5";

    ctx.fillRect(
        safeBridge.x,
        safeBridge.y,
        safeBridge.width,
        safeBridge.height
    );

    ctx.restore();

    ctx.fillStyle = "#aaffee";

    ctx.fillRect(
        safeBridge.x,
        safeBridge.y,
        safeBridge.width,
        5
    );

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;

    ctx.strokeRect(
        safeBridge.x,
        safeBridge.y,
        safeBridge.width,
        safeBridge.height
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "13px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "SAFE BOARDING BRIDGE",
        safeBridge.x + safeBridge.width / 2,
        safeBridge.y - 10
    );

    ctx.fillText(
        safeBridge.timer.toFixed(1) + " seconds",
        safeBridge.x + safeBridge.width / 2,
        safeBridge.y + 35
    );

}

// ==========================================
// DRAW GEARS
// ==========================================

function drawGear(gear) {

    ctx.save();

    ctx.translate(gear.x, gear.y);
    ctx.rotate(gear.angle);

    if (gear.frozen) {

        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 22;

    }

    const outerRadius = gear.radius;
    const innerRadius = gear.radius * 0.76;

    ctx.fillStyle = gear.frozen
        ? "#3d9eae"
        : COLORS.gear;

    ctx.strokeStyle = gear.frozen
        ? "#a6f8ff"
        : "#c6d5df";

    ctx.lineWidth = 3;

    ctx.beginPath();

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

    ctx.fillStyle = COLORS.gearDark;

    ctx.beginPath();

    ctx.arc(
        0,
        0,
        gear.radius * 0.48,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.strokeStyle = "#b8cbd5";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#172b3a";

    ctx.beginPath();

    ctx.arc(
        0,
        0,
        gear.radius * 0.20,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.strokeStyle = COLORS.light;
    ctx.stroke();

    ctx.fillStyle = "#e5edf2";

    for (let i = 0; i < 4; i++) {

        const angle = i * Math.PI / 2;

        const boltX =
            Math.cos(angle) * gear.radius * 0.34;

        const boltY =
            Math.sin(angle) * gear.radius * 0.34;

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

    ctx.fillStyle = "#d8faff";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        gear.frozen ? "FROZEN" : "TURBINE",
        gear.x,
        gear.y + gear.radius + 18
    );

    if (gear.frozen) {

        ctx.fillStyle = "#00e5ff";

        ctx.fillText(
            gear.freezeTimer.toFixed(1) + "s",
            gear.x,
            gear.y + gear.radius + 32
        );

    }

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
// DRAW SAFE GAP INDICATORS
// ==========================================

function drawSafeGapIndicators() {

    gears.forEach(function(gear) {

        ctx.save();

        ctx.translate(gear.x, gear.y);
        ctx.rotate(gear.angle);

        ctx.beginPath();

        ctx.moveTo(0, 0);

        ctx.arc(
            0,
            0,
            gear.radius + 12,
            gear.safeAngle - gear.safeGapWidth,
            gear.safeAngle + gear.safeGapWidth
        );

        ctx.closePath();

        ctx.fillStyle = gear.safeAligned
            ? "rgba(0,255,120,0.85)"
            : "rgba(255,190,40,0.65)";

        ctx.fill();

        ctx.restore();

        ctx.fillStyle = gear.safeAligned
            ? "#00ff88"
            : "#ffd166";

        ctx.font = "12px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            gear.safeAligned ? "SAFE" : "ALIGN GAP",
            gear.x,
            gear.y - gear.radius - 18
        );

    });

}

// ==========================================
// DRAW STROBOSCOPE FLASH
// ==========================================

function drawStrobeEffect() {

    if (!strobe.active) return;

    const progress =
        1 - strobe.timer / strobe.duration;

    const radius =
        25 + progress * strobe.radius;

    const opacity =
        Math.max(0, 1 - progress);

    const gradient = ctx.createRadialGradient(
        strobe.flashX,
        strobe.flashY,
        5,
        strobe.flashX,
        strobe.flashY,
        radius
    );

    gradient.addColorStop(
        0,
        `rgba(255,255,255,${opacity})`
    );

    gradient.addColorStop(
        0.4,
        `rgba(0,229,255,${opacity * 0.65})`
    );

    gradient.addColorStop(
        1,
        "rgba(0,229,255,0)"
    );

    ctx.fillStyle = gradient;

    ctx.beginPath();

    ctx.arc(
        strobe.flashX,
        strobe.flashY,
        radius,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.strokeStyle =
        `rgba(120,250,255,${opacity})`;

    ctx.lineWidth = 5;

    ctx.beginPath();

    ctx.arc(
        strobe.flashX,
        strobe.flashY,
        radius,
        0,
        Math.PI * 2
    );

    ctx.stroke();

}

// ==========================================
// DRAW STROBE STATUS
// ==========================================

function drawStrobeStatus() {

    const barX = 20;
    const barY = 105;
    const barWidth = 180;
    const barHeight = 14;

    ctx.fillStyle = "#122633";

    ctx.fillRect(
        barX,
        barY,
        barWidth,
        barHeight
    );

    ctx.fillStyle = "#00e5ff";

    ctx.fillRect(
        barX,
        barY,
        barWidth * (strobe.energy / strobe.maxEnergy),
        barHeight
    );

    ctx.strokeStyle = "#d4faff";

    ctx.strokeRect(
        barX,
        barY,
        barWidth,
        barHeight
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "13px Arial";
    ctx.textAlign = "left";

    ctx.fillText(
        "STROBE ENERGY: " +
        Math.floor(strobe.energy) + "%",
        barX,
        barY - 7
    );

    let statusText = "READY";

    if (strobe.active) {
        statusText = "FLASH ACTIVE";
    } else if (strobe.cooldownTimer > 0) {
        statusText = "RECHARGING";
    } else if (strobe.energy < strobe.energyCost) {
        statusText = "LOW ENERGY";
    }

    ctx.fillStyle = strobe.active
        ? "#00ffff"
        : "#ffffff";

    ctx.fillText(
        statusText,
        barX,
        barY + 35
    );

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

    ctx.fillRect(
        player.x + 10,
        player.y + 12,
        3,
        3
    );

    ctx.fillRect(
        player.x + 18,
        player.y + 12,
        3,
        3
    );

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

    const allPlatforms = [...platforms];

    if (safeBridge.active) {
        allPlatforms.push(safeBridge);
    }

    allPlatforms.forEach(function(platform) {

        const playerBottom =
            player.y + player.height;

        const playerRight =
            player.x + player.width;

        const platformRight =
            platform.x + platform.width;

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
// GAME TITLE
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
        "Safe Boarding Challenge";

}

// ==========================================
// GAME UPDATE
// ==========================================

function updateGame(deltaTime) {

    if (!gameRunning) return;

    gameTime += deltaTime;

    updatePlayer(deltaTime);

    updateStrobe(deltaTime);

    updateGearFreeze(deltaTime);

    updateGears(deltaTime);

    updateSafeGapStatus();

    updateSafeBridge(deltaTime);

}

// ==========================================
// DRAW GAME
// ==========================================

function drawGame() {

    drawBackground();

    drawPipes();

    drawWater();

    drawPlatforms();

    drawSafeBridge();

    drawGears();

    drawSafeGapIndicators();

    drawPlayer();

    drawStrobeEffect();

    drawTitle();

    drawStrobeStatus();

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

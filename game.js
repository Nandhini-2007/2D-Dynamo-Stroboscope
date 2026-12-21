
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = 900;
const GAME_HEIGHT = 500;

// ==========================================
// GAME STATE
// ==========================================

let currentLevel = 1;
let gameRunning = true;
let levelCompleted = false;
let gameTime = 0;
let lastTime = 0;

let level2Unlocked =
    localStorage.getItem("dynamoLevel2Unlocked") === "true";

let bestCompletionTime =
    Number(localStorage.getItem("dynamoLevel1BestTime")) || 0;

const keys = {};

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
// LEVEL OBJECTIVE
// ==========================================

const levelObjective = {
    title: "LEVEL 1: TURBINE CROSSING",

    exit: {
        x: 810,
        y: 240,
        width: 55,
        height: 50
    }
};

let gameMessage = "Reach the middle turbine platform.";
let messageColor = "#ffffff";

// ==========================================
// PLATFORMS
// ==========================================

const platforms = [
    { x: 0, y: 435, width: 330, height: 20, type: "ground" },
    { x: 600, y: 435, width: 300, height: 20, type: "ground" },

    { x: 190, y: 370, width: 140, height: 15, type: "metal" },
    { x: 390, y: 315, width: 140, height: 15, type: "metal" },
    { x: 600, y: 370, width: 150, height: 15, type: "metal" },
    { x: 760, y: 290, width: 120, height: 15, type: "metal" }
];

// ==========================================
// GEARS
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
// STROBOSCOPE
// ==========================================

const strobe = {
    active: false,
    duration: 0.35,
    timer: 0,
    cooldown: 1,
    cooldownTimer: 0,
    radius: 150,
    energy: 100,
    maxEnergy: 100,
    energyCost: 25,
    energyRecharge: 18,
    flashX: 0,
    flashY: 0,
    gearFreezeDuration: 3
};

// ==========================================
// SAFE BRIDGE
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
// LEVEL SELECTION SYSTEM
// ==========================================

function updateLevelSelection() {

    const level1Button =
        document.getElementById("level1Button");

    const level2Button =
        document.getElementById("level2Button");

    const unlockMessage =
        document.getElementById("unlockMessage");

    level1Button.disabled = false;

    if (level2Unlocked) {

        level2Button.disabled = false;

        level2Button.innerText =
            "🔓 Level 2 - Unlocked";

        unlockMessage.innerText =
            "Congratulations! Level 2 is unlocked.";

        unlockMessage.style.color = "#00ffae";

    } else {

        level2Button.disabled = true;

        level2Button.innerText =
            "🔒 Level 2 - Locked";

        unlockMessage.innerText =
            "Complete Level 1 to unlock Level 2.";

        unlockMessage.style.color = "#f1c40f";

    }

}

// ==========================================
// LEVEL DISPLAY
// ==========================================

function updateLevelDisplay() {

    document.getElementById("level").innerText =
        "Level " + currentLevel;

    document.getElementById("status").innerText =
        levelCompleted ? "Completed" : "Playing";

}

// ==========================================
// INITIALIZE LEVEL 1
// ==========================================

function initializeGame() {

    currentLevel = 1;

    gameRunning = true;
    levelCompleted = false;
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

    gameMessage = "Reach the middle turbine platform.";
    messageColor = "#ffffff";

    updateLevelDisplay();

}

// ==========================================
// RESTART
// ==========================================

function restartLevel() {

    if (currentLevel === 1) {
        initializeGame();
    }

}

// ==========================================
// STROBOSCOPE ACTIVATION
// ==========================================

function activateStrobe() {

    if (!gameRunning || levelCompleted) return;

    if (strobe.cooldownTimer > 0) return;

    if (strobe.energy < strobe.energyCost) return;

    strobe.active = true;

    strobe.timer = strobe.duration;

    strobe.cooldownTimer = strobe.cooldown;

    strobe.energy -= strobe.energyCost;

    strobe.flashX = player.x + player.width / 2;
    strobe.flashY = player.y + player.height / 2;

    gears.forEach(function(gear, index) {

        const distance = Math.hypot(
            gear.x - strobe.flashX,
            gear.y - strobe.flashY
        );

        if (distance <= strobe.radius) {

            gear.frozen = true;

            gear.freezeTimer =
                strobe.gearFreezeDuration;

            if (index === 1 && gear.safeAligned) {

                safeBridge.active = true;
                safeBridge.timer = safeBridge.duration;

                gameMessage =
                    "Bridge activated! Cross quickly!";

                messageColor = "#00ffae";

            }

        }

    });

}

// ==========================================
// UPDATE STROBOSCOPE
// ==========================================

function updateStrobe(dt) {

    if (strobe.active) {

        strobe.timer -= dt;

        if (strobe.timer <= 0) {

            strobe.active = false;
            strobe.timer = 0;

        }

    }

    if (strobe.cooldownTimer > 0) {

        strobe.cooldownTimer =
            Math.max(0, strobe.cooldownTimer - dt);

    }

    if (!strobe.active) {

        strobe.energy = Math.min(
            strobe.maxEnergy,
            strobe.energy + strobe.energyRecharge * dt
        );

    }

}

// ==========================================
// UPDATE GEARS
// ==========================================

function updateGears(dt) {

    gears.forEach(function(gear) {

        if (gear.frozen) {

            gear.freezeTimer -= dt;

            if (gear.freezeTimer <= 0) {

                gear.freezeTimer = 0;
                gear.frozen = false;

            }

        } else {

            gear.angle +=
                gear.speed * gear.direction * dt;

            gear.angle =
                (gear.angle + Math.PI * 2) %
                (Math.PI * 2);

        }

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

function updateSafeGapStatus() {

    gears.forEach(function(gear) {

        gear.safeAligned = checkSafeGap(gear);

    });

}

// ==========================================
// UPDATE BRIDGE
// ==========================================

function updateSafeBridge(dt) {

    if (!safeBridge.active) return;

    safeBridge.timer -= dt;

    if (safeBridge.timer <= 0) {

        safeBridge.timer = 0;
        safeBridge.active = false;

        gameMessage = "Bridge expired! Activate it again.";
        messageColor = "#ff7777";

    }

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

        const horizontalCollision =
            player.x + player.width > platform.x &&
            player.x < platform.x + platform.width;

        const verticalCollision =
            player.y + player.height >= platform.y &&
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

function updatePlayer(dt) {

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

    player.x += player.velocityX * dt;

    player.velocityY += player.gravity * dt;

    player.y += player.velocityY * dt;

    checkPlatformCollision();

    player.x = Math.max(
        0,
        Math.min(GAME_WIDTH - player.width, player.x)
    );

    // Falling into water
    if (player.y > GAME_HEIGHT + 30) {

        player.x = 100;
        player.y = 385;

        player.velocityX = 0;
        player.velocityY = 0;

        player.onGround = false;

        safeBridge.active = false;
        safeBridge.timer = 0;

        gameMessage = "You fell! Try again.";
        messageColor = "#ff7777";

    }

}

// ==========================================
// COMPLETE LEVEL 1
// ==========================================

function completeLevel() {

    if (levelCompleted) return;

    levelCompleted = true;
    gameRunning = false;

    // Save Level 1 completion
    localStorage.setItem(
        "dynamoLevel1Completed",
        "true"
    );

    // Unlock Level 2
    level2Unlocked = true;

    localStorage.setItem(
        "dynamoLevel2Unlocked",
        "true"
    );

    // Save best time
    if (
        bestCompletionTime === 0 ||
        gameTime < bestCompletionTime
    ) {

        bestCompletionTime = gameTime;

        localStorage.setItem(
            "dynamoLevel1BestTime",
            String(bestCompletionTime)
        );

    }

    gameMessage = "LEVEL 1 COMPLETED!";
    messageColor = "#00ffae";

    updateLevelDisplay();
    updateLevelSelection();

}

// ==========================================
// CHECK EXIT
// ==========================================

function checkLevelCompletion() {

    if (levelCompleted) return;

    const exit = levelObjective.exit;

    const touchingExit =
        player.x + player.width > exit.x &&
        player.x < exit.x + exit.width &&
        player.y + player.height > exit.y &&
        player.y < exit.y + exit.height;

    if (touchingExit) {

        completeLevel();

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

    ctx.fillRect(
        0, 0, GAME_WIDTH, GAME_HEIGHT
    );

    for (let x = 0; x < GAME_WIDTH; x += 120) {

        ctx.fillStyle = "#1d3d50";

        ctx.fillRect(x, 70, 100, 340);

        ctx.strokeStyle = "#31566a";

        ctx.strokeRect(x, 70, 100, 340);

    }

    ctx.fillStyle = "#243f50";

    ctx.fillRect(0, 0, GAME_WIDTH, 45);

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

        const y =
            465 + Math.sin(gameTime * 3 + x * 0.03) * 5;

        ctx.beginPath();

        ctx.moveTo(x, y);

        ctx.quadraticCurveTo(
            x + 20,
            y - 8,
            x + 40,
            y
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

    ctx.fillStyle = "#00cfa5";

    ctx.shadowColor = "#00ffc8";
    ctx.shadowBlur = 15;

    ctx.fillRect(
        safeBridge.x,
        safeBridge.y,
        safeBridge.width,
        safeBridge.height
    );

    ctx.shadowBlur = 0;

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
// DRAW GEAR
// ==========================================

function drawGear(gear) {

    ctx.save();

    ctx.translate(gear.x, gear.y);
    ctx.rotate(gear.angle);

    if (gear.frozen) {

        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 20;

    }

    ctx.fillStyle =
        gear.frozen ? "#3d9eae" : "#8799a5";

    ctx.strokeStyle = "#d4e3ed";
    ctx.lineWidth = 3;

    ctx.beginPath();

    for (let i = 0; i < gear.teeth * 4; i++) {

        const angle =
            i / (gear.teeth * 4) * Math.PI * 2;

        const radius =
            i % 4 < 2
                ? gear.radius
                : gear.radius * 0.76;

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

    ctx.shadowBlur = 0;

    ctx.fillStyle = "#405665";

    ctx.beginPath();

    ctx.arc(
        0, 0,
        gear.radius * 0.48,
        0, Math.PI * 2
    );

    ctx.fill();

    ctx.fillStyle = "#172b3a";

    ctx.beginPath();

    ctx.arc(
        0, 0,
        gear.radius * 0.20,
        0, Math.PI * 2
    );

    ctx.fill();

    ctx.restore();

    ctx.fillStyle = "#ffffff";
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

    gears.forEach(drawGear);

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

        ctx.fillStyle =
            gear.safeAligned ? "#00ff88" : "#ffd166";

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
// DRAW PLAYER
// ==========================================

function drawPlayer() {

    // Legs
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

    // Body
    ctx.fillStyle = "#e67e22";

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

    // Arms
    ctx.strokeStyle = "#f2c49b";
    ctx.lineWidth = 5;

    ctx.beginPath();
    ctx.moveTo(player.x + 6, player.y + 27);
    ctx.lineTo(player.x, player.y + 39);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(player.x + 24, player.y + 27);
    ctx.lineTo(player.x + 30, player.y + 39);
    ctx.stroke();

    // Head
    ctx.fillStyle = "#f2c49b";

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
    ctx.fillStyle = "#ffb52e";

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

}

// ==========================================
// DRAW EXIT
// ==========================================

function drawExit() {

    const exit = levelObjective.exit;

    ctx.fillStyle = "#00ffae";

    ctx.fillRect(
        exit.x,
        exit.y,
        exit.width,
        exit.height
    );

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;

    ctx.strokeRect(
        exit.x,
        exit.y,
        exit.width,
        exit.height
    );

    ctx.fillStyle = "#102536";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "EXIT",
        exit.x + exit.width / 2,
        exit.y + 28
    );

}

// ==========================================
// DRAW STROBE EFFECT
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
        0.5,
        `rgba(0,229,255,${opacity * 0.5})`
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

}

// ==========================================
// DRAW HUD
// ==========================================

function drawHUD() {

    ctx.fillStyle = "#00e5ff";
    ctx.font = "bold 23px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        levelObjective.title,
        GAME_WIDTH / 2,
        85
    );

    // Energy text
    ctx.textAlign = "left";
    ctx.font = "13px Arial";
    ctx.fillStyle = "#ffffff";

    ctx.fillText(
        "STROBE ENERGY: " +
        Math.floor(strobe.energy) + "%",
        20,
        105
    );

    // Energy bar
    ctx.fillStyle = "#122633";

    ctx.fillRect(20, 112, 180, 13);

    ctx.fillStyle = "#00e5ff";

    ctx.fillRect(
        20,
        112,
        180 * strobe.energy / strobe.maxEnergy,
        13
    );

    ctx.strokeStyle = "#ffffff";

    ctx.strokeRect(20, 112, 180, 13);

    // Objective
    ctx.fillStyle = "#ffffff";
    ctx.font = "14px Arial";

    ctx.fillText(
        "OBJECTIVE: Freeze the middle turbine and cross.",
        20,
        145
    );

    // Timer
    ctx.textAlign = "right";

    ctx.fillText(
        "TIME: " + gameTime.toFixed(1) + "s",
        GAME_WIDTH - 20,
        105
    );

    // Game message
    ctx.textAlign = "center";
    ctx.fillStyle = messageColor;
    ctx.font = "bold 15px Arial";

    ctx.fillText(
        gameMessage,
        GAME_WIDTH / 2,
        475
    );

}

// ==========================================
// COMPLETION SCREEN
// ==========================================

function drawCompletionScreen() {

    if (!levelCompleted) return;

    ctx.fillStyle = "rgba(0,0,0,0.85)";

    ctx.fillRect(
        0,
        0,
        GAME_WIDTH,
        GAME_HEIGHT
    );

    ctx.textAlign = "center";

    ctx.fillStyle = "#00ffae";
    ctx.font = "bold 42px Arial";

    ctx.fillText(
        "LEVEL 1 COMPLETED!",
        GAME_WIDTH / 2,
        155
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "20px Arial";

    ctx.fillText(
        "Congratulations! You crossed the turbine pit.",
        GAME_WIDTH / 2,
        205
    );

    ctx.fillStyle = "#00e5ff";
    ctx.font = "bold 24px Arial";

    ctx.fillText(
        "Completion Time: " +
        gameTime.toFixed(2) + " seconds",
        GAME_WIDTH / 2,
        260
    );

    ctx.fillStyle = "#f1c40f";
    ctx.font = "18px Arial";

    ctx.fillText(
        "Best Time: " +
        bestCompletionTime.toFixed(2) + " seconds",
        GAME_WIDTH / 2,
        300
    );

    ctx.fillStyle = "#00ffae";
    ctx.font = "bold 19px Arial";

    ctx.fillText(
        "LEVEL 2 UNLOCKED!",
        GAME_WIDTH / 2,
        350
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "16px Arial";

    ctx.fillText(
        "Select Level 2 below the game to continue.",
        GAME_WIDTH / 2,
        390
    );

    ctx.fillText(
        "Press R to restart Level 1.",
        GAME_WIDTH / 2,
        425
    );

}

// ==========================================
// UPDATE GAME
// ==========================================

function updateGame(dt) {

    if (!gameRunning) return;

    gameTime += dt;

    updatePlayer(dt);

    updateStrobe(dt);

    updateGears(dt);

    updateSafeGapStatus();

    updateSafeBridge(dt);

    checkLevelCompletion();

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

    drawExit();

    drawPlayer();

    drawStrobeEffect();

    drawHUD();

    drawCompletionScreen();

}

// ==========================================
// LEVEL BUTTON EVENTS
// ==========================================

document.getElementById("level1Button")
    .addEventListener("click", function() {

        initializeGame();

    });

document.getElementById("level2Button")
    .addEventListener("click", function() {

        if (!level2Unlocked) {

            alert("Complete Level 1 first!");

            return;

        }

        alert(
            "Level 2 is unlocked! " +
            "Level 2 gameplay will be added in Phase 14."
        );

    });

// ==========================================
// KEYBOARD INPUT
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

    if (key === "r" && !event.repeat) {
        restartLevel();
    }

});

document.addEventListener("keyup", function(event) {

    keys[event.key.toLowerCase()] = false;

});

// ==========================================
// GAME LOOP
// ==========================================

function gameLoop(timestamp) {

    let dt = lastTime === 0
        ? 0
        : (timestamp - lastTime) / 1000;

    lastTime = timestamp;

    dt = Math.min(dt, 0.05);

    updateGame(dt);

    drawGame();

    requestAnimationFrame(gameLoop);

}

// ==========================================
// START GAME
// ==========================================

updateLevelSelection();

initializeGame();

requestAnimationFrame(gameLoop);

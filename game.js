
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const WIDTH = 900;
const HEIGHT = 500;

let currentLevel = 1;
let gameRunning = true;
let levelCompleted = false;
let gameTime = 0;
let lastTime = 0;

let level2Unlocked =
    localStorage.getItem("dynamoLevel2Unlocked") === "true";

let bestTimes = {
    1: Number(localStorage.getItem("dynamoLevel1BestTime")) || 0,
    2: Number(localStorage.getItem("dynamoLevel2BestTime")) || 0
};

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
// LEVEL CONFIGURATION
// ==========================================

const levels = {

    1: {
        title: "LEVEL 1: TURBINE CROSSING",
        objective: "Freeze the middle turbine and cross.",
        startX: 100,
        startY: 385,

        exit: {
            x: 810,
            y: 240,
            width: 55,
            height: 50
        },

        platforms: [
            { x: 0, y: 435, width: 330, height: 20 },
            { x: 600, y: 435, width: 300, height: 20 },
            { x: 190, y: 370, width: 140, height: 15 },
            { x: 390, y: 315, width: 140, height: 15 },
            { x: 600, y: 370, width: 150, height: 15 },
            { x: 760, y: 290, width: 120, height: 15 }
        ],

        gears: [
            { x: 290, y: 290, radius: 38, teeth: 12, speed: 1.8, direction: 1 },
            { x: 470, y: 235, radius: 45, teeth: 14, speed: 2.5, direction: -1 },
            { x: 680, y: 290, radius: 40, teeth: 12, speed: 1.3, direction: 1 }
        ],

        bridge: {
            x: 330,
            y: 435,
            width: 270,
            height: 20
        },

        hazards: [],
        strobeRadius: 150,
        freezeDuration: 3,
        bridgeDuration: 3
    },

    2: {
        title: "LEVEL 2: DYNAMO CHALLENGE",
        objective: "Synchronize all three turbines to activate the bridge.",
        startX: 70,
        startY: 385,

        exit: {
            x: 820,
            y: 240,
            width: 55,
            height: 50
        },

        platforms: [
            { x: 0, y: 435, width: 250, height: 20 },
            { x: 650, y: 435, width: 250, height: 20 },
            { x: 100, y: 365, width: 130, height: 15 },
            { x: 280, y: 350, width: 150, height: 15 },
            { x: 490, y: 330, width: 130, height: 15 },
            { x: 680, y: 365, width: 130, height: 15 },
            { x: 780, y: 290, width: 100, height: 15 }
        ],

        gears: [
            { x: 200, y: 275, radius: 38, teeth: 12, speed: 2.8, direction: -1 },
            { x: 450, y: 260, radius: 48, teeth: 16, speed: 3.6, direction: 1 },
            { x: 700, y: 275, radius: 42, teeth: 14, speed: 3.1, direction: -1 }
        ],

        bridge: {
            x: 250,
            y: 435,
            width: 400,
            height: 20
        },

        hazards: [
            {
                x: 330, y: 285, radius: 17,
                minX: 270, maxX: 430,
                speed: 100, direction: 1
            },
            {
                x: 550, y: 265, radius: 19,
                minX: 480, maxX: 630,
                speed: 130, direction: -1
            },
            {
                x: 750, y: 320, radius: 16,
                minX: 680, maxX: 820,
                speed: 115, direction: 1
            }
        ],

        strobeRadius: 190,
        freezeDuration: 2.5,
        bridgeDuration: 3.5
    }

};

// ==========================================
// GAME VARIABLES
// ==========================================

let levelData;
let gears = [];
let platforms = [];
let hazards = [];
let safeBridge = {};

let gameMessage = "";
let messageColor = "#ffffff";

// Phase 16 synchronization system

const synchronization = {
    syncedCount: 0,
    timeRemaining: 12,
    maxTime: 12,
    active: false,
    completed: false
};

// ==========================================
// STROBOSCOPE
// ==========================================

const strobe = {
    active: false,
    duration: 0.35,
    timer: 0,
    cooldown: 1,
    cooldownTimer: 0,
    energy: 100,
    maxEnergy: 100,
    energyCost: 25,
    recharge: 18,
    flashX: 0,
    flashY: 0
};

// ==========================================
// LOAD LEVEL
// ==========================================

function loadLevel(levelNumber) {

    if (levelNumber === 2 && !level2Unlocked) {
        alert("Complete Level 1 to unlock Level 2!");
        return;
    }

    currentLevel = levelNumber;
    levelData = levels[currentLevel];

    platforms = levelData.platforms.map(p => ({ ...p }));

    gears = levelData.gears.map(g => ({
        ...g,
        angle: 0,
        frozen: false,
        freezeTimer: 0,
        safeAngle: 0,
        safeGapWidth: 0.55,
        safeAligned: true,
        synced: false
    }));

    hazards = (levelData.hazards || []).map(h => ({ ...h }));

    safeBridge = {
        ...levelData.bridge,
        active: false,
        timer: 0
    };

    player.x = levelData.startX;
    player.y = levelData.startY;
    player.previousY = player.y;
    player.velocityX = 0;
    player.velocityY = 0;
    player.onGround = false;

    strobe.active = false;
    strobe.timer = 0;
    strobe.cooldownTimer = 0;
    strobe.energy = 100;

    synchronization.syncedCount = 0;
    synchronization.timeRemaining = synchronization.maxTime;
    synchronization.active = false;
    synchronization.completed = false;

    gameTime = 0;
    gameRunning = true;
    levelCompleted = false;

    gameMessage = levelData.objective;
    messageColor = "#ffffff";

    updateLevelDisplay();
    updateLevelSelection();
}

// ==========================================
// LEVEL SELECTION
// ==========================================

function updateLevelSelection() {

    const button1 = document.getElementById("level1Button");
    const button2 = document.getElementById("level2Button");
    const message = document.getElementById("unlockMessage");

    if (!button1 || !button2 || !message) return;

    button1.disabled = false;

    if (level2Unlocked) {

        button2.disabled = false;
        button2.innerText = "🔓 Level 2 - Dynamo Challenge";

        message.innerText = "Level 2 unlocked! Start the advanced challenge.";
        message.style.color = "#00ffae";

    } else {

        button2.disabled = true;
        button2.innerText = "🔒 Level 2 - Locked";

        message.innerText = "Complete Level 1 to unlock Level 2.";
        message.style.color = "#f1c40f";

    }
}

function updateLevelDisplay() {

    document.getElementById("level").innerText =
        "Level " + currentLevel;

    document.getElementById("status").innerText =
        levelCompleted ? "Completed" : "Playing";
}

function restartLevel() {
    loadLevel(currentLevel);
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

    let newlySynced = 0;

    gears.forEach(function(gear) {

        const distance = Math.hypot(
            gear.x - strobe.flashX,
            gear.y - strobe.flashY
        );

        if (distance > levelData.strobeRadius) return;

        // Freeze a turbine when it is in range.

        gear.frozen = true;
        gear.freezeTimer = levelData.freezeDuration;

        // Level 2: synchronize each turbine only
        // when its safe indicator is green.

        if (currentLevel === 2 && !gear.synced) {

            if (gear.safeAligned) {

                gear.synced = true;
                newlySynced++;

            }

        }

    });

    if (currentLevel === 1) {

        const middleGear = gears[1];

        const distance = Math.hypot(
            middleGear.x - strobe.flashX,
            middleGear.y - strobe.flashY
        );

        if (
            distance <= levelData.strobeRadius &&
            middleGear.safeAligned
        ) {

            safeBridge.active = true;
            safeBridge.timer = levelData.bridgeDuration;

            gameMessage = "SAFE BRIDGE ACTIVATED!";
            messageColor = "#00ffae";

        } else {

            gameMessage = "Move closer and wait for the green indicator!";
            messageColor = "#ffbd59";

        }

    } else {

        if (newlySynced > 0) {

            synchronization.active = true;

            synchronization.syncedCount =
                gears.filter(g => g.synced).length;

            gameMessage =
                "TURBINE SYNCHRONIZED! " +
                synchronization.syncedCount + "/3";

            messageColor = "#00ffae";

        } else {

            gameMessage =
                "No new turbine synchronized. Check range and timing!";

            messageColor = "#ffbd59";

        }

        if (synchronization.syncedCount === gears.length) {

            synchronization.completed = true;
            synchronization.active = false;

            safeBridge.active = true;
            safeBridge.timer = levelData.bridgeDuration;

            gameMessage = "ALL TURBINES SYNCHRONIZED! BRIDGE ACTIVATED!";
            messageColor = "#00ffae";

        }

    }

}

// ==========================================
// UPDATE STROBOSCOPE
// ==========================================

function updateStrobe(dt) {

    if (strobe.active) {

        strobe.timer -= dt;

        if (strobe.timer <= 0) {
            strobe.timer = 0;
            strobe.active = false;
        }

    }

    if (strobe.cooldownTimer > 0) {

        strobe.cooldownTimer =
            Math.max(0, strobe.cooldownTimer - dt);

    }

    if (!strobe.active) {

        strobe.energy = Math.min(
            strobe.maxEnergy,
            strobe.energy + strobe.recharge * dt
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

            gear.angle += gear.speed * gear.direction * dt;

            gear.angle =
                (gear.angle + Math.PI * 2) %
                (Math.PI * 2);

        }

    });

}

// ==========================================
// SAFE GAP DETECTION
// ==========================================

function updateSafeGapStatus() {

    gears.forEach(function(gear) {

        const difference = Math.atan2(
            Math.sin(gear.angle - gear.safeAngle),
            Math.cos(gear.angle - gear.safeAngle)
        );

        gear.safeAligned =
            Math.abs(difference) <= gear.safeGapWidth;

    });

}

// ==========================================
// SYNCHRONIZATION TIMER
// ==========================================

function updateSynchronization(dt) {

    if (currentLevel !== 2) return;
    if (!synchronization.active) return;
    if (synchronization.completed) return;

    synchronization.timeRemaining -= dt;

    if (synchronization.timeRemaining <= 0) {

        synchronization.timeRemaining = 0;

        // Reset all turbine synchronization.

        gears.forEach(function(gear) {
            gear.synced = false;
        });

        synchronization.syncedCount = 0;
        synchronization.active = false;
        synchronization.timeRemaining = synchronization.maxTime;

        gameMessage = "SYNCHRONIZATION FAILED! Try again.";
        messageColor = "#ff4444";

    }

}

// ==========================================
// BRIDGE TIMER
// ==========================================

function updateBridge(dt) {

    if (!safeBridge.active) return;

    safeBridge.timer -= dt;

    if (safeBridge.timer <= 0) {

        safeBridge.timer = 0;
        safeBridge.active = false;

        gameMessage = "Bridge expired! Try again.";
        messageColor = "#ff7777";

    }

}

// ==========================================
// ELECTRIC HAZARDS
// ==========================================

function updateHazards(dt) {

    hazards.forEach(function(hazard) {

        hazard.x += hazard.speed * hazard.direction * dt;

        if (hazard.x >= hazard.maxX) {
            hazard.x = hazard.maxX;
            hazard.direction = -1;
        }

        if (hazard.x <= hazard.minX) {
            hazard.x = hazard.minX;
            hazard.direction = 1;
        }

    });

}

function checkHazardCollision() {

    for (const hazard of hazards) {

        const closestX = Math.max(
            player.x,
            Math.min(hazard.x, player.x + player.width)
        );

        const closestY = Math.max(
            player.y,
            Math.min(hazard.y, player.y + player.height)
        );

        const distance = Math.hypot(
            hazard.x - closestX,
            hazard.y - closestY
        );

        if (distance < hazard.radius) {

            resetPlayer();

            safeBridge.active = false;
            safeBridge.timer = 0;

            gameMessage = "ELECTRIC SHOCK! Try again!";
            messageColor = "#ff3333";

            return true;

        }

    }

    return false;

}

// ==========================================
// PLAYER RESET
// ==========================================

function resetPlayer() {

    player.x = levelData.startX;
    player.y = levelData.startY;

    player.previousY = player.y;
    player.velocityX = 0;
    player.velocityY = 0;
    player.onGround = false;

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
        Math.min(WIDTH - player.width, player.x)
    );

    if (player.y > HEIGHT + 30) {

        resetPlayer();

        safeBridge.active = false;
        safeBridge.timer = 0;

        gameMessage = "You fell into the water! Try again.";
        messageColor = "#ff7777";

    }

}

// ==========================================
// LEVEL COMPLETION
// ==========================================

function completeLevel() {

    if (levelCompleted) return;

    levelCompleted = true;
    gameRunning = false;

    if (
        bestTimes[currentLevel] === 0 ||
        gameTime < bestTimes[currentLevel]
    ) {

        bestTimes[currentLevel] = gameTime;

        localStorage.setItem(
            "dynamoLevel" + currentLevel + "BestTime",
            String(gameTime)
        );

    }

    localStorage.setItem(
        "dynamoLevel" + currentLevel + "Completed",
        "true"
    );

    if (currentLevel === 1) {

        level2Unlocked = true;

        localStorage.setItem(
            "dynamoLevel2Unlocked",
            "true"
        );

    }

    gameMessage = "LEVEL " + currentLevel + " COMPLETED!";
    messageColor = "#00ffae";

    updateLevelDisplay();
    updateLevelSelection();

}

function checkExit() {

    if (levelCompleted) return;

    const exit = levelData.exit;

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
// BACKGROUND
// ==========================================

function drawBackground() {

    const gradient = ctx.createLinearGradient(
        0, 0, 0, HEIGHT
    );

    if (currentLevel === 1) {
        gradient.addColorStop(0, "#183b50");
        gradient.addColorStop(1, "#081722");
    } else {
        gradient.addColorStop(0, "#39234f");
        gradient.addColorStop(1, "#10152b");
    }

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    for (let x = 0; x < WIDTH; x += 120) {

        ctx.fillStyle =
            currentLevel === 1 ? "#1d3d50" : "#302b4d";

        ctx.fillRect(x, 70, 100, 340);

        ctx.strokeStyle =
            currentLevel === 1 ? "#31566a" : "#655080";

        ctx.strokeRect(x, 70, 100, 340);

    }

    ctx.fillStyle = "#243f50";
    ctx.fillRect(0, 0, WIDTH, 45);

}

function drawPipes() {

    ctx.fillStyle = "#526b78";
    ctx.fillRect(40, 115, 820, 22);

    ctx.strokeStyle = "#9aabb5";
    ctx.lineWidth = 3;
    ctx.strokeRect(40, 115, 820, 22);

    ctx.fillStyle = "#405c6b";
    ctx.fillRect(770, 115, 35, 160);

}

function drawWater() {

    ctx.fillStyle = "#07536a";
    ctx.fillRect(0, 455, WIDTH, 45);

    ctx.strokeStyle = "#19c7df";
    ctx.lineWidth = 2;

    for (let x = 0; x < WIDTH; x += 45) {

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
            currentLevel === 1 ? "#718b9a" : "#947da9";

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );

        ctx.fillStyle = "#c2d5df";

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
// DRAW BRIDGE
// ==========================================

function drawBridge() {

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

    ctx.fillStyle =
        currentLevel === 1 ? "#00cfa5" : "#b46cff";

    ctx.shadowColor =
        currentLevel === 1 ? "#00ffc8" : "#d99aff";

    ctx.shadowBlur = 18;

    ctx.fillRect(
        safeBridge.x,
        safeBridge.y,
        safeBridge.width,
        safeBridge.height
    );

    ctx.shadowBlur = 0;

    ctx.fillStyle = "#ffffff";
    ctx.font = "13px Arial";

    ctx.fillText(
        "SAFE BOARDING BRIDGE",
        safeBridge.x + safeBridge.width / 2,
        safeBridge.y - 10
    );

    ctx.fillText(
        "Time: " + safeBridge.timer.toFixed(1) + "s",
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

    ctx.fillStyle = gear.synced
        ? "#00ffae"
        : gear.frozen
            ? "#39b8ca"
            : currentLevel === 1
                ? "#8799a5"
                : "#b28bcf";

    ctx.strokeStyle = "#d4e3ed";
    ctx.lineWidth = 3;

    if (gear.frozen || gear.synced) {

        ctx.shadowColor = gear.synced
            ? "#00ffae"
            : "#00e5ff";

        ctx.shadowBlur = 20;

    }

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

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);

    }

    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;

    ctx.fillStyle = "#405665";

    ctx.beginPath();
    ctx.arc(0, 0, gear.radius * 0.48, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#172b3a";

    ctx.beginPath();
    ctx.arc(0, 0, gear.radius * 0.20, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    ctx.textAlign = "center";
    ctx.font = "12px Arial";

    if (gear.synced) {

        ctx.fillStyle = "#00ffae";

        ctx.fillText(
            "SYNCHRONIZED",
            gear.x,
            gear.y + gear.radius + 18
        );

    } else if (gear.frozen) {

        ctx.fillStyle = "#00e5ff";

        ctx.fillText(
            "FROZEN " + gear.freezeTimer.toFixed(1) + "s",
            gear.x,
            gear.y + gear.radius + 18
        );

    } else {

        ctx.fillStyle = "#ffffff";

        ctx.fillText(
            "TURBINE",
            gear.x,
            gear.y + gear.radius + 18
        );

    }

}

function drawGears() {
    gears.forEach(drawGear);
}

// ==========================================
// SAFE GAP INDICATORS
// ==========================================

function drawSafeGaps() {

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

        ctx.fillStyle = gear.synced
            ? "rgba(0,255,120,0.95)"
            : gear.safeAligned
                ? "rgba(0,255,120,0.85)"
                : "rgba(255,190,40,0.65)";

        ctx.fill();

        ctx.restore();

        ctx.fillStyle = gear.synced
            ? "#00ffae"
            : gear.safeAligned
                ? "#00ff88"
                : "#ffd166";

        ctx.font = "12px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            gear.synced
                ? "DONE"
                : gear.safeAligned
                    ? "SAFE"
                    : "WAIT",
            gear.x,
            gear.y - gear.radius - 18
        );

    });

}

// ==========================================
// DRAW ELECTRIC HAZARDS
// ==========================================

function drawHazards() {

    hazards.forEach(function(hazard) {

        ctx.save();

        ctx.shadowColor = "#ff1744";
        ctx.shadowBlur = 25;

        ctx.fillStyle = "#ff1744";

        ctx.beginPath();

        ctx.arc(
            hazard.x,
            hazard.y,
            hazard.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.shadowBlur = 0;

        ctx.fillStyle = "#ffffff";

        ctx.beginPath();

        ctx.arc(
            hazard.x,
            hazard.y,
            hazard.radius * 0.4,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.strokeStyle = "#ffcc00";
        ctx.lineWidth = 3;

        for (let i = 0; i < 4; i++) {

            const angle =
                gameTime * 5 + i * Math.PI / 2;

            ctx.beginPath();

            ctx.moveTo(
                hazard.x + Math.cos(angle) * hazard.radius,
                hazard.y + Math.sin(angle) * hazard.radius
            );

            ctx.lineTo(
                hazard.x + Math.cos(angle) * (hazard.radius + 12),
                hazard.y + Math.sin(angle) * (hazard.radius + 12)
            );

            ctx.stroke();

        }

        ctx.restore();

    });

}

// ==========================================
// DRAW PLAYER
// ==========================================

function drawPlayer() {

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

    const exit = levelData.exit;

    ctx.fillStyle =
        currentLevel === 1 ? "#00ffae" : "#d58aff";

    ctx.shadowColor =
        currentLevel === 1 ? "#00ffae" : "#d58aff";

    ctx.shadowBlur = 15;

    ctx.fillRect(
        exit.x,
        exit.y,
        exit.width,
        exit.height
    );

    ctx.shadowBlur = 0;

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
// DRAW STROBOSCOPE FLASH
// ==========================================

function drawStrobeEffect() {

    if (!strobe.active) return;

    const progress =
        1 - strobe.timer / strobe.duration;

    const radius =
        25 + progress * levelData.strobeRadius;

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
// DRAW SYNCHRONIZATION HUD
// ==========================================

function drawSynchronizationHUD() {

    if (currentLevel !== 2) return;

    ctx.textAlign = "left";
    ctx.font = "bold 14px Arial";
    ctx.fillStyle = "#ffffff";

    ctx.fillText(
        "TURBINE SYNCHRONIZATION",
        20,
        180
    );

    const startX = 20;
    const startY = 190;
    const boxWidth = 45;
    const gap = 10;

    gears.forEach(function(gear, index) {

        const x = startX + index * (boxWidth + gap);

        ctx.fillStyle = gear.synced
            ? "#00d890"
            : "#354c5b";

        ctx.fillRect(x, startY, boxWidth, 20);

        ctx.strokeStyle = "#ffffff";
        ctx.strokeRect(x, startY, boxWidth, 20);

        ctx.fillStyle = "#ffffff";
        ctx.font = "11px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "T" + (index + 1),
            x + boxWidth / 2,
            startY + 14
        );

    });

    ctx.textAlign = "left";
    ctx.font = "13px Arial";

    ctx.fillStyle = "#ffffff";

    ctx.fillText(
        "Progress: " + synchronization.syncedCount + "/3",
        20,
        230
    );

    if (synchronization.active) {

        ctx.fillStyle = "#ffd166";

        ctx.fillText(
            "Time remaining: " +
            synchronization.timeRemaining.toFixed(1) + "s",
            20,
            250
        );

    } else if (synchronization.completed) {

        ctx.fillStyle = "#00ffae";

        ctx.fillText(
            "ALL TURBINES SYNCHRONIZED!",
            20,
            250
        );

    } else {

        ctx.fillStyle = "#d9e7ed";

        ctx.fillText(
            "Flash each turbine during its SAFE window.",
            20,
            250
        );

    }

}

// ==========================================
// DRAW HUD
// ==========================================

function drawHUD() {

    ctx.fillStyle =
        currentLevel === 1 ? "#00e5ff" : "#d58aff";

    ctx.font = "bold 23px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        levelData.title,
        WIDTH / 2,
        85
    );

    ctx.textAlign = "left";
    ctx.font = "13px Arial";
    ctx.fillStyle = "#ffffff";

    ctx.fillText(
        "STROBE ENERGY: " +
        Math.floor(strobe.energy) + "%",
        20,
        105
    );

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

    ctx.fillStyle = "#ffffff";
    ctx.fillText(
        "OBJECTIVE: " + levelData.objective,
        20,
        145
    );

    ctx.textAlign = "right";

    ctx.fillText(
        "TIME: " + gameTime.toFixed(1) + "s",
        WIDTH - 20,
        105
    );

    drawSynchronizationHUD();

    ctx.textAlign = "center";
    ctx.fillStyle = messageColor;
    ctx.font = "bold 15px Arial";

    ctx.fillText(
        gameMessage,
        WIDTH / 2,
        475
    );

}

// ==========================================
// COMPLETION SCREEN
// ==========================================

function drawCompletionScreen() {

    if (!levelCompleted) return;

    ctx.fillStyle = "rgba(0,0,0,0.86)";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.textAlign = "center";

    ctx.fillStyle = "#00ffae";
    ctx.font = "bold 38px Arial";

    ctx.fillText(
        "LEVEL " + currentLevel + " COMPLETED!",
        WIDTH / 2,
        145
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "19px Arial";

    ctx.fillText(
        currentLevel === 1
            ? "You crossed the first turbine pit!"
            : "You synchronized all three turbines!",
        WIDTH / 2,
        195
    );

    ctx.fillStyle = "#00e5ff";
    ctx.font = "bold 24px Arial";

    ctx.fillText(
        "Completion Time: " +
        gameTime.toFixed(2) + " seconds",
        WIDTH / 2,
        255
    );

    ctx.fillStyle = "#f1c40f";
    ctx.font = "18px Arial";

    ctx.fillText(
        "Best Time: " +
        bestTimes[currentLevel].toFixed(2) + " seconds",
        WIDTH / 2,
        300
    );

    ctx.fillStyle = "#00ffae";
    ctx.font = "bold 19px Arial";

    if (currentLevel === 1) {

        ctx.fillText(
            "LEVEL 2 UNLOCKED!",
            WIDTH / 2,
            350
        );

        ctx.fillStyle = "#ffffff";
        ctx.font = "16px Arial";

        ctx.fillText(
            "Select Level 2 below the game to continue.",
            WIDTH / 2,
            390
        );

    } else {

        ctx.fillText(
            "ALL LEVELS COMPLETED!",
            WIDTH / 2,
            350
        );

        ctx.fillStyle = "#ffffff";
        ctx.font = "16px Arial";

        ctx.fillText(
            "Congratulations, Dynamo Engineer!",
            WIDTH / 2,
            390
        );

    }

    ctx.fillStyle = "#ffffff";
    ctx.font = "15px Arial";

    ctx.fillText(
        "Press R to restart this level.",
        WIDTH / 2,
        430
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
    updateSynchronization(dt);
    updateBridge(dt);
    updateHazards(dt);

    if (checkHazardCollision()) return;

    checkExit();

}

// ==========================================
// DRAW GAME
// ==========================================

function drawGame() {

    drawBackground();
    drawPipes();
    drawWater();
    drawPlatforms();
    drawBridge();
    drawGears();
    drawSafeGaps();
    drawHazards();
    drawExit();
    drawPlayer();
    drawStrobeEffect();
    drawHUD();
    drawCompletionScreen();

}

// ==========================================
// BUTTON EVENTS
// ==========================================

document.getElementById("level1Button")
    .addEventListener("click", function() {

        loadLevel(1);

    });

document.getElementById("level2Button")
    .addEventListener("click", function() {

        if (!level2Unlocked) {
            alert("Complete Level 1 first!");
            return;
        }

        loadLevel(2);

    });

// ==========================================
// KEYBOARD EVENTS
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

loadLevel(1);

requestAnimationFrame(gameLoop);

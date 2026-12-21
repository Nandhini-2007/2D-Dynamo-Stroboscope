
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const levelDisplay = document.getElementById("levelDisplay");
const statusDisplay = document.getElementById("status");
const level1Button = document.getElementById("level1Button");
const level2Button = document.getElementById("level2Button");
const unlockMessage = document.getElementById("unlockMessage");

const WIDTH = 900;
const HEIGHT = 500;

const GRAVITY = 0.65;
const MOVE_SPEED = 4;
const JUMP_POWER = -12;

const MAX_ENERGY = 100;
const FLASH_COST = 25;
const FLASH_RANGE = 190;
const FLASH_COOLDOWN = 1000;

const SYNC_TIME = 15;
const BRIDGE_DURATION = 10;

let currentLevel = 1;
let running = true;
let gameTime = 0;
let score = 0;
let combo = 0;
let bestCombo = 0;

let energy = MAX_ENERGY;
let lastFlash = 0;
let flashEffect = 0;

let sequenceProgress = 0;
let syncTimer = 0;
let bridgeTimer = 0;
let bridgeActive = false;

let checkpointReached = false;
let checkpoint = { x: 60, y: 390 };

let keys = {};
let lastTime = 0;

let message = "Synchronize the gears in order!";
let messageTimer = 3;

let player = {
    x: 60,
    y: 390,
    width: 30,
    height: 45,
    vx: 0,
    vy: 0,
    onGround: false,
    facing: 1
};

let platforms = [];
let gears = [];
let crystals = [];
let hazards = [];
let exit = {};

const levelConfigs = {
    1: {
        name: "Hydro Turbine Chamber",
        required: 2,
        gearPositions: [
            { x: 260, y: 315, phase: 0.5 },
            { x: 570, y: 280, phase: 1.8 }
        ],
        platforms: [
            { x: 0, y: 440, w: 220, h: 60 },
            { x: 300, y: 390, w: 180, h: 110 },
            { x: 540, y: 350, w: 170, h: 150 },
            { x: 720, y: 440, w: 180, h: 60 }
        ],
        crystals: [
            { x: 170, y: 390 },
            { x: 420, y: 340 },
            { x: 650, y: 300 }
        ],
        hazards: []
    },

    2: {
        name: "Electric Dynamo Core",
        required: 3,
        gearPositions: [
            { x: 220, y: 320, phase: 0.7 },
            { x: 450, y: 275, phase: 1.5 },
            { x: 680, y: 310, phase: 2.4 }
        ],
        platforms: [
            { x: 0, y: 440, w: 180, h: 60 },
            { x: 230, y: 390, w: 150, h: 110 },
            { x: 420, y: 340, w: 150, h: 160 },
            { x: 620, y: 390, w: 140, h: 110 },
            { x: 760, y: 440, w: 140, h: 60 }
        ],
        crystals: [
            { x: 150, y: 390 },
            { x: 350, y: 340 },
            { x: 540, y: 290 },
            { x: 700, y: 340 }
        ],
        hazards: [
            { x: 300, y: 365, w: 35, h: 18, speed: 2, direction: 1, min: 230, max: 380 },
            { x: 620, y: 365, w: 35, h: 18, speed: 2.5, direction: -1, min: 570, max: 750 }
        ]
    }
};

function createGear(id, data) {
    return {
        id,
        x: data.x,
        y: data.y,
        radius: 32,
        angle: 0,
        phase: data.phase,
        speed: 2 + id * 0.25,
        frozen: false,
        safeAligned: false,
        window: 0.35
    };
}

function loadLevel(level) {
    currentLevel = level;

    const config = levelConfigs[level];

    platforms = config.platforms.map(p => ({ ...p }));

    gears = config.gearPositions.map((g, i) =>
        createGear(i + 1, g)
    );

    crystals = config.crystals.map((c, i) => ({
        x: c.x,
        y: c.y,
        collected: false,
        phase: i
    }));

    hazards = config.hazards.map(h => ({
        ...h,
        startX: h.x
    }));

    player.x = 60;
    player.y = 390;
    player.vx = 0;
    player.vy = 0;

    energy = MAX_ENERGY;
    sequenceProgress = 0;
    syncTimer = 0;
    bridgeTimer = 0;
    bridgeActive = false;

    checkpointReached = false;
    checkpoint = { x: 60, y: 390 };

    gameTime = 0;
    combo = 0;

    exit = {
        x: 825,
        y: 375,
        width: 40,
        height: 65
    };

    running = true;

    showMessage("Synchronize gears in the correct order!", 4);
    updateInterface();
}

function showMessage(text, duration = 2) {
    message = text;
    messageTimer = duration;
}

function updateInterface() {
    if (levelDisplay) {
        levelDisplay.textContent = "Level " + currentLevel;
    }

    if (statusDisplay) {
        statusDisplay.textContent =
            "Energy: " + Math.floor(energy) +
            " | Score: " + score +
            " | Combo: " + combo;
    }

    if (level2Button) {
        const unlocked =
            localStorage.getItem("dynamoLevel2Unlocked") === "true";

        level2Button.disabled = !unlocked;
    }

    if (unlockMessage) {
        unlockMessage.textContent =
            localStorage.getItem("dynamoLevel2Unlocked") === "true"
                ? "Level 2 Unlocked!"
                : "Complete Level 1 to unlock Level 2.";
    }
}

function distance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
}

function playerCenter() {
    return {
        x: player.x + player.width / 2,
        y: player.y + player.height / 2
    };
}

function movePlayer() {
    player.vx = 0;

    if (keys["a"] || keys["arrowleft"]) {
        player.vx = -MOVE_SPEED;
        player.facing = -1;
    }

    if (keys["d"] || keys["arrowright"]) {
        player.vx = MOVE_SPEED;
        player.facing = 1;
    }

    player.x += player.vx;

    player.x = Math.max(0, Math.min(WIDTH - player.width, player.x));

    player.vy += GRAVITY;
    player.y += player.vy;

    player.onGround = false;

    for (const p of platforms) {
        const previousBottom = player.y + player.height - player.vy;
        const currentBottom = player.y + player.height;

        if (
            player.vy >= 0 &&
            player.x + player.width > p.x &&
            player.x < p.x + p.w &&
            previousBottom <= p.y &&
            currentBottom >= p.y
        ) {
            player.y = p.y - player.height;
            player.vy = 0;
            player.onGround = true;
        }
    }

    if (bridgeActive) {
        const bridge = { x: 180, y: 435, w: 570, h: 15 };

        if (
            player.vy >= 0 &&
            player.x + player.width > bridge.x &&
            player.x < bridge.x + bridge.w &&
            player.y + player.height >= bridge.y &&
            player.y + player.height - player.vy <= bridge.y
        ) {
            player.y = bridge.y - player.height;
            player.vy = 0;
            player.onGround = true;
        }
    }

    if (player.y > HEIGHT + 50) {
        resetPlayer();
    }
}

function jump() {
    if (player.onGround) {
        player.vy = JUMP_POWER;
        player.onGround = false;
    }
}

function updateGears(delta) {
    for (const gear of gears) {
        if (!gear.frozen) {
            gear.angle += gear.speed * delta;
        }

        gear.safeAligned =
            Math.sin(gear.angle + gear.phase) > gear.window;
    }
}

function activateStrobe() {
    const now = Date.now();

    if (now - lastFlash < FLASH_COOLDOWN) {
        showMessage("Stroboscope recharging!", 1);
        return;
    }

    if (energy < FLASH_COST) {
        showMessage("Not enough energy! Collect crystals.", 2);
        return;
    }

    const center = playerCenter();

    const nearby = gears
        .filter(g => distance(center, g) < FLASH_RANGE)
        .sort((a, b) =>
            distance(center, a) - distance(center, b)
        );

    if (nearby.length === 0) {
        showMessage("Move closer to a gear!", 2);
        return;
    }

    const gear = nearby[0];

    if (gear.frozen) {
        gear.frozen = false;
        showMessage("Gear " + gear.id + " released!", 2);
        return;
    }

    if (!gear.safeAligned) {
        showMessage("Wrong timing! Wait for the green indicator.", 2);
        return;
    }

    const expectedGear = sequenceProgress + 1;

    if (gear.id !== expectedGear) {
        resetSynchronization();
        showMessage("Wrong gear order! Sequence restarted.", 3);
        return;
    }

    gear.frozen = true;

    energy -= FLASH_COST;
    lastFlash = now;
    flashEffect = 0.25;

    sequenceProgress++;
    combo++;

    bestCombo = Math.max(bestCombo, combo);

    score += 100 * combo;

    if (sequenceProgress === 1) {
        syncTimer = SYNC_TIME;
    }

    showMessage(
        "Gear " + gear.id + " synchronized! Combo x" + combo,
        2
    );

    if (sequenceProgress >= gears.length) {
        completeSynchronization();
    }

    updateInterface();
}

function resetSynchronization() {
    for (const gear of gears) {
        gear.frozen = false;
    }

    sequenceProgress = 0;
    syncTimer = 0;
    combo = 0;
    bridgeActive = false;
    bridgeTimer = 0;
}

function completeSynchronization() {
    score += 500 + combo * 100;

    bridgeActive = true;
    bridgeTimer = BRIDGE_DURATION;

    showMessage("ALL GEARS SYNCHRONIZED! BRIDGE ACTIVATED!", 4);

    activateCheckpoint(720, 390);

    sequenceProgress = gears.length;
    syncTimer = 0;
}

function activateCheckpoint(x, y) {
    checkpointReached = true;
    checkpoint = { x, y };

    score += 200;

    showMessage("Checkpoint activated! +200 points", 3);
}

function resetPlayer() {
    player.x = checkpoint.x;
    player.y = checkpoint.y;
    player.vx = 0;
    player.vy = 0;

    showMessage("You fell! Returning to checkpoint.", 2);
}

function updateCrystals() {
    const center = playerCenter();

    for (const crystal of crystals) {
        if (crystal.collected) continue;

        if (distance(center, crystal) < 28) {
            crystal.collected = true;

            energy = Math.min(MAX_ENERGY, energy + 35);
            score += 100;

            showMessage("Energy crystal collected! +35 energy", 2);
        }
    }
}

function updateHazards(delta) {
    for (const hazard of hazards) {
        hazard.x += hazard.speed * hazard.direction * delta;

        if (hazard.x < hazard.min || hazard.x > hazard.max) {
            hazard.direction *= -1;
        }

        const collision =
            player.x < hazard.x + hazard.w &&
            player.x + player.width > hazard.x &&
            player.y < hazard.y + hazard.h &&
            player.y + player.height > hazard.y;

        if (collision) {
            resetPlayer();
            break;
        }
    }
}

function updateGame(delta) {
    if (!running) return;

    gameTime += delta;

    if (messageTimer > 0) {
        messageTimer -= delta;
    }

    if (flashEffect > 0) {
        flashEffect -= delta;
    }

    movePlayer();
    updateGears(delta);
    updateCrystals();
    updateHazards(delta);

    energy = Math.min(MAX_ENERGY, energy + 8 * delta);

    if (sequenceProgress > 0 && syncTimer > 0) {
        syncTimer -= delta;

        if (syncTimer <= 0 && !bridgeActive) {
            resetSynchronization();
            showMessage("Synchronization expired! Try again.", 3);
        }
    }

    if (bridgeActive) {
        bridgeTimer -= delta;

        if (bridgeTimer <= 0) {
            bridgeActive = false;
            showMessage("Bridge power expired!", 2);
        }
    }

    if (
        player.x + player.width > exit.x &&
        player.x < exit.x + exit.width &&
        player.y + player.height > exit.y &&
        player.y < exit.y + exit.height
    ) {
        if (bridgeActive || player.x > 750) {
            completeLevel();
        }
    }

    updateInterface();
}

function completeLevel() {
    if (!running) return;

    running = false;

    score += 1000;

    if (currentLevel === 1) {
        localStorage.setItem("dynamoLevel2Unlocked", "true");
    }

    const bestKey = "dynamoLevel" + currentLevel + "BestTime";
    const oldBest = Number(localStorage.getItem(bestKey)) || 0;

    if (oldBest === 0 || gameTime < oldBest) {
        localStorage.setItem(bestKey, gameTime.toFixed(1));
    }

    showMessage("LEVEL COMPLETED! Final Score: " + score, 10);

    updateInterface();
}

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);

    gradient.addColorStop(0, "#102b3c");
    gradient.addColorStop(1, "#06131d");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = "#183d4e";

    for (let i = 0; i < 12; i++) {
        const x = i * 85;

        ctx.fillRect(x, 70, 35, 300);

        ctx.fillStyle = "#24566b";
        ctx.fillRect(x + 5, 80, 25, 280);

        ctx.fillStyle = "#183d4e";
    }

    ctx.fillStyle = "#176b82";
    ctx.fillRect(0, 470, WIDTH, 30);

    ctx.fillStyle = "#31a7bd";

    for (let i = 0; i < WIDTH; i += 45) {
        ctx.fillRect(i, 480, 20, 3);
    }
}

function drawPlatforms() {
    for (const p of platforms) {
        ctx.fillStyle = "#56636c";
        ctx.fillRect(p.x, p.y, p.w, p.h);

        ctx.fillStyle = "#89979f";
        ctx.fillRect(p.x, p.y, p.w, 8);

        ctx.fillStyle = "#283942";

        for (let x = p.x + 10; x < p.x + p.w; x += 35) {
            ctx.fillRect(x, p.y + 15, 5, p.h - 20);
        }
    }
}

function drawPlayer() {
    ctx.save();

    ctx.fillStyle = "#f2c14e";
    ctx.fillRect(player.x, player.y, player.width, player.height);

    ctx.fillStyle = "#263238";
    ctx.fillRect(player.x + 5, player.y + 7, 20, 12);

    ctx.fillStyle = "#eaf4f4";
    ctx.fillRect(
        player.x + (player.facing === 1 ? 18 : 7),
        player.y + 10,
        5,
        5
    );

    ctx.fillStyle = "#d35400";
    ctx.fillRect(player.x + 4, player.y + 28, 22, 7);

    ctx.restore();
}

function drawGear(gear) {
    ctx.save();

    ctx.translate(gear.x, gear.y);
    ctx.rotate(gear.angle);

    ctx.fillStyle = gear.frozen ? "#36e08b" : "#7f929b";

    ctx.beginPath();
    ctx.arc(0, 0, gear.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#243b48";

    for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-6, -gear.radius - 8, 12, 15);
    }

    ctx.fillStyle = "#172b35";
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    ctx.fillStyle = gear.safeAligned ? "#3cff77" : "#ed4c4c";

    ctx.beginPath();
    ctx.arc(gear.x, gear.y - 48, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";

    ctx.fillText("GEAR " + gear.id, gear.x, gear.y + 55);
}

function drawCrystals() {
    for (const crystal of crystals) {
        if (crystal.collected) continue;

        const pulse = Math.sin(gameTime * 5 + crystal.phase) * 3;

        ctx.save();
        ctx.translate(crystal.x, crystal.y + pulse);

        ctx.fillStyle = "#00e5ff";

        ctx.beginPath();
        ctx.moveTo(0, -13);
        ctx.lineTo(11, 0);
        ctx.lineTo(0, 13);
        ctx.lineTo(-11, 0);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();
    }
}

function drawHazards() {
    for (const hazard of hazards) {
        ctx.fillStyle = "#ff3030";
        ctx.fillRect(hazard.x, hazard.y, hazard.w, hazard.h);

        ctx.fillStyle = "#ffcc00";
        ctx.fillRect(hazard.x + 5, hazard.y + 5, hazard.w - 10, 4);

        ctx.shadowColor = "#ff0000";
        ctx.shadowBlur = 12;
        ctx.strokeStyle = "#ff5555";
        ctx.strokeRect(hazard.x, hazard.y, hazard.w, hazard.h);
        ctx.shadowBlur = 0;
    }
}

function drawBridge() {
    if (!bridgeActive) return;

    ctx.fillStyle = "#25e6c8";
    ctx.fillRect(180, 435, 570, 15);

    ctx.shadowColor = "#00ffff";
    ctx.shadowBlur = 15;
    ctx.strokeStyle = "#ffffff";
    ctx.strokeRect(180, 435, 570, 15);
    ctx.shadowBlur = 0;

    ctx.fillStyle = "#ffffff";
    ctx.font = "13px Arial";
    ctx.textAlign = "center";
    ctx.fillText(
        "POWER BRIDGE: " + Math.ceil(bridgeTimer) + "s",
        460,
        420
    );
}

function drawExit() {
    ctx.fillStyle = "#f1c40f";
    ctx.fillRect(exit.x, exit.y, exit.width, exit.height);

    ctx.fillStyle = "#fff3a0";
    ctx.fillRect(exit.x + 8, exit.y + 8, 24, 48);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "center";
    ctx.fillText("EXIT", exit.x + 20, exit.y - 10);
}

function drawHUD() {
    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fillRect(10, 10, 290, 105);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px Arial";
    ctx.textAlign = "left";

    ctx.fillText("LEVEL " + currentLevel, 22, 32);
    ctx.fillText("SCORE: " + score, 22, 55);

    ctx.fillText("ENERGY", 22, 80);

    ctx.fillStyle = "#333333";
    ctx.fillRect(95, 67, 170, 15);

    ctx.fillStyle = energy > 30 ? "#25df80" : "#ff4444";
    ctx.fillRect(95, 67, 170 * energy / MAX_ENERGY, 15);

    ctx.strokeStyle = "#ffffff";
    ctx.strokeRect(95, 67, 170, 15);

    ctx.fillStyle = "#ffffff";
    ctx.font = "12px Arial";
    ctx.fillText(Math.floor(energy) + "%", 270, 80);

    ctx.fillText(
        "GEARS: " + sequenceProgress + "/" + gears.length,
        22,
        102
    );

    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fillRect(620, 10, 265, 75);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 14px Arial";
    ctx.fillText("GEAR SEQUENCE", 635, 30);

    for (let i = 0; i < gears.length; i++) {
        ctx.beginPath();

        ctx.fillStyle =
            i < sequenceProgress ? "#27df86" : "#68747d";

        ctx.arc(650 + i * 55, 55, 13, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.fillText(i + 1, 650 + i * 55, 60);
    }

    if (sequenceProgress > 0 && syncTimer > 0) {
        ctx.fillStyle = "#ffdf6c";
        ctx.textAlign = "right";
        ctx.fillText(
            "TIME: " + Math.ceil(syncTimer) + "s",
            880,
            105
        );
    }

    if (checkpointReached) {
        ctx.fillStyle = "#38ef91";
        ctx.textAlign = "left";
        ctx.fillText("CHECKPOINT ACTIVE", 15, 140);
    }

    if (messageTimer > 0) {
        ctx.fillStyle = "rgba(0,0,0,0.75)";
        ctx.fillRect(180, 175, 540, 55);

        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.font = "bold 17px Arial";
        ctx.fillText(message, 450, 208);
    }

    if (flashEffect > 0) {
        ctx.fillStyle = "rgba(255,255,255,0.25)";
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }
}

function draw() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    drawBackground();
    drawPlatforms();
    drawBridge();
    drawCrystals();

    for (const gear of gears) {
        drawGear(gear);
    }

    drawHazards();
    drawExit();
    drawPlayer();
    drawHUD();

    if (!running) {
        ctx.fillStyle = "rgba(0,0,0,0.8)";
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        ctx.fillStyle = "#36ed9c";
        ctx.font = "bold 36px Arial";
        ctx.textAlign = "center";
        ctx.fillText("LEVEL COMPLETED!", WIDTH / 2, 190);

        ctx.fillStyle = "#ffffff";
        ctx.font = "22px Arial";
        ctx.fillText("Final Score: " + score, WIDTH / 2, 240);
        ctx.fillText(
            "Time: " + gameTime.toFixed(1) + " seconds",
            WIDTH / 2,
            280
        );

        ctx.font = "16px Arial";
        ctx.fillText(
            "Press R to restart this level",
            WIDTH / 2,
            335
        );
    }
}

function gameLoop(timestamp) {
    const delta = lastTime
        ? Math.min((timestamp - lastTime) / 1000, 0.04)
        : 0;

    lastTime = timestamp;

    updateGame(delta);
    draw();

    requestAnimationFrame(gameLoop);
}

document.addEventListener("keydown", function (event) {
    const key = event.key.toLowerCase();

    if (
        key === " " ||
        key.startsWith("arrow")
    ) {
        event.preventDefault();
    }

    keys[key] = true;

    if (event.repeat) return;

    if (key === "w" || key === " " || key === "arrowup") {
        jump();
    }

    if (key === "f") {
        activateStrobe();
    }

    if (key === "r") {
        score = 0;
        loadLevel(currentLevel);
    }
});

document.addEventListener("keyup", function (event) {
    keys[event.key.toLowerCase()] = false;
});

if (level1Button) {
    level1Button.addEventListener("click", () => {
        score = 0;
        loadLevel(1);
    });
}

if (level2Button) {
    level2Button.addEventListener("click", () => {
        if (
            localStorage.getItem("dynamoLevel2Unlocked") === "true"
        ) {
            score = 0;
            loadLevel(2);
        } else {
            showMessage("Complete Level 1 to unlock Level 2!", 3);
        }
    });
}

loadLevel(1);
requestAnimationFrame(gameLoop);

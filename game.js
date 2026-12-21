
// ==========================================
// G1069: DYNAMO STROBOSCOPE
// PHASE 17 - MULTIPLE GEAR SYNCHRONIZATION
// ==========================================

// 1. CANVAS INITIALIZATION
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

// ==========================================
// 2. GAME SETTINGS
// ==========================================

const GRAVITY = 0.55;
const MOVE_SPEED = 4;
const JUMP_POWER = -11;

const FLASH_RANGE = 190;
const FLASH_COST = 25;
const FLASH_COOLDOWN = 1;

const BRIDGE_DURATION = 8;

// ==========================================
// 3. GAME VARIABLES
// ==========================================

const keys = {};

let currentLevel = 1;
let running = true;
let completed = false;

let gameTime = 0;
let lastTime = 0;

let energy = 100;
let cooldown = 0;
let flashEffect = 0;

let bridgeActive = false;
let bridgeTimer = 0;

let message = "Watch the gear indicators!";
let messageTimer = 4;

// ==========================================
// 4. PLAYER
// ==========================================

const player = {
    x: 60,
    y: 350,
    width: 28,
    height: 42,
    vx: 0,
    vy: 0,
    onGround: false,
    color: "#f4b942"
};

// ==========================================
// 5. LEVEL CONFIGURATION
// ==========================================

const levelConfigs = {

    1: {
        name: "Level 1 - Turbine Pit",
        required: 2,

        platforms: [
            { x: 0, y: 440, width: 220, height: 60 },
            { x: 300, y: 390, width: 150, height: 18 },
            { x: 500, y: 350, width: 150, height: 18 },
            { x: 720, y: 440, width: 180, height: 60 }
        ],

        gears: [
            {
                x: 260,
                y: 315,
                radius: 40,
                speed: 1.2,
                phase: 0
            },
            {
                x: 480,
                y: 270,
                radius: 45,
                speed: 1.5,
                phase: 1
            },
            {
                x: 700,
                y: 315,
                radius: 40,
                speed: 1.1,
                phase: 2
            }
        ],

        hazards: [],

        exit: {
            x: 825,
            y: 375,
            width: 40,
            height: 60
        }
    },

    2: {
        name: "Level 2 - Electric Dynamo",
        required: 3,

        platforms: [
            { x: 0, y: 440, width: 180, height: 60 },
            { x: 240, y: 385, width: 130, height: 18 },
            { x: 400, y: 345, width: 130, height: 18 },
            { x: 570, y: 385, width: 130, height: 18 },
            { x: 750, y: 440, width: 150, height: 60 }
        ],

        gears: [
            {
                x: 200,
                y: 300,
                radius: 38,
                speed: 1.4,
                phase: 0
            },
            {
                x: 450,
                y: 265,
                radius: 43,
                speed: 1.8,
                phase: 1
            },
            {
                x: 700,
                y: 300,
                radius: 38,
                speed: 1.3,
                phase: 2
            }
        ],

        hazards: [
            {
                x: 290,
                y: 365,
                width: 28,
                height: 20,
                speed: 1.5,
                min: 260,
                max: 350
            },
            {
                x: 600,
                y: 365,
                width: 28,
                height: 20,
                speed: 1.8,
                min: 575,
                max: 665
            }
        ],

        exit: {
            x: 815,
            y: 375,
            width: 40,
            height: 60
        }
    }
};

// ==========================================
// 6. WORLD OBJECTS
// ==========================================

let platforms = [];
let gears = [];
let hazards = [];
let exit = {};

// ==========================================
// 7. LOAD LEVEL
// ==========================================

function loadLevel(number) {

    currentLevel = number;

    const config = levelConfigs[number];

    platforms = config.platforms.map(p => ({
        ...p
    }));

    gears = config.gears.map((gear, index) => ({

        ...gear,

        angle: gear.phase,

        frozen: false,

        safeAligned: false,

        nodeNumber: index + 1,

        pulse: 0

    }));

    hazards = config.hazards.map(h => ({
        ...h
    }));

    exit = {
        ...config.exit
    };

    player.x = 60;
    player.y = 350;

    player.vx = 0;
    player.vy = 0;

    player.onGround = false;

    energy = 100;
    cooldown = 0;
    flashEffect = 0;

    bridgeActive = false;
    bridgeTimer = 0;

    gameTime = 0;

    running = true;
    completed = false;

    showMessage(
        "Freeze " + config.required + " correctly aligned gear nodes!",
        4
    );

    updateInterface();
}

// ==========================================
// 8. MESSAGE SYSTEM
// ==========================================

function showMessage(text, duration = 2.5) {

    message = text;

    messageTimer = duration;
}

// ==========================================
// 9. UPDATE INTERFACE
// ==========================================

function updateInterface() {

    const levelDisplay =
        document.getElementById("levelDisplay");

    const status =
        document.getElementById("status");

    const unlockMessage =
        document.getElementById("unlockMessage");

    const level2Button =
        document.getElementById("level2Button");

    if (levelDisplay) {

        levelDisplay.textContent =
            levelConfigs[currentLevel].name;
    }

    const frozenCount =
        gears.filter(g => g.frozen).length;

    if (status) {

        status.textContent =
            "Frozen nodes: " +
            frozenCount +
            " / " +
            levelConfigs[currentLevel].required;
    }

    const unlocked =
        localStorage.getItem("dynamoLevel2Unlocked") === "true";

    if (level2Button) {

        level2Button.disabled = !unlocked;

        level2Button.textContent =
            unlocked ? "Level 2" : "Level 2 🔒";
    }

    if (unlockMessage) {

        unlockMessage.textContent = unlocked
            ? "Level 2 unlocked!"
            : "Complete Level 1 to unlock Level 2.";
    }
}

// ==========================================
// 10. PLAYER MOVEMENT
// ==========================================

function updatePlayer(dt) {

    player.vx = 0;

    if (keys.a || keys.arrowleft) {

        player.vx = -MOVE_SPEED;
    }

    if (keys.d || keys.arrowright) {

        player.vx = MOVE_SPEED;
    }

    player.x += player.vx;

    if (
        (keys.w || keys[" "] || keys.arrowup) &&
        player.onGround
    ) {

        player.vy = JUMP_POWER;

        player.onGround = false;
    }

    const previousBottom =
        player.y + player.height;

    player.vy += GRAVITY;

    player.y += player.vy;

    player.onGround = false;

    // Platform collision

    platforms.forEach(platform => {

        const currentBottom =
            player.y + player.height;

        if (

            player.x + player.width > platform.x &&

            player.x < platform.x + platform.width &&

            previousBottom <= platform.y + 5 &&

            currentBottom >= platform.y &&

            player.vy >= 0

        ) {

            player.y = platform.y - player.height;

            player.vy = 0;

            player.onGround = true;
        }

    });

    // Bridge collision

    if (bridgeActive) {

        const bridgeX = 180;
        const bridgeWidth = 570;
        const bridgeY = 440;

        if (

            player.x + player.width > bridgeX &&

            player.x < bridgeX + bridgeWidth &&

            previousBottom <= bridgeY + 5 &&

            player.y + player.height >= bridgeY &&

            player.vy >= 0

        ) {

            player.y = bridgeY - player.height;

            player.vy = 0;

            player.onGround = true;
        }
    }

    // Screen boundary

    player.x = Math.max(
        0,
        Math.min(WIDTH - player.width, player.x)
    );

    // Falling detection

    if (player.y > HEIGHT + 50) {

        resetPlayer();
    }
}

// ==========================================
// 11. GEAR ROTATION AND ALIGNMENT
// ==========================================

function updateGears(dt) {

    gears.forEach(gear => {

        if (!gear.frozen) {

            gear.angle += gear.speed * dt;
        }

        // Timing window

        gear.safeAligned =
            Math.sin(gear.angle + gear.phase) > 0.55;

        gear.pulse = Math.max(
            0,
            gear.pulse - dt * 2
        );

    });
}

// ==========================================
// 12. STROBOSCOPE SYSTEM
// ==========================================

function activateStrobe() {

    if (!running || completed) return;

    if (cooldown > 0) {

        showMessage("Stroboscope is recharging!");

        return;
    }

    if (energy < FLASH_COST) {

        showMessage("Not enough stroboscope energy!");

        return;
    }

    energy -= FLASH_COST;

    cooldown = FLASH_COOLDOWN;

    flashEffect = 0.35;

    let changed = 0;

    let successful = 0;

    gears.forEach(gear => {

        const playerCenterX =
            player.x + player.width / 2;

        const playerCenterY =
            player.y + player.height / 2;

        const dx = playerCenterX - gear.x;

        const dy = playerCenterY - gear.y;

        const distance = Math.sqrt(
            dx * dx + dy * dy
        );

        if (distance <= FLASH_RANGE) {

            changed++;

            // Unfreeze a previously frozen gear.

            if (gear.frozen) {

                gear.frozen = false;

                gear.pulse = 0;

            } else if (gear.safeAligned) {

                // Freeze only when correctly aligned.

                gear.frozen = true;

                gear.pulse = 1;

                successful++;
            }
        }

    });

    if (changed === 0) {

        showMessage("Move closer to a gear node!");

    } else if (successful === 0) {

        showMessage(
            "Incorrect timing! Wait for the green indicator."
        );

    } else {

        showMessage(
            successful + " gear node(s) synchronized!"
        );
    }

    const frozenCount =
        gears.filter(g => g.frozen).length;

    const required =
        levelConfigs[currentLevel].required;

    if (frozenCount >= required) {

        activateBridge();
    }

    updateInterface();
}

// ==========================================
// 13. BRIDGE ACTIVATION
// ==========================================

function activateBridge() {

    if (bridgeActive) return;

    bridgeActive = true;

    bridgeTimer = BRIDGE_DURATION;

    showMessage(
        "All required gears synchronized! Bridge activated!",
        4
    );
}

// ==========================================
// 14. BRIDGE TIMER
// ==========================================

function updateBridge(dt) {

    if (!bridgeActive) return;

    bridgeTimer -= dt;

    if (bridgeTimer <= 0) {

        bridgeActive = false;

        gears.forEach(gear => {

            gear.frozen = false;

        });

        showMessage(
            "Bridge expired! Synchronize the gears again."
        );

        updateInterface();
    }
}

// ==========================================
// 15. ELECTRIC HAZARDS
// ==========================================

function updateHazards(dt) {

    hazards.forEach(hazard => {

        hazard.x += hazard.speed * dt * 60;

        if (hazard.x <= hazard.min) {

            hazard.x = hazard.min;

            hazard.speed *= -1;
        }

        if (hazard.x >= hazard.max) {

            hazard.x = hazard.max;

            hazard.speed *= -1;
        }

        const collision =

            player.x < hazard.x + hazard.width &&

            player.x + player.width > hazard.x &&

            player.y < hazard.y + hazard.height &&

            player.y + player.height > hazard.y;

        if (collision) {

            resetPlayer();
        }

    });
}

// ==========================================
// 16. PLAYER RESET
// ==========================================

function resetPlayer() {

    player.x = 60;

    player.y = 350;

    player.vx = 0;

    player.vy = 0;

    showMessage("You fell or touched an electric hazard!");
}

// ==========================================
// 17. EXIT DETECTION
// ==========================================

function checkExit() {

    const touching =

        player.x < exit.x + exit.width &&

        player.x + player.width > exit.x &&

        player.y < exit.y + exit.height &&

        player.y + player.height > exit.y;

    if (touching) {

        if (bridgeActive) {

            completeLevel();

        } else {

            showMessage(
                "Synchronize the required gears first!"
            );
        }
    }
}

// ==========================================
// 18. LEVEL COMPLETION
// ==========================================

function completeLevel() {

    if (completed) return;

    completed = true;

    running = false;

    const bestKey =
        "dynamoLevel" + currentLevel + "BestTime";

    const previousBest =
        Number(localStorage.getItem(bestKey)) || Infinity;

    if (gameTime < previousBest) {

        localStorage.setItem(
            bestKey,
            gameTime.toFixed(2)
        );
    }

    localStorage.setItem(
        "dynamoLevel" + currentLevel + "Completed",
        "true"
    );

    if (currentLevel === 1) {

        localStorage.setItem(
            "dynamoLevel2Unlocked",
            "true"
        );
    }

    showMessage(
        "Level completed in " +
        gameTime.toFixed(2) +
        " seconds!",
        10
    );

    updateInterface();
}

// ==========================================
// 19. MAIN UPDATE
// ==========================================

function update(dt) {

    if (!running) return;

    gameTime += dt;

    energy = Math.min(
        100,
        energy + 18 * dt
    );

    cooldown = Math.max(
        0,
        cooldown - dt
    );

    flashEffect = Math.max(
        0,
        flashEffect - dt
    );

    messageTimer = Math.max(
        0,
        messageTimer - dt
    );

    updatePlayer(dt);

    updateGears(dt);

    updateHazards(dt);

    updateBridge(dt);

    checkExit();

    updateInterface();
}

// ==========================================
// 20. BACKGROUND
// ==========================================

function drawBackground() {

    const gradient =
        ctx.createLinearGradient(0, 0, 0, HEIGHT);

    gradient.addColorStop(0, "#101d2b");

    gradient.addColorStop(1, "#263c4c");

    ctx.fillStyle = gradient;

    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Industrial columns

    ctx.fillStyle = "#344a5b";

    for (let x = 40; x < WIDTH; x += 150) {

        ctx.fillRect(x, 0, 12, 440);
    }

    // Water

    ctx.fillStyle = "#126b88";

    ctx.fillRect(0, 445, WIDTH, 55);

    ctx.strokeStyle = "#48c5df";

    ctx.lineWidth = 2;

    for (let x = 0; x < WIDTH; x += 65) {

        ctx.beginPath();

        ctx.moveTo(x, 465);

        ctx.lineTo(x + 30, 465);

        ctx.stroke();
    }
}

// ==========================================
// 21. PLATFORM DRAWING
// ==========================================

function drawPlatforms() {

    platforms.forEach(platform => {

        ctx.fillStyle = "#667783";

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );

        ctx.fillStyle = "#b5c0c8";

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            5
        );

    });
}

// ==========================================
// 22. GEAR DRAWING
// ==========================================

function drawGear(gear) {

    ctx.save();

    ctx.translate(gear.x, gear.y);

    ctx.rotate(gear.angle);

    const radius = gear.radius;

    const teeth = 12;

    ctx.shadowBlur = gear.frozen ? 18 : 0;

    ctx.shadowColor = "#35eaff";

    ctx.fillStyle = gear.frozen
        ? "#35dff5"
        : "#a5b0b9";

    ctx.strokeStyle = "#344654";

    ctx.lineWidth = 3;

    ctx.beginPath();

    for (let i = 0; i < teeth * 2; i++) {

        const angle = i * Math.PI / teeth;

        const r = i % 2 === 0
            ? radius
            : radius * 0.78;

        const x = Math.cos(angle) * r;

        const y = Math.sin(angle) * r;

        if (i === 0) {

            ctx.moveTo(x, y);

        } else {

            ctx.lineTo(x, y);
        }
    }

    ctx.closePath();

    ctx.fill();

    ctx.stroke();

    ctx.fillStyle = "#172a39";

    ctx.beginPath();

    ctx.arc(
        0,
        0,
        radius * 0.28,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.restore();

    // Node number

    ctx.fillStyle = "#ffffff";

    ctx.font = "bold 13px Arial";

    ctx.textAlign = "center";

    ctx.fillText(
        "NODE " + gear.nodeNumber,
        gear.x,
        gear.y - radius - 17
    );

    // Timing indicator

    ctx.beginPath();

    ctx.arc(
        gear.x,
        gear.y + radius + 15,
        8,
        0,
        Math.PI * 2
    );

    if (gear.frozen) {

        ctx.fillStyle = "#36ff9a";

    } else if (gear.safeAligned) {

        ctx.fillStyle = "#50ff65";

    } else {

        ctx.fillStyle = "#ed5050";
    }

    ctx.fill();

    // Node status

    ctx.fillStyle = "#ffffff";

    ctx.font = "11px Arial";

    ctx.fillText(
        gear.frozen
            ? "FROZEN"
            : gear.safeAligned
                ? "READY"
                : "WAIT",
        gear.x,
        gear.y + radius + 34
    );
}

// ==========================================
// 23. PLAYER DRAWING
// ==========================================

function drawPlayer() {

    ctx.fillStyle = player.color;

    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    // Eye

    ctx.fillStyle = "#182532";

    ctx.fillRect(
        player.x + 17,
        player.y + 8,
        5,
        5
    );

    // Boots

    ctx.fillStyle = "#dce8ee";

    ctx.fillRect(
        player.x + 4,
        player.y + 36,
        9,
        6
    );

    ctx.fillRect(
        player.x + 17,
        player.y + 36,
        9,
        6
    );
}

// ==========================================
// 24. BRIDGE DRAWING
// ==========================================

function drawBridge() {

    if (!bridgeActive) return;

    ctx.fillStyle = "rgba(44, 226, 255, 0.8)";

    ctx.fillRect(
        180,
        435,
        570,
        12
    );

    ctx.strokeStyle = "#b4faff";

    ctx.lineWidth = 2;

    for (let x = 190; x < 750; x += 35) {

        ctx.beginPath();

        ctx.moveTo(x, 435);

        ctx.lineTo(x + 12, 447);

        ctx.stroke();
    }
}

// ==========================================
// 25. EXIT DRAWING
// ==========================================

function drawExit() {

    ctx.fillStyle = "#36ec91";

    ctx.fillRect(
        exit.x,
        exit.y,
        exit.width,
        exit.height
    );

    ctx.fillStyle = "#ffffff";

    ctx.font = "bold 12px Arial";

    ctx.textAlign = "center";

    ctx.fillText(
        "EXIT",
        exit.x + exit.width / 2,
        exit.y - 8
    );
}

// ==========================================
// 26. HAZARD DRAWING
// ==========================================

function drawHazards() {

    hazards.forEach(hazard => {

        ctx.fillStyle = "#ff394e";

        ctx.fillRect(
            hazard.x,
            hazard.y,
            hazard.width,
            hazard.height
        );

        ctx.fillStyle = "#ffd1d6";

        ctx.fillRect(
            hazard.x + 5,
            hazard.y + 4,
            hazard.width - 10,
            4
        );
    });
}

// ==========================================
// 27. HUD DRAWING
// ==========================================

function drawHUD() {

    const frozen =
        gears.filter(g => g.frozen).length;

    const required =
        levelConfigs[currentLevel].required;

    ctx.fillStyle = "rgba(0,0,0,0.72)";

    ctx.fillRect(12, 12, 245, 112);

    ctx.textAlign = "left";

    ctx.fillStyle = "#ffffff";

    ctx.font = "15px Arial";

    ctx.fillText(
        "Time: " + gameTime.toFixed(1) + "s",
        25,
        38
    );

    ctx.fillText(
        "Frozen: " + frozen + " / " + required,
        25,
        62
    );

    ctx.fillText(
        "Energy: " + Math.floor(energy) + "%",
        25,
        86
    );

    ctx.fillStyle = "#344653";

    ctx.fillRect(120, 77, 115, 12);

    ctx.fillStyle = "#39d9ed";

    ctx.fillRect(
        120,
        77,
        115 * energy / 100,
        12
    );

    ctx.fillStyle =
        cooldown > 0
            ? "#ffcf70"
            : "#6dff9c";

    ctx.fillText(
        cooldown > 0
            ? "Flash: " + cooldown.toFixed(1) + "s"
            : "Flash: READY",
        25,
        108
    );

    // Message panel

    if (messageTimer > 0) {

        ctx.fillStyle = "rgba(0,0,0,0.75)";

        ctx.fillRect(270, 12, 615, 38);

        ctx.textAlign = "center";

        ctx.fillStyle = "#ffffff";

        ctx.font = "15px Arial";

        ctx.fillText(
            message,
            577,
            36
        );
    }

    // Bridge timer

    if (bridgeActive) {

        ctx.textAlign = "center";

        ctx.fillStyle = "#75f5ff";

        ctx.font = "bold 15px Arial";

        ctx.fillText(
            "BRIDGE TIME: " + bridgeTimer.toFixed(1) + "s",
            450,
            75
        );
    }
}

// ==========================================
// 28. STROBOSCOPE EFFECT
// ==========================================

function drawFlashEffect() {

    if (flashEffect <= 0) return;

    ctx.fillStyle =
        "rgba(120,245,255," + flashEffect * 0.45 + ")";

    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.strokeStyle = "#b7faff";

    ctx.lineWidth = 4;

    ctx.beginPath();

    ctx.arc(
        player.x + player.width / 2,
        player.y + player.height / 2,
        FLASH_RANGE * (1 - flashEffect),
        0,
        Math.PI * 2
    );

    ctx.stroke();
}

// ==========================================
// 29. COMPLETION SCREEN
// ==========================================

function drawCompletion() {

    if (!completed) return;

    ctx.fillStyle = "rgba(0,0,0,0.85)";

    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.textAlign = "center";

    ctx.fillStyle = "#4aff9c";

    ctx.font = "bold 35px Arial";

    ctx.fillText(
        "LEVEL COMPLETED!",
        WIDTH / 2,
        205
    );

    ctx.fillStyle = "#ffffff";

    ctx.font = "20px Arial";

    ctx.fillText(
        "Completion time: " + gameTime.toFixed(2) + " seconds",
        WIDTH / 2,
        250
    );

    ctx.fillText(
        currentLevel === 1
            ? "Level 2 is now unlocked!"
            : "You completed both levels!",
        WIDTH / 2,
        285
    );

    ctx.font = "16px Arial";

    ctx.fillText(
        "Press R to play again",
        WIDTH / 2,
        330
    );
}

// ==========================================
// 30. MAIN DRAW FUNCTION
// ==========================================

function draw() {

    drawBackground();

    drawPlatforms();

    drawBridge();

    gears.forEach(drawGear);

    drawHazards();

    drawExit();

    drawPlayer();

    drawHUD();

    drawFlashEffect();

    drawCompletion();
}

// ==========================================
// 31. GAME LOOP
// ==========================================

function gameLoop(timestamp) {

    if (!lastTime) {

        lastTime = timestamp;
    }

    const dt = Math.min(
        (timestamp - lastTime) / 1000,
        0.05
    );

    lastTime = timestamp;

    update(dt);

    draw();

    requestAnimationFrame(gameLoop);
}

// ==========================================
// 32. KEYBOARD CONTROLS
// ==========================================

document.addEventListener("keydown", event => {

    const key = event.key.toLowerCase();

    if (
        [
            " ",
            "arrowup",
            "arrowdown",
            "arrowleft",
            "arrowright"
        ].includes(key)
    ) {

        event.preventDefault();
    }

    keys[key] = true;

    if (key === "f" && !event.repeat) {

        activateStrobe();
    }

    if (key === "r" && !event.repeat) {

        loadLevel(currentLevel);
    }

});

document.addEventListener("keyup", event => {

    keys[event.key.toLowerCase()] = false;
});

// ==========================================
// 33. LEVEL BUTTONS
// ==========================================

document.getElementById("level1Button")
    .addEventListener("click", () => {

        loadLevel(1);
    });

document.getElementById("level2Button")
    .addEventListener("click", () => {

        const unlocked =
            localStorage.getItem("dynamoLevel2Unlocked") === "true";

        if (unlocked) {

            loadLevel(2);

        } else {

            showMessage(
                "Complete Level 1 to unlock Level 2!"
            );
        }
    });

// ==========================================
// 34. START GAME
// ==========================================

loadLevel(1);

requestAnimationFrame(gameLoop);

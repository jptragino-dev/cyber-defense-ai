
"use strict";

// ==========================================
// CYBER DEFENSE AI V0.6.1
// ==========================================

const WIDTH = 800;
const HEIGHT = 500;
const $ = selector => document.querySelector(selector);

let game = null;
let sceneRef = null;
let player = null;
let robot = null;
let cursors = null;
let keys = null;
let obstacles = null;

let gameActive = false;
let busy = false;
let terminalOpen = false;
let dialogueOpen = false;
let inventoryOpen = false;
let roomTransition = false;

let currentMission = null;
let playerStatus = null;
let missionCompleted = false;
let inventoryData = null;

let currentRoom = "soc";
let roomBackground = null;
let roomObjects = [];
let roomColliders = [];
let evidenceMarkers = [];

let direction = "down";
let dialogueUI = null;
let dialogueIndex = 0;
let typingTimer = null;
let notificationTimer = null;
let fullMessage = "";
let dialogues = [];

const directionFrames = {
    down: 0,
    left: 3,
    right: 6,
    up: 9
};


// ==========================================
// CONFIGURAÇÃO DOS AMBIENTES
// ==========================================

const ROOM_CONFIG = {

    soc: {
        name: "CENTRAL SOC / ANDAR 01",
        texture: "soc-room",
        spawn: { x: 408, y: 402 },
        door: { x: 680, y: 350 },
        terminal: { x: 408, y: 302 },
        robot: { x: 603, y: 320 },

        walls: [
            [0, 0, 800, 120],
            [0, 0, 38, 500],
            [762, 0, 38, 500],
            [0, 480, 800, 20],

            [149, 122, 133, 79],
            [327, 122, 163, 79],
            [534, 122, 130, 79],

            [201, 164, 29, 43],
            [394, 164, 29, 43],
            [585, 164, 29, 43],

            [44, 120, 53, 122],
            [43, 250, 48, 119],
            [718, 120, 46, 122],

            [102, 238, 51, 64],
            [694, 250, 62, 73],
            [737, 320, 43, 103],
            [687, 122, 27, 62],

            [356, 211, 105, 83],

            [59, 382, 93, 70],
            [148, 405, 55, 47],
            [635, 382, 94, 70],

            [99, 139, 26, 30],
            [87, 333, 25, 29],

            [261, 448, 46, 37],
            [509, 448, 43, 37],

            [314, 443, 37, 57],
            [459, 443, 43, 57],
            [351, 426, 108, 74]
        ]
    },

    server: {
        name: "SALA DE SERVIDORES / ANDAR 01",
        texture: "server-room",
        spawn: { x: 400, y: 410 },
        door: { x: 400, y: 465 },
        terminal: { x: 400, y: 230 },
        robot: { x: 530, y: 345 },

        walls: [
            [0, 0, 800, 108],
            [0, 0, 34, 500],
            [766, 0, 34, 500],

            [0, 448, 350, 52],
            [450, 448, 350, 52],

            [315, 420, 35, 80],
            [450, 420, 35, 80],

            [100, 105, 143, 178],
            [555, 105, 145, 178],

            [318, 115, 164, 88],

            [270, 112, 42, 72],
            [487, 112, 42, 72],

            [30, 150, 45, 75],

            [72, 330, 110, 105],
            [185, 370, 28, 50],
            [30, 335, 40, 80],

            [645, 335, 70, 90],
            [716, 325, 48, 90]
        ]
    }
};


const EVIDENCE_POSITIONS = {

    logs: {
        room: "soc",
        x: 250,
        y: 250,
        icon: "▤"
    },

    email: {
        room: "soc",
        x: 540,
        y: 240,
        icon: "✉"
    },

    credentials: {
        room: "soc",
        x: 250,
        y: 370,
        icon: "◆"
    },

    ip: {
        room: "server",
        x: 280,
        y: 260,
        icon: "◎"
    },

    file: {
        room: "server",
        x: 280,
        y: 370,
        icon: "▣"
    },

    network: {
        room: "server",
        x: 580,
        y: 395,
        icon: "▥"
    }
};


// ==========================================
// FUNÇÕES AUXILIARES
// ==========================================

function text(selector, value) {

    const element = $(selector);

    if (element) {
        element.textContent = value;
    }
}


function hidden(selector, value) {

    const element = $(selector);

    if (element) {
        element.hidden = value;
    }
}


function bind(selector, callback) {

    const element = $(selector);

    if (element) {
        element.addEventListener("click", callback);
    }
}


function stopPlayer() {

    if (player && player.body) {
        player.setVelocity(0, 0);
    }
}


function resetKeys() {

    if (sceneRef && sceneRef.input.keyboard) {
        sceneRef.input.keyboard.resetKeys();
    }
}


function showResult(message, error = false) {

    const element = $("#result");

    if (element) {

        element.textContent = message;

        element.style.color = error
            ? "#ff7b91"
            : "#55e6a5";
    }
}


function showError(error) {

    console.error(error);

    const message = error.message || String(error);

    text("#menu-status", message);
    text("#hint", message);
    text("#missions-error", message);

    showResult(message, true);
}


async function api(url, method = "GET", data = null) {

    const options = {
        method,
        cache: "no-store"
    };

    if (data !== null) {

        options.headers = {
            "Content-Type": "application/json"
        };

        options.body = JSON.stringify(data);
    }

    const response = await fetch(url, options);

    if (!response.ok) {

        let message = `HTTP ${response.status}: ${url}`;

        try {

            const result = await response.json();

            if (result.error) {
                message = result.error;
            }

        } catch (_) {}

        throw new Error(message);
    }

    return response.json();
}


function setBusy(value) {

    busy = value;

    document.querySelectorAll(
        "#new-game, #continue-game, #select-missions, " +
        "#confirm-new-game, #return-menu, #game-missions, " +
        "#open-inventory, #reset, #next-mission, " +
        ".mission-card button"
    ).forEach(button => {

        button.disabled =
            busy || button.dataset.locked === "true";
    });

    document.querySelectorAll("[data-choice]")
        .forEach(button => {

            button.disabled = busy || missionCompleted;
        });
}


async function execute(callback) {

    if (busy) return;

    setBusy(true);

    try {

        await callback();

    } catch (error) {

        showError(error);

    } finally {

        setBusy(false);
    }
}


function overlayIsOpen() {

    return inventoryOpen || [
        "#missions-screen",
        "#credits-screen",
        "#confirm-screen"
    ].some(selector => {

        const element = $(selector);

        return element && !element.hidden;
    });
}


// ==========================================
// PROGRESSO E MISSÕES
// ==========================================

async function loadStatus() {

    playerStatus = await api("/api/status");

    missionCompleted = Boolean(playerStatus.completed);

    const xp = Number(playerStatus.xp) || 0;

    text("#xp", xp);

    text(
        "#level",
        String(playerStatus.level).padStart(2, "0")
    );

    $("#xp-bar").style.width = `${xp % 100}%`;

    text(
        "#menu-status",
        `NÍVEL ${playerStatus.level} | ${xp} XP | ` +
        `${playerStatus.completed_count}/` +
        `${playerStatus.total_missions} MISSÕES`
    );

    return playerStatus;
}


async function loadMission(id) {

    currentMission = await api(`/api/missions/${id}`);

    missionCompleted = Boolean(currentMission.completed);

    text(
        "#current-operation",
        `Operação #${currentMission.code}`
    );

    text("#current-title", currentMission.title);
    text("#current-description", currentMission.description);

    text(
        "#terminal-code",
        `INCIDENTE #${currentMission.code}`
    );

    text("#metric-label", currentMission.metric_label);
    text("#metric-value", currentMission.metric_value);
    text("#metric-interval", currentMission.interval);

    text(
        "#terminal-description",
        currentMission.description
    );

    text(
        "#terminal-bot",
        `CYBER: ${currentMission.hint}`
    );

    const logs = $("#terminal-logs");

    logs.replaceChildren();

    currentMission.logs.forEach(item => {

        const line = document.createElement("div");

        line.textContent = item[0];
        line.className = item[1];

        logs.appendChild(line);
    });

    const actions = $("#mission-actions");

    actions.replaceChildren();

    currentMission.choices.forEach(choice => {

        const button = document.createElement("button");

        button.textContent = choice.label;
        button.dataset.choice = choice.id;
        button.disabled = missionCompleted || busy;

        button.addEventListener("click", () => {
            registerDecision(choice.id);
        });

        actions.appendChild(button);
    });

    text(
        "#bot-message",
        "Explore os ambientes e colete evidências."
    );

    showResult(
        missionCompleted
            ? "Esta operação já foi concluída."
            : ""
    );

    updateIndicators();

    await loadInventory();
}


function updateIndicators() {

    if (!currentMission || !playerStatus) return;

    text(
        "#mission-status",
        missionCompleted
            ? "Missão concluída"
            : "Investigação pendente"
    );

    text(
        "#threat-status",
        missionCompleted
            ? "✓ OPERAÇÃO CONCLUÍDA"
            : "▲ AMEAÇA DETECTADA"
    );

    $("#threat-status").classList.toggle(
        "resolved",
        missionCompleted
    );

    text(
        "#terminal-alert",
        missionCompleted
            ? `✓ OPERAÇÃO #${currentMission.code} CONCLUÍDA`
            : `▲ ALERTA #${currentMission.code} — RISCO ${currentMission.risk}`
    );

    $("#terminal-alert").classList.toggle(
        "resolved",
        missionCompleted
    );

    text(
        "#risk-level",
        missionCompleted
            ? "AVALIADO"
            : currentMission.risk
    );

    document.querySelectorAll("[data-choice]")
        .forEach(button => {

            button.disabled = missionCompleted || busy;
        });

    hidden("#next-mission", !missionCompleted);

    text(
        "#next-mission",
        currentMission.id >= playerStatus.total_missions
            ? "FINALIZAR CAMPANHA"
            : "PRÓXIMA MISSÃO ▶"
    );
}


// ==========================================
// INICIALIZAÇÃO DO JOGO
// ==========================================

async function startGame() {

    if (typeof Phaser === "undefined") {
        throw new Error("Não foi possível carregar o Phaser.");
    }

    await loadStatus();
    await loadMission(playerStatus.current_mission);

    closeDialogue();
    closeTerminal();
    closeInventory();

    hidden("#confirm-screen", true);
    hidden("#missions-screen", true);
    hidden("#credits-screen", true);

    hidden("#main-menu", true);
    hidden("#game-screen", false);

    gameActive = true;

    window.scrollTo(0, 0);

    await new Promise(resolve => {

        requestAnimationFrame(() => {
            requestAnimationFrame(resolve);
        });
    });

    try {

        if (!game) {

            await createGame();

        } else {

            buildRoom("soc");
        }

        resizeCanvas();

        text(
            "#hint",
            "Explore a central e procure evidências."
        );

    } catch (error) {

        gameActive = false;

        if (game) {
            game.destroy(true);
            game = null;
        }

        sceneRef = null;
        player = null;
        robot = null;
        dialogueUI = null;

        hidden("#game-screen", true);
        hidden("#main-menu", false);

        throw error;
    }
}


function resizeCanvas() {

    const canvas = $("#game").querySelector("canvas");

    if (!canvas) return;

    canvas.style.setProperty("display", "block", "important");
    canvas.style.setProperty("width", "100%", "important");
    canvas.style.setProperty("height", "100%", "important");
    canvas.style.setProperty("margin", "0", "important");
    canvas.style.setProperty("visibility", "visible", "important");
    canvas.style.setProperty("opacity", "1", "important");

    if (game && game.scale) {
        game.scale.updateBounds();
    }
}


function createGame() {

    return new Promise((resolve, reject) => {

        const container = $("#game");

        container.replaceChildren();

        let settled = false;

        const timeout = setTimeout(() => {

            if (!settled) {

                settled = true;

                reject(
                    new Error("Tempo limite ao carregar o cenário.")
                );
            }

        }, 15000);

        function finish(error = null) {

            if (settled) return;

            settled = true;

            clearTimeout(timeout);

            if (error) reject(error);
            else resolve();
        }

        try {

            game = new Phaser.Game({

                type: Phaser.CANVAS,
                parent: container,
                width: WIDTH,
                height: HEIGHT,

                pixelArt: true,
                roundPixels: true,
                backgroundColor: "#10142d",

                scale: {
                    mode: Phaser.Scale.NONE,
                    autoCenter: Phaser.Scale.NO_CENTER
                },

                physics: {
                    default: "arcade",
                    arcade: {
                        debug: false,
                        gravity: { x: 0, y: 0 }
                    }
                },

                scene: {

                    preload: preload,

                    create: function () {

                        try {

                            create.call(this);

                            finish();

                        } catch (error) {

                            finish(error);
                        }
                    },

                    update: update
                }
            });

        } catch (error) {

            finish(error);
        }
    });
}


function preload() {

    this.load.on("loaderror", file => {

        console.error(
            "Arquivo não carregado:",
            file.src
        );
    });

    this.load.image(
        "soc-room",
        "/static/assets/environment/soc_room.png"
    );

    this.load.image(
        "server-room",
        "/static/assets/environment/server_room.png"
    );

    this.load.spritesheet(
        "cyber-player",
        "/static/assets/player/cyber_player.png",
        {
            frameWidth: 32,
            frameHeight: 32
        }
    );
}


function create() {

    sceneRef = this;

    [
        "soc-room",
        "server-room",
        "cyber-player"
    ].forEach(texture => {

        if (!this.textures.exists(texture)) {

            throw new Error(
                `Arquivo não encontrado: ${texture}`
            );
        }
    });

    roomBackground = null;
    roomObjects = [];
    roomColliders = [];
    evidenceMarkers = [];
    obstacles = null;
    robot = null;
    dialogueUI = null;
    roomTransition = false;

    createRobotTexture(this);

    player = this.physics.add.sprite(
        408, 402, "cyber-player", 0
    );

    player.setScale(1.6);
    player.setDepth(10);

    player.body.setSize(14, 10);
    player.body.setOffset(9, 21);

    player.setCollideWorldBounds(true);

    createDialogueUI(this);

    cursors = this.input.keyboard.createCursorKeys();

    keys = this.input.keyboard.addKeys(
        "W,A,S,D,E"
    );

    this.input.keyboard.on(
        "keydown-E",
        event => {

            if (event.repeat) return;

            if (
                !gameActive ||
                busy ||
                roomTransition ||
                terminalOpen ||
                overlayIsOpen()
            ) {
                return;
            }

            if (dialogueOpen) {

                advanceDialogue();

                return;
            }

            interact();
        }
    );

    buildRoom("soc");

    resetKeys();

    console.log(
        "CYBER DEFENSE AI V0.6.1 carregado."
    );
}


// ==========================================
// ROBÔ CYBER
// ==========================================

function createRobotTexture(scene) {

    if (scene.textures.exists("cyber-robot")) return;

    const g = scene.make.graphics({
        x: 0,
        y: 0,
        add: false
    });

    function pixel(x, y, w, h, color) {

        g.fillStyle(color, 1);
        g.fillRect(x, y, w, h);
    }

    pixel(11, 0, 2, 5, 0x7184b8);
    pixel(10, 0, 4, 3, 0x4df8ef);

    pixel(3, 5, 18, 14, 0x5d6b9c);
    pixel(5, 6, 14, 12, 0x9caad1);
    pixel(6, 8, 12, 8, 0x0b2038);

    pixel(8, 10, 3, 3, 0x45f5ed);
    pixel(14, 10, 3, 3, 0x45f5ed);

    pixel(6, 19, 12, 9, 0x52669d);
    pixel(9, 21, 6, 5, 0x203f65);
    pixel(11, 22, 2, 3, 0x45f5ed);

    pixel(2, 20, 4, 7, 0x8495bd);
    pixel(18, 20, 4, 7, 0x8495bd);
    pixel(5, 28, 14, 3, 0x26364e);

    g.generateTexture("cyber-robot", 24, 32);

    g.destroy();
}


// ==========================================
// CONSTRUÇÃO DOS AMBIENTES
// ==========================================

function createRoomLabel(
    scene, x, y, message, color = "#70faff"
) {

    const label = scene.add.text(
        x, y, message,
        {
            fontFamily: "monospace",
            fontSize: "11px",
            color: color,
            backgroundColor: "#102238",
            padding: { x: 7, y: 5 }
        }
    ).setOrigin(0.5).setDepth(20);

    roomObjects.push(label);

    return label;
}


function clearRoom() {

    clearEvidenceMarkers();

    roomColliders.forEach(collider => {
        collider.destroy();
    });

    roomColliders = [];

    roomObjects.forEach(object => {

        if (object && object.scene) {
            object.destroy();
        }
    });

    roomObjects = [];

    if (obstacles) {

        obstacles.clear(true, true);
        obstacles.destroy();

        obstacles = null;
    }

    if (robot) {

        robot.destroy();

        robot = null;
    }

    if (roomBackground) {

        roomBackground.destroy();

        roomBackground = null;
    }
}


function buildRoom(roomId, spawn = null) {

    const scene = sceneRef;
    const config = ROOM_CONFIG[roomId];

    if (!config) {
        throw new Error("Ambiente inválido.");
    }

    if (!scene.textures.exists(config.texture)) {

        throw new Error(
            `Imagem não encontrada: ${config.texture}`
        );
    }

    closeDialogue();
    closeTerminal();
    closeInventory();

    clearRoom();

    currentRoom = roomId;

    roomBackground = scene.add.image(
        WIDTH / 2,
        HEIGHT / 2,
        config.texture
    );

    roomBackground.setDisplaySize(WIDTH, HEIGHT);
    roomBackground.setDepth(0);

    obstacles = scene.physics.add.staticGroup();

    config.walls.forEach(wall => {

        const [x, y, width, height] = wall;

        const object = scene.add.rectangle(
            x + width / 2,
            y + height / 2,
            width,
            height,
            0x000000,
            0
        );

        scene.physics.add.existing(object, true);

        obstacles.add(object);
    });

    const position = spawn || config.spawn;

    player.body.reset(position.x, position.y);
    player.setVelocity(0, 0);

    direction = "down";

    player.setFrame(0);

    roomColliders.push(
        scene.physics.add.collider(player, obstacles)
    );

    createRoomLabel(
        scene,
        config.terminal.x,
        config.terminal.y,
        currentRoom === "soc"
            ? "TERMINAL SOC [E]"
            : "TERMINAL DE REDE [E]"
    );

    robot = scene.physics.add.staticSprite(
        config.robot.x,
        config.robot.y,
        "cyber-robot"
    );

    robot.setScale(1.7);
    robot.refreshBody();
    robot.setDepth(10);

    roomColliders.push(
        scene.physics.add.collider(player, robot)
    );

    createRoomLabel(
        scene,
        robot.x,
        robot.y - 40,
        "CYBER [E]"
    );

    const portal = scene.add.graphics();

    portal.fillStyle(0x102238, 0.85);

    portal.fillRoundedRect(
        config.door.x - 28,
        config.door.y - 12,
        56, 24, 5
    );

    portal.lineStyle(2, 0x46e5f5, 1);

    portal.strokeRoundedRect(
        config.door.x - 28,
        config.door.y - 12,
        56, 24, 5
    );

    portal.setDepth(2);

    roomObjects.push(portal);

    createRoomLabel(
        scene,
        config.door.x,
        config.door.y - 23,
        currentRoom === "soc"
            ? "SERVIDORES [E]"
            : "VOLTAR AO SOC [E]"
    );

    text(
        "#location-name",
        "◆ " + config.name
    );

    text(
        "#bot-message",
        currentRoom === "soc"
            ? "Investigue a central e a sala de servidores."
            : "Explore os servidores e colete evidências."
    );

    refreshEvidenceMarkers();

    resetKeys();
}


// ==========================================
// TRANSIÇÃO ENTRE SALAS
// ==========================================

function changeRoom() {

    if (roomTransition || !sceneRef) return;

    const destination =
        currentRoom === "soc"
            ? "server"
            : "soc";

    roomTransition = true;

    stopPlayer();

    const camera = sceneRef.cameras.main;

    camera.once(
        "camerafadeoutcomplete",
        () => {

            try {

                const spawn =
                    destination === "soc"
                        ? { x: 640, y: 350 }
                        : { x: 400, y: 410 };

                buildRoom(destination, spawn);

            } catch (error) {

                showError(error);

            } finally {

                camera.once(
                    "camerafadeincomplete",
                    () => {

                        roomTransition = false;

                        resetKeys();
                    }
                );

                camera.fadeIn(220, 0, 0, 0);
            }
        }
    );

    camera.fadeOut(220, 0, 0, 0);
}


// ==========================================
// INVENTÁRIO
// ==========================================

async function loadInventory() {

    inventoryData = await api("/api/evidence");

    renderInventory();

    refreshEvidenceMarkers();

    return inventoryData;
}


function renderInventory() {

    if (!inventoryData) return;

    const collected = inventoryData.collected;
    const total = inventoryData.total;

    const percentage =
        total ? collected / total * 100 : 0;

    text(
        "#inventory-count",
        `${collected} / ${total} EVIDÊNCIAS`
    );

    text(
        "#sidebar-evidence",
        `${collected} / ${total} coletadas`
    );

    text(
        "#terminal-evidence",
        `${collected} / ${total} evidências coletadas`
    );

    $("#inventory-bar").style.width =
        `${percentage}%`;

    $("#sidebar-evidence-bar").style.width =
        `${percentage}%`;

    const grid = $("#inventory-grid");

    grid.replaceChildren();

    inventoryData.items.forEach(item => {

        const card = document.createElement("button");

        card.type = "button";

        card.className =
            "evidence-card " +
            (item.collected ? "collected" : "locked");

        card.disabled = !item.collected;

        const icon = document.createElement("div");

        icon.className = "evidence-icon";

        icon.textContent = item.collected
            ? EVIDENCE_POSITIONS[item.id].icon
            : "?";

        const name = document.createElement("div");

        name.className = "evidence-name";
        name.textContent = item.name;

        const state = document.createElement("div");

        state.className = "evidence-state";

        state.textContent = item.collected
            ? "✓ COLETADO"
            : "NÃO COLETADO";

        card.append(icon, name, state);

        card.addEventListener("click", () => {

            text(
                "#evidence-details",

                `${item.name.toUpperCase()}\n\n` +

                `ORIGEM: ${
                    item.room === "soc"
                        ? "CENTRAL SOC"
                        : "SALA DE SERVIDORES"
                }\n\n` +

                `REGISTRO SIMULADO:\n` +
                `${item.description}\n\n` +

                `COLETADO EM (UTC): ${item.collected_at}`
            );
        });

        grid.appendChild(card);
    });
}


async function openInventory() {

    if (
        !gameActive ||
        busy ||
        terminalOpen ||
        dialogueOpen ||
        roomTransition ||
        overlayIsOpen()
    ) {
        return;
    }

    stopPlayer();
    resetKeys();

    inventoryOpen = true;

    hidden("#inventory-screen", false);

    text(
        "#evidence-details",
        "Selecione uma evidência coletada."
    );

    text("#inventory-message", "Carregando...");

    try {

        await loadInventory();

        text("#inventory-message", "");

    } catch (error) {

        text("#inventory-message", error.message);
    }
}


function closeInventory() {

    inventoryOpen = false;

    hidden("#inventory-screen", true);

    resetKeys();
}


function notifyEvidence(message) {

    text("#evidence-notification", message);

    hidden("#evidence-notification", false);

    clearTimeout(notificationTimer);

    notificationTimer = setTimeout(() => {

        hidden("#evidence-notification", true);

    }, 3500);
}


// ==========================================
// EVIDÊNCIAS NO MAPA
// ==========================================

function clearEvidenceMarkers() {

    evidenceMarkers.forEach(marker => {

        if (marker.object && marker.object.scene) {

            marker.object.destroy();
        }
    });

    evidenceMarkers = [];
}


function refreshEvidenceMarkers() {

    clearEvidenceMarkers();

    if (
        !sceneRef ||
        !player ||
        !inventoryData ||
        !currentMission ||
        inventoryData.mission_id !== currentMission.id
    ) {
        return;
    }

    inventoryData.items.forEach(item => {

        const position = EVIDENCE_POSITIONS[item.id];

        if (
            !position ||
            item.collected ||
            position.room !== currentRoom
        ) {
            return;
        }

        const background = sceneRef.add.rectangle(
            0, 0, 26, 26, 0x102238, 0.95
        );

        background.setStrokeStyle(2, 0xfacc15);

        const icon = sceneRef.add.text(
            0, 0,
            position.icon,
            {
                fontFamily: "monospace",
                fontSize: "18px",
                color: "#facc15"
            }
        ).setOrigin(0.5);

        const label = sceneRef.add.text(
            0, -24,
            "EVIDÊNCIA [E]",
            {
                fontFamily: "monospace",
                fontSize: "10px",
                color: "#facc15",
                backgroundColor: "#102238",
                padding: { x: 4, y: 3 }
            }
        ).setOrigin(0.5);

        const object = sceneRef.add.container(
            position.x,
            position.y,
            [background, icon, label]
        );

        object.setDepth(15);

        evidenceMarkers.push({
            id: item.id,
            name: item.name,
            x: position.x,
            y: position.y,
            object
        });
    });
}


async function collectEvidence(marker) {

    if (busy || !currentMission) return;

    await execute(async () => {

        stopPlayer();

        const response = await api(
            "/api/evidence/collect",
            "POST",
            {
                evidence_id: marker.id,
                room: currentRoom,
                mission_id: currentMission.id
            }
        );

        inventoryData = response.inventory;

        renderInventory();

        refreshEvidenceMarkers();

        notifyEvidence(
            `${response.message} ${marker.name}`
        );

        text(
            "#bot-message",
            `Evidência registrada: ${marker.name}. ` +
            "Pressione I para analisar."
        );

        if (
            inventoryData.collected ===
            inventoryData.total
        ) {

            notifyEvidence(
                "Todas as evidências da operação foram coletadas!"
            );
        }
    });
}


// ==========================================
// INTERAÇÕES
// ==========================================

function distanceTo(x, y) {

    return Phaser.Math.Distance.Between(
        player.x, player.y, x, y
    );
}


function nearestInteraction() {

    const config = ROOM_CONFIG[currentRoom];

    const available = [

        {
            type: "door",
            distance: distanceTo(
                config.door.x,
                config.door.y
            ),
            limit: 60
        },

        {
            type: "robot",
            distance: robot
                ? distanceTo(robot.x, robot.y)
                : Infinity,
            limit: 75
        },

        {
            type: "terminal",
            distance: distanceTo(
                config.terminal.x,
                config.terminal.y
            ),
            limit: 80
        }
    ];

    evidenceMarkers.forEach(marker => {

        available.push({
            type: "evidence",
            marker,
            distance: distanceTo(marker.x, marker.y),
            limit: 42
        });
    });

    return available
        .filter(item => item.distance < item.limit)
        .sort((a, b) => a.distance - b.distance)[0] || null;
}


function interact() {

    if (
        !player ||
        busy ||
        roomTransition ||
        inventoryOpen
    ) {
        return;
    }

    const interaction = nearestInteraction();

    if (!interaction) {

        text(
            "#hint",
            "Aproxime-se de um elemento interativo."
        );

        return;
    }

    switch (interaction.type) {

        case "door":
            changeRoom();
            break;

        case "robot":
            talkToRobot();
            break;

        case "terminal":
            openTerminal();
            break;

        case "evidence":
            collectEvidence(interaction.marker);
            break;
    }
}


// ==========================================
// MOVIMENTAÇÃO
// ==========================================

function update(time) {

    if (!player || !player.body || !keys) return;

    if (
        !gameActive ||
        busy ||
        roomTransition ||
        terminalOpen ||
        dialogueOpen ||
        overlayIsOpen()
    ) {

        stopPlayer();

        player.setFrame(
            directionFrames[direction]
        );

        return;
    }

    const speed = 140;

    let vx = 0;
    let vy = 0;

    if (cursors.left.isDown || keys.A.isDown) {

        vx = -speed;
        direction = "left";

    } else if (cursors.right.isDown || keys.D.isDown) {

        vx = speed;
        direction = "right";

    } else if (cursors.up.isDown || keys.W.isDown) {

        vy = -speed;
        direction = "up";

    } else if (cursors.down.isDown || keys.S.isDown) {

        vy = speed;
        direction = "down";
    }

    player.setVelocity(vx, vy);

    const walkingFrames = [0, 1, 0, 2];

    const frame = vx || vy
        ? walkingFrames[Math.floor(time / 130) % 4]
        : 0;

    player.setFrame(
        directionFrames[direction] + frame
    );

    evidenceMarkers.forEach(marker => {

        marker.object.setAlpha(
            0.8 + Math.sin(time / 250) * 0.2
        );
    });

    const interaction = nearestInteraction();

    if (!interaction) {

        text(
            "#hint",
            currentRoom === "soc"
                ? "Explore a central usando WASD ou as setas."
                : "Explore a sala de servidores."
        );

        return;
    }

    switch (interaction.type) {

        case "door":

            text(
                "#hint",
                currentRoom === "soc"
                    ? "Pressione E para entrar na sala de servidores."
                    : "Pressione E para retornar à central SOC."
            );

            break;

        case "robot":

            text(
                "#hint",
                "Pressione E para conversar com CYBER."
            );

            break;

        case "terminal":

            text(
                "#hint",
                "Pressione E para acessar o terminal."
            );

            break;

        case "evidence":

            text(
                "#hint",
                `Pressione E para coletar: ${interaction.marker.name}`
            );

            break;
    }
}


// ==========================================
// DIÁLOGOS RPG
// ==========================================

function createDialogueUI(scene) {

    const panel = scene.add.graphics();

    panel.fillStyle(0x09172d, 0.98);
    panel.fillRoundedRect(0, 0, 740, 124, 9);

    panel.lineStyle(3, 0x42e8ff);
    panel.strokeRoundedRect(0, 0, 740, 124, 9);

    panel.lineStyle(1, 0x326784);
    panel.strokeRect(12, 12, 94, 100);

    const portrait = scene.add.image(
        59, 62, "cyber-robot"
    ).setScale(2.8);

    const heading = scene.add.text(
        120, 10,
        "CYBER // ASSISTENTE VIRTUAL",
        {
            fontFamily: "monospace",
            fontSize: "16px",
            color: "#42e8ff"
        }
    );

    const body = scene.add.text(
        120, 43, "",
        {
            fontFamily: "monospace",
            fontSize: "14px",
            color: "#ffffff",
            wordWrap: {
                width: 590,
                useAdvancedWrap: true
            },
            lineSpacing: 3
        }
    );

    const footer = scene.add.text(
        724, 112,
        "[E] Continuar   [ESC] Fechar",
        {
            fontFamily: "monospace",
            fontSize: "12px",
            color: "#70faff"
        }
    ).setOrigin(1, 1);

    const container = scene.add.container(
        30, 364,
        [panel, portrait, heading, body, footer]
    );

    container.setDepth(100);
    container.setVisible(false);

    dialogueUI = { container, body };
}


function talkToRobot() {

    if (!dialogueUI || !currentMission) return;

    if (playerStatus.campaign_completed) {

        dialogues = [
            "Parabéns, analista! Todas as operações foram concluídas.",
            `Você acumulou ${playerStatus.xp} XP.`,
            "A central SOC agradece pelo seu trabalho."
        ];

    } else if (missionCompleted) {

        dialogues = [
            "Sua decisão foi registrada.",
            "A próxima operação está disponível no menu de missões.",
            "Continue sua jornada, analista!"
        ];

    } else if (currentRoom === "server") {

        dialogues = [
            "Bem-vindo à sala de servidores, analista!",
            "Este ambiente concentra a infraestrutura de rede da central SOC.",
            "Procure os marcadores amarelos para coletar evidências digitais.",
            "Pressione I para analisar as informações coletadas.",
            "Utilize o terminal de rede para tomar sua decisão."
        ];

    } else {

        dialogues = [
            "Bem-vindo à central de segurança, analista!",
            `Operação #${currentMission.code}: ${currentMission.title}.`,
            currentMission.description,
            currentMission.hint,
            "Existem seis evidências distribuídas entre os dois ambientes.",
            "Colete os registros com E e abra seu inventário com I."
        ];
    }

    dialogueIndex = 0;
    dialogueOpen = true;

    stopPlayer();

    dialogueUI.container.setVisible(true);

    showDialogue();
}


function showDialogue() {

    if (typingTimer) {

        typingTimer.remove(false);

        typingTimer = null;
    }

    fullMessage = String(
        dialogues[dialogueIndex] || ""
    );

    dialogueUI.body.setText("");

    text("#bot-message", fullMessage);

    if (!fullMessage.length) return;

    let index = 0;

    typingTimer = sceneRef.time.addEvent({

        delay: 25,
        repeat: fullMessage.length - 1,

        callback: () => {

            index++;

            dialogueUI.body.setText(
                fullMessage.slice(0, index)
            );

            if (index >= fullMessage.length) {

                typingTimer = null;
            }
        }
    });
}


function advanceDialogue() {

    if (!dialogueOpen) return;

    if (typingTimer) {

        typingTimer.remove(false);
        typingTimer = null;

        dialogueUI.body.setText(fullMessage);

        return;
    }

    dialogueIndex++;

    if (dialogueIndex >= dialogues.length) {

        closeDialogue();

    } else {

        showDialogue();
    }
}


function closeDialogue() {

    if (typingTimer) {

        typingTimer.remove(false);

        typingTimer = null;
    }

    dialogueOpen = false;
    dialogueIndex = 0;

    if (dialogueUI) {

        dialogueUI.container.setVisible(false);
    }

    resetKeys();
}


// ==========================================
// TERMINAL
// ==========================================

function openTerminal() {

    if (
        terminalOpen ||
        !currentMission ||
        !gameActive
    ) {
        return;
    }

    closeDialogue();
    closeInventory();
    stopPlayer();

    terminalOpen = true;

    hidden("#mission", false);

    document.body.classList.add("terminal-open");

    $(".terminal-content").scrollTop = 0;

    text(
        "#hint",
        "Terminal de investigação conectado."
    );
}


function closeTerminal() {

    terminalOpen = false;

    hidden("#mission", true);

    document.body.classList.remove("terminal-open");

    stopPlayer();
    resetKeys();
}


async function registerDecision(choice) {

    if (missionCompleted || !currentMission) return;

    await execute(async () => {

        showResult("Processando decisão...");

        const result = await api(
            "/api/decision",
            "POST",
            { choice }
        );

        await loadStatus();

        currentMission.completed = missionCompleted;

        updateIndicators();

        showResult(result.message);

        if (playerStatus.campaign_completed) {

            showResult(
                `${result.message} Campanha concluída! ` +
                `Total: ${playerStatus.xp} XP.`
            );
        }
    });
}


// ==========================================
// MENU DE MISSÕES
// ==========================================

async function openMissions() {

    if (busy || roomTransition) return;

    closeDialogue();
    closeTerminal();
    closeInventory();

    stopPlayer();

    hidden("#missions-screen", false);

    text("#missions-error", "");
    text("#missions-list", "Carregando operações...");

    try {

        const missions = await api("/api/missions");

        const completed = missions.filter(
            mission => mission.completed
        ).length;

        text(
            "#campaign-label",
            `${completed} / ${missions.length} missões concluídas`
        );

        $("#campaign-bar").style.width =
            `${missions.length ? completed / missions.length * 100 : 0}%`;

        const list = $("#missions-list");

        list.replaceChildren();

        missions.forEach(mission => {

            const card = document.createElement("article");

            card.className = "mission-card " + (
                mission.completed
                    ? "completed"
                    : mission.unlocked
                        ? "available"
                        : "locked"
            );

            const number = document.createElement("div");

            number.className = "mission-number";

            number.textContent =
                String(mission.id).padStart(2, "0");

            const info = document.createElement("div");

            info.className = "mission-info";

            const title = document.createElement("h3");

            title.textContent = mission.title;

            const description = document.createElement("p");

            description.textContent =
                `Operação #${mission.code} | ${mission.difficulty}`;

            const state = document.createElement("div");

            state.className = "mission-state";

            state.textContent = mission.completed
                ? `✓ CONCLUÍDA — ${mission.xp} XP`
                : mission.unlocked
                    ? "◆ DISPONÍVEL"
                    : "■ BLOQUEADA";

            info.append(title, description, state);

            const button = document.createElement("button");

            button.textContent = mission.completed
                ? "REVISITAR"
                : mission.unlocked
                    ? "JOGAR"
                    : "BLOQUEADA";

            button.disabled = !mission.unlocked;

            button.dataset.locked =
                String(!mission.unlocked);

            button.addEventListener("click", () => {

                execute(async () => {

                    await api(
                        `/api/missions/${mission.id}/select`,
                        "POST"
                    );

                    await startGame();
                });
            });

            card.append(number, info, button);

            list.appendChild(card);
        });

    } catch (error) {

        text("#missions-list", "");

        showError(error);
    }
}


async function nextMission() {

    if (
        busy ||
        !missionCompleted ||
        !currentMission
    ) {
        return;
    }

    if (
        currentMission.id >=
        playerStatus.total_missions
    ) {

        await returnToMenu();

        return;
    }

    await execute(async () => {

        const nextId = currentMission.id + 1;

        await api(
            `/api/missions/${nextId}/select`,
            "POST"
        );

        await loadStatus();
        await loadMission(nextId);

        closeTerminal();

        text(
            "#hint",
            "Nova missão disponível! Procure novas evidências."
        );
    });
}


async function resetMission() {

    if (busy) return;

    const confirmed = window.confirm(
        "Reiniciar esta missão também reiniciará " +
        "as missões posteriores e suas evidências. Continuar?"
    );

    if (!confirmed) return;

    await execute(async () => {

        await api("/api/reset", "POST");

        await loadStatus();

        await loadMission(
            playerStatus.current_mission
        );

        showResult(
            "Missão e evidências reiniciadas com sucesso."
        );
    });
}


async function returnToMenu() {

    if (busy || roomTransition) return;

    closeDialogue();
    closeTerminal();
    closeInventory();

    gameActive = false;

    stopPlayer();

    hidden("#game-screen", true);
    hidden("#main-menu", false);

    try {

        await loadStatus();

    } catch (error) {

        showError(error);
    }
}


// ==========================================
// EVENTOS
// ==========================================

function initialize() {

    bind("#new-game", () => {

        if (!busy) {
            hidden("#confirm-screen", false);
        }
    });

    bind("#cancel-new-game", () => {

        hidden("#confirm-screen", true);
    });

    bind("#confirm-new-game", () => {

        execute(async () => {

            await api("/api/new-game", "POST");

            hidden("#confirm-screen", true);

            await startGame();
        });
    });

    bind("#continue-game", () => execute(startGame));

    bind("#select-missions", openMissions);
    bind("#game-missions", openMissions);

    bind("#close-missions", () => {

        hidden("#missions-screen", true);

        resetKeys();
    });

    bind("#open-credits", () => {

        hidden("#credits-screen", false);
    });

    bind("#close-credits", () => {

        hidden("#credits-screen", true);
    });

    bind("#return-menu", returnToMenu);
    bind("#close-terminal", closeTerminal);
    bind("#next-mission", nextMission);
    bind("#reset", resetMission);

    bind("#open-inventory", openInventory);
    bind("#close-inventory", closeInventory);

    document.addEventListener("keydown", event => {

        if (event.repeat) return;

        if (
            event.key.toLowerCase() === "i" &&
            gameActive
        ) {

            event.preventDefault();

            if (inventoryOpen) {

                closeInventory();

            } else {

                openInventory();
            }

            return;
        }

        if (event.key !== "Escape") return;

        if (inventoryOpen) {

            closeInventory();

            return;
        }

        if (terminalOpen) {

            closeTerminal();

            return;
        }

        if (dialogueOpen) {

            closeDialogue();

            return;
        }

        if (busy) return;

        [
            "#confirm-screen",
            "#missions-screen",
            "#credits-screen"
        ].forEach(selector => {

            hidden(selector, true);
        });

        resetKeys();
    });

    $("#mission").addEventListener("click", event => {

        if (event.target === $("#mission")) {

            closeTerminal();
        }
    });

    $("#inventory-screen").addEventListener(
        "click",
        event => {

            if (event.target === $("#inventory-screen")) {

                closeInventory();
            }
        }
    );

    window.addEventListener("blur", () => {

        stopPlayer();
        resetKeys();
    });

    window.addEventListener("resize", resizeCanvas);

    hidden("#main-menu", false);
    hidden("#game-screen", true);
    hidden("#mission", true);
    hidden("#missions-screen", true);
    hidden("#credits-screen", true);
    hidden("#confirm-screen", true);
    hidden("#inventory-screen", true);

    loadStatus().catch(showError);

    console.log(
        "CYBER DEFENSE AI V0.6.1 inicializado."
    );
}


if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initialize,
        { once: true }
    );

} else {

    initialize();
}

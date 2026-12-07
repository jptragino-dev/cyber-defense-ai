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

    if (element && element.textContent !== String(value)) {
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
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);
    const options = {
        method,
        cache: "no-store",
        credentials: "same-origin",
        signal: controller.signal,
        headers: { "Accept": "application/json" }
    };

    if (data !== null) {
        options.headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(url, options);
        let result;
        try {
            result = await response.json();
        } catch (error) {
            if (controller.signal.aborted) throw error;
            throw new Error(`Resposta inválida do servidor (HTTP ${response.status}).`);
        }
        if (!response.ok) {
            throw new Error(result?.error || `HTTP ${response.status}: ${url}`);
        }
        return result;
    } catch (error) {
        if (controller.signal.aborted) {
            throw new Error("Tempo limite da conexão. Atualize a página para conferir o progresso antes de tentar novamente.");
        }
        if (error instanceof TypeError) {
            throw new Error("Falha na conexão com o servidor. Confira sua conexão e atualize a página.");
        }
        throw error;
    } finally {
        clearTimeout(timeout);
    }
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

    return applyPlayerStatus(await api("/api/status"));
}

function applyPlayerStatus(status) {
    playerStatus = status;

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

                type: new URLSearchParams(window.location.search).get("renderer") === "canvas"
                    ? Phaser.CANVAS : Phaser.AUTO,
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
        "CYBER DEFENSE AI - CORE carregado."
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
    nextHintUpdate = 0;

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

        object.setVisible(false);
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
    
    if (window.CyberAudio) {
    window.CyberAudio.play("notification").catch(() => {});
}

    hidden("#inventory-screen", false);

    text(
        "#evidence-details",
        "Selecione uma evidência coletada."
    );

    text("#inventory-message", "Carregando...");

    await execute(async () => {
        try {
            await loadInventory();
            text("#inventory-message", "");
        } catch (error) {
            text("#inventory-message", error.message);
        }
    });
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

        if (inventoryData.ready) {
            notifyEvidence("Todas as evidências da operação foram coletadas!");
        }

        // A coleta já foi salva. Mantenha os controles bloqueados
        // até sincronizar os registros e as etapas da investigação.
        currentMission = await api(`/api/missions/${currentMission.id}`);
        renderInvestigationLogs();
        await loadInvestigation();

        if (inventoryData.ready) {
            text("#bot-message", "Todas as evidências foram coletadas. Acesse o terminal para iniciar a investigação.");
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

const walkingFrames = [0, 1, 0, 2];
let nextHintUpdate = 0;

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

        nextHintUpdate = 0;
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

    if (time < nextHintUpdate) return;
    nextHintUpdate = time + 80;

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
    clearTimeout(notificationTimer);
    notificationTimer = null;
    hidden("#evidence-notification", true);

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

    setBusy(true);
    loadStatus().catch(showError).finally(() => setBusy(false));

    console.log(
        "CYBER DEFENSE AI - CORE inicializado."
    );
}


if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initialize,
        { once: true }
    );

} else {

    queueMicrotask(initialize);
}

/* ==========================================
   CYBER DEFENSE AI - V0.7.0
   INVESTIGATION UPDATE
========================================== */

let investigationData = null;
let selectedHypothesis = null;
let selectedEvidence = new Set();
let selectedDecision = null;
let currentReport = null;
let displayedReport = null;

const gradeLabels = {
    S: "DESEMPENHO EXCEPCIONAL",
    A: "DESEMPENHO AVANÇADO",
    B: "BOM DESEMPENHO",
    C: "DESEMPENHO REGULAR",
    D: "NECESSITA APRIMORAMENTO"
};


/* ==========================================
   FUNÇÕES AUXILIARES
========================================== */

function setProgress(selector, value) {

    const element = $(selector);

    if (element) {
        element.style.width =
            `${Math.max(0, Math.min(100, value))}%`;
    }
}

function setGrade(selector, grade) {

    const element = $(selector);

    if (!element) return;

    element.classList.remove(
        "grade-s",
        "grade-a",
        "grade-b",
        "grade-c",
        "grade-d"
    );

    element.textContent = grade || "—";

    if (grade) {
        element.classList.add(
            `grade-${grade.toLowerCase()}`
        );
    }
}

function resetInvestigationSelection() {

    selectedHypothesis = null;
    selectedEvidence = new Set();
    selectedDecision = null;
    investigationData = null;
    currentReport = null;
}

function investigationMessage(message, error = false) {

    const element = $("#investigation-message");

    if (!element) return;

    element.textContent = message;

    element.classList.toggle("error", error);
    element.classList.toggle("success", !error);
}

function screenIsVisible(selector) {

    const element = $(selector);

    return Boolean(element && !element.hidden);
}


/* ==========================================
   INTEGRAÇÃO COM O SISTEMA ANTERIOR
========================================== */

const originalLoadMission = loadMission;
const originalRenderInventory = renderInventory;
const originalSetBusy = setBusy;
const originalOverlayIsOpen = overlayIsOpen;
const originalOpenTerminal = openTerminal;
const originalUpdateIndicators = updateIndicators;

overlayIsOpen = function () {

    return originalOverlayIsOpen() ||
        screenIsVisible("#reports-screen") ||
        screenIsVisible("#report-screen");
};

setBusy = function (value) {

    originalSetBusy(value);

    updateInvestigationControls();
};

loadMission = async function (id) {

    resetInvestigationSelection();

    await originalLoadMission(id);

    currentReport = currentMission.report || null;

    await loadInvestigation();

    updatePerformance();
};

renderInventory = function () {

    originalRenderInventory();

    if (!inventoryData) return;

    const percentage = inventoryData.total
        ? inventoryData.collected /
          inventoryData.total * 100
        : 0;

    setProgress(
        "#terminal-evidence-bar",
        percentage
    );

    updateInvestigationState();
};


updateIndicators = function () {

    originalUpdateIndicators();

    updateInvestigationState();

    updatePerformance();
};

openTerminal = function () {

    if (busy || overlayIsOpen()) return;

    originalOpenTerminal();

    if (terminalOpen) {

        // Recarrega os dados sob o mesmo bloqueio de ações.
        // Isso também recupera uma atualização anterior incompleta.
        void execute(async () => {
            currentMission = await api(`/api/missions/${currentMission.id}`);
            renderInvestigationLogs();
            await loadInventory();
            await loadInvestigation();
            updateIndicators();
        });
    }
};


/* ==========================================
   REGISTROS DE SEGURANÇA
========================================== */

function renderInvestigationLogs() {

    const container = $("#terminal-logs");

    if (!container || !currentMission) return;

    container.replaceChildren();

    (currentMission.logs || []).forEach(item => {

        const line = document.createElement("div");

        line.textContent = item[0];
        line.className = item[1];

        container.appendChild(line);
    });
}


/* ==========================================
   CARREGAMENTO DA INVESTIGAÇÃO
========================================== */

async function loadInvestigation() {

    const data = await api("/api/investigation");

    if (
        !currentMission ||
        data.mission_id !== currentMission.id
    ) {
        return;
    }

    investigationData = data;

    currentReport = data.report || null;

    missionCompleted = Boolean(data.completed);

    renderInvestigation();

    updateInvestigationState();

    updatePerformance();
}


/* ==========================================
   BLOQUEIO DE INVESTIGAÇÃO
========================================== */

function updateInvestigationState() {

    const validInventory = Boolean(
        inventoryData &&
        currentMission &&
        inventoryData.mission_id === currentMission.id
    );

    const collected = validInventory
        ? inventoryData.collected
        : 0;

    const total = validInventory
        ? inventoryData.total
        : 6;

    const ready = validInventory &&
        collected === total &&
        total > 0;

    const panel = $("#sidebar-investigation-status");

    if (panel) {

        panel.classList.remove(
            "ready",
            "completed"
        );

        if (missionCompleted) {

            panel.textContent =
                "INVESTIGAÇÃO CONCLUÍDA";

            panel.classList.add("completed");

        } else if (ready) {

            panel.textContent =
                "✓ INVESTIGAÇÃO LIBERADA";

            panel.classList.add("ready");

        } else {

            panel.textContent =
                "INVESTIGAÇÃO BLOQUEADA";
        }
    }

    hidden(
        "#investigation-lock",
        ready || missionCompleted
    );

    hidden(
        "#investigation-panel",
        !ready ||
        missionCompleted ||
        !investigationData ||
        !investigationData.ready
    );

    text(
        "#investigation-lock-message",
        `Você coletou ${collected} de ${total} evidências. ` +
        `Ainda faltam ${Math.max(0, total - collected)}.`
    );

    hidden(
        "#view-terminal-report",
        !currentReport
    );

    updateInvestigationControls();
}


/* ==========================================
   ETAPAS DA INVESTIGAÇÃO
========================================== */

function renderInvestigation() {

    if (!investigationData) return;

    const hypotheses = $("#hypothesis-options");
    const correlations = $("#correlation-options");
    const decisions = $("#mission-actions");

    hypotheses.replaceChildren();
    correlations.replaceChildren();
    decisions.replaceChildren();

    if (
        !investigationData.ready ||
        missionCompleted
    ) {
        return;
    }

    text(
        "#hypothesis-question",
        investigationData.question
    );

    investigationData.hypotheses.forEach(item => {

        const button = document.createElement("button");

        button.type = "button";

        button.className = "hypothesis-option";

        button.dataset.hypothesis = item.id;

        button.textContent = item.label;

        button.addEventListener("click", () => {

            if (busy || missionCompleted) return;

            selectedHypothesis = item.id;

            updateInvestigationControls();
        });

        hypotheses.appendChild(button);
    });

    investigationData.evidences
        .filter(item => item.collected)
        .forEach(item => {

            const button =
                document.createElement("button");

            button.type = "button";

            button.className = "correlation-card";

            button.dataset.evidence = item.id;

            const title =
                document.createElement("strong");

            title.textContent = item.name;

            const description =
                document.createElement("span");

            description.textContent =
                item.description;

            button.append(title, description);

            button.addEventListener("click", () => {

                if (busy || missionCompleted) return;

                const required =
                    investigationData.required_selection;

                if (selectedEvidence.has(item.id)) {

                    selectedEvidence.delete(item.id);

                } else {

                    if (
                        selectedEvidence.size >= required
                    ) {

                        investigationMessage(
                            `Selecione apenas ${required} evidências.`,
                            true
                        );

                        return;
                    }

                    selectedEvidence.add(item.id);
                }

                updateInvestigationControls();
            });

            correlations.appendChild(button);
        });

    currentMission.choices.forEach(choice => {

        const button = document.createElement("button");

        button.type = "button";

        button.dataset.choice = choice.id;

        button.textContent = choice.label;

        button.addEventListener("click", () => {

            if (busy || missionCompleted) return;

            selectedDecision = choice.id;

            updateInvestigationControls();
        });

        decisions.appendChild(button);
    });

    updateInvestigationControls();
}


/* ==========================================
   CONTROLE DAS SELEÇÕES
========================================== */

function updateInvestigationControls() {

    const required = investigationData
        ? investigationData.required_selection
        : 3;

    const locked =
        busy ||
        missionCompleted ||
        !investigationData ||
        !investigationData.ready;

    document.querySelectorAll("[data-hypothesis]")
        .forEach(button => {

            const selected =
                button.dataset.hypothesis ===
                selectedHypothesis;

            button.classList.toggle(
                "selected",
                selected
            );

            button.setAttribute(
                "aria-pressed",
                String(selected)
            );

            button.disabled = locked;
        });

    document.querySelectorAll("[data-evidence]")
        .forEach(button => {

            const selected = selectedEvidence.has(
                button.dataset.evidence
            );

            button.classList.toggle(
                "selected",
                selected
            );

            button.setAttribute(
                "aria-pressed",
                String(selected)
            );

            button.disabled = locked;
        });

    document.querySelectorAll("[data-choice]")
        .forEach(button => {

            const selected =
                button.dataset.choice ===
                selectedDecision;

            button.classList.toggle(
                "selected",
                selected
            );

            button.setAttribute(
                "aria-pressed",
                String(selected)
            );

            button.disabled = locked;
        });

    text(
        "#correlation-count",
        `${selectedEvidence.size} / ${required}`
    );

    const hypothesisReady =
        Boolean(selectedHypothesis);

    const correlationReady =
        selectedEvidence.size === required;

    const decisionReady =
        Boolean(selectedDecision);

    updateStep(
        "#step-hypothesis",
        hypothesisReady,
        !hypothesisReady
    );

    updateStep(
        "#step-correlation",
        correlationReady,
        hypothesisReady && !correlationReady
    );

    updateStep(
        "#step-decision",
        decisionReady,
        hypothesisReady &&
        correlationReady &&
        !decisionReady
    );

    const ready =
        hypothesisReady &&
        correlationReady &&
        decisionReady;

    const submit = $("#submit-investigation");

    if (submit) {

        submit.disabled = locked || !ready;
    }

    if (!locked) {

        investigationMessage(
            ready
                ? "Investigação pronta para avaliação."
                : "Complete todas as etapas da investigação."
        );
    }

    const reportButton = $("#open-current-report");

    if (reportButton) {

        reportButton.disabled =
            busy || !currentReport;
    }
}

function updateStep(selector, completed, active) {

    const element = $(selector);

    if (!element) return;

    element.classList.toggle(
        "completed",
        completed
    );

    element.classList.toggle(
        "active",
        active && !completed
    );
}


/* ==========================================
   ENVIO DA INVESTIGAÇÃO
========================================== */

async function submitInvestigation() {

    if (
        busy ||
        missionCompleted ||
        !currentMission ||
        !investigationData ||
        !investigationData.ready
    ) {
        return;
    }

    if (
        !selectedHypothesis ||
        !selectedDecision ||
        selectedEvidence.size !==
            investigationData.required_selection
    ) {

        investigationMessage(
            "Complete todas as etapas.",
            true
        );

        return;
    }

    let submissionError = null;
    await execute(async () => {

        investigationMessage(
            "Processando investigação..."
        );

        try {

            const response = await api(
                "/api/investigation/submit",
                "POST",
                {
                    mission_id: currentMission.id,
                    hypothesis: selectedHypothesis,
                    selected_evidence:
                        Array.from(selectedEvidence),
                    choice: selectedDecision
                }
            );

            currentReport = response.report;

            missionCompleted = true;

            currentMission.completed = true;

            currentMission.report = currentReport;

            applyPlayerStatus(response.status);

            updateIndicators();

            updateInvestigationState();

            updatePerformance();

            showResult(
                `Investigação concluída! ` +
                `${response.score}/100 pontos | ` +
                `Rank ${response.grade} | ` +
                `+${response.xp} XP`
            );

            renderReport(currentReport);

            hidden("#report-screen", false);

        } catch (error) {
            submissionError = error.message;
            showResult(error.message, true);
        }
    });
    if (submissionError) {
        investigationMessage(submissionError, true);
    }
}


/* Impede o envio pelo sistema antigo. */

registerDecision = function (choice) {

    if (
        busy ||
        missionCompleted ||
        !investigationData ||
        !investigationData.ready
    ) {
        return;
    }

    selectedDecision = choice;

    updateInvestigationControls();
};


/* ==========================================
   PAINEL DE DESEMPENHO
========================================== */

function updatePerformance() {
        if (!currentReport) {

        ["#threat-status", "#terminal-alert"].forEach(selector => {

            const element = $(selector);

            if (element) {

                element.classList.remove(
                    "success",
                    "warning",
                    "partial",
                    "failed",
                    "resolved"
                );
            }
        });
    }

    text(
        "#sidebar-score",
        currentReport
            ? currentReport.score
            : "—"
    );

    setGrade(
        "#sidebar-grade",
        currentReport
            ? currentReport.grade
            : null
    );

    const button = $("#open-current-report");

    if (button) {

        button.disabled =
            busy || !currentReport;
    }

    if (currentReport) {

        text(
            "#threat-status",
            currentReport.threat_status
        );

        applyThreatClass(
            "#threat-status",
            currentReport.choice
        );

        text(
            "#terminal-alert",
            currentReport.threat_status
        );

        applyThreatClass(
            "#terminal-alert",
            currentReport.choice
        );
    }

    hidden(
        "#view-terminal-report",
        !currentReport
    );
}

function applyThreatClass(selector, choice) {

    const element = $(selector);

    if (!element) return;

    element.classList.remove(
        "success",
        "warning",
        "partial",
        "failed",
        "resolved"
    );

    const classes = {
        investigate: "success",
        block: "partial",
        ignore: "failed"
    };

    if (classes[choice]) {

        element.classList.add(classes[choice]);
    }
}


/* ==========================================
   RELATÓRIO FINAL
========================================== */

function renderReport(report) {

    if (!report) return;

    displayedReport = report;
        const isGemini = report.feedback_source === "gemini";

    const aiSource = document.getElementById("report-ai-source");
    const aiModel = document.getElementById("report-ai-model");

    if (aiSource) {
        aiSource.textContent = isGemini
            ? "● FEEDBACK GERADO POR INTELIGÊNCIA ARTIFICIAL"
            : "◆ FEEDBACK GERADO PELO SISTEMA LOCAL";

        aiSource.classList.remove("online", "fallback");

        aiSource.classList.add(
            isGemini ? "online" : "fallback"
        );
    }

    if (aiModel) {
        aiModel.textContent = isGemini
            ? "MODELO: " + (report.ai_model || "Gemini")
            : "MODELO: MOTOR LOCAL";
    }

    text(
        "#report-code",
        `INCIDENTE #${report.code}`
    );

    setGrade("#report-grade", report.grade);

    text("#report-score", report.score);

    setProgress(
        "#report-score-bar",
        report.score
    );

    text(
        "#report-grade-label",
        gradeLabels[report.grade] || ""
    );

    text(
        "#report-threat-status",
        report.threat_status
    );

    applyThreatClass(
        "#report-threat-status",
        report.choice
    );

    text(
        "#report-mission",
        `#${report.code} — ${report.title}`
    );

    text(
        "#report-xp",
        `+${report.xp} XP`
    );

    text(
        "#report-evidence-count",
        `${report.evidence_count} / ${report.evidence_total}`
    );

    renderReportScore(
        "evidence",
        report.evidence_score,
        20
    );

    renderReportScore(
        "diagnosis",
        report.diagnosis_score,
        30
    );

    renderReportScore(
        "correlation",
        report.correlation_score,
        20
    );

    renderReportScore(
        "decision",
        report.decision_score,
        30
    );

    text(
        "#report-hypothesis",
        report.hypothesis_label
    );

    text(
        "#report-hypothesis-status",
        report.hypothesis_correct
            ? "✓ DIAGNÓSTICO CORRETO"
            : "✕ DIAGNÓSTICO INCORRETO"
    );

    const hypothesisStatus =
        $("#report-hypothesis-status");

    hypothesisStatus.classList.toggle(
        "correct",
        report.hypothesis_correct
    );

    hypothesisStatus.classList.toggle(
        "incorrect",
        !report.hypothesis_correct
    );

    text(
        "#report-correct-hypothesis",
        report.correct_hypothesis
    );

    text(
        "#report-explanation",
        report.explanation
    );

    text(
        "#report-decision",
        report.decision_label
    );

    text(
        "#report-decision-message",
        report.decision_message
    );

    text(
        "#report-feedback",
        report.feedback
    );

    text(
        "#report-created-at",
        `REGISTRADO EM (UTC): ${report.created_at || "—"}`
    );

    renderReportEvidence(report);

    const canAdvance =
        gameActive &&
        currentMission &&
        missionCompleted &&
        report.mission_id === currentMission.id;

    hidden("#report-next", !canAdvance);

    text(
        "#report-next",
        playerStatus &&
        report.mission_id >= playerStatus.total_missions
            ? "FINALIZAR CAMPANHA"
            : "PRÓXIMA MISSÃO ▶"
    );

    const content = $(
        "#report-screen .screen-content"
    );

    if (content) {
        content.scrollTop = 0;
    }
}

function renderReportScore(type, score, maximum) {

    text(
        `#report-${type}-score`,
        `${score} / ${maximum}`
    );

    setProgress(
        `#report-${type}-bar`,
        score / maximum * 100
    );
}


/* ==========================================
   CORRELAÇÃO NO RELATÓRIO
========================================== */

function renderReportEvidence(report) {

    const container = $("#report-evidence-list");

    container.replaceChildren();

    const selected = new Set(
        report.selected_evidence || []
    );

    const correct = new Set(
        report.correct_evidence || []
    );

    (report.evidences || []).forEach(item => {

        const wasSelected = selected.has(item.id);

        const wasCorrect = correct.has(item.id);

        const card = document.createElement("div");

        card.className = "report-evidence-item";

        let status;

        if (wasSelected && wasCorrect) {

            card.classList.add("correct");

            status = "✓ CORRELAÇÃO CORRETA";

        } else if (wasSelected && !wasCorrect) {

            card.classList.add("incorrect");

            status = "✕ SELEÇÃO INCORRETA";

        } else if (!wasSelected && wasCorrect) {

            card.classList.add("missed");

            status = "▲ EVIDÊNCIA RELEVANTE NÃO SELECIONADA";

        } else {

            status = "EVIDÊNCIA COMPLEMENTAR";
        }

        const title = document.createElement("strong");

        title.textContent = item.name;

        const description =
            document.createElement("span");

        description.textContent = item.description;

        const state = document.createElement("small");

        state.textContent = status;

        card.append(
            title,
            description,
            state
        );

        container.appendChild(card);
    });
}


/* ==========================================
   ABRIR E FECHAR RELATÓRIO
========================================== */

async function openReport(missionId) {

    if (busy || roomTransition) return;

    await execute(async () => {

        const report = await api(
            `/api/reports/${missionId}`
        );

        stopPlayer();

        resetKeys();

        closeDialogue();

        closeInventory();

        renderReport(report);

        hidden("#report-screen", false);
    });
}

function closeReport() {

    hidden("#report-screen", true);

    displayedReport = null;

    resetKeys();
}

function openCurrentReport() {

    if (!currentMission || !currentReport) return;

    openReport(currentMission.id);
}


/* ==========================================
   HISTÓRICO DE RELATÓRIOS
========================================== */

async function openReports() {

    if (busy || roomTransition) return;

    stopPlayer();

    resetKeys();

    hidden("#reports-screen", false);

    text(
        "#reports-message",
        "Carregando relatórios..."
    );

    const list = $("#reports-list");

    list.replaceChildren();

    try {

        const reports = await api("/api/reports");

        const count = reports.length;

        const average = count
            ? reports.reduce(
                (sum, report) =>
                    sum + Number(report.score),
                0
            ) / count
            : 0;

        const best = count
            ? Math.max(
                ...reports.map(
                    report => Number(report.score)
                )
            )
            : 0;

        text("#reports-count", count);

        text(
            "#reports-average",
            count ? average.toFixed(1) : "—"
        );

        text(
            "#reports-best",
            count ? best : "—"
        );

        reports.forEach(report => {

            const card =
                document.createElement("article");

            card.className = "report-card";

            const grade =
                document.createElement("div");

            grade.className =
                `report-card-grade grade-${report.grade.toLowerCase()}`;

            grade.textContent = report.grade;

            const info =
                document.createElement("div");

            info.className = "report-card-info";

            const title =
                document.createElement("h3");

            title.textContent = report.title;

            const score =
                document.createElement("p");

            score.textContent =
                `${report.score}/100 pontos | ` +
                `+${report.xp} XP`;

            const status =
                document.createElement("p");

            status.textContent =
                report.threat_status;

            const date =
                document.createElement("p");

            date.textContent =
                `${report.created_at} UTC`;

            info.append(
                title,
                score,
                status,
                date
            );

            const button =
                document.createElement("button");

            button.textContent = "VER RELATÓRIO";

            button.addEventListener("click", () => {

                openReport(report.mission_id);
            });

            card.append(grade, info, button);

            list.appendChild(card);
        });

        text(
            "#reports-message",
            count
                ? ""
                : "Nenhum relatório disponível. " +
                  "Conclua uma investigação."
        );

    } catch (error) {

        text(
            "#reports-message",
            error.message
        );
    }
}

function closeReports() {

    hidden("#reports-screen", true);

    resetKeys();
}


/* ==========================================
   DIÁLOGOS ATUALIZADOS DO CYBER
========================================== */

const originalTalkToRobot = talkToRobot;

talkToRobot = function () {

    if (!dialogueUI || !currentMission) return;

    if (missionCompleted && currentReport) {

        dialogues = [

            "Investigação concluída, analista!",

            `Sua pontuação foi ${currentReport.score} de 100.`,

            `Classificação: ${currentReport.grade}.`,

            currentReport.feedback,

            "Consulte seu relatório para revisar o desempenho."
        ];

    } else if (
        inventoryData &&
        inventoryData.ready &&
        !missionCompleted
    ) {

        dialogues = [

            "Todas as seis evidências foram coletadas.",

            "Acesse um dos terminais de investigação.",

            "Formule uma hipótese para o incidente.",

            "Selecione as três evidências mais relevantes.",

            "Escolha a resposta operacional adequada.",

            "Sua investigação será avaliada ao final."
        ];

    } else {

        originalTalkToRobot();

        return;
    }

    dialogueIndex = 0;

    dialogueOpen = true;

    stopPlayer();

    dialogueUI.container.setVisible(true);

    showDialogue();
};


/* ==========================================
   NOVOS EVENTOS
========================================== */

function initializeV070() {

    bind(
        "#submit-investigation",
        submitInvestigation
    );

    bind("#open-reports", openReports);

    bind("#close-reports", closeReports);

    bind("#close-report", closeReport);

    bind("#report-back", closeReport);

    bind(
        "#open-current-report",
        openCurrentReport
    );

    bind(
        "#view-terminal-report",
        openCurrentReport
    );

    bind("#report-next", async () => {

        if (
            busy ||
            !displayedReport ||
            !currentMission ||
            displayedReport.mission_id !==
                currentMission.id
        ) {
            return;
        }

        closeReport();

        closeReports();

        await nextMission();
    });

    document.addEventListener(
        "keydown",
        event => {

            if (event.key !== "Escape") return;

            if (screenIsVisible("#report-screen")) {

                event.preventDefault();

                event.stopImmediatePropagation();

                closeReport();

            } else if (
                screenIsVisible("#reports-screen")
            ) {

                event.preventDefault();

                event.stopImmediatePropagation();

                closeReports();
            }
        },
        true
    );

    [
        ["#report-screen", closeReport],
        ["#reports-screen", closeReports]
    ].forEach(([selector, callback]) => {

        const element = $(selector);

        if (!element) return;

        element.addEventListener(
            "click",
            event => {

                if (event.target === element) {

                    callback();
                }
            }
        );
    });

    hidden("#report-screen", true);

    hidden("#reports-screen", true);

    hidden("#investigation-panel", true);

    updateInvestigationControls();

    console.log(
        "CYBER DEFENSE AI V0.7.0 — " +
        "Sistema de investigação inicializado."
    );
}

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeV070,
        { once: true }
    );

} else {

    queueMicrotask(initializeV070);
}

/* ==========================================
   FIM DA ATUALIZAÇÃO V0.7.0
========================================== */
/* ==========================================
   CYBER DEFENSE AI - V0.8.0
   ARTIFICIAL INTELLIGENCE UPDATE
========================================== */

const CYBER_AI_MODEL = "gemini-3.5-flash-lite";

let aiProcessing = false;

const previousSubmitInvestigationV080 = submitInvestigation;
const previousRenderReportV080 = renderReport;
const previousUpdatePerformanceV080 = updatePerformance;
const previousCloseTerminalV080 = closeTerminal;


/* ==========================================
   STATUS DA INTELIGÊNCIA ARTIFICIAL
========================================== */

function setCyberAIStatus(message, state = "idle") {

    const element = $("#cyber-ai-status");

    if (!element) return;

    element.textContent = message;

    element.classList.remove(
        "idle",
        "online",
        "processing",
        "fallback"
    );

    element.classList.add(state);
}


/* ==========================================
   PROCESSAMENTO DA IA
========================================== */

function setAIProcessing(value) {

    aiProcessing = value;

    hidden("#ai-processing", !value);

    const button = $("#submit-investigation");

    if (button) {

        button.textContent = value
            ? "◆ CYBER ANALISANDO..."
            : "◆ CONCLUIR INVESTIGAÇÃO";

        if (value) {
            button.disabled = true;
        }
    }

    if (value) {

        setCyberAIStatus(
            "◆ PROCESSANDO INVESTIGAÇÃO",
            "processing"
        );

        text(
            "#ai-processing-message",
            "Analisando seu diagnóstico, evidências e resposta operacional."
        );

        text(
            "#bot-message",
            "Estou analisando os resultados da sua investigação."
        );

    } else {

        updateCyberAIStatus();
    }
}


/* ==========================================
   IDENTIFICAÇÃO DA ORIGEM DO FEEDBACK
========================================== */

function updateCyberAIStatus() {

    if (aiProcessing) return;

    if (!currentReport) {

        setCyberAIStatus(
            "◆ AGUARDANDO INVESTIGAÇÃO",
            "idle"
        );

        text(
            "#cyber-ai-model",
            CYBER_AI_MODEL.toUpperCase()
        );

        return;
    }

    const generatedByAI =
        currentReport.feedback_source === "gemini";

    if (generatedByAI) {

        setCyberAIStatus(
            "● FEEDBACK GERADO POR IA",
            "online"
        );

        text(
            "#cyber-ai-model",
            (currentReport.ai_model || CYBER_AI_MODEL)
                .toUpperCase()
        );

    } else {

        setCyberAIStatus(
            "◆ FEEDBACK LOCAL",
            "fallback"
        );

        text(
            "#cyber-ai-model",
            "MOTOR LOCAL"
        );
    }
}


/* ==========================================
   ENVIO DA INVESTIGAÇÃO
========================================== */

submitInvestigation = async function () {

    if (
        busy ||
        aiProcessing ||
        missionCompleted ||
        !currentMission ||
        !investigationData ||
        !investigationData.ready
    ) {
        return;
    }

    if (
        !selectedHypothesis ||
        !selectedDecision ||
        selectedEvidence.size !==
            investigationData.required_selection
    ) {

        investigationMessage(
            "Complete todas as etapas.",
            true
        );

        return;
    }

    setAIProcessing(true);

    try {

        const processingPanel = $("#ai-processing");

        if (processingPanel) {

            processingPanel.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });
        }

        await previousSubmitInvestigationV080();

        if (currentReport) {

            if (
                currentReport.feedback_source === "gemini"
            ) {

                text(
                    "#bot-message",
                    "Análise inteligente concluída! Consulte seu relatório."
                );

            } else {

                text(
                    "#bot-message",
                    "Investigação concluída com feedback local."
                );
            }
        }

    } catch (error) {

        showError(error);

    } finally {

        const errorElement = $("#investigation-message");
        const previousError = errorElement?.classList.contains("error")
            ? errorElement.textContent : null;
        setAIProcessing(false);
        updateInvestigationControls();
        if (previousError) investigationMessage(previousError, true);
    }
};


/* ==========================================
   RELATÓRIO COM INTELIGÊNCIA ARTIFICIAL
========================================== */

renderReport = function (report) {

    if (!report) return;

    previousRenderReportV080(report);

    const generatedByAI =
        report.feedback_source === "gemini";

    const sourceElement = $("#report-ai-source");

    if (sourceElement) {

        sourceElement.classList.remove(
            "online",
            "fallback"
        );

        if (generatedByAI) {

            sourceElement.textContent =
                "● FEEDBACK GERADO POR INTELIGÊNCIA ARTIFICIAL";

            sourceElement.classList.add("online");

        } else {

            sourceElement.textContent =
                "◆ FEEDBACK GERADO PELO SISTEMA LOCAL";

            sourceElement.classList.add("fallback");
        }
    }

    text(
        "#report-ai-model",
        generatedByAI
            ? `MODELO: ${report.ai_model || CYBER_AI_MODEL}`
            : "MODELO: MOTOR LOCAL"
    );

    text(
        "#report-feedback",
        report.feedback ||
        "Feedback não disponível."
    );

    updateCyberAIStatus();
};


/* ==========================================
   ATUALIZAÇÃO DO PAINEL
========================================== */

updatePerformance = function () {

    previousUpdatePerformanceV080();

    updateCyberAIStatus();
};


/* ==========================================
   PROTEÇÃO DURANTE O PROCESSAMENTO
========================================== */

closeTerminal = function () {

    if (aiProcessing) return;

    previousCloseTerminalV080();
};


/* ==========================================
   INICIALIZAÇÃO V0.8.0
========================================== */

function initializeV080() {

    const submitButton = $("#submit-investigation");

    if (submitButton) {

        submitButton.removeEventListener(
            "click",
            previousSubmitInvestigationV080
        );

        submitButton.removeEventListener(
            "click",
            submitInvestigation
        );

        submitButton.addEventListener(
            "click",
            submitInvestigation
        );
    }

    hidden("#ai-processing", true);

    updateCyberAIStatus();

    console.log(
        "CYBER DEFENSE AI V0.8.0 — " +
        "Artificial Intelligence Update"
    );

    console.log(
        "CYBER AI MODEL: " + CYBER_AI_MODEL
    );
}

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeV080,
        { once: true }
    );

} else {

    queueMicrotask(initializeV080);
}


/* ==========================================
   FIM DA ATUALIZAÇÃO V0.8.0
========================================== */

// ======================================================
// CYBER DEFENSE AI
// V0.9.0 - EXPERIENCE UPDATE
// SOUND EFFECTS INTEGRATION
// ======================================================

(function initializeSoundEffectsV090() {

    "use strict";

    if (window.cyberSoundEffectsInitialized) return;

    if (!window.CyberAudio) {
        console.warn("CYBER AUDIO: motor indisponível.");
        return;
    }

    window.cyberSoundEffectsInitialized = true;

    // Reprodução segura de áudio

    function playSound(name) {

        try {

            window.CyberAudio.play(name).catch(error => {
                console.warn("CYBER AUDIO:", error);
            });

        } catch (error) {

            console.warn("CYBER AUDIO:", error);

        }
    }

    // Sons dos botões e menus

    document.addEventListener("click", function (event) {

        if (!(event.target instanceof Element)) return;

        const button = event.target.closest("button");

        if (button && !button.disabled) {
            playSound("click");
        }

    }, true);

    // Integração com a API do jogo

    const originalApi = api;

    api = async function (url, method = "GET", data = null) {

        const previousCount =
            Number(inventoryData?.collected || 0);

        let response;

        try {

            response = await originalApi(url, method, data);

        } catch (error) {

            if (method === "POST") {
                playSound("error");
            }

            throw error;
        }

        if (method === "POST") {

            // Coleta de evidências

            if (url === "/api/evidence/collect") {

                const newCount =
                    Number(response.inventory?.collected || 0);

                if (newCount > previousCount) {

                    playSound("collect");

                }
            }

            // Conclusão da investigação

            if (
                url === "/api/investigation/submit" ||
                url === "/api/decision"
            ) {

                if (response.report) {

                    const score = Number(response.report.score);

                    if (score >= 70) {

                        playSound("success");

                    } else {

                        playSound("warning");

                    }
                }
            }
        }

        return response;
    };

    // Abertura do terminal SOC

    const originalOpenTerminal = openTerminal;

    openTerminal = function (...args) {

        const wasOpen = terminalOpen;

        const result =
            originalOpenTerminal.apply(this, args);

        if (!wasOpen && terminalOpen) {

            playSound("terminal");

        }

        return result;
    };

    // Interação com o assistente CYBER

    const originalTalkToRobot = talkToRobot;

    talkToRobot = function (...args) {

        const wasOpen = dialogueOpen;

        const result =
            originalTalkToRobot.apply(this, args);

        if (!wasOpen && dialogueOpen) {

            playSound("dialogue");

        }

        return result;
    };

    // Transição entre ambientes

    const originalChangeRoom = changeRoom;

    changeRoom = function (...args) {

        const wasTransitioning = roomTransition;

        const result =
            originalChangeRoom.apply(this, args);

        if (!wasTransitioning && roomTransition) {

            playSound("transition");

        }

        return result;
    };

    console.log(
        "CYBER DEFENSE AI V0.9.0 - SOUND EFFECTS ACTIVE"
    );

})();

// ======================================================
// CYBER DEFENSE AI
// V0.9.0 - VISUAL EFFECTS ENGINE
// ======================================================

(function initializeVisualEffectsV090() {

    "use strict";

    if (window.cyberVisualEffectsInitialized) return;

    window.cyberVisualEffectsInitialized = true;

    function effectsEnabled() {

        return !window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

    }

    // Onda de energia

    function createEnergyPulse(scene, x, y, color) {

        if (!scene || !effectsEnabled()) return;

        const ring = scene.add.circle(
            x,
            y,
            12,
            color,
            0
        );

        ring.setStrokeStyle(2, color, 0.9);
        ring.setDepth(18);

        scene.tweens.add({

            targets: ring,

            scaleX: 4,
            scaleY: 4,

            alpha: 0,

            duration: 650,

            ease: "Cubic.Out",

            onComplete: () => {
                ring.destroy();
            }

        });

    }

    // Partículas digitais de coleta

    function createEvidenceParticles(scene, x, y) {

        if (!scene || !effectsEnabled()) return;

        for (let i = 0; i < 12; i++) {

            const angle =
                (Math.PI * 2 / 12) * i;

            const distance =
                Phaser.Math.Between(25, 55);

            const particle = scene.add.rectangle(

                x,
                y,
                5,
                5,

                i % 2 === 0
                    ? 0xfacc15
                    : 0x46e5f5

            );

            particle.setDepth(20);

            scene.tweens.add({

                targets: particle,

                x: x + Math.cos(angle) * distance,

                y: y + Math.sin(angle) * distance,

                alpha: 0,

                scaleX: 0,
                scaleY: 0,

                angle: 180,

                duration: 600,

                ease: "Cubic.Out",

                onComplete: () => {
                    particle.destroy();
                }

            });

        }

        createEnergyPulse(
            scene,
            x,
            y,
            0xfacc15
        );

    }

    // Texto flutuante de confirmação

    function createFloatingText(scene, x, y, message) {

        if (!scene || !effectsEnabled()) return;

        const label = scene.add.text(

            x,
            y - 15,

            message,

            {
                fontFamily: "monospace",
                fontSize: "12px",
                fontStyle: "bold",
                color: "#55e6a5",
                stroke: "#07101d",
                strokeThickness: 4
            }

        );

        label.setOrigin(0.5);
        label.setDepth(25);

        scene.tweens.add({

            targets: label,

            y: y - 65,

            alpha: 0,

            duration: 1300,

            ease: "Cubic.Out",

            onComplete: () => {
                label.destroy();
            }

        });

    }

    // Integração com a coleta de evidências

    const originalCollectEvidenceV090 =
        collectEvidence;

    collectEvidence = async function (marker) {

        const previousCount =
            Number(inventoryData?.collected || 0);

        const missionId = currentMission?.id;

        const room = currentRoom;

        const scene = sceneRef;

        const x = marker?.x;
        const y = marker?.y;

        const result =
            await originalCollectEvidenceV090.apply(
                this,
                arguments
            );

        const newCount =
            Number(inventoryData?.collected || 0);

        if (

            newCount > previousCount &&
            currentMission?.id === missionId &&
            currentRoom === room &&
            sceneRef === scene &&
            gameActive &&
            Number.isFinite(x) &&
            Number.isFinite(y)

        ) {

            try {

                createEvidenceParticles(
                    scene,
                    x,
                    y
                );

                createFloatingText(
                    scene,
                    x,
                    y,
                    "+1 EVIDÊNCIA"
                );

            } catch (error) {

                console.warn(
                    "CYBER VISUAL EFFECTS:",
                    error
                );

            }

        }

        return result;

    };

    // Efeito de entrada nos ambientes

    const originalBuildRoomV090 = buildRoom;

    buildRoom = function (...args) {

        const result =
            originalBuildRoomV090.apply(
                this,
                args
            );

        if (sceneRef && player) {

            try {

                createEnergyPulse(

                    sceneRef,

                    player.x,
                    player.y,

                    0x46e5f5

                );

            } catch (error) {

                console.warn(
                    "CYBER ROOM EFFECT:",
                    error
                );

            }

        }

        return result;

    };

    console.log(
        "CYBER DEFENSE AI V0.9.0 - VISUAL EFFECTS ACTIVE"
    );

})();

// V1.0.0 - revisão de estabilidade do front-end
console.log("CYBER DEFENSE AI V1.0.0 - FRONT-END READY");

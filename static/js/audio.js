
// ======================================================
// CYBER DEFENSE AI - V0.9.0 EXPERIENCE UPDATE
// AUDIO ENGINE + SOUNDTRACK + AUDIO SETTINGS
// ======================================================

window.CyberAudio = (() => {
    "use strict";

    let audioContext = null;
    let masterGain = null;
    let volume = 0.45;
    let muted = false;

    let musicTimer = null;
    let musicStep = 0;
    let musicWanted = false;
    let musicStarting = false;

    const musicNodes = new Set();

    const MUSIC_BPM = 96;
    const MUSIC_INTERVAL = 60000 / MUSIC_BPM / 2;

    // Inicializacao do motor de audio

    async function unlock() {
        try {
            if (!audioContext) {

                const AudioContext = window.AudioContext ||
                    window.webkitAudioContext;

                if (!AudioContext) return false;

                audioContext = new AudioContext();

                masterGain = audioContext.createGain();

                masterGain.gain.value = muted ? 0 : volume;

                masterGain.connect(audioContext.destination);
            }

            if (audioContext.state !== "running") {
                await audioContext.resume();
            }

            return audioContext.state === "running";

        } catch (error) {

            console.warn("CYBER AUDIO:", error);

            return false;
        }
    }

    // Controle de volume

    function updateVolume() {

        if (!audioContext || !masterGain) return;

        const now = audioContext.currentTime;

        masterGain.gain.cancelScheduledValues(now);

        masterGain.gain.setTargetAtTime(
            muted ? 0 : volume,
            now,
            0.03
        );
    }

    function updateMusicPlayback() {

        if (muted || volume === 0 || document.hidden) {

            pauseMusic();

        } else if (musicWanted) {

            void startMusic();

        }
    }

    function setVolume(value) {

        const number = Number(value);

        if (!Number.isFinite(number)) return;

        volume = Math.max(0, Math.min(1, number));

        updateVolume();
        updateMusicPlayback();
    }

    function setMuted(value) {

        muted = Boolean(value);

        updateVolume();
        updateMusicPlayback();

        return muted;
    }

    function toggleMute() {

        return setMuted(!muted);
    }

    function getSettings() {

        return { volume, muted };
    }

    // Sintetizador digital

    function tone(
        frequency,
        duration = 0.12,
        type = "sine",
        gainValue = 0.15,
        delay = 0,
        endFrequency = null,
        isMusic = false
    ) {

        if (
            !audioContext ||
            !masterGain ||
            audioContext.state !== "running"
        ) return;

        const oscillator = audioContext.createOscillator();

        const gain = audioContext.createGain();

        const start = audioContext.currentTime + delay;

        const end = start + duration;

        oscillator.type = type;

        oscillator.frequency.setValueAtTime(
            frequency,
            start
        );

        if (endFrequency !== null) {

            oscillator.frequency.exponentialRampToValueAtTime(
                endFrequency,
                end
            );
        }

        gain.gain.setValueAtTime(0.001, start);

        gain.gain.exponentialRampToValueAtTime(
            gainValue,
            start + 0.01
        );

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            end
        );

        oscillator.connect(gain);

        gain.connect(masterGain);

        if (isMusic) {

            musicNodes.add(oscillator);

        }

        oscillator.onended = () => {

            musicNodes.delete(oscillator);

            oscillator.disconnect();

            gain.disconnect();
        };

        oscillator.start(start);

        oscillator.stop(end + 0.02);
    }

    // ==================================================
    // EFEITOS SONOROS ORIGINAIS
    // ==================================================

    const effects = {

        click() {

            tone(620, 0.06, "sine", 0.12);

        },

        collect() {

            tone(440, 0.10, "triangle", 0.15);

            tone(660, 0.12, "triangle", 0.15, 0.08);

            tone(880, 0.18, "sine", 0.18, 0.16);

        },

        terminal() {

            tone(180, 0.15, "triangle", 0.12);

            tone(420, 0.10, "sine", 0.13, 0.10);

            tone(760, 0.15, "sine", 0.14, 0.20);

        },

        dialogue() {

            tone(380, 0.08, "triangle", 0.10);

            tone(490, 0.06, "sine", 0.08, 0.06);

        },

        transition() {

            tone(180, 0.35, "triangle", 0.15, 0, 750);

        },

        success() {

            tone(523.25, 0.20, "triangle", 0.15);

            tone(659.25, 0.20, "triangle", 0.15, 0.15);

            tone(783.99, 0.20, "triangle", 0.15, 0.30);

            tone(1046.50, 0.40, "sine", 0.20, 0.45);

        },

        warning() {

            tone(330, 0.15, "triangle", 0.15);

            tone(220, 0.25, "triangle", 0.15, 0.18);

        },

        error() {

            tone(220, 0.18, "triangle", 0.18);

            tone(110, 0.30, "triangle", 0.15, 0.15);

        },

        notification() {

            tone(740, 0.10, "sine", 0.12);

            tone(990, 0.18, "sine", 0.15, 0.10);

        },

        levelup() {

            tone(261.63, 0.15, "triangle", 0.15);

            tone(392.00, 0.15, "triangle", 0.15, 0.12);

            tone(523.25, 0.15, "triangle", 0.15, 0.24);

            tone(659.25, 0.15, "triangle", 0.15, 0.36);

            tone(1046.50, 0.40, "sine", 0.20, 0.48);

        }
    };

    // Reproducao segura dos efeitos

    async function play(name) {

        if (
            muted ||
            volume === 0 ||
            document.hidden ||
            !Object.prototype.hasOwnProperty.call(
                effects,
                name
            )
        ) {

            return false;

        }

        try {

            const ready = await unlock();

            if (
                !ready ||
                muted ||
                volume === 0 ||
                document.hidden
            ) {

                return false;

            }

            effects[name]();

            return true;

        } catch (error) {

            console.warn(
                "CYBER SOUND EFFECT:",
                error
            );

            return false;

        }
    }

    // ==================================================
    // TRILHA SONORA CYBERPUNK ORIGINAL
    // ==================================================

    const bassSequence = [

        40, null, 40, 47, null, 40, 43, null,

        36, null, 36, 43, null, 36, 47, null,

        43, null, 43, 50, null, 43, 47, null,

        38, null, 38, 45, null, 38, 42, null

    ];

    const melodySequence = [

        64, null, 67, null, 71, null, 66, null,

        64, null, 60, null, 67, null, 71, null,

        74, null, 71, null, 67, null, 69, null,

        66, null, 69, null, 62, null, 71, null

    ];

    const chordSequence = [

        [52, 55, 59],

        [48, 52, 55],

        [55, 59, 62],

        [50, 54, 57]

    ];

    function midiToFrequency(note) {

        return 440 * Math.pow(
            2,
            (note - 69) / 12
        );
    }

    function musicTone(
        frequency,
        duration,
        type,
        gain,
        delay = 0,
        end = null
    ) {

        tone(
            frequency,
            duration,
            type,
            gain,
            delay,
            end,
            true
        );
    }

    function playMusicStep() {

        if (
            !audioContext ||
            audioContext.state !== "running" ||
            document.hidden ||
            muted ||
            volume === 0 ||
            !musicWanted
        ) {

            return;

        }

        const step = musicStep % bassSequence.length;

        const bass = bassSequence[step];

        const melody = melodySequence[step];

        // Baixo eletronico

        if (bass !== null) {

            musicTone(
                midiToFrequency(bass),
                0.28,
                "triangle",
                0.065
            );
        }

        // Melodia futurista

        if (melody !== null) {

            musicTone(
                midiToFrequency(melody),
                0.22,
                "sine",
                0.035
            );

            musicTone(
                midiToFrequency(melody),
                0.20,
                "sine",
                0.012,
                0.18
            );
        }

        // Atmosfera harmonica

        if (step % 8 === 0) {

            const chord =
                chordSequence[Math.floor(step / 8)];

            chord.forEach(note => {

                musicTone(
                    midiToFrequency(note),
                    2.3,
                    "sine",
                    0.018
                );

            });
        }

        // Pulsacao eletronica

        if (step % 4 === 0) {

            musicTone(
                100,
                0.12,
                "sine",
                0.055,
                0,
                45
            );
        }

        musicStep =
            (musicStep + 1) % bassSequence.length;
    }

    // ==================================================
    // GERENCIAMENTO OTIMIZADO DA TRILHA
    // ==================================================

    async function startMusic() {

        musicWanted = true;

        if (
            musicTimer !== null ||
            musicStarting ||
            document.hidden ||
            muted ||
            volume === 0
        ) {

            return;

        }

        musicStarting = true;

        try {

            const ready = await unlock();

            if (
                !ready ||
                !musicWanted ||
                document.hidden ||
                muted ||
                volume === 0
            ) {

                return;

            }

            playMusicStep();

            musicTimer = setInterval(
                playMusicStep,
                MUSIC_INTERVAL
            );

        } catch (error) {

            console.warn(
                "CYBER MUSIC ENGINE:",
                error
            );

            pauseMusic();

        } finally {

            musicStarting = false;

        }
    }

    function pauseMusic() {

        if (musicTimer !== null) {

            clearInterval(musicTimer);

            musicTimer = null;

        }

        // Interrompe tambem as notas da trilha
        // que ja foram agendadas.

        for (const oscillator of musicNodes) {

            try {

                oscillator.stop();

            } catch (_) {}

        }

        musicNodes.clear();
    }

    function stopMusic() {

        musicWanted = false;

        pauseMusic();

        musicStep = 0;
    }

    // ==================================================
    // INICIALIZACAO DO AUDIO
    // ==================================================

    async function initializeAudio() {

        musicWanted = true;

        if (muted || volume === 0) return;

        const ready = await unlock();

        if (!ready) return;

        document.removeEventListener(
            "pointerdown",
            initializeAudio
        );

        document.removeEventListener(
            "keydown",
            initializeAudio
        );

        document.removeEventListener(
            "click",
            initializeAudio
        );

        if (musicWanted) {

            void startMusic();

        }
    }

    document.addEventListener(
        "pointerdown",
        initializeAudio
    );

    document.addEventListener(
        "keydown",
        initializeAudio
    );

    document.addEventListener(
        "click",
        initializeAudio
    );

    // Pausa a trilha quando a aba fica oculta.

    document.addEventListener(
        "visibilitychange",
        updateMusicPlayback
    );

    console.log(
        "CYBER AUDIO ENGINE V0.9.0 - LOADED"
    );

    console.log(
        "CYBER ORIGINAL SOUNDTRACK - LOADED"
    );

    // Interface publica do motor de audio

    return {

        unlock,

        play,

        setVolume,

        setMuted,

        toggleMute,

        getSettings,

        startMusic,

        stopMusic

    };

})();

// ======================================================
// CYBER DEFENSE AI
// V0.9.0 - AUDIO SETTINGS
// ======================================================

(function initializeAudioControls() {

    "use strict";

    const audio = window.CyberAudio;

    const panel =
        document.getElementById("cyber-audio-controls");

    const slider =
        document.getElementById("cyber-volume");

    const volumeValue =
        document.getElementById("cyber-volume-value");

    const muteButton =
        document.getElementById("cyber-mute");

    const status =
        document.getElementById("cyber-audio-status");

    if (
        !audio ||
        !panel ||
        !slider ||
        !volumeValue ||
        !muteButton ||
        !status
    ) {

        return;

    }

    const STORAGE_KEY = "cyber_audio_settings";

    // ==================================================
    // RECUPERACAO DAS PREFERENCIAS
    // ==================================================

    try {

        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        );

        if (saved && typeof saved === "object") {

            if (typeof saved.volume === "number") {

                audio.setVolume(saved.volume);

            }

            if (typeof saved.muted === "boolean") {

                audio.setMuted(saved.muted);

            }
        }

    } catch (error) {

        console.warn(
            "CYBER AUDIO SETTINGS:",
            error
        );

    }

    // Salva as preferencias do jogador.

    function saveSettings() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(audio.getSettings())
            );

        } catch (error) {

            console.warn(
                "CYBER AUDIO STORAGE:",
                error
            );

        }
    }

    // ==================================================
    // ATUALIZACAO DA INTERFACE
    // ==================================================

    function updateInterface() {

        const settings = audio.getSettings();

        const percentage =
            Math.round(settings.volume * 100);

        slider.value = percentage;

        volumeValue.textContent =
            `${percentage}%`;

        muteButton.textContent = settings.muted
            ? "REATIVAR ÁUDIO"
            : "SILENCIAR ÁUDIO";

        muteButton.setAttribute(
            "aria-pressed",
            String(settings.muted)
        );

        status.textContent = settings.muted
            ? "◆ AUDIO MUTED"
            : settings.volume === 0
                ? "◆ VOLUME 0%"
                : "● AUDIO SYSTEM ONLINE";

        panel.classList.toggle(
            "muted",
            settings.muted || settings.volume === 0
        );
    }

    // Controle de volume

    slider.addEventListener("input", () => {

        audio.setVolume(
            Number(slider.value) / 100
        );

        updateInterface();

        saveSettings();

    });

    // Silenciar ou reativar

    muteButton.addEventListener("click", () => {

        audio.toggleMute();

        updateInterface();

        saveSettings();

    });

    // Evita interferencia nos controles do jogo.

    ["keydown", "keyup"].forEach(eventName => {

        panel.addEventListener(eventName, event => {

            event.stopPropagation();

            if (event.key === "Escape") {

                panel.open = false;

            }

        });

    });

    updateInterface();

    console.log(
        "CYBER AUDIO SETTINGS V0.9.0 - ACTIVE"
    );

})();


// CYBER DEFENSE AI - V1.0.0 RC.1
// Motor de áudio, trilha sonora e configurações

window.CyberAudio = (() => {
    "use strict";

    let audioContext = null;
    let masterGain = null;
    let resumeTask = null;
    let volume = 0.45;
    let muted = false;
    let activated = false;
    let pageHidden = false;
    let musicWanted = true;
    let musicStarting = false;
    let musicTimer = null;
    let musicStep = 0;

    const voices = new Map();
    const MAX_VOICES = 64;
    const MUSIC_BPM = 96;
    const MUSIC_INTERVAL = 60000 / MUSIC_BPM / 2;

    function audible() {
        return !muted && volume > 0 && !document.hidden && !pageHidden;
    }

    function cleanup(oscillator) {
        const voice = voices.get(oscillator);
        if (!voice) return;

        voices.delete(oscillator);
        oscillator.onended = null;

        try { oscillator.disconnect(); } catch (_) {}
        try { voice.gain.disconnect(); } catch (_) {}
    }

    function stopVoices(onlyMusic = false) {
        for (const [oscillator, voice] of voices) {
            if (onlyMusic && !voice.music) continue;

            try { oscillator.stop(); } catch (_) {}

            cleanup(oscillator);
        }
    }

    function pauseMusic() {
        if (musicTimer !== null) {
            clearInterval(musicTimer);
            musicTimer = null;
        }

        stopVoices(true);
    }

    function stopMusic() {
        musicWanted = false;
        pauseMusic();
        musicStep = 0;
    }

    // ==================================================
    // INICIALIZAÇÃO SEGURA
    // ==================================================

    async function unlock() {
        if (!audible()) return false;

        activated = true;

        try {
            if (!audioContext || audioContext.state === "closed") {
                pauseMusic();
                stopVoices();

                const AudioContext = window.AudioContext ||
                    window.webkitAudioContext;

                if (!AudioContext) return false;

                const context = new AudioContext();
                const gain = context.createGain();

                gain.gain.value = muted ? 0 : volume;
                gain.connect(context.destination);

                audioContext = context;
                masterGain = gain;
                resumeTask = null;

                context.addEventListener("statechange", () => {
                    if (audioContext !== context) return;

                    if (context.state !== "running") {
                        pauseMusic();
                        stopVoices();
                    } else {
                        updateMusicPlayback();
                    }
                });
            }

            const context = audioContext;

            if (context.state === "running") return true;

            if (!resumeTask) {
                let timeout;

                const task = Promise.race([
                    context.resume().then(
                        () => context.state === "running"
                    ),
                    new Promise(resolve => {
                        timeout = setTimeout(
                            () => resolve(false), 1500
                        );
                    })
                ]).catch(() => false).finally(() => {
                    clearTimeout(timeout);

                    if (resumeTask === task) {
                        resumeTask = null;
                    }
                });

                resumeTask = task;
            }

            const ready = await resumeTask;

            return ready &&
                audioContext === context &&
                context.state === "running";

        } catch (error) {
            console.warn("CYBER AUDIO:", error);
            return false;
        }
    }

    // ==================================================
    // CONTROLE DE VOLUME
    // ==================================================

    function updateVolume() {
        if (
            !audioContext ||
            !masterGain ||
            audioContext.state === "closed"
        ) return;

        const now = audioContext.currentTime;

        masterGain.gain.cancelScheduledValues(now);

        masterGain.gain.setTargetAtTime(
            muted ? 0 : volume,
            now,
            0.03
        );
    }

    function updateMusicPlayback() {
        if (!audible()) {
            pauseMusic();
            stopVoices();
        } else if (activated && musicWanted) {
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

    // ==================================================
    // SINTETIZADOR DIGITAL
    // ==================================================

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
            !audible() ||
            !audioContext ||
            !masterGain ||
            audioContext.state !== "running" ||
            voices.size >= MAX_VOICES
        ) return;

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        voices.set(oscillator, {
            gain,
            music: isMusic
        });

        try {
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

            oscillator.onended = () => cleanup(oscillator);

            oscillator.start(start);
            oscillator.stop(end + 0.02);

        } catch (error) {
            try { oscillator.stop(); } catch (_) {}

            cleanup(oscillator);

            throw error;
        }
    }

    // ==================================================
    // DEZ EFEITOS SONOROS ORIGINAIS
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
            tone(392, 0.15, "triangle", 0.15, 0.12);
            tone(523.25, 0.15, "triangle", 0.15, 0.24);
            tone(659.25, 0.15, "triangle", 0.15, 0.36);
            tone(1046.50, 0.40, "sine", 0.20, 0.48);
        }
    };

    async function play(name) {
        if (
            !audible() ||
            !Object.prototype.hasOwnProperty.call(effects, name)
        ) return false;

        try {
            if (
                !(await unlock()) ||
                !audible() ||
                voices.size >= MAX_VOICES
            ) return false;

            effects[name]();

            return true;

        } catch (error) {
            console.warn("CYBER SOUND EFFECT:", error);
            return false;
        }
    }

    // ==================================================
    // TRILHA SONORA CYBERPUNK ORIGINAL - 96 BPM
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
        return 440 * Math.pow(2, (note - 69) / 12);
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
            !audible() ||
            !musicWanted ||
            !audioContext ||
            audioContext.state !== "running"
        ) {
            pauseMusic();
            return;
        }

        const step = musicStep % bassSequence.length;
        const bass = bassSequence[step];
        const melody = melodySequence[step];

        if (bass !== null) {
            musicTone(
                midiToFrequency(bass),
                0.28,
                "triangle",
                0.065
            );
        }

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

        if (step % 8 === 0) {
            chordSequence[Math.floor(step / 8)].forEach(note => {
                musicTone(
                    midiToFrequency(note),
                    2.3,
                    "sine",
                    0.018
                );
            });
        }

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

        musicStep = (musicStep + 1) % bassSequence.length;
    }

    // ==================================================
    // GERENCIAMENTO DA REPRODUÇÃO
    // ==================================================

    async function startMusic() {
        musicWanted = true;

        if (
            musicTimer !== null ||
            musicStarting ||
            !audible()
        ) return;

        musicStarting = true;

        try {
            if (
                !(await unlock()) ||
                !musicWanted ||
                !audible()
            ) return;

            playMusicStep();

            if (audioContext.state !== "running") return;

            musicTimer = setInterval(() => {
                try {
                    playMusicStep();

                } catch (error) {
                    pauseMusic();

                    console.warn(
                        "CYBER MUSIC ENGINE:",
                        error
                    );
                }

            }, MUSIC_INTERVAL);

        } catch (error) {
            pauseMusic();

            console.warn(
                "CYBER MUSIC ENGINE:",
                error
            );

        } finally {
            musicStarting = false;
        }
    }

    // ==================================================
    // EVENTOS DO NAVEGADOR
    // ==================================================

    function initializeAudio() {
        activated = true;
        updateMusicPlayback();
    }

    ["pointerdown", "keydown", "click"].forEach(name => {
        document.addEventListener(name, initializeAudio);
    });

    document.addEventListener(
        "visibilitychange",
        updateMusicPlayback
    );

    window.addEventListener("pagehide", () => {
        pageHidden = true;
        pauseMusic();
        stopVoices();
    });

    window.addEventListener("pageshow", () => {
        pageHidden = false;
        updateMusicPlayback();
    });

    console.log(
        "CYBER AUDIO ENGINE V1.0.0 RC.1 - LOADED"
    );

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
// PAINEL DE CONFIGURAÇÕES DE ÁUDIO
// ======================================================

(function () {

    "use strict";

    function initializeAudioControls() {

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
        ) return;

        const STORAGE_KEY = "cyber_audio_settings";

        // Recuperação das preferências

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

        // Armazenamento das preferências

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

        // Atualização da interface

        function updateInterface() {

            const settings = audio.getSettings();

            const percentage = Math.round(
                settings.volume * 100
            );

            slider.value = percentage;

            volumeValue.textContent = `${percentage}%`;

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

        slider.addEventListener("input", () => {

            audio.setVolume(
                Number(slider.value) / 100
            );

            updateInterface();
            saveSettings();

        });

        muteButton.addEventListener("click", () => {

            audio.toggleMute();

            updateInterface();
            saveSettings();

        });

        // Proteção dos controles do jogo

        ["keydown", "keyup"].forEach(name => {

            panel.addEventListener(name, event => {

                event.stopPropagation();

                if (event.key === "Escape") {
                    panel.open = false;
                }

            });

        });

        updateInterface();

        console.log(
            "CYBER AUDIO SETTINGS V1.0.0 RC.1 - ACTIVE"
        );
    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initializeAudioControls,
            { once: true }
        );

    } else {

        initializeAudioControls();

    }

})();

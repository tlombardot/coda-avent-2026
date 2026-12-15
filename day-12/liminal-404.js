(() => {
    "use strict";

    const STORAGE_KEY = "liminal404_endings_v4";

    const ROOM_LABELS = {
        bureau_427: "POSTE 427 — ACCUEIL",
        couloir_deux_portes: "COULOIR CENTRAL — SECTEUR 404",
        placard_balais: "PLACARD D'ENTRETIEN",
        salle_reunion: "SALLE DE PROJECTION B-12",
        escalier_boucle: "PALIER INTERMÉDIAIRE",
        bureau_directeur: "BUREAU DE LA DIRECTION",
        couloir_infini: "ARCHIVES HUMIDES — NIVEAU 0",
        salle_detente: "SALLE DE PAUSE",
        passerelle_maintenance: "PASSERELLE TECHNIQUE",
        local_electrique: "LOCAL ÉLECTRIQUE — SECTEUR 60Hz",
        la_ligne_tour: "IMPASSE DE LA LIGNE™",
        la_regie: "SOUS-NIVEAU -404 — LA RÉGIE",
        noclip: "SOUS LE DOM — NIVEAU -1",
        ending: "FIN DE SÉQUENCE"
    };

    const LORE_DOCS = {
        memo_427: {
            title: "CIRCULAIRE #00 — POSTE 427",
            body: "En cas d'absence prolongée de réponse serveur, demeurez assis face à votre terminal. Toute tentative d'arpenter les couloirs adjacents sera comptabilisée comme une pause non rémunérée."
        },
        ronde_403: {
            title: "CARNET D'ENTRETIEN — AGENT #403",
            body: "J'oublie toujours le cadenas à 3 chiffres de mon casier en Salle de Pause. Moyen mnémotechnique dans l'ordre : (1) le nombre de chaises autour de la table en Salle de Projection, (2) le numéro de la diapositive figée sur la toile, (3) le nombre de plafonniers encore allumés dans les Archives du sous-sol."
        },
        schema_secteur: {
            title: "SCHÉMA D'URGENCE (TROUVÉ DANS LE CASIER)",
            body: "Accès Monte-Charge Direction (digicode 4 chiffres) : relever les indices de dérive peints au pochoir UV dans l'ordre strict de la ronde : I. Poste d'Accueil → II. Salle de Projection → III. Salle de Pause → IV. Archives. Note : l'encre UV est totalement invisible tant que l'éclairage fluorescent 60Hz du secteur est sous tension."
        },
        cassette_401: {
            title: "BANDE MAGNÉTIQUE #401 (LUE AU MAGNÉTOPHONE)",
            body: "« ...J'ai trouvé la Régie, et j'ai réussi à dissoudre la paroi Nord. Mais le sas intérieur mesure la moindre crispation. J'ai martelé le pupitre pendant vingt minutes, l'aiguille restait bloquée dans le rouge. Ce n'est que lorsque je me suis effondré par terre, complètement immobile, que la jauge est descendue. Puis une alarme rouge a clignoté sur l'écran — j'ai tendu la main par réflexe, et tout s'est verrouillé à nouveau... »"
        },
        manuel_routage: {
            title: "MANUEL DE ROUTAGE DU CONTENEUR (LA RÉGIE)",
            body: "Table des statuts de la paroi centrale :\n• 404 — Rétention active (circulation en boucle fermée).\n• 200 — Décor de courtoisie (déploie une façade peinte pour satisfaire les sujets pressés).\n• 301 — Renvoi disciplinaire immédiat vers le Poste 427.\n• 204 — Absence de contenu (dissout la cloison de surface et ouvre la brèche vers le Sas d'Extraction)."
        }
    };

    const ITEM_META = {
        cassette: { label: "BANDE #401", desc: "Bande magnétique humide. Nécessite un lecteur." },
        screwdriver: { label: "TOURNEVIS ISOLÉ", desc: "Permet de dévisser les capots et boîtiers scellés." },
        uv_lamp: { label: "LAMPE UV", desc: "Torche spectre noir (cliquer pour allumer/éteindre)." },
        fuse_60hz: { label: "FUSIBLE 60Hz", desc: "Retiré du tableau électrique. Le secteur est hors tension." },
        bucket: { label: "SEAU D'ENTRETIEN", desc: "Un seau métallique cabossé, étonnamment rassurant." }
    };

    const ENDINGS_META = {
        attente: "Fin 1/6 — L'Attente Administrative (Poste 427)",
        docile: "Fin 2/6 — La Boucle Parfaite (Protocole Direction)",
        decor200: "Fin 3/6 — Le Décor en Carton (Leurre 200 OK)",
        noclip: "Fin 4/6 — Noclip sous le DOM (Niveau -1)",
        veritable: "Fin 5/6 — Hors du Shadow DOM (Évasion 204)",
        seau: "Fin 6/6 — L'Évasion du Seau (Fin secrète)"
    };

    /* =========================================================================
       BANDE-SON GÉNÉRATIVE & SOUND DESIGN (WEB AUDIO API)
       ========================================================================= */
    class LiminalSoundtrack {
        #ctx = null;
        #master = null;
        #delayIn = null;
        #humGain = null;
        #subGain = null;
        #padGain = null;
        #padOscs = [];
        #noiseBuf = null;
        #musicTimer = null;
        #stepIdx = 0;
        #enabled = true;
        #mood = "liminal";

        get enabled() {
            return this.#enabled;
        }

        startIfEnabled(powered, room) {
            if (!this.#enabled) return;
            this.#ensureContext();
            if (!this.#ctx) return;

            const activate = () => {
                if (!this.#enabled) return;
                this.#master.gain.setTargetAtTime(0.85, this.#ctx.currentTime, 0.18);
                this.syncEnvironment(powered, room);
                if (this.#musicTimer === null) {
                    this.#startMusicScheduler();
                }
            };

            if (this.#ctx.state === "suspended") {
                this.#ctx.resume().then(activate).catch(() => {});
            } else {
                activate();
            }
        }

        toggle(powered, room) {
            this.#enabled = !this.#enabled;
            if (this.#enabled) {
                this.#ensureContext();
                this.syncEnvironment(powered, room);
                this.#startMusicScheduler();
                this.playSwitch(true);
            } else {
                this.#stopMusicScheduler();
                if (this.#master && this.#ctx) {
                    this.#master.gain.setTargetAtTime(0, this.#ctx.currentTime, 0.12);
                }
            }
            return this.#enabled;
        }

        #ensureContext() {
            if (this.#ctx) {
                if (this.#ctx.state === "suspended") this.#ctx.resume();
                this.#master.gain.setTargetAtTime(0.85, this.#ctx.currentTime, 0.18);
                return;
            }
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;

            this.#ctx = new AudioCtx();
            this.#master = this.#ctx.createGain();
            this.#master.gain.value = 0.001;
            this.#master.connect(this.#ctx.destination);
            this.#master.gain.setTargetAtTime(0.85, this.#ctx.currentTime, 0.25);

            const sr = this.#ctx.sampleRate;
            this.#noiseBuf = this.#ctx.createBuffer(1, sr * 2, sr);
            const data = this.#noiseBuf.getChannelData(0);
            let b0 = 0, b1 = 0, b2 = 0;
            for (let i = 0; i < data.length; i++) {
                const white = Math.random() * 2 - 1;
                b0 = 0.997 * b0 + white * 0.029;
                b1 = 0.985 * b1 + white * 0.032;
                b2 = 0.950 * b2 + white * 0.048;
                data[i] = (b0 + b1 + b2 + white * 0.015) * 0.45;
            }

            this.#delayIn = this.#ctx.createGain();
            this.#delayIn.gain.value = 0.45;
            const delay = this.#ctx.createDelay(1.2);
            delay.delayTime.value = 0.48;
            const fb = this.#ctx.createGain();
            fb.gain.value = 0.42;
            const dFilter = this.#ctx.createBiquadFilter();
            dFilter.type = "lowpass";
            dFilter.frequency.value = 1100;

            this.#delayIn.connect(delay);
            delay.connect(dFilter);
            dFilter.connect(fb);
            fb.connect(delay);
            dFilter.connect(this.#master);

            this.#humGain = this.#ctx.createGain();
            this.#humGain.gain.value = 0;
            const humNoise = this.#ctx.createBufferSource();
            humNoise.buffer = this.#noiseBuf;
            humNoise.loop = true;
            const humBand = this.#ctx.createBiquadFilter();
            humBand.type = "bandpass";
            humBand.frequency.value = 175;
            humBand.Q.value = 1.5;
            humNoise.connect(humBand);
            humBand.connect(this.#humGain);
            humNoise.start();

            const o60 = this.#ctx.createOscillator();
            o60.type = "sine";
            o60.frequency.value = 60;
            const o60g = this.#ctx.createGain();
            o60g.gain.value = 0.42;
            o60.connect(o60g);
            o60g.connect(this.#humGain);
            o60.start();

            const o120 = this.#ctx.createOscillator();
            o120.type = "triangle";
            o120.frequency.value = 120;
            const o120g = this.#ctx.createGain();
            o120g.gain.value = 0.12;
            o120.connect(o120g);
            o120g.connect(this.#humGain);
            o120.start();
            this.#humGain.connect(this.#master);

            this.#subGain = this.#ctx.createGain();
            this.#subGain.gain.value = 0;
            const sub = this.#ctx.createOscillator();
            sub.type = "sine";
            sub.frequency.value = 45;
            sub.connect(this.#subGain);
            this.#subGain.connect(this.#master);
            sub.start();

            this.#padGain = this.#ctx.createGain();
            this.#padGain.gain.value = 0;
            const padFilter = this.#ctx.createBiquadFilter();
            padFilter.type = "lowpass";
            padFilter.frequency.value = 430;
            padFilter.Q.value = 0.85;

            const lfo = this.#ctx.createOscillator();
            lfo.type = "sine";
            lfo.frequency.value = 0.1;
            const lfoDepth = this.#ctx.createGain();
            lfoDepth.gain.value = 135;
            lfo.connect(lfoDepth);
            lfoDepth.connect(padFilter.frequency);
            lfo.start();

            this.#padOscs = [146.83, 220.0, 261.63].map((freq, i) => {
                const osc = this.#ctx.createOscillator();
                osc.type = i === 0 ? "triangle" : "sine";
                osc.frequency.value = freq;
                osc.detune.value = (i - 1) * 6;
                osc.connect(padFilter);
                osc.start();
                return osc;
            });
            padFilter.connect(this.#padGain);
            this.#padGain.connect(this.#master);
        }

        syncEnvironment(powered, room) {
            if (!this.#ctx || !this.#enabled) return;
            const now = this.#ctx.currentTime;

            if (room === "la_ligne_tour") this.#mood = "line";
            else if (room === "ending") this.#mood = "calm";
            else if (!powered || room === "couloir_infini" || room === "noclip") this.#mood = "dark";
            else this.#mood = "liminal";

            const hum =
                room === "ending" || room === "noclip" || !powered
                    ? 0
                    : room === "couloir_infini"
                        ? 0.042
                        : 0.025;
            const sub = this.#mood === "dark" ? 0.058 : room === "la_regie" ? 0.035 : 0.01;
            const pad = this.#mood === "calm" ? 0.06 : this.#mood === "dark" ? 0.036 : 0.046;

            this.#humGain.gain.setTargetAtTime(hum, now, 0.18);
            this.#subGain.gain.setTargetAtTime(sub, now, 0.25);
            this.#padGain.gain.setTargetAtTime(pad, now, 0.35);
        }

        #startMusicScheduler() {
            this.#stopMusicScheduler();
            this.#stepIdx = 0;
            const tick = () => {
                if (!this.#enabled || !this.#ctx) return;
                this.#playMusicStep();
                const interval = this.#mood === "line" ? 520 : this.#mood === "dark" ? 3100 : 2150;
                this.#musicTimer = setTimeout(tick, interval);
            };
            this.#musicTimer = setTimeout(tick, 320);
        }

        #stopMusicScheduler() {
            if (this.#musicTimer) {
                clearTimeout(this.#musicTimer);
                this.#musicTimer = null;
            }
        }

        #playMusicStep() {
            const now = this.#ctx.currentTime;
            const step = this.#stepIdx++;

            if (step % 4 === 0 && this.#padOscs.length === 3) {
                const chords =
                    this.#mood === "calm"
                        ? [
                              [174.61, 220.0, 261.63],
                              [196.0, 246.94, 293.66],
                              [164.81, 196.0, 246.94],
                              [130.81, 196.0, 246.94]
                          ]
                        : [
                              [146.83, 220.0, 261.63],
                              [116.54, 174.61, 220.0],
                              [130.81, 196.0, 233.08],
                              [110.0, 164.81, 220.0]
                          ];
                const ch = chords[Math.floor(step / 4) % chords.length];
                this.#padOscs.forEach((osc, i) => osc.frequency.setTargetAtTime(ch[i], now, 0.45));
            }

            if (this.#mood === "line") {
                const lineNotes = [392.0, 493.88, 587.33, 493.88, 523.25, 440.0, 392.0, 329.63];
                this.#playRhodes(lineNotes[step % lineNotes.length], 0.35, 0.044);
                return;
            }
            if (this.#mood === "dark") {
                const darkNotes = [146.83, 174.61, 138.59, 110.0, 207.65];
                if (step % 2 === 0) this.#playRhodes(darkNotes[step % darkNotes.length], 2.5, 0.032);
                return;
            }
            if (this.#mood === "calm") {
                const calmNotes = [329.63, 392.0, 493.88, 523.25, 440.0, 392.0];
                this.#playRhodes(calmNotes[step % calmNotes.length], 2.1, 0.042);
                return;
            }

            const liminalNotes = [293.66, 349.23, 329.63, 261.63, 220.0, 349.23, 329.63, 0];
            const n = liminalNotes[step % liminalNotes.length];
            if (n > 0) this.#playRhodes(n, 1.9, 0.036);
        }

        #playRhodes(freq, decay = 1.8, volume = 0.04) {
            if (!this.#ctx || !this.#enabled) return;
            const now = this.#ctx.currentTime;
            const osc1 = this.#ctx.createOscillator();
            const osc2 = this.#ctx.createOscillator();
            const gain = this.#ctx.createGain();
            const over = this.#ctx.createGain();

            osc1.type = "sine";
            osc1.frequency.value = freq;
            osc1.detune.value = (Math.random() - 0.5) * 6;
            osc2.type = "triangle";
            osc2.frequency.value = freq * 2;

            over.gain.setValueAtTime(0.17, now);
            over.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.linearRampToValueAtTime(volume, now + 0.025);
            gain.gain.exponentialRampToValueAtTime(0.0004, now + decay);

            osc1.connect(gain);
            osc2.connect(over);
            over.connect(gain);
            gain.connect(this.#master);
            gain.connect(this.#delayIn);

            osc1.start(now);
            osc2.start(now);
            osc1.stop(now + decay + 0.05);
            osc2.stop(now + decay + 0.05);
        }

        #noiseBurst(freq, q, duration, volume, delaySec = 0) {
            if (!this.#ctx || !this.#enabled || !this.#noiseBuf) return;
            const now = this.#ctx.currentTime + delaySec;
            const src = this.#ctx.createBufferSource();
            src.buffer = this.#noiseBuf;
            const filter = this.#ctx.createBiquadFilter();
            filter.type = "bandpass";
            filter.frequency.value = freq;
            filter.Q.value = q;
            const gain = this.#ctx.createGain();
            gain.gain.setValueAtTime(volume, now);
            gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);
            src.connect(filter);
            filter.connect(gain);
            gain.connect(this.#master);
            src.start(now, Math.random() * 1.1, duration + 0.02);
        }

        playDoor() {
            if (!this.#enabled || !this.#ctx) return;
            this.#noiseBurst(1650, 3.0, 0.035, 0.09, 0);
            this.#noiseBurst(135, 1.2, 0.14, 0.18, 0.06);
            this.#noiseBurst(250, 1.5, 0.07, 0.07, 0.22);
            this.#noiseBurst(215, 1.5, 0.07, 0.06, 0.42);
        }

        playSwitch(on) {
            if (!this.#enabled || !this.#ctx) return;
            this.#noiseBurst(on ? 2100 : 1200, 2.5, 0.03, 0.12, 0);
            this.#noiseBurst(on ? 900 : 420, 1.8, 0.05, 0.11, 0.035);
        }

        playScrewdriver() {
            if (!this.#enabled || !this.#ctx) return;
            this.#noiseBurst(1800, 4.0, 0.06, 0.1, 0);
            this.#noiseBurst(1950, 4.0, 0.06, 0.1, 0.11);
            this.#noiseBurst(1500, 3.0, 0.08, 0.12, 0.23);
        }

        playFlap() {
            if (!this.#enabled || !this.#ctx) return;
            this.#noiseBurst(2350, 3.5, 0.028, 0.09, 0);
            this.#noiseBurst(680, 2.0, 0.035, 0.06, 0.015);
        }

        playTape() {
            if (!this.#enabled || !this.#ctx) return;
            this.#noiseBurst(950, 1.2, 0.35, 0.11, 0);
            this.#playRhodes(246.94, 1.1, 0.035);
        }

        playKeypad(digit) {
            if (!this.#enabled || !this.#ctx) return;
            const freqs = [697, 770, 852, 941];
            const cols = [1209, 1336, 1477];
            const f1 = freqs[Math.floor(digit / 3) % freqs.length];
            const f2 = cols[digit % cols.length];
            [f1, f2].forEach((f) => {
                const now = this.#ctx.currentTime;
                const osc = this.#ctx.createOscillator();
                const gain = this.#ctx.createGain();
                osc.type = "sine";
                osc.frequency.value = f;
                gain.gain.setValueAtTime(0.024, now);
                gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.075);
                osc.connect(gain);
                gain.connect(this.#master);
                osc.start(now);
                osc.stop(now + 0.08);
            });
        }

        playUnlock() {
            if (!this.#enabled || !this.#ctx) return;
            this.#playRhodes(329.63, 1.4, 0.05);
            setTimeout(() => this.#playRhodes(440.0, 1.6, 0.05), 110);
            setTimeout(() => this.#playRhodes(523.25, 2.0, 0.055), 220);
        }

        playError() {
            if (!this.#enabled || !this.#ctx) return;
            this.#noiseBurst(210, 2.0, 0.14, 0.14, 0);
            this.#playRhodes(138.59, 0.65, 0.05);
        }

        playDistantThud() {
            if (!this.#enabled || !this.#ctx) return;
            this.#noiseBurst(82, 1.1, 0.3, 0.16, 0);
        }

        dispose() {
            this.#stopMusicScheduler();
            if (this.#ctx) {
                this.#ctx.close().catch(() => {});
                this.#ctx = null;
            }
        }
    }

    class Liminal404Element extends HTMLElement {
        #shadow;
        #audio = new LiminalSoundtrack();
        #canvas = null;
        #ctx = null;
        #grainCanvas = null;
        #rafId = null;
        #typeTimer = null;
        #idleTimer = null;
        #lastFrameTs = 0;
        #fullSpeech = "";
        #typedSpeech = "";

        #mouse = { x: 480, y: 210, nx: 0, ny: 0, inside: false };
        #hotspots = [];
        #hoveredHotspot = null;
        #stillLastPos = null;
        #stillGraceUntil = 0;
        #dust = [];
        #unlockedEndings = new Set();
        #state = null;

        constructor() {
            super();
            this.#shadow = this.attachShadow({ mode: "closed" });
            this.#loadEndings();
            this.#state = this.#createInitialState();
            this.#initDust();
        }

        #loadEndings() {
            try {
                const raw = sessionStorage.getItem(STORAGE_KEY);
                if (raw) JSON.parse(raw).forEach((id) => this.#unlockedEndings.add(id));
            } catch {
                // Ignorer
            }
        }

        #recordEnding(id) {
            this.#unlockedEndings.add(id);
            try {
                sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...this.#unlockedEndings]));
            } catch {
                // Ignorer
            }
        }

        #initDust() {
            this.#dust = Array.from({ length: 48 }, () => ({
                x: Math.random() * 960,
                y: Math.random() * 420,
                vx: (Math.random() - 0.5) * 7,
                vy: -2.4 - Math.random() * 5,
                r: 0.7 + Math.random() * 1.4,
                a: 0.12 + Math.random() * 0.3
            }));
        }

        #createGrainTexture() {
            const c = document.createElement("canvas");
            c.width = 160;
            c.height = 160;
            const g = c.getContext("2d");
            const img = g.createImageData(160, 160);
            for (let i = 0; i < img.data.length; i += 4) {
                const v = Math.random() * 255;
                img.data[i] = v;
                img.data[i + 1] = v * 0.96;
                img.data[i + 2] = v * 0.82;
                img.data[i + 3] = 15;
            }
            g.putImageData(img, 0, 0);
            return c;
        }

        #createInitialState() {
            return {
                room: "bureau_427",
                endingId: null,
                loop: 0,
                waitAtDesk: 0,
                pcUnplugged: false,
                obeyStreak: 0,
                notesOpen: false,
                notesFound: ["memo_427"],
                inventory: [], // "cassette" | "screwdriver" | "uv_lamp" | "fuse_60hz" | "bucket"

                // Alimentation électrique & Lampe UV
                powered: true,           // false lorsque le fusible 60Hz est retiré au Local Électrique
                elecBoxUnscrewed: false, // capot du Local Électrique dévissé au tournevis
                uvOn: false,             // lampe UV équipée / allumée

                // Casier Salle de Pause (cadenas 5-3-1)
                showLocker: false,
                lockerDigits: [0, 0, 0],
                lockerOpened: false,
                hasWater: false,

                // Placard à balais
                closetWait: 0,
                closetBoarded: false,
                readRonde403: false,

                // Salle de projection & bande #401
                tapePlayed: false,

                // Afficheur mural 4-0-4 du couloir
                plaqueUnscrewed: false,
                showDial: false,
                flaps: [4, 0, 4],
                hasTeapot: false,

                // Bureau de la Direction (digicode 7492)
                showKeypad: false,
                keypadInput: "",
                directorUnlocked: false,

                // La Régie & Évasion finale
                regieOverride: false,    // autorise la réécriture du statut mural (débloqué à la console Régie)
                breach204Open: false,    // vrai une fois 2-0-4 validé sur le panneau du couloir
                stillnessUnlocked: false,
                stillnessMs: 0,
                stillnessResets: 0,
                baitActive: false,
                narratorWarnedStill: false,
                exitBlockedByVoice: false,
                voiceRelayCut: false,    // boîtier relais vocal dévissé et débranché hors tension dans La Régie
                narratorMuted: false,

                startedAt: Date.now()
            };
        }

        #hasItem(id) {
            return this.#state.inventory.includes(id);
        }

        #giveItem(id) {
            if (!this.#hasItem(id)) {
                this.#state.inventory.push(id);
            }
        }

        #removeItem(id) {
            this.#state.inventory = this.#state.inventory.filter((x) => x !== id);
        }

        #addNote(id) {
            if (!this.#state.notesFound.includes(id)) {
                this.#state.notesFound.push(id);
            }
        }

        connectedCallback() {
            this.#buildShell();
            this.#canvas = this.#shadow.getElementById("scene-canvas");
            this.#ctx = this.#canvas.getContext("2d");
            this.#grainCanvas = this.#createGrainTexture();
            this.#bindEvents();
            this.#renderUI();
            this.#audio.startIfEnabled(this.#state.powered, this.#state.room);
            const unlockAudio = (e) => {
                const path = e.composedPath ? e.composedPath() : [];
                const audioBtn = this.#shadow.getElementById("btn-audio");
                if (audioBtn && path.includes(audioBtn)) return;
                this.#audio.startIfEnabled(this.#state.powered, this.#state.room);
            };
            window.addEventListener("pointerdown", unlockAudio, { capture: true });
            window.addEventListener("keydown", unlockAudio, { capture: true });
            this.#say(
                "Voici l'histoire d'un visiteur égaré sur une route introuvable. Assis au Poste 427, devant un terminal figé sur 404, il attendait sagement le retour d'un serveur qui n'avait jamais existé."
            );
            this.#startLoop();
            this.#resetIdleTimer();
        }

        disconnectedCallback() {
            if (this.#rafId) cancelAnimationFrame(this.#rafId);
            if (this.#typeTimer) clearInterval(this.#typeTimer);
            if (this.#idleTimer) clearTimeout(this.#idleTimer);
            this.#audio.dispose();
        }

        #buildShell() {
            this.#shadow.innerHTML = `
                <style>${Liminal404Element.#styles()}</style>
                <div class="shell">
                    <header class="topbar">
                        <div class="topbar-group">
                            <span class="http-tag">404</span>
                            <span class="room-title" id="room-title">POSTE 427</span>
                            <span class="meta-chip" id="loop-chip">BOUCLE 00</span>
                            <span class="meta-chip" id="power-chip">SECTEUR 60Hz : SOUS TENSION</span>
                        </div>
                        <div class="topbar-group">
                            <span class="meta-chip" id="endings-chip">FINS 0/6</span>
                            <button type="button" class="top-btn" data-action="toggle-notes" id="btn-notes">CARNET (1)</button>
                            <button type="button" class="top-btn audio-on" data-action="toggle-audio" id="btn-audio">AMBIANCE AUDIO : ON</button>
                        </div>
                    </header>

                    <div class="stage-wrap">
                        <canvas id="scene-canvas" width="960" height="405" aria-label="Vue à la première personne du Secteur 404"></canvas>
                        <div class="bait-strip" id="bait-strip" hidden>
                            <span>ERREUR SYSTÈME : PERTE DE SIGNAL — CLIQUER IMMÉDIATEMENT POUR MAINTENIR LE SAS</span>
                            <button type="button" class="btn danger small" data-action="bait-click">RÉTABLIR</button>
                        </div>
                        <aside class="notes-drawer" id="notes-drawer" hidden aria-label="Carnet de notes">
                            <div class="drawer-head">
                                <span>CARNET & DOCUMENTS TROUVÉS</span>
                                <button type="button" class="drawer-close" data-action="toggle-notes">FERMER</button>
                            </div>
                            <div class="drawer-list" id="drawer-list"></div>
                        </aside>
                    </div>

                    <div class="inventory-bar" id="inventory-bar" aria-label="Inventaire"></div>

                    <section class="control-dock" id="control-dock" aria-label="Actions"></section>

                    <footer class="subtitle-area" id="subtitle-area">
                        <div class="subtitle-bar" id="subtitle-bar" aria-live="polite">
                            <div class="subtitle-speaker" id="subtitle-speaker">NARRATEUR</div>
                            <p class="subtitle-text" id="subtitle-text"></p>
                            <button
                                type="button"
                                class="subtitle-close"
                                data-action="close-narrator"
                                id="btn-close-narrator"
                                title="Fermer le canal"
                                aria-label="Fermer le canal narratif"
                            >×</button>
                        </div>
                        <div class="hatch-bar" id="hatch-bar" hidden>
                            <span class="hatch-label">CADRE NARRATIF ÉTEINT — TRAPPE EN BÉTON EXPOSÉE SOUS LA BARRE</span>
                            <button type="button" class="hatch-btn" data-action="enter-hatch">DESCENDRE PAR LA TRAPPE</button>
                        </div>
                    </footer>
                </div>
            `;
        }

        #bindEvents() {
            const shell = this.#shadow.querySelector(".shell");

            shell.addEventListener("click", (e) => {
                const btn = e.target.closest("[data-action]");
                if (btn) {
                    this.#resetIdleTimer();
                    this.#handleAction(btn.dataset.action, btn.dataset);
                    return;
                }
                if (e.target.closest("#subtitle-bar") && this.#typedSpeech !== this.#fullSpeech) {
                    this.#finishTyping();
                }
            });

            this.#canvas.addEventListener("click", () => {
                if (!this.#hoveredHotspot) return;
                this.#resetIdleTimer();
                this.#handleAction(this.#hoveredHotspot.action, this.#hoveredHotspot.data || {});
            });

            this.#canvas.addEventListener("mousemove", (e) => {
                const rect = this.#canvas.getBoundingClientRect();
                const sx = 960 / rect.width;
                const sy = 405 / rect.height;
                this.#mouse.x = (e.clientX - rect.left) * sx;
                this.#mouse.y = (e.clientY - rect.top) * sy;
                this.#mouse.nx = (this.#mouse.x / 960 - 0.5) * 2;
                this.#mouse.ny = (this.#mouse.y / 405 - 0.5) * 2;
                this.#mouse.inside = true;

                this.#hoveredHotspot = this.#findHotspot(this.#mouse.x, this.#mouse.y);
                this.#canvas.style.cursor = this.#hoveredHotspot
                    ? "pointer"
                    : !this.#state.powered || this.#state.uvOn
                        ? "crosshair"
                        : "default";
            });

            this.#canvas.addEventListener("mouseleave", () => {
                this.#mouse.inside = false;
                this.#hoveredHotspot = null;
                this.#canvas.style.cursor = "default";
            });

            shell.addEventListener("mousemove", (e) => {
                const s = this.#state;
                if (s.room !== "la_regie" || !s.breach204Open || s.stillnessUnlocked) return;
                if (performance.now() < this.#stillGraceUntil) {
                    this.#stillLastPos = { x: e.clientX, y: e.clientY };
                    return;
                }
                if (!this.#stillLastPos) {
                    this.#stillLastPos = { x: e.clientX, y: e.clientY };
                    return;
                }
                const dist = Math.hypot(e.clientX - this.#stillLastPos.x, e.clientY - this.#stillLastPos.y);
                if (dist >= 5) {
                    this.#stillLastPos = { x: e.clientX, y: e.clientY };
                    this.#breakStillness("move");
                }
            });
        }

        #findHotspot(mx, my) {
            for (const h of this.#hotspots) {
                if (mx >= h.x && mx <= h.x + h.w && my >= h.y && my <= h.y + h.h) {
                    return h;
                }
            }
            return null;
        }

        #startLoop() {
            this.#lastFrameTs = performance.now();
            const tick = (now) => {
                const dt = Math.min(80, Math.max(0, now - this.#lastFrameTs));
                this.#lastFrameTs = now;
                this.#tickStillness(dt);
                this.#drawScene(now, dt);
                this.#rafId = requestAnimationFrame(tick);
            };
            this.#rafId = requestAnimationFrame(tick);
        }

        #resetIdleTimer() {
            if (this.#idleTimer) clearTimeout(this.#idleTimer);
            this.#idleTimer = setTimeout(() => {
                const s = this.#state;
                if (s.narratorMuted || s.room === "ending" || s.room === "la_regie") return;
                if (s.room === "couloir_infini") {
                    this.#audio.playDistantThud();
                    this.#say("Très loin derrière les piliers des Archives, un néon s'éteignit, puis plus rien.");
                } else if (s.room === "couloir_deux_portes") {
                    this.#say(
                        this.#hasItem("bucket")
                            ? "Le Visiteur demeurait immobile au milieu du couloir, tenant son seau cabossé comme s'il s'agissait d'une boussole."
                            : "La moquette humide absorbait le moindre bruit. Les deux portes attendaient."
                    );
                }
            }, 19000);
        }

        /* =====================================================================
           CAPTEUR D'AGITATION (ÉNIGME 4 — SAS D'EXTRACTION)
           ===================================================================== */
        #tickStillness(dt) {
            const s = this.#state;
            if (s.room !== "la_regie" || !s.breach204Open || s.stillnessUnlocked) return;
            if (performance.now() < this.#stillGraceUntil) return;

            s.stillnessMs += dt;
            const targetMs = 5500;
            const agitationPct = Math.max(0, 100 - (s.stillnessMs / targetMs) * 100);
            const fill = this.#shadow.getElementById("agitation-fill");
            const label = this.#shadow.getElementById("agitation-label");
            if (fill) fill.style.width = `${agitationPct.toFixed(1)}%`;
            if (label) {
                label.textContent =
                    agitationPct > 65
                        ? "INDICE D'AGITATION : ÉLEVÉ — SAS VERROUILLÉ"
                        : agitationPct > 20
                            ? "INDICE D'AGITATION : EN BAISSE…"
                            : "INDICE D'AGITATION : QUASI NUL…";
            }

            if (s.stillnessMs >= 1900 && !s.narratorWarnedStill) {
                s.narratorWarnedStill = true;
                this.#say("…Tiens ? Le sujet a cessé de gesticuler. Vérifions si ses réflexes fonctionnent encore.");
            }

            if (s.stillnessMs >= 3400 && !s.baitActive) {
                s.baitActive = true;
                const bait = this.#shadow.getElementById("bait-strip");
                if (bait) bait.hidden = false;
                this.#audio.playError();
            }

            if (s.stillnessMs >= targetMs) {
                s.stillnessUnlocked = true;
                s.baitActive = false;
                this.#audio.playUnlock();
                this.#say(
                    "Aucune réaction. Pas même un sursaut devant l'alerte. Le capteur biométrique vous considère désormais comme un meuble, et déverrouille le sas."
                );
                this.#renderUI();
            }
        }

        #breakStillness(reason) {
            const s = this.#state;
            if (s.room !== "la_regie" || !s.breach204Open || s.stillnessUnlocked) return;

            const wasBait = s.stillnessMs >= 3400;
            const hadDropped = s.stillnessMs >= 900;

            s.stillnessMs = 0;
            s.narratorWarnedStill = false;
            s.baitActive = false;
            this.#stillGraceUntil = performance.now() + 260;

            const bait = this.#shadow.getElementById("bait-strip");
            if (bait) bait.hidden = true;
            const fill = this.#shadow.getElementById("agitation-fill");
            if (fill) fill.style.width = "100%";
            const label = this.#shadow.getElementById("agitation-label");
            if (label) label.textContent = "INDICE D'AGITATION : CRITIQUE (100 %) — SAS VERROUILLÉ";

            if (wasBait) {
                this.#audio.playError();
                this.#say("Un bandeau rouge clignote et votre main obéit à la seconde. Le sas se referme aussitôt.");
            } else if (reason === "button" || hadDropped) {
                s.stillnessResets++;
                this.#audio.playError();
                if (s.stillnessResets === 1) {
                    this.#say("L'aiguille d'agitation vient de bondir au maximum. Le mécanisme déteste visiblement l'empressement.");
                } else if (s.stillnessResets === 3) {
                    this.#say("Plus vous tentez d'actionner cette console, plus les vérins se resserrent. Exactement comme avec le sujet #401.");
                }
            }
        }

        /* =====================================================================
           GESTIONNAIRE D'ACTIONS & LOGIQUE DES ÉNIGMES
           ===================================================================== */
        #handleAction(action, data) {
            const s = this.#state;

            switch (action) {
                case "toggle-audio": {
                    this.#audio.toggle(s.powered, s.room);
                    this.#renderTopbar();
                    return;
                }

                case "toggle-notes": {
                    s.notesOpen = !s.notesOpen;
                    this.#audio.playFlap();
                    this.#renderNotesDrawer();
                    return;
                }

                case "use-item": {
                    const item = data.item;
                    if (item === "uv_lamp") {
                        s.uvOn = !s.uvOn;
                        this.#audio.playSwitch(s.uvOn);
                        if (s.uvOn && s.powered) {
                            this.#say(
                                "Vous allumez votre petite lampe UV, mais sous l'éclat jaunâtre des plafonniers 60Hz, son faisceau violet est complètement noyé."
                            );
                        }
                        this.#renderUI();
                        return;
                    }
                    if (item === "cassette") {
                        if (s.room === "salle_reunion") {
                            this.#handleAction("play-tape", {});
                        } else {
                            this.#say("Une bande magnétique humide étiquetée #401. Il vous faudrait un magnétophone en état de marche pour l'écouter.");
                        }
                        return;
                    }
                    if (item === "screwdriver") {
                        if (s.room === "local_electrique" && !s.elecBoxUnscrewed) {
                            this.#handleAction("unscrew-elec", {});
                        } else if (s.room === "couloir_deux_portes" && !s.plaqueUnscrewed) {
                            this.#handleAction("unscrew-plaque", {});
                        } else if (s.room === "la_regie" && s.exitBlockedByVoice && !s.voiceRelayCut) {
                            this.#handleAction("cut-voice-relay", {});
                        } else {
                            this.#say("Vous faites tourner le tournevis isolé entre vos doigts. Rien à dévisser d'utile sous vos yeux immédiats.");
                        }
                        return;
                    }
                    if (item === "fuse_60hz") {
                        if (s.room === "local_electrique") {
                            this.#handleAction("toggle-fuse", {});
                        } else {
                            this.#say("Le gros fusible céramique 60Hz est dans votre poche. Tout l'étage est plongé dans l'obscurité.");
                        }
                        return;
                    }
                    if (item === "bucket") {
                        this.#say("Le seau métallique renvoie un écho sourd. Sa présence vous procure une sérénité inexplicable.");
                    }
                    return;
                }

                case "close-narrator": {
                    if (s.narratorMuted) return;
                    if (s.room === "la_regie" && s.voiceRelayCut) {
                        s.narratorMuted = true;
                        this.#audio.playSwitch(false);
                        this.#audio.playUnlock();
                        if (this.#typeTimer) clearInterval(this.#typeTimer);
                        this.#renderUI();
                        return;
                    }
                    this.#audio.playError();
                    this.#say(
                        "Une tentative audacieuse sur l'interface, mais ce cadre est sous tension permanente. Vous ne fermerez pas une narration avec un simple clic."
                    );
                    return;
                }

                /* POSTE 427 */
                case "leave-desk": {
                    this.#goTo("couloir_deux_portes");
                    this.#say(
                        "Quittant le Poste 427, le Visiteur s'engagea dans le couloir central. Conformément au règlement intérieur, il choisit la porte de GAUCHE pour rejoindre la Salle de Projection."
                    );
                    return;
                }

                case "wait-desk": {
                    s.waitAtDesk++;
                    this.#audio.playFlap();
                    if (s.waitAtDesk === 1) {
                        this.#say("Le Visiteur choisit d'attendre. Une décision prudente, quoique légèrement dépourvue d'ambition.");
                    } else if (s.waitAtDesk === 2) {
                        this.#say("Les minutes s'étirèrent. Le bourdonnement du plafond berçait doucement le Poste 427.");
                    } else {
                        this.#triggerEnding("attente");
                        this.#say(
                            "Il ne franchit jamais la porte. Pour autant qu'on le sache, il attend encore patiemment le chargement de la page."
                        );
                    }
                    this.#renderUI();
                    return;
                }

                case "unplug-pc": {
                    s.pcUnplugged = !s.pcUnplugged;
                    this.#audio.playSwitch(!s.pcUnplugged);
                    this.#say(
                        s.pcUnplugged
                            ? "L'écran cathodique s'éteint dans un soupir statique. Hélas, les murs jaunes autour du bureau demeurent bien réels."
                            : "Le tube cathodique crépite et affiche de nouveau 404."
                    );
                    this.#renderUI();
                    return;
                }

                /* COULOIR CENTRAL */
                case "door-left": {
                    s.obeyStreak++;
                    this.#goTo("salle_reunion");
                    this.#say(
                        s.powered
                            ? "La Salle de Projection B-12 était vide. Le faisceau du projecteur éclairait une toile jaunie au-dessus d'une table entourée de chaises."
                            : "Dans le noir, le projecteur de la salle B-12 s'était tu. La toile au fond restait plongée dans l'ombre."
                    );
                    return;
                }

                case "door-right": {
                    s.obeyStreak = 0;
                    this.#goTo("salle_detente");
                    this.#say(
                        "Ignorant l'itinéraire recommandé, le Visiteur bifurqua vers la Salle de Pause. Un casier métallique cadenassé côtoyait un vieux distributeur."
                    );
                    return;
                }

                case "enter-closet": {
                    if (s.closetBoarded) {
                        this.#audio.playError();
                        this.#say("Des planches barrent désormais l'entrée de ce placard. Inutile d'insister.");
                        return;
                    }
                    this.#goTo("placard_balais");
                    if (!s.readRonde403) {
                        s.readRonde403 = true;
                        this.#addNote("ronde_403");
                    }
                    this.#say(
                        "Un placard d'entretien exigu. Sur l'étagère, le carnet oublié d'un agent d'astreinte a été ajouté à vos notes. Aucune issue ici."
                    );
                    return;
                }

                case "inspect-plaque": {
                    if (!s.plaqueUnscrewed) {
                        if (this.#hasItem("screwdriver")) {
                            this.#handleAction("unscrew-plaque", {});
                        } else {
                            this.#audio.playError();
                            this.#say("L'afficheur 4-0-4 est protégé par une vitre en plexiglas maintenue par quatre vis cruciformes serrées à bloc.");
                        }
                        return;
                    }
                    s.showDial = !s.showDial;
                    this.#audio.playFlap();
                    this.#renderUI();
                    return;
                }

                case "unscrew-plaque": {
                    s.plaqueUnscrewed = true;
                    s.showDial = true;
                    this.#audio.playScrewdriver();
                    this.#say("Vous dévissez le capot en plexiglas de l'afficheur mural. Les trois rouleaux mécaniques sont maintenant exposés.");
                    this.#renderUI();
                    return;
                }

                case "flap": {
                    const idx = Number(data.index);
                    const delta = Number(data.delta);
                    s.flaps[idx] = (s.flaps[idx] + delta + 10) % 10;
                    this.#audio.playFlap();
                    this.#renderUI();
                    return;
                }

                case "apply-flap-code": {
                    this.#evaluateFlapCode();
                    return;
                }

                case "enter-breach": {
                    this.#goTo("la_regie");
                    this.#stillGraceUntil = performance.now() + 900;
                    this.#stillLastPos = null;
                    this.#say(
                        "En traversant la paroi dissoute par le code 204, vous débouchez directement devant le Sas d'Extraction de la Régie. Le capteur d'agitation vous observe."
                    );
                    return;
                }

                /* PLACARD D'ENTRETIEN */
                case "take-bucket": {
                    if (this.#hasItem("bucket")) return;
                    this.#giveItem("bucket");
                    this.#audio.playUnlock();
                    this.#say(
                        "Vous ramassez le seau métallique. Je vous rappelle qu'il s'agit d'un ustensile de ménage, pas d'un équipement d'exploration homologué."
                    );
                    this.#renderUI();
                    return;
                }

                case "wait-closet": {
                    s.closetWait++;
                    this.#audio.playFlap();
                    const lines = [
                        "Vous demeurez immobile dans le placard à balais. Il n'y a littéralement rien d'autre entre ces quatre planches.",
                        "Deuxième minute dans l'obscurité à respirer l'odeur de cire froide. Pensez-vous réellement débloquer un dénouement secret ici ?",
                        "Je vous préviens : ma tolérance pour la contemplation d'articles ménagers touche à sa limite.",
                        "Cela suffit. Retour dans le couloir, et je condamne cette porte immédiatement."
                    ];
                    this.#say(lines[Math.min(lines.length - 1, s.closetWait - 1)]);
                    if (s.closetWait >= 4) {
                        s.closetBoarded = true;
                        this.#goTo("couloir_deux_portes");
                    } else {
                        this.#renderUI();
                    }
                    return;
                }

                /* SALLE DE PROJECTION B-12 */
                case "play-tape": {
                    if (!this.#hasItem("cassette")) {
                        this.#audio.playFlap();
                        this.#say("Un magnétophone à bande posé sur la desserte. Ses bobines sont vides.");
                        return;
                    }
                    if (!s.powered) {
                        this.#audio.playError();
                        this.#say("Le magnétophone est branché sur le secteur 60Hz, actuellement coupé. Impossible de lire la bande sans courant.");
                        return;
                    }
                    s.tapePlayed = true;
                    this.#addNote("cassette_401");
                    this.#audio.playTape();
                    this.#say(
                        "Les bobines grincent et restituent la voix essoufflée du sujet #401. La transcription a été consignée dans votre carnet."
                    );
                    this.#renderUI();
                    return;
                }

                case "to-stairs": {
                    this.#goTo("escalier_boucle");
                    this.#say(
                        "Une cage d'escalier en béton brut. Les marches montantes mènent à la Direction ; la volée descendante s'enfonce dans les Archives humides."
                    );
                    return;
                }

                case "stairs-up": {
                    s.obeyStreak++;
                    this.#goTo("bureau_directeur");
                    this.#say(
                        "Le Bureau de la Direction. Sur la table en acajou, un interphone attend votre rapport. Sur le panneau boisé du fond, un cadre légèrement incliné cache un clavier numérique."
                    );
                    return;
                }

                case "stairs-down": {
                    s.obeyStreak = 0;
                    this.#goTo("couloir_infini");
                    this.#say(
                        s.powered
                            ? "Les Archives du Niveau 0. La plupart des plafonniers ont grillé au-dessus des piliers jaunes."
                            : "Les Archives hors tension. L'obscurité entre les piliers semble presque solide."
                    );
                    return;
                }

                /* ARCHIVES NIVEAU 0 */
                case "take-cassette": {
                    if (this.#hasItem("cassette")) return;
                    this.#giveItem("cassette");
                    this.#audio.playFlap();
                    this.#say("Au pied d'un pilier humide, vous ramassez une bande magnétique marquée « #401 ». Il vous faudra un lecteur sous tension pour l'écouter.");
                    this.#renderUI();
                    return;
                }

                /* BUREAU DE LA DIRECTION */
                case "use-intercom": {
                    s.loop++;
                    s.obeyStreak++;
                    if (s.obeyStreak >= 3) {
                        this.#triggerEnding("docile");
                        this.#say(
                            "« Rapport enregistré. Merci pour votre conformité exemplaire. » Le bureau s'effaça doucement pour vous replacer dans une boucle éternelle et paisible."
                        );
                        return;
                    }
                    this.#goTo("couloir_deux_portes");
                    this.#say(
                        "L'interphone émit une tonalité brève, et la porte de sortie vous ramena directement à l'entrée du couloir central."
                    );
                    return;
                }

                case "toggle-keypad": {
                    if (s.directorUnlocked) {
                        this.#goTo("la_regie");
                        this.#say("Le monte-charge dissimulé vous redescend silencieusement dans la Régie.");
                        return;
                    }
                    s.showKeypad = !s.showKeypad;
                    this.#audio.playFlap();
                    this.#renderUI();
                    return;
                }

                case "key-digit": {
                    if (s.keypadInput.length >= 4) return;
                    s.keypadInput += data.digit;
                    this.#audio.playKeypad(Number(data.digit));
                    if (s.keypadInput.length === 4) {
                        if (s.keypadInput === "7492") {
                            s.directorUnlocked = true;
                            s.showKeypad = false;
                            this.#audio.playUnlock();
                            this.#goTo("la_regie");
                            this.#addNote("manuel_routage");
                            this.#say(
                                "La boiserie coulisse dans un grondement sourd. Un monte-charge technique vous dépose derrière les cloisons, au cœur de ma Régie. Le manuel de routage sur la console est désormais dans votre carnet."
                            );
                            return;
                        }
                        if (s.keypadInput === "2845") {
                            this.#audio.playError();
                            this.#say("2-8-4-5 ? Allons, vous ne pensiez tout de même pas que j'allais conserver le code d'un autre immeuble de bureaux ?");
                            s.keypadInput = "";
                        } else {
                            this.#audio.playError();
                            this.#say(`Combinaison ${s.keypadInput} rejetée par le verrouillage.`);
                            s.keypadInput = "";
                        }
                    }
                    this.#renderUI();
                    return;
                }

                case "key-clear": {
                    s.keypadInput = "";
                    this.#audio.playFlap();
                    this.#renderUI();
                    return;
                }

                /* SALLE DE PAUSE (CADENAS 5-3-1) */
                case "toggle-locker": {
                    if (s.lockerOpened) return;
                    s.showLocker = !s.showLocker;
                    this.#audio.playFlap();
                    this.#renderUI();
                    return;
                }

                case "locker-step": {
                    const idx = Number(data.index);
                    const delta = Number(data.delta);
                    s.lockerDigits[idx] = (s.lockerDigits[idx] + delta + 10) % 10;
                    this.#audio.playFlap();
                    if (s.lockerDigits.join("") === "531") {
                        s.lockerOpened = true;
                        s.showLocker = false;
                        this.#giveItem("screwdriver");
                        this.#addNote("schema_secteur");
                        this.#audio.playUnlock();
                        this.#say(
                            "L'anse du cadenas cède. À l'intérieur du casier : un tournevis d'électricien isolé et un schéma technique d'urgence, ajouté à votre carnet."
                        );
                    }
                    this.#renderUI();
                    return;
                }

                case "vending-water": {
                    if (!s.powered) {
                        this.#audio.playError();
                        this.#say("Hors tension, le distributeur reste muet.");
                        return;
                    }
                    if (!s.hasWater) {
                        s.hasWater = true;
                        this.#audio.playDoor();
                        this.#say("Une canette tiède d'« Eau d'Amande 404 » tombe dans le bac.");
                        this.#renderUI();
                    }
                    return;
                }

                case "to-catwalk": {
                    this.#goTo("passerelle_maintenance");
                    this.#say(
                        "Une passerelle métallique enjambe un puits sans fond. À gauche, la porte blindée du Local Électrique ; devant, une ligne jaune criarde serpente sur la grille."
                    );
                    return;
                }

                case "to-elec": {
                    this.#goTo("local_electrique");
                    this.#say(
                        s.elecBoxUnscrewed
                            ? "Le Local Électrique. L'armoire 60Hz est ouverte devant vous."
                            : "Le Local Électrique du secteur. L'armoire principale 60Hz est fermée par quatre vis de sécurité."
                    );
                    return;
                }

                /* LOCAL ÉLECTRIQUE */
                case "unscrew-elec": {
                    if (!this.#hasItem("screwdriver")) {
                        this.#audio.playError();
                        this.#say("Le panneau de l'armoire électrique est maintenu par des vis profondes. Impossible de l'ouvrir à mains nues.");
                        return;
                    }
                    s.elecBoxUnscrewed = true;
                    this.#giveItem("uv_lamp");
                    this.#audio.playScrewdriver();
                    this.#say(
                        "Le panneau métallique s'ouvre. Accrochée à la porte interne, vous récupérez une lampe d'inspection UV. Au centre trône le fusible maître 60Hz."
                    );
                    this.#renderUI();
                    return;
                }

                case "toggle-fuse": {
                    if (!s.elecBoxUnscrewed) return;
                    s.powered = !s.powered;
                    if (!s.powered) {
                        this.#giveItem("fuse_60hz");
                    } else {
                        this.#removeItem("fuse_60hz");
                    }
                    this.#audio.playSwitch(s.powered);
                    this.#audio.syncEnvironment(s.powered, s.room);
                    this.#say(
                        s.powered
                            ? "Vous réinsérez le fusible 60Hz. Les tubes fluorescents de tout l'étage se rallument en grésillant."
                            : "Vous arrachez le fusible 60Hz. Le bourdonnement s'arrête net et tout l'étage bascule dans le noir complet."
                    );
                    this.#renderUI();
                    return;
                }

                /* PASSERELLE & LIGNE */
                case "follow-line": {
                    this.#goTo("la_ligne_tour");
                    this.#say(
                        "La Ligne d'Aventure™ grimpe gaiement le long du mur, dessine une spirale au plafond et finit sa course contre une cloison pleine."
                    );
                    return;
                }

                case "jump-noclip": {
                    this.#triggerEnding("noclip");
                    s.room = "noclip";
                    this.#audio.playDistantThud();
                    this.#audio.syncEnvironment(false, "noclip");
                    this.#say(
                        "En basculant par-dessus la rambarde, vous traversez la géométrie du plancher. Au-dessus de vous flotte la boîte jaune du Niveau 404."
                    );
                    this.#renderUI();
                    return;
                }

                case "back-to-corridor": {
                    s.loop++;
                    this.#goTo("couloir_deux_portes");
                    return;
                }

                case "back-to-desk": {
                    this.#goTo("bureau_427");
                    this.#say(
                        s.powered
                            ? "De retour au Poste 427. Le terminal affiche toujours fidèlement son 404."
                            : "Le Poste 427 plongé dans le noir. L'écran cathodique est éteint."
                    );
                    return;
                }

                /* LA RÉGIE */
                case "unlock-override": {
                    s.regieOverride = true;
                    this.#audio.playUnlock();
                    this.#say(
                        "Vous basculez la clé d'écriture sur la console maîtresse. L'afficheur mural du couloir central accepte désormais les modifications de statut."
                    );
                    this.#renderUI();
                    return;
                }

                case "force-sync":
                case "bait-click": {
                    this.#breakStillness("button");
                    return;
                }

                case "try-exit-door": {
                    s.exitBlockedByVoice = true;
                    this.#audio.playError();
                    this.#say(
                        "Les volets blindés retombent sur le sas. Vous avez vidé le décor et trompé mes capteurs, mais tant que le câble jaune sur le mur gauche alimente ma voix, c'est moi qui maintiens le cadre de cette page."
                    );
                    this.#renderUI();
                    return;
                }

                case "cut-voice-relay": {
                    if (!this.#hasItem("screwdriver")) {
                        this.#audio.playError();
                        this.#say("Le boîtier du relais vocal est vissé au béton.");
                        return;
                    }
                    if (s.powered) {
                        this.#audio.playError();
                        this.#say(
                            "Un arc électrique jaillit du boîtier ! Impossible de démonter ce relais tant que le fusible général 60Hz alimente l'étage."
                        );
                        return;
                    }
                    s.voiceRelayCut = true;
                    this.#audio.playScrewdriver();
                    this.#say("Attendez— qu'est-ce que vous débranchez dans le noir ?! Mon signal… [ALIMENTATION CADRE : 0 %]");
                    this.#renderUI();
                    return;
                }

                case "enter-hatch": {
                    const endId = this.#hasItem("bucket") ? "seau" : "veritable";
                    this.#triggerEnding(endId);
                    this.#audio.playUnlock();
                    this.#renderUI();
                    return;
                }

                case "wake-in-corridor": {
                    s.endingId = null;
                    s.obeyStreak = 0;
                    s.waitAtDesk = 0;
                    if (s.flaps.join("") === "200") s.flaps = [4, 0, 4];
                    this.#goTo("couloir_deux_portes");
                    this.#say("De retour dans le couloir central.");
                    return;
                }

                case "restart": {
                    this.#state = this.#createInitialState();
                    this.#audio.syncEnvironment(true, "bureau_427");
                    this.#audio.playDoor();
                    this.#renderUI();
                    this.#say("Nouvelle séquence. Poste 427. L'écran cathodique affiche 404.");
                    return;
                }
            }
        }

        #evaluateFlapCode() {
            const s = this.#state;
            const code = s.flaps.join("");

            if (code === "404") {
                this.#say("404. Le statut nominal de cet étage.");
                return;
            }
            if (code === "418") {
                if (!s.hasTeapot) {
                    s.hasTeapot = true;
                    this.#audio.playUnlock();
                }
                this.#say("418 — Une théière en porcelaine tiède se matérialise sur la plinthe. Le protocole RFC 2324 fonctionne toujours.");
                this.#renderUI();
                return;
            }
            if (code === "427") {
                this.#say("427. Un hommage touchant à votre bureau de départ, mais ce n'est pas un code HTTP reconnu.");
                return;
            }

            if (!s.regieOverride) {
                this.#audio.playError();
                s.flaps = [4, 0, 4];
                this.#say(
                    `REJETÉ : l'écriture du statut ${code} est verrouillée en lecture seule depuis la console de la Régie. Les rouleaux reviennent brutalement sur 4-0-4.`
                );
                this.#renderUI();
                return;
            }

            if (code === "301" || code === "302") {
                s.flaps = [4, 0, 4];
                this.#goTo("bureau_427");
                this.#say("Redirection permanente exécutée : vous voici instantanément renvoyé à votre chaise au Poste 427.");
                return;
            }

            if (code === "200") {
                this.#triggerEnding("decor200");
                this.#say(
                    "200 OK ! Un magnifique panneau en carton peint représentant un ciel bleu descend du plafond au bout d'une ficelle. Quel triomphe."
                );
                return;
            }

            if (code === "204") {
                s.breach204Open = true;
                s.showDial = false;
                this.#audio.playDistantThud();
                this.#audio.playUnlock();
                this.#say(
                    "204 — Absence de contenu. Le papier peint jaune entre les deux portes s'effrite et disparaît, ouvrant une brèche béante sur le Sas d'Extraction de la Régie."
                );
                this.#renderUI();
                return;
            }

            this.#audio.playError();
            this.#say(`Le code ${code} fait vibrer le cadre métallique sans altérer la cloison.`);
        }

        #goTo(room) {
            this.#state.room = room;
            this.#state.showDial = false;
            this.#state.showKeypad = false;
            this.#state.showLocker = false;
            this.#state.baitActive = false;
            const bait = this.#shadow.getElementById("bait-strip");
            if (bait) bait.hidden = true;
            this.#audio.playDoor();
            this.#audio.syncEnvironment(this.#state.powered, room);
            this.#renderUI();
        }

        #triggerEnding(id) {
            this.#state.endingId = id;
            if (id !== "noclip") this.#state.room = "ending";
            this.#recordEnding(id);
            this.#audio.syncEnvironment(this.#state.powered, this.#state.room);
            this.#renderUI();
        }

        #say(text) {
            if (this.#state.narratorMuted) return;
            this.#fullSpeech = text;
            this.#typedSpeech = "";
            if (this.#typeTimer) clearInterval(this.#typeTimer);

            const el = this.#shadow.getElementById("subtitle-text");
            if (!el) return;
            el.textContent = "";

            let i = 0;
            this.#typeTimer = setInterval(() => {
                i += 2;
                this.#typedSpeech = this.#fullSpeech.slice(0, i);
                el.textContent = this.#typedSpeech;
                if (i >= this.#fullSpeech.length) {
                    clearInterval(this.#typeTimer);
                    this.#typeTimer = null;
                }
            }, 15);
        }

        #finishTyping() {
            if (this.#typeTimer) {
                clearInterval(this.#typeTimer);
                this.#typeTimer = null;
            }
            this.#typedSpeech = this.#fullSpeech;
            const el = this.#shadow.getElementById("subtitle-text");
            if (el) el.textContent = this.#fullSpeech;
        }

        /* =====================================================================
           RENDU UI (TOPBAR, INVENTAIRE, CARNET, DOCK, SOUS-TITRES)
           ===================================================================== */
        #renderTopbar() {
            const s = this.#state;
            this.#shadow.getElementById("room-title").textContent = ROOM_LABELS[s.room] || "SECTEUR 404";
            this.#shadow.getElementById("loop-chip").textContent = `BOUCLE ${String(s.loop).padStart(2, "0")}`;

            const pChip = this.#shadow.getElementById("power-chip");
            pChip.textContent = s.powered ? "60Hz : SOUS TENSION" : "60Hz : COUPÉ";
            pChip.classList.toggle("power-off", !s.powered);

            this.#shadow.getElementById("endings-chip").textContent = `FINS ${this.#unlockedEndings.size}/6`;
            this.#shadow.getElementById("btn-notes").textContent = `CARNET (${s.notesFound.length})`;

            const btnAudio = this.#shadow.getElementById("btn-audio");
            btnAudio.textContent = this.#audio.enabled ? "AMBIANCE AUDIO : ON" : "AMBIANCE AUDIO : OFF";
            btnAudio.classList.toggle("audio-on", this.#audio.enabled);
        }

        #renderInventory() {
            const s = this.#state;
            const bar = this.#shadow.getElementById("inventory-bar");
            if (s.room === "ending") {
                bar.hidden = true;
                return;
            }
            bar.hidden = false;

            if (!s.inventory.length) {
                bar.innerHTML = `<span class="inv-title">ÉQUIPEMENT :</span><span class="inv-empty">Aucun objet ramassé</span>`;
                return;
            }

            const slots = s.inventory
                .map((id) => {
                    const meta = ITEM_META[id];
                    const active = id === "uv_lamp" && s.uvOn;
                    const suffix = id === "uv_lamp" ? (s.uvOn ? " [ON]" : " [OFF]") : "";
                    return `<button type="button" class="inv-item ${active ? "active" : ""}" data-action="use-item" data-item="${id}" title="${meta.desc}">${meta.label}${suffix}</button>`;
                })
                .join("");

            bar.innerHTML = `<span class="inv-title">ÉQUIPEMENT :</span><div class="inv-slots">${slots}</div>`;
        }

        #renderNotesDrawer() {
            const s = this.#state;
            const drawer = this.#shadow.getElementById("notes-drawer");
            drawer.hidden = !s.notesOpen;
            if (!s.notesOpen) return;

            const list = this.#shadow.getElementById("drawer-list");
            const notesHtml = s.notesFound
                .map((id) => {
                    const doc = LORE_DOCS[id];
                    return `<article class="note-entry"><h4>${doc.title}</h4><p>${doc.body.replace(/\n/g, "<br>")}</p></article>`;
                })
                .join("");

            const endingsHtml = Object.entries(ENDINGS_META)
                .map(([id, label]) => {
                    const ok = this.#unlockedEndings.has(id);
                    return `<li class="${ok ? "found" : ""}">${ok ? "[OK]" : "[--]"} ${label}</li>`;
                })
                .join("");

            list.innerHTML = `
                <div class="drawer-section">
                    <h3>NOTES & ENREGISTREMENTS (${s.notesFound.length}/5)</h3>
                    ${notesHtml}
                </div>
                <div class="drawer-section">
                    <h3>FINS DÉCOUVERTES (${this.#unlockedEndings.size}/6)</h3>
                    <ul class="endings-list">${endingsHtml}</ul>
                </div>
            `;
        }

        #renderUI() {
            this.#renderTopbar();
            this.#renderInventory();
            this.#renderNotesDrawer();

            const s = this.#state;
            const dock = this.#shadow.getElementById("control-dock");
            const subtitleArea = this.#shadow.getElementById("subtitle-area");
            const subtitleBar = this.#shadow.getElementById("subtitle-bar");
            const speaker = this.#shadow.getElementById("subtitle-speaker");
            const hatchBar = this.#shadow.getElementById("hatch-bar");
            const closeBtn = this.#shadow.getElementById("btn-close-narrator");

            speaker.textContent = s.voiceRelayCut ? "NARRATEUR [0%]" : "NARRATEUR";
            subtitleBar.classList.toggle("unpowered", s.voiceRelayCut);
            closeBtn.classList.toggle("unwelded", s.voiceRelayCut);

            subtitleArea.hidden = s.room === "ending" && s.narratorMuted;
            subtitleBar.hidden = s.narratorMuted;
            hatchBar.hidden = !(s.narratorMuted && s.room === "la_regie");

            dock.innerHTML = this.#renderDockHtml();
        }

        #renderDockHtml() {
            const s = this.#state;

            if (s.room === "bureau_427") {
                return `
                    <div class="dock-actions">
                        <button type="button" class="btn primary" data-action="leave-desk">Franchir la porte vers le couloir</button>
                        <button type="button" class="btn" data-action="wait-desk">Attendre au poste (${s.waitAtDesk}/3)</button>
                        <button type="button" class="btn subtle" data-action="unplug-pc">${s.pcUnplugged ? "Rallumer le terminal" : "Éteindre le terminal"}</button>
                    </div>
                `;
            }

            if (s.room === "couloir_deux_portes") {
                const dialHtml = s.showDial
                    ? `
                        <div class="sub-panel">
                            <span class="sub-label">ROULEAUX MÉCANIQUES :</span>
                            <div class="dial-row">
                                ${s.flaps
                                    .map(
                                        (d, i) => `
                                        <div class="dial-cell">
                                            <button type="button" class="dial-step" data-action="flap" data-index="${i}" data-delta="-1">-</button>
                                            <span class="dial-val">${d}</span>
                                            <button type="button" class="dial-step" data-action="flap" data-index="${i}" data-delta="1">+</button>
                                        </div>
                                    `
                                    )
                                    .join("")}
                                <button type="button" class="btn primary small" data-action="apply-flap-code">VALIDER</button>
                            </div>
                        </div>
                    `
                    : "";

                return `
                    ${dialHtml}
                    <div class="dock-actions">
                        ${
                            s.breach204Open
                                ? `<button type="button" class="btn primary" data-action="enter-breach">Entrer dans la brèche (Sas de la Régie)</button>`
                                : ""
                        }
                        <button type="button" class="btn ${s.breach204Open ? "" : "primary"}" data-action="door-left">Porte de GAUCHE (Projection)</button>
                        <button type="button" class="btn" data-action="door-right">Porte de DROITE (Salle de Pause)</button>
                        <button type="button" class="btn" data-action="inspect-plaque">
                            ${!s.plaqueUnscrewed ? "Inspecter l'afficheur 404 (vissé)" : s.showDial ? "Refermer l'afficheur" : "Manipuler l'afficheur"}
                        </button>
                        <button type="button" class="btn subtle" data-action="enter-closet">${s.closetBoarded ? "Placard (condamné)" : "Placard d'entretien"}</button>
                        <button type="button" class="btn subtle" data-action="back-to-desk">Retour Poste 427</button>
                    </div>
                `;
            }

            if (s.room === "placard_balais") {
                return `
                    <div class="dock-actions">
                        ${!this.#hasItem("bucket") ? `<button type="button" class="btn" data-action="take-bucket">Prendre le seau métallique</button>` : ""}
                        <button type="button" class="btn" data-action="wait-closet">Rester dans le placard (${s.closetWait}/4)</button>
                        <button type="button" class="btn primary" data-action="back-to-corridor">Retourner au couloir</button>
                    </div>
                `;
            }

            if (s.room === "salle_reunion") {
                return `
                    <div class="dock-actions">
                        <button type="button" class="btn primary" data-action="to-stairs">Aller vers la cage d'escalier</button>
                        <button type="button" class="btn" data-action="play-tape">
                            ${this.#hasItem("cassette") ? "Écouter la Bande #401 sur le magnétophone" : "Examiner le magnétophone"}
                        </button>
                        <button type="button" class="btn subtle" data-action="back-to-corridor">Retour au couloir</button>
                    </div>
                `;
            }

            if (s.room === "escalier_boucle") {
                return `
                    <div class="dock-actions">
                        <button type="button" class="btn primary" data-action="stairs-up">Monter vers la Direction</button>
                        <button type="button" class="btn" data-action="stairs-down">Descendre aux Archives (Niveau 0)</button>
                        <button type="button" class="btn subtle" data-action="door-left">Retour Salle de Projection</button>
                    </div>
                `;
            }

            if (s.room === "couloir_infini") {
                return `
                    <div class="dock-actions">
                        ${!this.#hasItem("cassette") ? `<button type="button" class="btn" data-action="take-cassette">Ramasser l'objet au pied du pilier</button>` : ""}
                        <button type="button" class="btn primary" data-action="to-stairs">Remonter l'escalier</button>
                        <button type="button" class="btn subtle" data-action="door-right">Rejoindre la Salle de Pause par la gaine</button>
                    </div>
                `;
            }

            if (s.room === "bureau_directeur") {
                const keypadHtml = s.showKeypad
                    ? `
                        <div class="sub-panel">
                            <span class="sub-label">CLAVIER DIRECTION : <strong>${s.keypadInput.padEnd(4, "_")}</strong></span>
                            <div class="keypad-row">
                                ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0]
                                    .map((d) => `<button type="button" class="key-btn" data-action="key-digit" data-digit="${d}">${d}</button>`)
                                    .join("")}
                                <button type="button" class="key-btn clear" data-action="key-clear">EFF</button>
                            </div>
                        </div>
                    `
                    : "";

                return `
                    ${keypadHtml}
                    <div class="dock-actions">
                        <button type="button" class="btn primary" data-action="use-intercom">Répondre à l'interphone</button>
                        <button type="button" class="btn" data-action="toggle-keypad">
                            ${s.directorUnlocked ? "Prendre le monte-charge vers la Régie" : s.showKeypad ? "Rabattre le tableau" : "Écarter le tableau mural"}
                        </button>
                        <button type="button" class="btn subtle" data-action="to-stairs">Redescendre l'escalier</button>
                    </div>
                `;
            }

            if (s.room === "salle_detente") {
                const lockerHtml = s.showLocker
                    ? `
                        <div class="sub-panel">
                            <span class="sub-label">CADENAS DU CASIER (#403) :</span>
                            <div class="dial-row">
                                ${s.lockerDigits
                                    .map(
                                        (d, i) => `
                                        <div class="dial-cell">
                                            <button type="button" class="dial-step" data-action="locker-step" data-index="${i}" data-delta="-1">-</button>
                                            <span class="dial-val">${d}</span>
                                            <button type="button" class="dial-step" data-action="locker-step" data-index="${i}" data-delta="1">+</button>
                                        </div>
                                    `
                                    )
                                    .join("")}
                            </div>
                        </div>
                    `
                    : "";

                return `
                    ${lockerHtml}
                    <div class="dock-actions">
                        <button type="button" class="btn primary" data-action="to-catwalk">Accéder à la Passerelle Technique</button>
                        ${
                            !s.lockerOpened
                                ? `<button type="button" class="btn" data-action="toggle-locker">${s.showLocker ? "Lâcher le cadenas" : "Examiner le casier cadenassé"}</button>`
                                : ""
                        }
                        ${!s.hasWater ? `<button type="button" class="btn subtle" data-action="vending-water">Distributeur automatique</button>` : ""}
                        <button type="button" class="btn subtle" data-action="back-to-corridor">Retour au couloir</button>
                    </div>
                `;
            }

            if (s.room === "passerelle_maintenance") {
                return `
                    <div class="dock-actions">
                        <button type="button" class="btn primary" data-action="to-elec">Entrer dans le Local Électrique</button>
                        <button type="button" class="btn" data-action="follow-line">Suivre la ligne jaune peinte</button>
                        <button type="button" class="btn danger" data-action="jump-noclip">Passer par-dessus la rambarde</button>
                        <button type="button" class="btn subtle" data-action="door-right">Retour Salle de Pause</button>
                    </div>
                `;
            }

            if (s.room === "local_electrique") {
                return `
                    <div class="dock-actions">
                        ${
                            !s.elecBoxUnscrewed
                                ? `<button type="button" class="btn primary" data-action="unscrew-elec">Ouvrir l'armoire électrique 60Hz</button>`
                                : `<button type="button" class="btn primary" data-action="toggle-fuse">${s.powered ? "Retirer le fusible maître 60Hz" : "Réinsérer le fusible maître 60Hz"}</button>`
                        }
                        <button type="button" class="btn subtle" data-action="to-catwalk">Retour sur la passerelle</button>
                    </div>
                `;
            }

            if (s.room === "la_ligne_tour") {
                return `
                    <div class="dock-actions">
                        <button type="button" class="btn primary" data-action="to-catwalk">Revenir sur la passerelle</button>
                    </div>
                `;
            }

            if (s.room === "la_regie") {
                if (!s.breach204Open) {
                    return `
                        <div class="dock-actions">
                            ${
                                !s.regieOverride
                                    ? `<button type="button" class="btn primary" data-action="unlock-override">Déverrouiller l'écriture du statut mural (Console)</button>`
                                    : `<span class="status-note">Écriture du statut mural déverrouillée — consultez le Manuel de Routage dans votre CARNET.</span>`
                            }
                            <button type="button" class="btn" data-action="stairs-up">Remonter par le monte-charge (Direction)</button>
                        </div>
                    `;
                }

                if (!s.stillnessUnlocked) {
                    return `
                        <div class="stillness-panel">
                            <div class="still-track"><div class="agitation-fill" id="agitation-fill" style="width:100%"></div></div>
                            <div class="still-meta">
                                <span id="agitation-label">INDICE D'AGITATION : CRITIQUE (100 %) — SAS VERROUILLÉ</span>
                                <button type="button" class="btn small" data-action="force-sync">ACTIONNER L'OUVERTURE</button>
                            </div>
                        </div>
                    `;
                }

                if (!s.narratorMuted) {
                    return `
                        <div class="dock-actions">
                            <button type="button" class="btn ${s.exitBlockedByVoice ? "subtle" : "primary"}" data-action="try-exit-door">
                                ${s.exitBlockedByVoice ? "Sas verrouillé par les volets" : "Franchir le Sas d'Extraction"}
                            </button>
                            ${
                                s.exitBlockedByVoice && !s.voiceRelayCut
                                    ? `<button type="button" class="btn" data-action="cut-voice-relay">Inspecter le boîtier Relais Vocal (mur gauche)</button>`
                                    : ""
                            }
                            <button type="button" class="btn subtle" data-action="back-to-corridor">Ressortir par la brèche (Couloir)</button>
                        </div>
                    `;
                }

                return `<div class="status-note">Silence complet dans la Régie. Regardez sous l'emplacement de la barre narrative.</div>`;
            }

            if (s.room === "noclip") {
                return `
                    <div class="dock-actions">
                        <button type="button" class="btn primary" data-action="wake-in-corridor">Remonter dans le couloir central</button>
                        <button type="button" class="btn subtle" data-action="restart">Recommencer la séquence</button>
                    </div>
                `;
            }

            const elapsed = Math.max(1, Math.round((Date.now() - s.startedAt) / 1000));
            const title = ENDINGS_META[s.endingId] || "FIN DE SÉQUENCE";
            const descMap = {
                attente: "Vous n'avez jamais quitté votre chaise au Poste 427.",
                docile: "Conformité totale au protocole de l'interphone. Le couloir vous garde indéfiniment.",
                decor200: "Le code 200 n'était qu'un rideau peint en carton-pâte suspendu devant le mur jaune.",
                veritable: `Paroi dissoute en 204, capteur d'agitation déjoué, circuit 60Hz coupé et relais vocal sectionné. Durée de rétention dans le leurre : ${elapsed}s.`,
                seau: `Évasion complète hors du Shadow DOM sans jamais lâcher le seau d'entretien. Durée de rétention : ${elapsed}s.`
            };

            return `
                <div class="ending-dock">
                    <div class="ending-head">${title}</div>
                    <p class="ending-copy">${descMap[s.endingId] || ""}</p>
                    <div class="dock-actions">
                        ${
                            s.endingId === "attente" || s.endingId === "docile" || s.endingId === "decor200"
                                ? `<button type="button" class="btn primary" data-action="wake-in-corridor">Reprendre l'exploration au couloir</button>`
                                : ""
                        }
                        <button type="button" class="btn ${s.endingId === "veritable" || s.endingId === "seau" ? "primary" : "subtle"}" data-action="restart">
                            Nouvelle partie (Fins ${this.#unlockedEndings.size}/6)
                        </button>
                    </div>
                </div>
            `;
        }

        /* =====================================================================
           GÉOMÉTRIE DE PROJECTION 3D EXACTE SUR LES MURS LATÉRAUX
           u ∈ [0, 1] : profondeur (0 = bord écran proche, 1 = coin mur du fond)
           v ∈ [0, 1] : hauteur sur le mur (0 = jonction exacte moquette, 1 = plafond)
           ===================================================================== */
        #leftWallPt(u, v, bx, by, bh, H) {
            const x = u * bx;
            const yFloor = H + u * (by + bh - H);
            const yCeil = u * by;
            return { x, y: yFloor + v * (yCeil - yFloor) };
        }

        #rightWallPt(u, v, bx, by, bw, bh, W, H) {
            const x = W + u * (bx + bw - W);
            const yFloor = H + u * (by + bh - H);
            const yCeil = u * by;
            return { x, y: yFloor + v * (yCeil - yFloor) };
        }

        #fillWallQuad(ctx, ptFn, u0, u1, v0, v1, fillStyle, strokeStyle = null, lineWidth = 1.5) {
            const p00 = ptFn(u0, v0);
            const p10 = ptFn(u1, v0);
            const p11 = ptFn(u1, v1);
            const p01 = ptFn(u0, v1);
            ctx.beginPath();
            ctx.moveTo(p00.x, p00.y);
            ctx.lineTo(p10.x, p10.y);
            ctx.lineTo(p11.x, p11.y);
            ctx.lineTo(p01.x, p01.y);
            ctx.closePath();
            if (fillStyle) {
                ctx.fillStyle = fillStyle;
                ctx.fill();
            }
            if (strokeStyle) {
                ctx.strokeStyle = strokeStyle;
                ctx.lineWidth = lineWidth;
                ctx.stroke();
            }
            const minX = Math.min(p00.x, p10.x, p11.x, p01.x);
            const maxX = Math.max(p00.x, p10.x, p11.x, p01.x);
            const minY = Math.min(p00.y, p10.y, p11.y, p01.y);
            const maxY = Math.max(p00.y, p10.y, p11.y, p01.y);
            return { x: minX, y: minY, w: maxX - minX, h: maxY - minY, center: ptFn((u0 + u1) / 2, (v0 + v1) / 2) };
        }

        #drawPerspectiveSideDoor(ctx, ptFn, u0, u1, vTop, opts = {}) {
            // Chambranle (cadre bois collé au sol v=0)
            this.#fillWallQuad(ctx, ptFn, u0 - 0.02, u1 + 0.02, 0, vTop + 0.025, "#362811");
            // Vantail principal
            const box = this.#fillWallQuad(ctx, ptFn, u0, u1, 0, vTop, opts.color || "#664e24", "#261b0b", 1.8);
            // Fente lumineuse si porte entrouverte
            if (opts.ajar) {
                this.#fillWallQuad(ctx, ptFn, u1 - 0.025, u1, 0, vTop, "rgba(255, 240, 168, 0.72)");
            }
            // Vitre ou moulure haute
            this.#fillWallQuad(ctx, ptFn, u0 + 0.05, u1 - 0.05, vTop * 0.56, vTop * 0.86, "rgba(255, 246, 198, 0.18)", "#382910", 1.2);
            // Poignée laiton projetée sur le mur
            const knob = ptFn(u1 - 0.045, vTop * 0.46);
            ctx.fillStyle = "#e3c56b";
            ctx.beginPath();
            ctx.arc(knob.x, knob.y, 4, 0, Math.PI * 2);
            ctx.fill();

            // Planches clouées si placard condamné
            if (opts.boarded) {
                const a1 = ptFn(u0 - 0.03, vTop * 0.32);
                const b1 = ptFn(u1 + 0.03, vTop * 0.48);
                const a2 = ptFn(u0 - 0.03, vTop * 0.68);
                const b2 = ptFn(u1 + 0.03, vTop * 0.54);
                ctx.strokeStyle = "#8a622a";
                ctx.lineWidth = 8;
                ctx.beginPath();
                ctx.moveTo(a1.x, a1.y);
                ctx.lineTo(b1.x, b1.y);
                ctx.moveTo(a2.x, a2.y);
                ctx.lineTo(b2.x, b2.y);
                ctx.stroke();
            }
            return box;
        }

        /* =====================================================================
           RENDU PRINCIPAL CANVAS 2D
           ===================================================================== */
        #drawScene(now, dt) {
            const ctx = this.#ctx;
            if (!ctx) return;

            const s = this.#state;
            const W = 960;
            const H = 405;
            const t = now * 0.001;
            this.#hotspots = [];

            const px = (this.#mouse.inside ? this.#mouse.nx : Math.sin(t * 0.35) * 0.2) * 14;
            const py = (this.#mouse.inside ? this.#mouse.ny : Math.cos(t * 0.28) * 0.12) * 7 + Math.sin(t * 1.3) * 1.1;

            const flicker =
                !s.powered
                    ? 0
                    : Math.sin(t * 37) > 0.965 && Math.sin(t * 3.1) > 0.68
                        ? 0.58
                        : 1;

            ctx.clearRect(0, 0, W, H);

            if (s.room === "noclip") {
                this.#drawNoclip(ctx, W, H, t, px, py);
                return;
            }
            if (s.room === "ending") {
                this.#drawEndingCanvas(ctx, W, H, t, s.endingId);
                return;
            }

            const pal = this.#roomPalette(s.room);
            const vx = W / 2 + px;
            const vy = H * 0.47 + py;
            const bw = s.room === "placard_balais" ? 310 : s.room === "couloir_infini" ? 640 : 486;
            const bh = s.room === "placard_balais" ? 226 : 210;
            const bx = vx - bw / 2;
            const by = vy - bh / 2;

            const L = (u, v) => this.#leftWallPt(u, v, bx, by, bh, H);
            const R = (u, v) => this.#rightWallPt(u, v, bx, by, bw, bh, W, H);

            // 1. Plafond (trapèze propre)
            const ceilGrad = ctx.createLinearGradient(0, 0, 0, by);
            ceilGrad.addColorStop(0, pal.ceilNear);
            ceilGrad.addColorStop(1, pal.ceilFar);
            ctx.fillStyle = ceilGrad;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(W, 0);
            ctx.lineTo(bx + bw, by);
            ctx.lineTo(bx, by);
            ctx.closePath();
            ctx.fill();

            // 2. Sol / Moquette (trapèze propre SANS bande noire rectangulaire !)
            const floorGrad = ctx.createLinearGradient(0, by + bh, 0, H);
            floorGrad.addColorStop(0, pal.floorFar);
            floorGrad.addColorStop(0.22, pal.floorMid);
            floorGrad.addColorStop(1, pal.floorNear);
            ctx.fillStyle = floorGrad;
            ctx.beginPath();
            ctx.moveTo(bx, by + bh);
            ctx.lineTo(bx + bw, by + bh);
            ctx.lineTo(W, H);
            ctx.lineTo(0, H);
            ctx.closePath();
            ctx.fill();

            // Trame subtile de dalles de moquette en perspective
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(bx, by + bh);
            ctx.lineTo(bx + bw, by + bh);
            ctx.lineTo(W, H);
            ctx.lineTo(0, H);
            ctx.closePath();
            ctx.clip();
            ctx.strokeStyle = "rgba(0, 0, 0, 0.08)";
            ctx.lineWidth = 1;
            for (let k = 1; k <= 7; k++) {
                const f = k / 8;
                ctx.beginPath();
                ctx.moveTo(bx + bw * f, by + bh);
                ctx.lineTo(W * f, H);
                ctx.stroke();
            }
            ctx.restore();

            // 3. Mur gauche
            const leftGrad = ctx.createLinearGradient(0, 0, bx, 0);
            leftGrad.addColorStop(0, pal.wallNear);
            leftGrad.addColorStop(1, pal.wallFar);
            ctx.fillStyle = leftGrad;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(bx, by);
            ctx.lineTo(bx, by + bh);
            ctx.lineTo(0, H);
            ctx.closePath();
            ctx.fill();

            // 4. Mur droit
            const rightGrad = ctx.createLinearGradient(W, 0, bx + bw, 0);
            rightGrad.addColorStop(0, pal.wallNear);
            rightGrad.addColorStop(1, pal.wallFar);
            ctx.fillStyle = rightGrad;
            ctx.beginPath();
            ctx.moveTo(W, 0);
            ctx.lineTo(bx + bw, by);
            ctx.lineTo(bx + bw, by + bh);
            ctx.lineTo(W, H);
            ctx.closePath();
            ctx.fill();

            // 5. Mur du fond
            const backGrad = ctx.createLinearGradient(0, by, 0, by + bh);
            backGrad.addColorStop(0, pal.backTop);
            backGrad.addColorStop(0.15, pal.backWall);
            backGrad.addColorStop(1, pal.backBottom);
            ctx.fillStyle = backGrad;
            ctx.fillRect(bx, by, bw, bh);

            // Papier peint + plinthes projetées exactement sur les 3 murs
            if (pal.wallpaper) {
                ctx.fillStyle = "rgba(92, 78, 30, 0.13)";
                for (let x = bx + 10; x < bx + bw; x += 20) {
                    ctx.fillRect(x, by, 2, bh - 9);
                    ctx.fillRect(x + 8, by + 5, 1, bh - 16);
                }
                // Rayures verticales en perspective sur murs gauche & droit
                for (let sIdx = 1; sIdx <= 6; sIdx++) {
                    const u = sIdx / 7;
                    this.#fillWallQuad(ctx, L, u, u + 0.012, 0.045, 1, "rgba(88, 74, 28, 0.11)");
                    this.#fillWallQuad(ctx, R, u, u + 0.012, 0.045, 1, "rgba(88, 74, 28, 0.11)");
                }
                // Plinthes collées mathématiquement à v ∈ [0, 0.045]
                ctx.fillStyle = "#4f411d";
                ctx.fillRect(bx, by + bh - 9, bw, 9);
                this.#fillWallQuad(ctx, L, 0, 1, 0, 0.043, "#4a3c1a");
                this.#fillWallQuad(ctx, R, 0, 1, 0, 0.043, "#4a3c1a");
            }

            // Grille acoustique du plafond
            ctx.strokeStyle = "rgba(52, 43, 18, 0.24)";
            ctx.lineWidth = 1;
            for (let i = 1; i <= 5; i++) {
                const f = i / 6;
                const y = by * f;
                ctx.beginPath();
                ctx.moveTo(bx * f, y);
                ctx.lineTo(W - (W - (bx + bw)) * f, y);
                ctx.stroke();
            }
            for (let j = 1; j <= 4; j++) {
                const fx = j / 5;
                ctx.beginPath();
                ctx.moveTo(W * fx, 0);
                ctx.lineTo(bx + bw * fx, by);
                ctx.stroke();
            }

            // Plafonniers fluorescents (sauf couloir_infini qui dessine ses 4 néons spécifiques : 1 allumé, 3 cassés)
            if (s.room !== "couloir_infini") {
                if (s.powered) {
                    this.#drawFluorescentPanel(ctx, vx - 140, by * 0.42, 114, 14, flicker);
                    this.#drawFluorescentPanel(ctx, vx + 26, by * 0.42, 114, 14, flicker);
                } else {
                    this.#drawDeadPanel(ctx, vx - 140, by * 0.42, 114, 14);
                    this.#drawDeadPanel(ctx, vx + 26, by * 0.42, 114, 14);
                }
            }

            // 6. Éléments spécifiques de chaque salle (avec L et R pour coller aux murs !)
            this.#drawRoomDetails(ctx, s, bx, by, bw, bh, vx, vy, W, H, t, flicker, L, R);

            // Surlignage discret des objets interactifs au survol
            if (this.#hoveredHotspot && s.powered) {
                const h = this.#hoveredHotspot;
                ctx.save();
                ctx.strokeStyle = "rgba(255, 234, 145, 0.72)";
                ctx.lineWidth = 1.5;
                ctx.setLineDash([5, 4]);
                ctx.strokeRect(h.x - 2, h.y - 2, h.w + 4, h.h + 4);
                ctx.restore();
            }

            // Grain photographique organique
            if (this.#grainCanvas) {
                const pat = ctx.createPattern(this.#grainCanvas, "repeat");
                if (pat) {
                    ctx.fillStyle = pat;
                    ctx.fillRect(0, 0, W, H);
                }
            }

            // Poussières flottantes
            if (s.powered) {
                ctx.fillStyle = "rgba(255, 246, 200, 0.4)";
                for (const p of this.#dust) {
                    p.x += p.vx * dt * 0.001;
                    p.y += p.vy * dt * 0.001;
                    if (p.y < 0) p.y = H;
                    if (p.x < 0) p.x = W;
                    if (p.x > W) p.x = 0;
                    ctx.globalAlpha = p.a * flicker;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
            }

            // 7. Obscurité & Faisceau UV (pochoirs UV révélés uniquement hors tension + lampe UV active !)
            if (!s.powered) {
                this.#drawDarknessAndUV(ctx, s, W, H, bx, by, bw, bh, vx, vy, L, R);
            } else {
                if (s.uvOn) {
                    // Halo violet faible noyé par les néons 60Hz
                    const fx = this.#mouse.inside ? this.#mouse.x : W / 2;
                    const fy = this.#mouse.inside ? this.#mouse.y : H / 2;
                    const uvHalo = ctx.createRadialGradient(fx, fy, 8, fx, fy, 110);
                    uvHalo.addColorStop(0, "rgba(155, 105, 255, 0.16)");
                    uvHalo.addColorStop(1, "rgba(155, 105, 255, 0)");
                    ctx.fillStyle = uvHalo;
                    ctx.fillRect(0, 0, W, H);
                }
                const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.66);
                vig.addColorStop(0, "rgba(0,0,0,0)");
                vig.addColorStop(1, "rgba(6, 5, 2, 0.52)");
                ctx.fillStyle = vig;
                ctx.fillRect(0, 0, W, H);
            }
        }

        #roomPalette(room) {
            if (room === "la_regie" || room === "local_electrique") {
                return {
                    ceilNear: "#202220", ceilFar: "#121413",
                    wallNear: "#2a2c28", wallFar: "#181a17",
                    backTop: "#171917", backWall: "#1f211e", backBottom: "#181a17",
                    floorFar: "#141614", floorMid: "#191b19", floorNear: "#202220",
                    wallpaper: false
                };
            }
            if (room === "bureau_directeur") {
                return {
                    ceilNear: "#635535", ceilFar: "#382f1b",
                    wallNear: "#47311e", wallFar: "#271a0f",
                    backTop: "#291b10", backWall: "#332315", backBottom: "#281b10",
                    floorFar: "#1d150c", floorMid: "#291e12", floorNear: "#372a19",
                    wallpaper: false
                };
            }
            if (room === "placard_balais") {
                return {
                    ceilNear: "#353021", ceilFar: "#1e1b12",
                    wallNear: "#423b28", wallFar: "#242015",
                    backTop: "#221e14", backWall: "#2c271a", backBottom: "#221e14",
                    floorFar: "#16130c", floorMid: "#1f1b12", floorNear: "#272317",
                    wallpaper: false
                };
            }
            if (room === "salle_detente") {
                return {
                    ceilNear: "#b2ba90", ceilFar: "#78805d",
                    wallNear: "#a5ac7c", wallFar: "#727852",
                    backTop: "#81885f", backWall: "#92996c", backBottom: "#848b61",
                    floorFar: "#464934", floorMid: "#555840", floorNear: "#64674c",
                    wallpaper: true
                };
            }
            return {
                ceilNear: "#d4c686", ceilFar: "#9f9055",
                wallNear: "#c5b36c", wallFar: "#8f7e43",
                backTop: "#9e8e50", backWall: "#b3a25f", backBottom: "#a39354",
                floorFar: "#584c28", floorMid: "#6b5d32", floorNear: "#7e6e3c",
                wallpaper: true
            };
        }

        #drawFluorescentPanel(ctx, x, y, w, h, flicker) {
            ctx.save();
            ctx.fillStyle = "#474025";
            ctx.fillRect(x - 3, y - 2, w + 6, h + 4);
            ctx.fillStyle = `rgba(255, 252, 224, ${flicker})`;
            ctx.shadowColor = "rgba(255, 244, 175, 0.85)";
            ctx.shadowBlur = 22 * flicker;
            ctx.fillRect(x, y, w, h);
            ctx.restore();
        }

        #drawDeadPanel(ctx, x, y, w, h) {
            ctx.fillStyle = "#2b2718";
            ctx.fillRect(x - 3, y - 2, w + 6, h + 4);
            ctx.fillStyle = "#17150d";
            ctx.fillRect(x, y, w, h);
        }

        #drawRoomDetails(ctx, s, bx, by, bw, bh, vx, vy, W, H, t, flicker, L, R) {
            if (s.room === "bureau_427") {
                // Porte latérale droite parfaitement projetée sur le mur droit !
                const doorBox = this.#drawPerspectiveSideDoor(ctx, R, 0.36, 0.68, 0.78, { ajar: true });
                this.#hotspots.push({ ...doorBox, action: "leave-desk" });

                // Bureau + Moniteur CRT
                ctx.fillStyle = "#574528";
                ctx.fillRect(vx - 138, by + bh - 60, 276, 60);
                ctx.fillStyle = "#3a2e1a";
                ctx.fillRect(vx - 138, by + bh - 60, 276, 7);

                ctx.fillStyle = "#c5bb9c";
                ctx.fillRect(vx - 58, by + bh - 134, 116, 74);
                ctx.fillStyle = s.pcUnplugged || !s.powered ? "#101210" : "#0b2416";
                ctx.fillRect(vx - 48, by + bh - 125, 96, 54);
                if (!s.pcUnplugged && s.powered) {
                    ctx.fillStyle = "#56f09f";
                    ctx.font = "bold 20px monospace";
                    ctx.textAlign = "center";
                    ctx.fillText("404", vx, by + bh - 95);
                    ctx.font = "9px monospace";
                    ctx.fillText("NOT FOUND", vx, by + bh - 80);
                }
                this.#hotspots.push({ x: vx - 58, y: by + bh - 134, w: 116, h: 74, action: "unplug-pc" });

                ctx.fillStyle = "#262012";
                ctx.fillRect(bx + 26, by + 24, 62, 24);
                ctx.fillStyle = "#e6d58e";
                ctx.font = "bold 12px monospace";
                ctx.textAlign = "center";
                ctx.fillText("427", bx + 57, by + 40);
                return;
            }

            if (s.room === "couloir_deux_portes") {
                // Afficheur mécanique 404 (avec vitre plexiglas + 4 vis tant que non dévissé !)
                const code = s.flaps.join("");
                ctx.fillStyle = "#1a170e";
                ctx.fillRect(vx - 70, by + 12, 140, 44);
                ctx.strokeStyle = "#6e5f32";
                ctx.lineWidth = 2;
                ctx.strokeRect(vx - 70, by + 12, 140, 44);
                for (let i = 0; i < 3; i++) {
                    const fx = vx - 55 + i * 39;
                    ctx.fillStyle = "#0e0d08";
                    ctx.fillRect(fx, by + 18, 31, 32);
                    ctx.fillStyle = "#f2dc7e";
                    ctx.font = "bold 20px monospace";
                    ctx.textAlign = "center";
                    ctx.fillText(code[i], fx + 15.5, by + 41);
                }
                if (!s.plaqueUnscrewed) {
                    ctx.fillStyle = "rgba(210, 230, 240, 0.14)";
                    ctx.fillRect(vx - 70, by + 12, 140, 44);
                    ctx.fillStyle = "#b8b094";
                    [[vx - 65, by + 17], [vx + 65, by + 17], [vx - 65, by + 51], [vx + 65, by + 51]].forEach(([sx, sy]) => {
                        ctx.beginPath();
                        ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
                        ctx.fill();
                    });
                }
                this.#hotspots.push({ x: vx - 70, y: by + 12, w: 140, h: 44, action: "inspect-plaque" });

                // Brèche centrale ouverte si code 204 validé !
                if (s.breach204Open) {
                    ctx.fillStyle = "#0d100f";
                    ctx.fillRect(vx - 44, by + bh - 134, 88, 134);
                    ctx.strokeStyle = "#56e39f";
                    ctx.lineWidth = 2;
                    ctx.strokeRect(vx - 44, by + bh - 134, 88, 134);
                    ctx.fillStyle = "#79f2b6";
                    ctx.font = "bold 10px monospace";
                    ctx.textAlign = "center";
                    ctx.fillText("BRÈCHE 204", vx, by + bh - 66);
                    this.#hotspots.push({ x: vx - 44, y: by + bh - 134, w: 88, h: 134, action: "enter-breach" });
                }

                // Portes Gauche & Droite
                this.#drawDetailedDoor(ctx, vx - 166, by + bh - 138, 94, 138, "GAUCHE", false);
                this.#hotspots.push({ x: vx - 166, y: by + bh - 138, w: 94, h: 138, action: "door-left" });

                this.#drawDetailedDoor(ctx, vx + 72, by + bh - 138, 94, 138, "DROITE", false);
                this.#hotspots.push({ x: vx + 72, y: by + bh - 138, w: 94, h: 138, action: "door-right" });

                // Placard d'entretien parfaitement projeté sur le mur gauche !
                const closetBox = this.#drawPerspectiveSideDoor(ctx, L, 0.34, 0.66, 0.76, {
                    color: "#57492a",
                    boarded: s.closetBoarded
                });
                this.#hotspots.push({ ...closetBox, action: "enter-closet" });

                // Porte retour vers le Poste 427 projetée sur le mur droit !
                const deskDoor = this.#drawPerspectiveSideDoor(ctx, R, 0.34, 0.66, 0.76, {
                    color: "#614a22"
                });
                this.#hotspots.push({ ...deskDoor, action: "back-to-desk" });

                if (s.hasTeapot) {
                    ctx.fillStyle = "#ebe9df";
                    ctx.beginPath();
                    ctx.arc(vx + 56, by + bh - 10, 9, 0, Math.PI * 2);
                    ctx.fill();
                }
                return;
            }

            if (s.room === "salle_reunion") {
                // Écran de projection : affiche "DIAPO 3 / 8" UNIQUEMENT si secteur sous tension ! (Indice #2 = 3)
                ctx.fillStyle = s.powered ? "#ece7d1" : "#2e2b20";
                ctx.fillRect(vx - 122, by + 16, 244, 88);
                ctx.strokeStyle = "#403720";
                ctx.lineWidth = 2;
                ctx.strokeRect(vx - 122, by + 16, 244, 88);
                if (s.powered) {
                    ctx.fillStyle = "#292418";
                    ctx.font = "bold 13px monospace";
                    ctx.textAlign = "center";
                    ctx.fillText("DIAPO 3 / 8", vx, by + 44);
                    ctx.font = "10.5px monospace";
                    ctx.fillText("CONFORMITÉ DES ESPACES D'ATTENTE", vx, by + 68);
                    ctx.fillText("NE PAS MODIFIER LE STATUT", vx, by + 86);
                }

                // Magnétophone à bande sur une desserte à droite
                ctx.fillStyle = "#47371f";
                ctx.fillRect(bx + bw - 92, by + bh - 58, 74, 58);
                ctx.fillStyle = "#24221c";
                ctx.fillRect(bx + bw - 82, by + bh - 76, 54, 18);
                ctx.fillStyle = "#b5aa88";
                ctx.beginPath();
                ctx.arc(bx + bw - 67, by + bh - 67, 5.5, 0, Math.PI * 2);
                ctx.arc(bx + bw - 43, by + bh - 67, 5.5, 0, Math.PI * 2);
                ctx.fill();
                this.#hotspots.push({ x: bx + bw - 86, y: by + bh - 80, w: 64, h: 40, action: "play-tape" });

                // EXACTEMENT 5 CHAISES autour de la table de réunion (Indice #1 = 5 !)
                const chairColor = "#33291a";
                // Chaise 1 (bout de table au fond)
                ctx.fillStyle = chairColor;
                ctx.fillRect(vx - 20, by + bh - 82, 40, 34);
                // Chaises 2 & 3 (côté gauche de la table)
                ctx.fillRect(vx - 118, by + bh - 48, 30, 44);
                ctx.fillRect(vx - 154, by + bh - 4, 34, 52);
                // Chaises 4 & 5 (côté droit de la table)
                ctx.fillRect(vx + 88, by + bh - 48, 30, 44);
                ctx.fillRect(vx + 120, by + bh - 4, 34, 52);

                // Table de réunion centrale en perspective
                ctx.fillStyle = "#5c4626";
                ctx.beginPath();
                ctx.moveTo(vx - 72, by + bh - 54);
                ctx.lineTo(vx + 72, by + bh - 54);
                ctx.lineTo(vx + 150, H);
                ctx.lineTo(vx - 150, H);
                ctx.closePath();
                ctx.fill();
                ctx.strokeStyle = "#3b2c16";
                ctx.lineWidth = 2;
                ctx.stroke();
                return;
            }

            if (s.room === "escalier_boucle") {
                for (let i = 0; i < 8; i++) {
                    ctx.fillStyle = i % 2 === 0 ? "#8a7a46" : "#736437";
                    ctx.fillRect(bx + 28, by + bh - 18 - i * 16, bw * 0.4, 15);
                    ctx.fillStyle = i % 2 === 0 ? "#4d4325" : "#3a321b";
                    ctx.fillRect(bx + bw * 0.54, by + 38 + i * 18, bw * 0.38, 16);
                }
                ctx.fillStyle = "#efe2a3";
                ctx.font = "bold 11px monospace";
                ctx.textAlign = "center";
                ctx.fillText("DIRECTION ↑", bx + bw * 0.28, by + 24);
                ctx.fillText("ARCHIVES ↓", bx + bw * 0.73, by + 24);
                this.#hotspots.push({ x: bx + 28, y: by + 20, w: bw * 0.4, h: bh - 20, action: "stairs-up" });
                this.#hotspots.push({ x: bx + bw * 0.54, y: by + 20, w: bw * 0.38, h: bh - 20, action: "stairs-down" });
                return;
            }

            if (s.room === "couloir_infini") {
                // 4 PLAFONNIERS DANS LES ARCHIVES : 3 CASSÉS/ÉTEINTS, 1 SEUL ALLUMÉ (Indice #3 = 1 !)
                const slotsX = [vx - 240, vx - 105, vx + 30, vx + 165];
                slotsX.forEach((sx, idx) => {
                    if (idx === 2 && s.powered) {
                        this.#drawFluorescentPanel(ctx, sx, by * 0.44, 82, 12, flicker);
                    } else {
                        this.#drawDeadPanel(ctx, sx, by * 0.44, 82, 12);
                    }
                });

                const pillars = [
                    { x: vx - 235, w: 50, h: 256, y: by - 22, c: "#a39250" },
                    { x: vx + 185, w: 50, h: 256, y: by - 22, c: "#a39250" },
                    { x: vx - 138, w: 36, h: 210, y: by, c: "#8a7a40" },
                    { x: vx + 103, w: 36, h: 210, y: by, c: "#8a7a40" },
                    { x: vx - 62, w: 22, h: 164, y: by + 22, c: "#736534" },
                    { x: vx + 40, w: 22, h: 164, y: by + 22, c: "#736534" }
                ];
                for (const p of pillars) {
                    ctx.fillStyle = p.c;
                    ctx.fillRect(p.x, p.y, p.w, p.h);
                    ctx.fillStyle = "rgba(0,0,0,0.18)";
                    ctx.fillRect(p.x + p.w - 6, p.y, 6, p.h);
                }

                // Cassette #401 au pied du pilier gauche
                if (!this.#hasItem("cassette")) {
                    ctx.fillStyle = "#1c1a14";
                    ctx.fillRect(vx - 130, by + bh - 12, 24, 14);
                    ctx.strokeStyle = "#d9c67e";
                    ctx.lineWidth = 1;
                    ctx.strokeRect(vx - 130, by + bh - 12, 24, 14);
                    this.#hotspots.push({ x: vx - 138, y: by + bh - 20, w: 40, h: 28, action: "take-cassette" });
                }
                return;
            }

            if (s.room === "bureau_directeur") {
                ctx.fillStyle = s.showKeypad || s.directorUnlocked ? "#141310" : "#5e4122";
                ctx.fillRect(vx - 62, by + 24, 124, 76);
                ctx.strokeStyle = "#b59247";
                ctx.lineWidth = 3;
                ctx.strokeRect(vx - 62, by + 24, 124, 76);
                if (s.directorUnlocked) {
                    ctx.fillStyle = "#56e39f";
                    ctx.font = "bold 12px monospace";
                    ctx.textAlign = "center";
                    ctx.fillText("MONTE-CHARGE", vx, by + 65);
                } else if (s.showKeypad) {
                    ctx.fillStyle = "#56f09f";
                    ctx.font = "bold 16px monospace";
                    ctx.textAlign = "center";
                    ctx.fillText(s.keypadInput.padEnd(4, "•"), vx, by + 68);
                } else {
                    ctx.fillStyle = "#876537";
                    ctx.fillRect(vx - 48, by + 36, 96, 52);
                }
                this.#hotspots.push({ x: vx - 62, y: by + 24, w: 124, h: 76, action: "toggle-keypad" });

                ctx.fillStyle = "#4a2d17";
                ctx.fillRect(vx - 152, by + bh - 58, 304, 58);
                ctx.fillStyle = s.powered && Math.sin(t * 5) > 0 ? "#e05246" : "#4a1b17";
                ctx.beginPath();
                ctx.arc(vx + 86, by + bh - 62, 5.5, 0, Math.PI * 2);
                ctx.fill();
                this.#hotspots.push({ x: vx + 68, y: by + bh - 76, w: 36, h: 28, action: "use-intercom" });
                return;
            }

            if (s.room === "salle_detente") {
                // Distributeur à gauche
                ctx.fillStyle = "#b4b396";
                ctx.fillRect(bx + 28, by + bh - 152, 86, 152);
                ctx.fillStyle = s.powered ? "#1c2e22" : "#111311";
                ctx.fillRect(bx + 38, by + bh - 138, 54, 84);
                if (s.powered) {
                    ctx.fillStyle = "#79e6a8";
                    ctx.font = "bold 10px monospace";
                    ctx.textAlign = "center";
                    ctx.fillText("404ml", bx + 65, by + bh - 94);
                }
                this.#hotspots.push({ x: bx + 28, y: by + bh - 152, w: 86, h: 152, action: "vending-water" });

                // Casier d'entretien métallique au centre (avec cadenas)
                ctx.fillStyle = "#6c7369";
                ctx.fillRect(vx - 36, by + bh - 148, 68, 148);
                ctx.strokeStyle = "#353b33";
                ctx.lineWidth = 2;
                ctx.strokeRect(vx - 36, by + bh - 148, 68, 148);
                if (!s.lockerOpened) {
                    ctx.fillStyle = "#d4b446";
                    ctx.fillRect(vx + 16, by + bh - 78, 10, 14);
                    this.#hotspots.push({ x: vx - 36, y: by + bh - 148, w: 68, h: 148, action: "toggle-locker" });
                }

                // Porte vers Passerelle à droite
                this.#drawDetailedDoor(ctx, bx + bw - 118, by + bh - 136, 88, 136, "PASSERELLE", false);
                this.#hotspots.push({ x: bx + bw - 118, y: by + bh - 136, w: 88, h: 136, action: "to-catwalk" });
                return;
            }

            if (s.room === "passerelle_maintenance" || s.room === "la_ligne_tour") {
                const voidGrad = ctx.createLinearGradient(0, by + bh, 0, H);
                voidGrad.addColorStop(0, "#383117");
                voidGrad.addColorStop(1, "#100e06");
                ctx.fillStyle = voidGrad;
                ctx.fillRect(0, by + bh, W, H - (by + bh));

                ctx.fillStyle = "#36342c";
                ctx.beginPath();
                ctx.moveTo(vx - 92, by + bh);
                ctx.lineTo(vx + 92, by + bh);
                ctx.lineTo(vx + 225, H);
                ctx.lineTo(vx - 225, H);
                ctx.closePath();
                ctx.fill();

                if (s.room === "passerelle_maintenance") {
                    const elecDoor = this.#drawPerspectiveSideDoor(ctx, L, 0.42, 0.74, 0.76, { color: "#444a46" });
                    this.#hotspots.push({ ...elecDoor, action: "to-elec" });
                }

                ctx.strokeStyle = "#ffd60a";
                ctx.lineWidth = 6;
                ctx.beginPath();
                ctx.moveTo(vx, H);
                ctx.lineTo(vx - 8, by + bh + 35);
                ctx.lineTo(vx + 12, by + bh);
                if (s.room === "la_ligne_tour") {
                    ctx.lineTo(vx + 12, by + 50);
                    ctx.lineTo(vx - 90, by + 50);
                    ctx.lineTo(vx - 90, by + 115);
                    ctx.lineTo(vx + 60, by + 115);
                }
                ctx.stroke();
                return;
            }

            if (s.room === "local_electrique") {
                // Armoire haute tension 60Hz au centre
                ctx.fillStyle = "#2d3230";
                ctx.fillRect(vx - 80, by + 26, 160, 156);
                ctx.strokeStyle = "#565e5a";
                ctx.lineWidth = 3;
                ctx.strokeRect(vx - 80, by + 26, 160, 156);

                if (!s.elecBoxUnscrewed) {
                    ctx.fillStyle = "#d4b446";
                    ctx.font = "bold 11px monospace";
                    ctx.textAlign = "center";
                    ctx.fillText("ARMOIRE 60Hz (SCELLÉE)", vx, by + 104);
                    this.#hotspots.push({ x: vx - 80, y: by + 26, w: 160, h: 156, action: "unscrew-elec" });
                } else {
                    ctx.fillStyle = "#141716";
                    ctx.fillRect(vx - 66, by + 40, 132, 128);
                    ctx.fillStyle = s.powered ? "#e05a4f" : "#2b302e";
                    ctx.fillRect(vx - 18, by + 82, 36, 44);
                    ctx.fillStyle = "#e6dbb0";
                    ctx.font = "bold 10px monospace";
                    ctx.textAlign = "center";
                    ctx.fillText(s.powered ? "FUSIBLE 60Hz EN PLACE" : "LOGEMENT VIDE", vx, by + 62);
                    this.#hotspots.push({ x: vx - 66, y: by + 40, w: 132, h: 128, action: "toggle-fuse" });
                }
                return;
            }

            if (s.room === "placard_balais") {
                ctx.fillStyle = "#4d4734";
                for (let y = by + 35; y < by + bh - 45; y += 44) {
                    ctx.fillRect(bx + 18, y, bw - 36, 6);
                }
                ctx.fillStyle = "#735f3c";
                ctx.fillRect(bx + 32, by + 41, 68, 38);
                if (!this.#hasItem("bucket")) {
                    ctx.fillStyle = "#929799";
                    ctx.beginPath();
                    ctx.moveTo(vx - 22, by + bh - 44);
                    ctx.lineTo(vx + 22, by + bh - 44);
                    ctx.lineTo(vx + 16, by + bh - 6);
                    ctx.lineTo(vx - 16, by + bh - 6);
                    ctx.closePath();
                    ctx.fill();
                    this.#hotspots.push({ x: vx - 24, y: by + bh - 56, w: 48, h: 52, action: "take-bucket" });
                }
                return;
            }

            if (s.room === "la_regie") {
                // Boîtier RELAIS VOCAL parfaitement projeté sur le mur gauche + câble jaune descendant vers la barre du Narrateur !
                const relayBox = this.#fillWallQuad(
                    ctx,
                    L,
                    0.38,
                    0.62,
                    0.38,
                    0.68,
                    s.voiceRelayCut ? "#191c1a" : "#38362a",
                    s.voiceRelayCut ? "#4a524d" : "#cbb04b",
                    2
                );
                if (s.exitBlockedByVoice && !s.voiceRelayCut) {
                    this.#hotspots.push({ ...relayBox, action: "cut-voice-relay" });
                }

                // Câble d'alimentation jaune reliant le boîtier gauche au bas de l'écran (vers "NARRATEUR")
                const cableStart = L(0.5, 0.38);
                const cableFloor = L(0.5, 0.02);
                ctx.strokeStyle = s.voiceRelayCut ? "#2e2d24" : "#e6c340";
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.moveTo(cableStart.x, cableStart.y);
                ctx.lineTo(cableFloor.x, cableFloor.y);
                if (!s.voiceRelayCut) {
                    ctx.lineTo(140, H);
                }
                ctx.stroke();

                // Pupitre & moniteurs de surveillance
                ctx.fillStyle = "#262926";
                ctx.fillRect(bx + 20, by + bh - 64, 236, 64);
                for (let i = 0; i < 3; i++) {
                    const mx = bx + 26 + i * 74;
                    ctx.fillStyle = "#101210";
                    ctx.fillRect(mx, by + 22, 64, 44);
                    ctx.fillStyle = s.powered ? "#a69554" : "#11241e";
                    ctx.fillRect(mx + 4, by + 26, 56, 36);
                }

                // Sas d'Extraction (visible une fois la brèche 204 ouverte)
                if (s.breach204Open) {
                    const open = s.stillnessUnlocked && !s.exitBlockedByVoice;
                    const sx = bx + bw - 148;
                    const sy = by + bh - 152;
                    ctx.fillStyle = open ? "#e9f5ec" : "#252825";
                    ctx.fillRect(sx, sy, 120, 152);
                    ctx.strokeStyle = s.stillnessUnlocked ? (s.exitBlockedByVoice ? "#d9534f" : "#56e39f") : "#6e6440";
                    ctx.lineWidth = 3;
                    ctx.strokeRect(sx, sy, 120, 152);
                    ctx.fillStyle = open ? "#0f291a" : "#d8cca0";
                    ctx.font = "bold 10.5px monospace";
                    ctx.textAlign = "center";
                    ctx.fillText(
                        s.exitBlockedByVoice ? "VOLETS FERMÉS" : s.stillnessUnlocked ? "SAS OUVERT" : "CAPTEUR ACTIF",
                        sx + 60,
                        sy + 68
                    );
                    if (s.stillnessUnlocked && !s.narratorMuted) {
                        this.#hotspots.push({ x: sx, y: sy, w: 120, h: 152, action: "try-exit-door" });
                    }
                }
            }
        }

        #drawDetailedDoor(ctx, x, y, w, h, label, highlighted) {
            ctx.fillStyle = "#3a2c13";
            ctx.fillRect(x - 3, y - 3, w + 6, h + 3);
            const dGrad = ctx.createLinearGradient(x, y, x + w, y + h);
            dGrad.addColorStop(0, "#7a5e2d");
            dGrad.addColorStop(1, "#57421e");
            ctx.fillStyle = dGrad;
            ctx.fillRect(x, y, w, h);

            if (highlighted) {
                ctx.strokeStyle = "rgba(245, 224, 134, 0.78)";
                ctx.lineWidth = 2;
                ctx.strokeRect(x - 1, y - 1, w + 2, h + 2);
            }

            ctx.fillStyle = "rgba(255, 246, 198, 0.22)";
            ctx.fillRect(x + 15, y + 16, w - 30, 42);
            ctx.strokeStyle = "#3d2e14";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x + 15, y + 16, w - 30, 42);

            ctx.fillStyle = "#e3c56b";
            ctx.beginPath();
            ctx.arc(x + w - 13, y + h * 0.56, 4.2, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#1b160b";
            ctx.fillRect(x + 12, y + h - 27, w - 24, 16);
            ctx.fillStyle = "#ebd88c";
            ctx.font = "bold 9.5px monospace";
            ctx.textAlign = "center";
            ctx.fillText(label, x + w / 2, y + h - 16);
        }

        /* =====================================================================
           OBSCURITÉ & POCHOIRS UV LOCALISÉS SUR LES MURS (ZÉRO SPOILER TEXTUEL)
           ===================================================================== */
        #drawDarknessAndUV(ctx, s, W, H, bx, by, bw, bh, vx, vy, L, R) {
            const fx = this.#mouse.inside ? this.#mouse.x : W / 2;
            const fy = this.#mouse.inside ? this.#mouse.y : H / 2;
            const radius = s.uvOn ? 185 : 95;

            const mask = ctx.createRadialGradient(fx, fy, 12, fx, fy, radius);
            if (s.uvOn) {
                mask.addColorStop(0, "rgba(32, 18, 68, 0.14)");
                mask.addColorStop(0.62, "rgba(12, 10, 28, 0.76)");
                mask.addColorStop(1, "rgba(3, 4, 9, 0.97)");
            } else {
                mask.addColorStop(0, "rgba(10, 12, 16, 0.65)");
                mask.addColorStop(1, "rgba(3, 4, 8, 0.98)");
            }
            ctx.fillStyle = mask;
            ctx.fillRect(0, 0, W, H);

            if (!s.uvOn) return;

            // Révéler uniquement les pochoirs UV situés dans le faisceau de la lampe UV !
            const marks = this.#uvStencilsForRoom(s, bx, by, bw, bh, vx, vy, W, H, L, R);
            if (!marks.length) return;

            ctx.save();
            ctx.beginPath();
            ctx.arc(fx, fy, radius * 0.86, 0, Math.PI * 2);
            ctx.clip();

            ctx.fillStyle = "#62f7d6";
            ctx.shadowColor = "#7c5cff";
            ctx.shadowBlur = 16;
            ctx.textAlign = "center";

            for (const m of marks) {
                ctx.font = m.font || "bold 22px monospace";
                ctx.fillText(m.text, m.x, m.y);
            }
            ctx.restore();
        }

        #uvStencilsForRoom(s, bx, by, bw, bh, vx, vy, W, H, L, R) {
            // Les 4 indices UV du digicode Direction (I=7, II=4, III=9, IV=2) placés à différents endroits !
            if (s.room === "bureau_427") {
                const p = L(0.52, 0.62);
                return [{ text: "[ I  :  7 ]", x: p.x, y: p.y }];
            }
            if (s.room === "salle_reunion") {
                return [{ text: "[ II  :  4 ]", x: vx, y: by + 64 }];
            }
            if (s.room === "salle_detente") {
                const p = R(0.48, 0.64);
                return [{ text: "[ III  :  9 ]", x: p.x, y: p.y }];
            }
            if (s.room === "couloir_infini") {
                return [{ text: "[ IV  :  2 ]", x: vx - 120, y: by + 98 }];
            }
            if (s.room === "la_regie") {
                const list = [];
                if (s.exitBlockedByVoice && !s.voiceRelayCut) {
                    const p = L(0.5, 0.78);
                    list.push({ text: "RELAIS VOCAL ↓", x: p.x, y: p.y, font: "bold 14px monospace" });
                }
                if (s.voiceRelayCut) {
                    list.push({ text: "↓  SOUS LE CADRE  ↓", x: W - 95, y: H - 18, font: "bold 14px monospace" });
                }
                return list;
            }
            return [];
        }

        #drawNoclip(ctx, W, H, t, px, py) {
            ctx.fillStyle = "#06070a";
            ctx.fillRect(0, 0, W, H);
            ctx.strokeStyle = "rgba(218, 198, 118, 0.22)";
            ctx.lineWidth = 1;
            const cx = W / 2 + px * 2;
            const cy = H * 0.35 + py * 2;
            for (let i = -8; i <= 8; i++) {
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(cx + i * 160, H + 40);
                ctx.stroke();
            }
            for (let r = 1; r <= 7; r++) {
                const y = cy + Math.pow(r / 7, 1.8) * (H - cy);
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(W, y);
                ctx.stroke();
            }
            const floatY = 38 + Math.sin(t * 1.3) * 6;
            ctx.strokeStyle = "#d9c26c";
            ctx.strokeRect(cx - 78, floatY, 156, 52);
            ctx.fillStyle = "#d9c26c";
            ctx.font = "11px monospace";
            ctx.textAlign = "center";
            ctx.fillText("SECTEUR 404 (AU-DESSUS)", cx, floatY + 30);
        }

        #drawEndingCanvas(ctx, W, H, t, endingId) {
            if (endingId === "decor200") {
                // Panneau en carton-pâte "200 OK" suspendu par deux ficelles devant le papier peint jaune !
                ctx.fillStyle = "#b3a25f";
                ctx.fillRect(0, 0, W, H);
                ctx.strokeStyle = "#3a3015";
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(W / 2 - 140, 0);
                ctx.lineTo(W / 2 - 140, 85);
                ctx.moveTo(W / 2 + 140, 0);
                ctx.lineTo(W / 2 + 140, 85);
                ctx.stroke();

                ctx.fillStyle = "#87ceeb";
                ctx.fillRect(W / 2 - 190, 85, 380, 230);
                ctx.fillStyle = "#4d9e3f";
                ctx.fillRect(W / 2 - 190, 245, 380, 70);
                ctx.strokeStyle = "#8c6d3f";
                ctx.lineWidth = 6;
                ctx.strokeRect(W / 2 - 190, 85, 380, 230);

                ctx.fillStyle = "#163012";
                ctx.font = "bold 28px monospace";
                ctx.textAlign = "center";
                ctx.fillText("200 OK — VOUS ÊTES LIBRE*", W / 2, 175);
                ctx.font = "11px monospace";
                ctx.fillText("*Décor homologué par le Département 404", W / 2, 205);
                return;
            }

            const isEscaped = endingId === "veritable" || endingId === "seau";
            const bg = ctx.createLinearGradient(0, 0, 0, H);
            if (isEscaped) {
                bg.addColorStop(0, "#07111a");
                bg.addColorStop(1, "#0d1f1c");
            } else {
                bg.addColorStop(0, "#242013");
                bg.addColorStop(1, "#14120a");
            }
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, W, H);

            if (isEscaped) {
                for (let i = 0; i < 65; i++) {
                    const sx = (i * 157) % W;
                    const sy = (i * 97) % H;
                    const alpha = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.8 + i));
                    ctx.fillStyle = `rgba(180, 245, 220, ${alpha})`;
                    ctx.fillRect(sx, sy, 2, 2);
                }
            }

            ctx.fillStyle = isEscaped ? "#6ff2b6" : "#e3cf82";
            ctx.font = "bold 34px monospace";
            ctx.textAlign = "center";
            ctx.fillText(
                endingId === "seau" ? "204 // BUCKET ESCAPE" : isEscaped ? "204 NO CONTENT" : "404 PERMANENT",
                W / 2,
                H / 2 - 10
            );
            ctx.fillStyle = isEscaped ? "#b8e8d4" : "#b8a76a";
            ctx.font = "13px monospace";
            ctx.fillText(
                isEscaped
                    ? "CONTENEUR DISSOLU — AUCUNE DONNÉE EXPOSÉE"
                    : "LA RÉTENTION DU SECTEUR 404 SE POURSUIT SANS INCIDENT",
                W / 2,
                H / 2 + 24
            );
        }

        static #styles() {
            return `
                :host {
                    display: block;
                    font-family: "Inter", "Segoe UI", system-ui, -apple-system, sans-serif;
                    color: #e6dbb0;
                    user-select: none;
                }

                *, *::before, *::after {
                    box-sizing: border-box;
                }

                [hidden] {
                    display: none !important;
                }

                .shell {
                    display: grid;
                    grid-template-rows: auto auto auto auto auto;
                    background: #11100b;
                    border: 1px solid rgba(212, 192, 118, 0.28);
                    border-radius: 6px;
                    overflow: hidden;
                    box-shadow: 0 28px 70px rgba(0, 0, 0, 0.78);
                }

                .topbar {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    justify-content: space-between;
                    gap: 8px;
                    padding: 7px 14px;
                    background: #14130d;
                    border-bottom: 1px solid rgba(212, 192, 118, 0.2);
                    font-family: ui-monospace, "Courier New", monospace;
                    font-size: 11.5px;
                }

                .topbar-group {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    gap: 7px;
                }

                .http-tag {
                    background: #cbb04b;
                    color: #121008;
                    font-weight: 800;
                    padding: 2px 7px;
                    border-radius: 2px;
                    letter-spacing: 0.08em;
                }

                .room-title {
                    font-weight: 700;
                    letter-spacing: 0.05em;
                    color: #efe2ab;
                }

                .meta-chip {
                    color: #a89962;
                    border: 1px solid rgba(212, 192, 118, 0.22);
                    padding: 2px 7px;
                    border-radius: 2px;
                }

                .meta-chip.power-off {
                    color: #82e8ff;
                    border-color: rgba(130, 232, 255, 0.4);
                }

                .top-btn {
                    background: #1e1c13;
                    color: #dfd196;
                    border: 1px solid rgba(212, 192, 118, 0.32);
                    padding: 4px 9px;
                    border-radius: 3px;
                    font-family: inherit;
                    font-size: 11px;
                    cursor: pointer;
                }

                .top-btn:hover {
                    background: #2b281b;
                    border-color: #e6cf7a;
                }

                .top-btn.audio-on {
                    border-color: #56e39f;
                    color: #8bf5c2;
                }

                .stage-wrap {
                    position: relative;
                    background: #080806;
                    line-height: 0;
                }

                #scene-canvas {
                    display: block;
                    width: 100%;
                    height: auto;
                    max-height: calc(100vh - 265px);
                    min-height: 230px;
                    object-fit: cover;
                }

                /* BARRE D'INVENTAIRE */
                .inventory-bar {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    gap: 8px;
                    padding: 6px 14px;
                    background: #12110b;
                    border-top: 1px solid rgba(212, 192, 118, 0.16);
                    font-family: ui-monospace, monospace;
                    font-size: 11px;
                }

                .inv-title {
                    color: #938654;
                    letter-spacing: 0.06em;
                }

                .inv-empty {
                    color: #635a39;
                }

                .inv-slots {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 6px;
                }

                .inv-item {
                    background: #1d1b12;
                    color: #e8daa2;
                    border: 1px solid rgba(212, 192, 118, 0.36);
                    padding: 3px 9px;
                    border-radius: 2px;
                    font-family: inherit;
                    font-size: 11px;
                    cursor: pointer;
                }

                .inv-item:hover {
                    border-color: #f0df99;
                }

                .inv-item.active {
                    background: #281d45;
                    color: #c9b8ff;
                    border-color: #8c6eff;
                    box-shadow: 0 0 10px rgba(140, 110, 255, 0.45);
                }

                /* TIROIR CARNET */
                .notes-drawer {
                    position: absolute;
                    inset: 0 0 0 auto;
                    width: min(390px, 100%);
                    background: rgba(15, 14, 10, 0.97);
                    border-left: 1px solid rgba(212, 192, 118, 0.35);
                    display: flex;
                    flex-direction: column;
                    line-height: 1.45;
                    z-index: 5;
                }

                .drawer-head {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 9px 14px;
                    border-bottom: 1px solid rgba(212, 192, 118, 0.22);
                    font-family: ui-monospace, monospace;
                    font-size: 11.5px;
                    font-weight: 700;
                    color: #ebd789;
                }

                .drawer-close {
                    background: transparent;
                    color: #bfb074;
                    border: 1px solid rgba(212, 192, 118, 0.35);
                    padding: 2px 8px;
                    font-family: inherit;
                    font-size: 11px;
                    cursor: pointer;
                }

                .drawer-list {
                    padding: 12px 14px;
                    overflow-y: auto;
                    display: flex;
                    flex-direction: column;
                    gap: 14px;
                    scrollbar-color: #544a28 #12110b;
                    scrollbar-width: thin;
                }

                .drawer-section h3 {
                    margin: 0 0 8px;
                    font-family: ui-monospace, monospace;
                    font-size: 11px;
                    letter-spacing: 0.08em;
                    color: #a89962;
                }

                .note-entry {
                    background: rgba(255, 245, 195, 0.05);
                    border-left: 2px solid #cbb04b;
                    padding: 8px 10px;
                    margin-bottom: 8px;
                }

                .note-entry h4 {
                    margin: 0 0 4px;
                    font-family: ui-monospace, monospace;
                    font-size: 11px;
                    color: #f0df99;
                }

                .note-entry p {
                    margin: 0;
                    font-size: 12px;
                    color: #cfc499;
                }

                .endings-list {
                    list-style: none;
                    margin: 0;
                    padding: 0;
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                    font-family: ui-monospace, monospace;
                    font-size: 11px;
                    color: #7c734f;
                }

                .endings-list li.found {
                    color: #79e6b2;
                }

                /* DOCK D'ACTIONS */
                .control-dock {
                    padding: 10px 14px;
                    background: #17160f;
                    border-top: 1px solid rgba(212, 192, 118, 0.22);
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }

                .dock-actions {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 8px;
                }

                .status-note {
                    font-family: ui-monospace, monospace;
                    font-size: 12px;
                    color: #bfb27c;
                }

                .btn {
                    background: #232016;
                    color: #ede0aa;
                    border: 1px solid rgba(212, 192, 118, 0.36);
                    padding: 6px 12px;
                    border-radius: 3px;
                    font-family: inherit;
                    font-size: 12.5px;
                    font-weight: 500;
                    cursor: pointer;
                }

                .btn:hover {
                    background: #302c1d;
                    border-color: #ebd680;
                }

                .btn.primary {
                    background: #ccb04c;
                    color: #151208;
                    border-color: #e0c766;
                    font-weight: 700;
                }

                .btn.subtle {
                    background: transparent;
                    color: #b5a772;
                    border-color: rgba(212, 192, 118, 0.22);
                }

                .btn.danger {
                    background: #5e1d17;
                    color: #ffe6e3;
                    border-color: #c94e44;
                }

                .btn.small {
                    padding: 4px 10px;
                    font-size: 11.5px;
                }

                .sub-panel {
                    background: #100f0a;
                    border: 1px solid rgba(212, 192, 118, 0.28);
                    padding: 7px 11px;
                    border-radius: 4px;
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    justify-content: space-between;
                    gap: 8px;
                }

                .sub-label {
                    font-family: ui-monospace, monospace;
                    font-size: 11.5px;
                    color: #c9ba7f;
                }

                .dial-row, .keypad-row {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 6px;
                    align-items: center;
                }

                .dial-cell {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    background: #1a1810;
                    border: 1px solid #594f2b;
                    padding: 2px 5px;
                    border-radius: 3px;
                }

                .dial-step, .key-btn {
                    background: #292517;
                    color: #f0df99;
                    border: 1px solid rgba(212, 192, 118, 0.35);
                    width: 24px;
                    height: 24px;
                    font-family: ui-monospace, monospace;
                    font-weight: 700;
                    cursor: pointer;
                }

                .key-btn.clear {
                    width: auto;
                    padding: 0 8px;
                    font-size: 11px;
                }

                .dial-val {
                    font-family: ui-monospace, monospace;
                    font-size: 16px;
                    font-weight: 800;
                    color: #ffe680;
                    min-width: 16px;
                    text-align: center;
                }

                /* JAUGE D'AGITATION */
                .stillness-panel {
                    display: flex;
                    flex-direction: column;
                    gap: 7px;
                }

                .still-track {
                    height: 9px;
                    background: #0c0b08;
                    border: 1px solid #594f2b;
                    border-radius: 2px;
                    overflow: hidden;
                }

                .agitation-fill {
                    height: 100%;
                    background: linear-gradient(90deg, #56e39f, #d9534f);
                    transition: width 0.08s linear;
                }

                .still-meta {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    justify-content: space-between;
                    gap: 8px;
                    font-family: ui-monospace, monospace;
                    font-size: 11.5px;
                    color: #d9cb91;
                }

                .bait-strip {
                    position: absolute;
                    left: 16px;
                    right: 16px;
                    bottom: 12px;
                    z-index: 4;
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    justify-content: space-between;
                    gap: 8px;
                    padding: 8px 12px;
                    background: rgba(61, 18, 14, 0.95);
                    border: 1px solid #e05a4f;
                    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.75);
                    font-family: ui-monospace, monospace;
                    font-size: 11.5px;
                    color: #ffdedb;
                    line-height: 1.35;
                }

                .ending-head {
                    font-family: ui-monospace, monospace;
                    font-size: 12.5px;
                    font-weight: 700;
                    color: #79f2b6;
                }

                .ending-copy {
                    margin: 3px 0 6px;
                    font-size: 12.5px;
                    line-height: 1.42;
                    color: #dfd4a8;
                }

                /* SOUS-TITRES */
                .subtitle-area {
                    background: #0c0b08;
                    border-top: 1px solid rgba(212, 192, 118, 0.22);
                    padding: 9px 14px;
                    min-height: 68px;
                    display: flex;
                    align-items: center;
                }

                .subtitle-bar {
                    width: 100%;
                    display: grid;
                    grid-template-columns: auto 1fr auto;
                    align-items: start;
                    gap: 12px;
                }

                .subtitle-bar.unpowered {
                    opacity: 0.72;
                }

                .subtitle-speaker {
                    font-family: ui-monospace, monospace;
                    font-size: 11px;
                    font-weight: 700;
                    letter-spacing: 0.1em;
                    color: #a89962;
                    padding-top: 3px;
                }

                .subtitle-text {
                    margin: 0;
                    font-size: 13.5px;
                    line-height: 1.45;
                    color: #f5e9b8;
                    min-height: 36px;
                }

                .subtitle-close {
                    width: 24px;
                    height: 24px;
                    background: #18160e;
                    color: #695f3a;
                    border: 1px solid rgba(212, 192, 118, 0.2);
                    border-radius: 3px;
                    font-family: ui-monospace, monospace;
                    font-size: 14px;
                    line-height: 1;
                    cursor: pointer;
                }

                .subtitle-close.unwelded {
                    color: #e6dbb0;
                    border-color: rgba(212, 192, 118, 0.55);
                }

                .hatch-bar {
                    width: 100%;
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    justify-content: space-between;
                    gap: 10px;
                    padding: 7px 12px;
                    border: 1px dashed #56e39f;
                    background: rgba(16, 40, 32, 0.55);
                }

                .hatch-label {
                    font-family: ui-monospace, monospace;
                    font-size: 11.5px;
                    color: #9bf5ce;
                }

                .hatch-btn {
                    background: #56e39f;
                    color: #062115;
                    border: none;
                    padding: 6px 13px;
                    border-radius: 3px;
                    font-family: ui-monospace, monospace;
                    font-weight: 800;
                    font-size: 11.5px;
                    cursor: pointer;
                }
            `;
        }
    }

    if (!customElements.get("liminal-404")) {
        customElements.define("liminal-404", Liminal404Element);
    }
})();

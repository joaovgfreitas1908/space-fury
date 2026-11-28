const audioJogo = (() => {

    let contexto = null;
    let volumeGeral = null;
    let volumeMusica = null;
    let volumeEfeitos = null;
    let volumeMenu = null;
    let bufferRuido = null;

    let temporizador = null;
    let proximaNota = 0;
    let indiceNota = 0;
    let cenaAtual = "menu";

    let ultimoTiro = -Infinity;
    let ultimoTiroInimigo = -Infinity;
    let ultimaExplosao = -Infinity;
    let ultimaRocha = -Infinity;

    const fontesMusicais = new Set();
    const fontesEfeitos = new Set();

    const preferencias = {
        som: true,
        geral: 70,
        musica: 50,
        efeitos: 80
    };

    const trilhas = {

        menu: {
            intervalo: 0.34,

            melodia: [
                [64, 0, 0, 67, 0, 62, 0, 0],
                [59, 0, 64, 0, 67, 0, 0, 0],

                [64, 0, 0, 67, 0, 62, 0, 0],
                [60, 0, 59, 0, 55, 0, 0, 0],

                [60, 0, 64, 0, 69, 0, 0, 0],
                [67, 0, 64, 0, 59, 0, 0, 0],

                [62, 0, 66, 0, 64, 0, 0, 0],
                [59, 0, 57, 0, 64, 0, 0, 0]
            ],

            baixo: [
                40, 40, 36, 36,
                45, 45, 47, 47
            ],

            acordes: [
                [52, 55, 59, 62],
                [52, 55, 59, 64],

                [48, 52, 55, 59],
                [48, 52, 55, 62],

                [48, 52, 57, 60],
                [48, 52, 55, 59],

                [47, 50, 54, 57],
                [47, 52, 54, 59]
            ]
        },

        partida: {
            intervalo: 0.18,

            melodia: [
                [64, 0, 67, 0, 62, 64, 0, 0],
                [59, 0, 64, 67, 71, 0, 67, 0],

                [64, 0, 67, 0, 62, 64, 0, 0],
                [60, 0, 59, 0, 55, 59, 60, 0],

                [60, 0, 64, 0, 69, 0, 67, 0],
                [67, 64, 0, 62, 59, 0, 64, 0],

                [62, 0, 66, 0, 64, 62, 0, 0],
                [59, 0, 57, 59, 64, 0, 0, 0],

                [64, 67, 71, 0, 69, 67, 64, 0],
                [62, 64, 67, 0, 71, 0, 67, 0],

                [60, 64, 67, 0, 71, 67, 64, 0],
                [62, 60, 59, 0, 55, 59, 64, 0],

                [60, 64, 69, 0, 72, 69, 67, 0],
                [67, 64, 62, 0, 59, 62, 64, 0],

                [62, 66, 69, 0, 71, 69, 66, 0],
                [59, 62, 66, 59, 64, 0, 0, 0]
            ],

            baixo: [
                40, 40, 36, 36,
                45, 45, 47, 47,

                40, 40, 36, 36,
                45, 45, 47, 47
            ],

            acordes: [
                [52, 55, 59, 62],
                [52, 55, 59, 64],

                [48, 52, 55, 59],
                [48, 52, 55, 62],

                [48, 52, 57, 60],
                [48, 52, 55, 59],

                [47, 50, 54, 57],
                [47, 52, 54, 59],

                [52, 55, 59, 64],
                [52, 55, 59, 62],

                [48, 52, 55, 59],
                [48, 52, 55, 62],

                [48, 52, 57, 60],
                [48, 52, 55, 59],

                [47, 50, 54, 57],
                [47, 52, 54, 59]
            ]
        },

        titan: {
            intervalo: 0.15,

            melodia: [
                [64, 0, 67, 71, 62, 64, 67, 0],
                [59, 64, 67, 71, 76, 71, 67, 0],

                [60, 0, 64, 67, 71, 67, 64, 0],
                [67, 64, 60, 0, 59, 60, 64, 0],

                [60, 64, 69, 72, 76, 72, 69, 0],
                [67, 64, 60, 64, 69, 67, 64, 0],

                [63, 66, 69, 71, 75, 71, 69, 0],
                [66, 63, 59, 63, 66, 71, 75, 0],

                [76, 71, 67, 0, 74, 71, 67, 0],
                [64, 67, 71, 76, 79, 76, 71, 0],

                [74, 69, 66, 0, 72, 69, 66, 0],
                [62, 66, 69, 74, 76, 74, 69, 0],

                [72, 67, 64, 0, 71, 67, 64, 0],
                [60, 64, 67, 72, 76, 72, 67, 0],

                [71, 75, 78, 81, 78, 75, 71, 0],
                [69, 66, 63, 59, 63, 66, 75, 0]
            ],

            baixo: [
                40, 40, 36, 36,
                45, 45, 47, 47,

                40, 40, 38, 38,
                36, 36, 47, 47
            ],

            acordes: [
                [52, 55, 59, 64],
                [52, 55, 59, 62],

                [48, 52, 55, 59],
                [48, 52, 55, 60],

                [45, 52, 57, 60],
                [48, 52, 57, 64],

                [47, 51, 54, 57],
                [47, 51, 54, 59],

                [52, 55, 59, 64],
                [52, 55, 59, 67],

                [50, 54, 57, 62],
                [50, 54, 57, 64],

                [48, 52, 55, 60],
                [48, 52, 55, 59],

                [47, 51, 54, 57],
                [47, 51, 54, 59]
            ]
        }
    };

    function frequencia(nota) {

        return 440 * Math.pow(2, (nota - 69) / 12);
    }

    function criarContexto() {

        if (contexto) return true;

        const AudioContext =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContext) {

            console.warn("Áudio não suportado pelo navegador.");

            return false;
        }

        contexto = new AudioContext();

        volumeGeral = contexto.createGain();
        volumeMusica = contexto.createGain();
        volumeEfeitos = contexto.createGain();
        volumeMenu = contexto.createGain();

        const compressor = contexto.createDynamicsCompressor();

        compressor.threshold.value = -8;
        compressor.ratio.value = 4;

        volumeMenu.gain.value = 1.8;

        volumeMenu.connect(volumeMusica);
        volumeMusica.connect(volumeGeral);
        volumeEfeitos.connect(volumeGeral);

        volumeGeral.connect(compressor);
        compressor.connect(contexto.destination);

        volumeGeral.gain.value =
            preferencias.som ? preferencias.geral / 100 : 0;

        volumeMusica.gain.value =
            preferencias.musica / 100;

        volumeEfeitos.gain.value =
            preferencias.efeitos / 100;

        bufferRuido = contexto.createBuffer(
            1,
            contexto.sampleRate * 2,
            contexto.sampleRate
        );

        const dados = bufferRuido.getChannelData(0);

        for (let i = 0; i < dados.length; i++) {

            dados[i] = Math.random() * 2 - 1;
        }

        aplicarVolumes();

        return true;
    }

    function aplicarVolumes() {

        if (!contexto) return;

        const agora = contexto.currentTime;

        volumeGeral.gain.setTargetAtTime(
            preferencias.som ? preferencias.geral / 100 : 0,
            agora,
            0.02
        );

        volumeMusica.gain.setTargetAtTime(
            preferencias.musica / 100,
            agora,
            0.02
        );

        volumeEfeitos.gain.setTargetAtTime(
            preferencias.efeitos / 100,
            agora,
            0.02
        );
    }

    function configurar(novasPreferencias) {

        if (typeof novasPreferencias.som === "boolean") {

            preferencias.som = novasPreferencias.som;
        }

        ["geral", "musica", "efeitos"].forEach(chave => {

            if (Number.isFinite(novasPreferencias[chave])) {

                preferencias[chave] = Math.max(
                    0,
                    Math.min(100, novasPreferencias[chave])
                );
            }
        });

        aplicarVolumes();
    }

    function destinoAudio(musical) {

        if (!musical) return volumeEfeitos;

        return cenaAtual === "menu"
            ? volumeMenu
            : volumeMusica;
    }

    function tom(
        inicio,
        fim,
        duracao,
        intensidade,
        tipo,
        atraso = 0,
        musical = false
    ) {

        if (!contexto) return;

        const agora = contexto.currentTime + atraso;

        const oscilador = contexto.createOscillator();
        const ganho = contexto.createGain();

        oscilador.type = tipo;

        oscilador.frequency.setValueAtTime(
            Math.max(1, inicio),
            agora
        );

        oscilador.frequency.exponentialRampToValueAtTime(
            Math.max(1, fim),
            agora + duracao
        );

        ganho.gain.setValueAtTime(0.0001, agora);

        ganho.gain.linearRampToValueAtTime(
            intensidade,
            agora + Math.min(0.008, duracao * 0.15)
        );

        ganho.gain.linearRampToValueAtTime(
            intensidade * 0.6,
            agora + duracao * 0.55
        );

        ganho.gain.exponentialRampToValueAtTime(
            0.0001,
            agora + duracao
        );

        oscilador.connect(ganho);
        ganho.connect(destinoAudio(musical));

        const fontes = musical
            ? fontesMusicais
            : fontesEfeitos;

        fontes.add(oscilador);

        oscilador.onended = function() {

            fontes.delete(oscilador);
            oscilador.disconnect();
            ganho.disconnect();
        };

        oscilador.start(agora);
        oscilador.stop(agora + duracao);
    }

    function tomAmbiente(
        nota,
        duracao,
        intensidade,
        atraso = 0,
        tipo = "sine"
    ) {

        if (!contexto) return;

        const agora = contexto.currentTime + atraso;

        const oscilador = contexto.createOscillator();
        const ganho = contexto.createGain();

        oscilador.type = tipo;

        oscilador.frequency.setValueAtTime(
            frequencia(nota),
            agora
        );

        ganho.gain.setValueAtTime(0.0001, agora);

        ganho.gain.linearRampToValueAtTime(
            intensidade,
            agora + duracao * 0.18
        );

        ganho.gain.linearRampToValueAtTime(
            intensidade * 0.75,
            agora + duracao * 0.55
        );

        ganho.gain.linearRampToValueAtTime(
            intensidade * 0.20,
            agora + duracao * 0.85
        );

        ganho.gain.exponentialRampToValueAtTime(
            0.0001,
            agora + duracao
        );

        oscilador.connect(ganho);
        ganho.connect(destinoAudio(true));

        fontesMusicais.add(oscilador);

        oscilador.onended = function() {

            fontesMusicais.delete(oscilador);
            oscilador.disconnect();
            ganho.disconnect();
        };

        oscilador.start(agora);
        oscilador.stop(agora + duracao);
    }

    function ruido(
        duracao,
        intensidade,
        frequenciaFiltro,
        atraso = 0,
        musical = false,
        tipoFiltro = "lowpass"
    ) {

        if (!contexto) return;

        const agora = contexto.currentTime + atraso;

        const fonte = contexto.createBufferSource();
        const filtro = contexto.createBiquadFilter();
        const ganho = contexto.createGain();

        fonte.buffer = bufferRuido;
        fonte.loop = true;

        filtro.type = tipoFiltro;

        filtro.frequency.setValueAtTime(
            frequenciaFiltro,
            agora
        );

        if (tipoFiltro === "lowpass") {

            filtro.frequency.exponentialRampToValueAtTime(
                80,
                agora + duracao
            );
        }

        ganho.gain.setValueAtTime(
            intensidade,
            agora
        );

        ganho.gain.linearRampToValueAtTime(
            intensidade * 0.35,
            agora + duracao * 0.35
        );

        ganho.gain.exponentialRampToValueAtTime(
            0.0001,
            agora + duracao
        );

        fonte.connect(filtro);
        filtro.connect(ganho);
        ganho.connect(destinoAudio(musical));

        const fontes = musical
            ? fontesMusicais
            : fontesEfeitos;

        fontes.add(fonte);

        fonte.onended = function() {

            fontes.delete(fonte);
            fonte.disconnect();
            filtro.disconnect();
            ganho.disconnect();
        };

        fonte.start(agora);
        fonte.stop(agora + duracao);
    }

    function textura(
        duracao,
        frequencias,
        envolvente,
        atraso = 0,
        tipoFiltro = "lowpass",
        ressonancia = 0.7
    ) {

        if (!contexto) return;

        const agora = contexto.currentTime + atraso;

        const fonte = contexto.createBufferSource();
        const filtro = contexto.createBiquadFilter();
        const ganho = contexto.createGain();

        fonte.buffer = bufferRuido;
        fonte.loop = true;

        filtro.type = tipoFiltro;
        filtro.Q.value = ressonancia;

        frequencias.forEach(([tempo, valor], indice) => {

            if (indice === 0) {

                filtro.frequency.setValueAtTime(
                    valor,
                    agora + tempo
                );

            } else {

                filtro.frequency.exponentialRampToValueAtTime(
                    valor,
                    agora + tempo
                );
            }
        });

        envolvente.forEach(([tempo, valor], indice) => {

            if (indice === 0) {

                ganho.gain.setValueAtTime(
                    valor,
                    agora + tempo
                );

            } else {

                ganho.gain.linearRampToValueAtTime(
                    valor,
                    agora + tempo
                );
            }
        });

        fonte.connect(filtro);
        filtro.connect(ganho);
        ganho.connect(volumeEfeitos);

        fontesEfeitos.add(fonte);

        fonte.onended = function() {

            fontesEfeitos.delete(fonte);
            fonte.disconnect();
            filtro.disconnect();
            ganho.disconnect();
        };

        fonte.start(
            agora,
            Math.random() * bufferRuido.duration
        );

        fonte.stop(agora + duracao);
    }

    function explosaoEspacial(atraso = 0) {

        if (!contexto) return;

        if (
            contexto.currentTime - ultimaExplosao < 0.08
        ) return;

        ultimaExplosao = contexto.currentTime;

        textura(
            1.30,
            [
                [0, 2800],
                [0.25, 1100],
                [0.75, 480],
                [1.10, 300],
                [1.30, 180]
            ],
            [
                [0, 0.0001],
                [0.018, 0.32],
                [0.16, 0.24],
                [0.40, 0.16],
                [0.75, 0.065],
                [1.10, 0.018],
                [1.30, 0.0001]
            ],
            atraso
        );

        tom(
            145, 48, 0.38,
            0.18, "triangle",
            atraso
        );

        tom(
            90, 38, 0.86,
            0.14, "triangle",
            atraso + 0.12
        );

        ruido(
            0.38, 0.12, 1250,
            atraso + 0.15,
            false, "bandpass"
        );

        ruido(
            0.48, 0.075, 650,
            atraso + 0.40,
            false, "bandpass"
        );

        textura(
            0.85,
            [
                [0, 600],
                [0.40, 340],
                [0.85, 180]
            ],
            [
                [0, 0.0001],
                [0.15, 0.06],
                [0.40, 0.025],
                [0.65, 0.009],
                [0.85, 0.0001]
            ],
            atraso + 0.42,
            "bandpass",
            0.8
        );
    }

    function explosaoRocha(atraso = 0) {

        if (!contexto) return;

        if (
            contexto.currentTime - ultimaRocha < 0.08
        ) return;

        ultimaRocha = contexto.currentTime;

        textura(
            0.62,
            [
                [0, 1600],
                [0.12, 950],
                [0.35, 650],
                [0.62, 300]
            ],
            [
                [0, 0.0001],
                [0.012, 0.38],
                [0.09, 0.20],
                [0.25, 0.10],
                [0.45, 0.035],
                [0.62, 0.0001]
            ],
            atraso,
            "lowpass"
        );

        ruido(
            0.07, 0.22, 2900,
            atraso + 0.025,
            false, "bandpass"
        );

        ruido(
            0.10, 0.17, 1900,
            atraso + 0.11,
            false, "bandpass"
        );

        ruido(
            0.08, 0.13, 1400,
            atraso + 0.22,
            false, "bandpass"
        );

        ruido(
            0.09, 0.08, 950,
            atraso + 0.36,
            false, "bandpass"
        );

        ruido(
            0.12, 0.035, 650,
            atraso + 0.48,
            false, "bandpass"
        );

        tom(
            115, 75, 0.12,
            0.11, "triangle",
            atraso
        );
    }

    function tocarNota(
        nota,
        duracao,
        intensidade,
        tipo,
        atraso,
        musical = true
    ) {

        const hz = frequencia(nota);

        tom(
            hz,
            hz,
            duracao,
            intensidade,
            tipo,
            atraso,
            musical
        );
    }

    function tocarMenu(trilha, compasso, passo, atraso) {

        const nota = trilha.melodia[compasso][passo];
        const baixo = trilha.baixo[compasso];
        const acorde = trilha.acordes[compasso];

        if (passo === 0) {

            acorde.forEach((notaAcorde, indice) => {

                tomAmbiente(
                    notaAcorde,
                    2.95,
                    0.027,
                    atraso + indice * 0.025,
                    "sine"
                );
            });

            tomAmbiente(
                baixo,
                2.70,
                0.085,
                atraso,
                "sine"
            );

            tomAmbiente(
                baixo + 12,
                2.45,
                0.018,
                atraso,
                "triangle"
            );
        }

        if (nota) {

            tomAmbiente(
                nota,
                0.72,
                0.085,
                atraso,
                "triangle"
            );

            tomAmbiente(
                nota - 12,
                0.85,
                0.022,
                atraso,
                "sine"
            );

            tomAmbiente(
                nota,
                0.65,
                0.018,
                atraso + 0.30,
                "sine"
            );
        }

        if (passo === 0 || passo === 4) {

            tom(
                90, 45, 0.28,
                0.055, "sine",
                atraso, true
            );
        }

        if (passo === 4) {

            tomAmbiente(
                baixo + 12,
                0.85,
                0.035,
                atraso,
                "triangle"
            );
        }

        if (passo === 6 && compasso % 2 === 0) {

            tom(
                180, 100, 0.65,
                0.018, "sine",
                atraso, true
            );
        }

        if (passo === 7 && compasso % 2 === 1) {

            ruido(
                0.55, 0.012, 450,
                atraso, true, "lowpass"
            );
        }
    }

    function tocarPartida(trilha, compasso, passo, atraso) {

        const nota = trilha.melodia[compasso][passo];
        const baixo = trilha.baixo[compasso];
        const acorde = trilha.acordes[compasso];

        const linhaBaixo = [
            0, 0, 7, 0,
            12, 0, 7, 0
        ];

        if (passo === 0) {

            acorde.forEach((notaAcorde, indice) => {

                tomAmbiente(
                    notaAcorde,
                    1.65,
                    0.032,
                    atraso + indice * 0.018,
                    "sine"
                );
            });

            tomAmbiente(
                baixo,
                1.48,
                0.05,
                atraso,
                "sine"
            );
        }

        if (nota) {

            tomAmbiente(
                nota,
                0.39,
                0.09,
                atraso,
                "triangle"
            );

            tomAmbiente(
                nota - 12,
                0.44,
                0.025,
                atraso,
                "sine"
            );

            tomAmbiente(
                nota,
                0.32,
                0.018,
                atraso + 0.18,
                "sine"
            );
        }

        tocarNota(
            baixo + linhaBaixo[passo],
            0.16,
            passo % 2 === 0 ? 0.08 : 0.045,
            "triangle",
            atraso
        );

        if (passo === 0 || passo === 4) {

            tom(
                125, 45, 0.19,
                0.10, "sine",
                atraso, true
            );

            tom(
                85, 40, 0.20,
                0.025, "triangle",
                atraso, true
            );
        }

        if (passo === 2 || passo === 6) {

            ruido(
                0.13, 0.04, 1100,
                atraso, true, "bandpass"
            );
        }

        if (passo % 2 === 1) {

            ruido(
                0.045, 0.018, 3500,
                atraso, true, "highpass"
            );
        }

        if (passo === 7 && compasso % 4 === 3) {

            tomAmbiente(
                acorde[1],
                0.55,
                0.025,
                atraso,
                "triangle"
            );

            tomAmbiente(
                acorde[2],
                0.48,
                0.018,
                atraso + 0.10,
                "sine"
            );
        }
    }

    function tocarTitan(trilha, compasso, passo, atraso) {

        const nota = trilha.melodia[compasso][passo];
        const baixo = trilha.baixo[compasso];
        const acorde = trilha.acordes[compasso];

        const linhaBaixo = [
            0, 0, 7, 12,
            0, 7, 12, 7
        ];

        if (passo === 0) {

            acorde.forEach((notaAcorde, indice) => {

                tomAmbiente(
                    notaAcorde,
                    1.38,
                    0.036,
                    atraso + indice * 0.018,
                    "sine"
                );
            });

            tomAmbiente(
                baixo,
                1.28,
                0.075,
                atraso,
                "sine"
            );
        }

        if (nota) {

            tomAmbiente(
                nota,
                0.30,
                0.095,
                atraso,
                "triangle"
            );

            tomAmbiente(
                nota - 12,
                0.36,
                0.030,
                atraso,
                "sine"
            );

            tomAmbiente(
                nota,
                0.30,
                0.022,
                atraso + 0.15,
                "sine"
            );
        }

        tocarNota(
            baixo + linhaBaixo[passo],
            0.14,
            passo % 2 === 0 ? 0.095 : 0.065,
            "triangle",
            atraso
        );

        if (passo === 0 || passo === 4) {

            tom(
                145, 38, 0.21,
                0.125, "sine",
                atraso, true
            );

            tom(
                90, 38, 0.23,
                0.035, "triangle",
                atraso, true
            );
        }

        if (passo === 2 || passo === 6) {

            ruido(
                0.13, 0.055, 1400,
                atraso, true, "bandpass"
            );
        }

        if (passo % 2 === 1) {

            ruido(
                0.045, 0.025, 3800,
                atraso, true, "highpass"
            );
        }

        if (passo === 7 && compasso % 4 === 3) {

            tomAmbiente(
                acorde[2],
                0.45,
                0.035,
                atraso,
                "triangle"
            );

            tomAmbiente(
                acorde[3],
                0.38,
                0.025,
                atraso + 0.075,
                "sine"
            );
        }
    }

    function atualizarMusica() {

        if (
            !contexto ||
            contexto.state !== "running" ||
            !trilhas[cenaAtual]
        ) return;

        const trilha = trilhas[cenaAtual];

        if (proximaNota < contexto.currentTime) {

            proximaNota = contexto.currentTime + 0.02;
        }

        while (proximaNota < contexto.currentTime + 0.12) {

            const atraso = Math.max(
                0,
                proximaNota - contexto.currentTime
            );

            const compasso =
                Math.floor(indiceNota / 8) %
                trilha.melodia.length;

            const passo = indiceNota % 8;

            if (cenaAtual === "menu") {

                tocarMenu(
                    trilha, compasso, passo, atraso
                );

            } else if (cenaAtual === "partida") {

                tocarPartida(
                    trilha, compasso, passo, atraso
                );

            } else if (cenaAtual === "titan") {

                tocarTitan(
                    trilha, compasso, passo, atraso
                );
            }

            indiceNota++;

            proximaNota += trilha.intervalo;
        }
    }

    function pararFontes(fontes) {

        fontes.forEach(fonte => {

            try {

                fonte.stop();

            } catch {}
        });

        fontes.clear();
    }

    function pararMusica() {

        clearInterval(temporizador);

        temporizador = null;

        pararFontes(fontesMusicais);
    }

    function pararEfeitos() {

        pararFontes(fontesEfeitos);
    }

    function iniciarMusica() {

        if (
            !contexto ||
            contexto.state !== "running" ||
            !trilhas[cenaAtual] ||
            temporizador !== null
        ) return;

        proximaNota = contexto.currentTime + 0.03;

        atualizarMusica();

        temporizador = setInterval(
            atualizarMusica,
            50
        );
    }

    function musica(cena) {

        if (cenaAtual === cena) {

            iniciarMusica();

            return;
        }

        pararMusica();

        cenaAtual = cena;
        indiceNota = 0;

        iniciarMusica();
    }

    async function ativar() {

        try {

            if (!criarContexto()) return false;

            if (contexto.state !== "running") {

                await contexto.resume();
            }

            iniciarMusica();

            return contexto.state === "running";

        } catch (erro) {

            console.warn(
                "Não foi possível iniciar o áudio:",
                erro
            );

            return false;
        }
    }

    function sequencia(
        notas,
        intervalo,
        duracao,
        intensidade,
        tipo,
        atraso = 0
    ) {

        notas.forEach((nota, i) => {

            tocarNota(
                nota,
                duracao,
                intensidade,
                tipo,
                atraso + i * intervalo,
                false
            );
        });
    }

    function efeito(tipo, atraso = 0) {

        if (
            !contexto ||
            contexto.state !== "running" ||
            !preferencias.som
        ) return;

        switch (tipo) {

            case "clique":

                tom(
                    650, 950, 0.08,
                    0.09, "square", atraso
                );

                break;

            case "tiro":

                if (
                    contexto.currentTime - ultimoTiro < 0.07
                ) return;

                ultimoTiro = contexto.currentTime;

                tom(
                    1400, 220, 0.12,
                    0.16, "square", atraso
                );

                tom(
                    750, 120, 0.07,
                    0.055, "sawtooth", atraso
                );

                break;

            case "tiroInimigo":

                if (
                    contexto.currentTime -
                    ultimoTiroInimigo < 0.09
                ) return;

                ultimoTiroInimigo = contexto.currentTime;

                tom(
                    380, 150, 0.16,
                    0.09, "sawtooth", atraso
                );

                break;

            case "explosao":
            case "explosaoNave":

                explosaoEspacial(atraso);

                break;

            case "explosaoRocha":

                explosaoRocha(atraso);

                break;

            case "dano":

                ruido(
                    0.24, 0.25, 900, atraso
                );

                tom(
                    300, 55, 0.32,
                    0.20, "sawtooth", atraso
                );

                break;

            case "bonus":

                sequencia(
                    [60, 67, 72, 76],
                    0.09, 0.16,
                    0.14, "square", atraso
                );

                break;

            case "fase":

                sequencia(
                    [60, 64, 67, 74],
                    0.13, 0.20,
                    0.15, "triangle", atraso
                );

                break;

            case "pulsoAlerta":

                tom(
                    440, 880, 0.28,
                    0.16, "square", atraso
                );

                tom(
                    880, 440, 0.28,
                    0.14, "square", atraso + 0.30
                );

                break;

            case "alerta":

                for (let i = 0; i < 5; i++) {

                    efeito("pulsoAlerta", atraso + i);
                }

                break;

            case "titanDestruido":

                ruido(
                    0.95, 0.38, 4200, atraso
                );

                tom(
                    190, 25, 0.90,
                    0.27, "sawtooth", atraso
                );

                ruido(
                    0.70, 0.20, 1200, atraso + 0.15
                );

                break;

            case "gameover":

                sequencia(
                    [64, 60, 57, 52],
                    0.24, 0.35,
                    0.15, "triangle", atraso
                );

                break;

            case "vitoria":

                sequencia(
                    [60, 64, 67, 72, 76, 74, 79],
                    0.17, 0.24,
                    0.14, "square", atraso
                );

                tocarNota(
                    79, 0.85, 0.12,
                    "triangle", atraso + 1.02, false
                );

                break;
        }
    }

    function estado() {

        return {
            contexto: contexto
                ? contexto.state
                : "não iniciado",

            trilha: cenaAtual,

            musicaAtiva: temporizador !== null,

            preferencias: { ...preferencias }
        };
    }

    window.addEventListener(
        "pointerdown",
        ativar,
        { passive: true }
    );

    window.addEventListener(
        "pointerup",
        ativar,
        { passive: true }
    );

    window.addEventListener("click", ativar);

    window.addEventListener("keydown", ativar);

    return {
        ativar,
        configurar,
        musica,
        efeito,
        pararEfeitos,
        estado
    };

})();
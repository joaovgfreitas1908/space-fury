const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let nave;
let jogoAtivo = false;
let jogoPausado = false;
let faseEmTransicao = false;
let animacao;
let ultimoTempo = null;
let tempoPartida = 0;
let fasesPerfeitas = 0;
let ultimoSegundoAlerta = null;

const pontosPorInimigo = 100;
const bonusFasePerfeita = 300;
const bonusTitan = 1000;
const bonusPorVida = 500;
const bonusTempoMaximo = 3000;
const descontoPorSegundo = 5;

function calcularBonusTempo() {

    return Math.max(
        0,
        bonusTempoMaximo - Math.floor(tempoPartida) * descontoPorSegundo
    );
}

function formatarTempo(tempo) {

    const totalSegundos = Math.floor(tempo);
    const minutos = Math.floor(totalSegundos / 60);
    const segundos = totalSegundos % 60;

    return String(minutos).padStart(2, "0") + ":" +
        String(segundos).padStart(2, "0");
}

function atualizarPlacar() {

    document.getElementById("pontuacao").textContent =
        "PONTOS: " + pontuacaoPartida;

    document.getElementById("cronometro").textContent =
        "TEMPO: " + formatarTempo(tempoPartida);

    const indicadorCombo =
        document.getElementById("indicador-combo");

    if (indicadorCombo) {

        const multiplicador = obterMultiplicadorCombo();

        indicadorCombo.hidden = multiplicador === 1;

        if (multiplicador > 1) {

            indicadorCombo.textContent =
                "⚡ COMBO " +
                String(multiplicador).replace(".", ",") +
                "x · " + comboAtual;
        }
    }
}

function atualizarMusicaPartida() {

    if (faseAtual === 10 && tempoAlertaTitan !== null) {

        audioJogo.musica("silencio");

        const segundo = Math.ceil(tempoAlertaTitan);

        if (
            segundo > 0 &&
            segundo !== ultimoSegundoAlerta
        ) {

            ultimoSegundoAlerta = segundo;

            audioJogo.efeito("pulsoAlerta");
        }

    } else if (faseAtual === 10 && titanInvocado) {

        ultimoSegundoAlerta = null;

        audioJogo.musica("titan");

    } else {

        ultimoSegundoAlerta = null;

        audioJogo.musica("partida");
    }
}

function capturarEstadoBonusAudio() {

    return [
        nave.vidas,

        typeof escudoRestante !== "undefined"
            ? escudoRestante : 0,

        typeof rapidoRestante !== "undefined"
            ? rapidoRestante : 0,

        typeof triploRestante !== "undefined"
            ? triploRestante : 0
    ];
}

function atualizarTirosComAudio(delta) {

    const tirosAnteriores = new Set(tiros);

    atualizarTiros(
        nave,
        delta,
        teclas[" "] || disparoMobile
    );

    const novoDisparo = tiros.some(
        tiro => !tirosAnteriores.has(tiro)
    );

    if (novoDisparo) {

        audioJogo.efeito("tiro");
    }
}

function atualizarInimigosComAudio(delta) {

    const tirosAnteriores = new Set(tirosInimigos);

    atualizarInimigos(canvas, nave, delta);

    const novoDisparo = tirosInimigos.some(
        tiro => !tirosAnteriores.has(tiro)
    );

    if (novoDisparo) {

        audioJogo.efeito("tiroInimigo");
    }
}

function atualizarBonusComAudio(delta) {

    const estadoAnterior =
        capturarEstadoBonusAudio();

    atualizarBonus(canvas, nave, delta);

    const estadoAtual =
        capturarEstadoBonusAudio();

    const coletouBonus = estadoAtual.some(
        (valor, indice) => valor > estadoAnterior[indice]
    );

    if (coletouBonus) {

        audioJogo.efeito("bonus");
    }
}

function atualizarColisoesComAudio(delta) {

    if (
        !jogoAtivo ||
        jogoPausado ||
        acabamentoJogo.contagemAtiva()
    ) return;

    const vidasAnteriores = nave.vidas;

    const eliminacoesAnteriores = inimigosDestruidos;

    const explosoesAnteriores = new Set(explosoes);

    const rochasAnteriores =
        typeof asteroides !== "undefined" &&
        Array.isArray(asteroides)
            ? asteroides.slice()
            : null;

    atualizarColisoes(nave, delta);

    const novaExplosao = explosoes.some(
        explosao => !explosoesAnteriores.has(explosao)
    );

    const eliminouInimigo =
        inimigosDestruidos > eliminacoesAnteriores;

    const perdeuVida =
        nave.vidas < vidasAnteriores;

    const destruiuRocha =
        rochasAnteriores !== null &&
        Array.isArray(asteroides) &&
        rochasAnteriores.some(
            rocha => !asteroides.includes(rocha)
        );

    const derrotouTitan =
        faseAtual === 10 &&
        titanInvocado &&
        eliminouInimigo &&
        faseFoiConcluida();

    if (derrotouTitan) {

        audioJogo.efeito("titanDestruido");

    } else if (eliminouInimigo) {

        audioJogo.efeito("explosaoNave");
    }

    if (destruiuRocha) {

        audioJogo.efeito("explosaoRocha");
    }

    if (perdeuVida) {

        audioJogo.efeito("dano");
    }

    if (
        novaExplosao &&
        !eliminouInimigo &&
        !destruiuRocha &&
        !perdeuVida
    ) {

        audioJogo.efeito("explosao");
    }
}

function limiteProporcional(limite, campo) {

    if (window.innerWidth <= 600) {

        return Math.max(
            1,
            Math.ceil(limite * 0.65)
        );
    }

    const fator = Math.max(
        0.5,
        Math.min(1, campo.width / 1100)
    );

    return Math.max(
        1,
        Math.round(limite * fator)
    );
}

function ajustarCanvas() {

    const proporcao =
        canvas.clientWidth / canvas.clientHeight;

    if (window.innerWidth <= 600) {

        canvas.width = 540;

        canvas.height = Math.round(
            540 / proporcao
        );

    } else {

        canvas.height = 720;

        canvas.width = Math.round(
            720 * proporcao
        );
    }
}

function prepararMenuPausa() {

    ocultarMelhorias();

    acabamentoJogo.ocultarRecorde();

    document.getElementById(
        "trofeu-vitoria"
    ).hidden = true;

    document.getElementById(
        "menu-pausa"
    ).classList.remove("vitoria", "partida-encerrada");

    document.getElementById(
        "extrato-pontuacao"
    ).hidden = true;

    document.getElementById(
        "titulo-pausa"
    ).textContent = "PAUSADO";

    document.getElementById(
        "resultado-partida"
    ).hidden = true;

    document.getElementById(
        "btn-continuar"
    ).textContent = "▶ CONTINUAR";

    document.getElementById(
        "btn-continuar"
    ).hidden = false;

    document.getElementById(
        "btn-config-pausa"
    ).hidden = false;

    document.getElementById(
        "btn-pausar"
    ).hidden = false;

    document.getElementById(
        "menu-pausa"
    ).hidden = true;
}

function iniciarCombateComContagem() {

    cancelAnimationFrame(animacao);

    jogoPausado = true;

    ultimoTempo = null;

    limparTeclas();

    limparControlesMobile();

    document.getElementById(
        "menu-pausa"
    ).hidden = true;

    audioJogo.musica("silencio");

    audioJogo.pararEfeitos();

    audioJogo.ativar();

    desenharCena(0);

    acabamentoJogo.iniciarContagem(() => {

        if (!jogoAtivo || faseEmTransicao) return;

        limparTeclas();

        limparControlesMobile();

        tempoInvulneravel = Math.max(
            tempoInvulneravel,
            0.75
        );

        jogoPausado = false;

        ultimoTempo = null;

        atualizarMusicaPartida();

        animacao = requestAnimationFrame(loop);
    });
}

function iniciarJogo() {

    cancelarJogo();

    ajustarCanvas();

    nave = new Nave(canvas);

    reiniciarMelhorias(nave);

    reiniciarTiros();

    reiniciarInimigos();

    reiniciarAsteroides();

    reiniciarColisoes();

    reiniciarFases();

    reiniciarBonus();

    prepararColisoesFase();

    tempoPartida = 0;

    fasesPerfeitas = 0;

    ultimoSegundoAlerta = null;

    atualizarVidas(nave);

    atualizarPlacar();

    atualizarIndicadorFase();

    prepararMenuPausa();

    posicaoFundo = 0;

    ultimoTempo = null;

    jogoAtivo = true;

    jogoPausado = false;

    faseEmTransicao = false;

    iniciarCombateComContagem();
}

function loop(tempo) {

    if (
        !jogoAtivo ||
        jogoPausado ||
        acabamentoJogo.contagemAtiva()
    ) return;

    const delta =
        ultimoTempo === null
            ? 0
            : Math.min(
                (tempo - ultimoTempo) / 1000,
                0.05
            );

    ultimoTempo = tempo;

    tempoPartida += delta;

    nave.atualizar(canvas, delta);

    atualizarMovimentoMobile(delta);

    atualizarTirosComAudio(delta);

    atualizarInimigosComAudio(delta);

    atualizarMusicaPartida();

    atualizarAsteroides(canvas, delta);

    atualizarBonusComAudio(delta);

    atualizarColisoesComAudio(delta);

    atualizarPlacar();

    atualizarIndicadorFase();

    desenharCena(delta);

    if (nave.vidas <= 0) {

        encerrarPartida();

        return;
    }

    if (faseFoiConcluida()) {

        concluirFase();

        return;
    }

    animacao = requestAnimationFrame(loop);
}

function desenharCena(delta) {

    const configuracoes =
        typeof configuracoesJogo !== "undefined"
            ? configuracoesJogo
            : null;

    const contexto =
        configuracoes
            ? configuracoes.contextoVisual(ctx)
            : ctx;

    contexto.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    desenharFundo(contexto, canvas, delta);

    desenharAsteroides(contexto);

    desenharTiros(contexto);

    desenharInimigos(contexto);

    desenharBonus(contexto);

    if (
        !configuracoes ||
        configuracoes.particulasAtivas()
    ) {

        desenharExplosoes(contexto);
    }

    if (nave.vidas > 0) {

        if (
            tempoInvulneravel === 0 ||
            Math.floor(tempoInvulneravel * 10) % 2 === 0
        ) {

            nave.desenhar(contexto);
        }

        desenharEscudo(contexto, nave);
    }
}

function concluirFase() {

    if (!jogoAtivo || faseEmTransicao) return;

    const bonusFase =
        danosNaFase === 0 ? bonusFasePerfeita : 0;

    pontuacaoPartida += bonusFase;

    if (bonusFase > 0) {

        fasesPerfeitas++;
    }

    atualizarPlacar();

    if (faseAtual >= fases.length) {

        encerrarPartida(true);

        return;
    }

    cancelarJogo();

    audioJogo.musica("silencio");

    audioJogo.efeito("fase", 0.25);

    faseEmTransicao = true;

    document.getElementById(
        "titulo-pausa"
    ).textContent =
        "FASE " + formatarFase(faseAtual) + " CONCLUÍDA";

    const resultado =
        document.getElementById("resultado-partida");

    resultado.textContent =
        "Jogador: " + nomeJogador + "\n" +
        "Pontuação: " + pontuacaoPartida +
        (bonusFase > 0 ? " (+" + bonusFase + ")" : "") + "\n" +
        "Tempo: " + formatarTempo(tempoPartida) + "\n" +
        "Vidas restantes: " + nave.vidas;

    resultado.hidden = false;

    const botao =
        document.getElementById("btn-continuar");

    botao.textContent =
        "AVANÇAR PARA FASE " +
        formatarFase(faseAtual + 1);

    botao.hidden = false;

    document.getElementById(
        "btn-config-pausa"
    ).hidden = true;

    document.getElementById(
        "btn-pausar"
    ).hidden = true;

    mostrarMelhorias();

    document.getElementById(
        "menu-pausa"
    ).hidden = false;
}

function iniciarProximaFase() {

    if (!faseEmTransicao || !melhoriaEscolhida) return;

    if (!confirmarMelhoria()) return;

    if (!avancarFase()) return;

    cancelarJogo();

    ajustarCanvas();

    reiniciarTiros();

    reiniciarInimigos();

    reiniciarAsteroides();

    limparBonusFase();

    prepararColisoesFase();

    explosoes = [];

    ultimoSegundoAlerta = null;

    nave.x =
        canvas.width / 2 - nave.largura / 2;

    nave.y = Math.max(
        0,
        canvas.height - nave.altura - 30
    );

    atualizarVidas(nave);

    atualizarPlacar();

    atualizarIndicadorFase();

    prepararMenuPausa();

    ultimoTempo = null;

    jogoAtivo = true;

    jogoPausado = false;

    faseEmTransicao = false;

    iniciarCombateComContagem();
}

function exibirExtratoPontuacao(
    bonusTitanFinal,
    bonusVidasFinal,
    bonusTempoFinal
) {

    const pontosInimigos =
        inimigosDestruidos * pontosPorInimigo;

    const pontosAsteroides =
        asteroidesDestruidos * 20;

    const pontosFases =
        fasesPerfeitas * bonusFasePerfeita;

    const pontosCombo =
        pontuacaoPartida -
        pontosInimigos -
        pontosAsteroides -
        pontosFases -
        bonusTitanFinal -
        bonusVidasFinal -
        bonusTempoFinal;

    const categorias = [
        [
            "Inimigos (" + inimigosDestruidos + ")",
            pontosInimigos
        ],
        [
            "Asteroides (" + asteroidesDestruidos + ")",
            pontosAsteroides
        ],
        [
            "Bônus de combos",
            pontosCombo
        ],
        [
            "Fases perfeitas (" +
            fasesPerfeitas + "/" + fases.length + ")",
            pontosFases
        ],
        [
            "Titã derrotado",
            bonusTitanFinal
        ],
        [
            "Bônus de vidas",
            bonusVidasFinal
        ],
        [
            "Bônus de velocidade",
            bonusTempoFinal
        ]
    ];

    const lista =
        document.getElementById("itens-extrato");

    lista.replaceChildren();

    categorias.forEach(function(categoria) {

        const linha = document.createElement("div");

        const nome = document.createElement("dt");

        const valor = document.createElement("dd");

        nome.textContent = categoria[0];

        valor.textContent =
            "+" + categoria[1].toLocaleString("pt-BR");

        linha.append(nome, valor);

        lista.appendChild(linha);
    });

    document.getElementById(
        "total-extrato"
    ).textContent =
        pontuacaoPartida.toLocaleString("pt-BR");

    document.getElementById(
        "extrato-pontuacao"
    ).hidden = false;
}

function encerrarPartida(vitoria = false) {

    if (!jogoAtivo) return;

    const registrarPartida = jogoAtivo;

    cancelarJogo();

    ocultarMelhorias();

    audioJogo.musica("silencio");

    audioJogo.efeito(
        vitoria ? "vitoria" : "gameover",
        vitoria ? 0.75 : 0.30
    );

    const vidasRestantes =
        Math.max(0, nave.vidas);

    const bonusTitanFinal =
        vitoria ? bonusTitan : 0;

    const bonusVidasFinal =
        vitoria ? vidasRestantes * bonusPorVida : 0;

    const bonusTempoFinal =
        vitoria ? calcularBonusTempo() : 0;

    pontuacaoPartida +=
        bonusTitanFinal +
        bonusVidasFinal +
        bonusTempoFinal;

    const pontos = pontuacaoPartida;

    atualizarPlacar();

    if (registrarPartida) {

        const recorde =
            acabamentoJogo.registrarRecorde(
                nomeJogador,
                pontos
            );

        salvarPontuacaoRanking(
            nomeJogador,
            pontos,
            faseAtual,
            tempoPartida,
            vitoria,
            vidasRestantes
        );

        acabamentoJogo.mostrarRecorde(recorde);
    }

    const resultado =
        document.getElementById("resultado-partida");

    const mensagemVitoria =
        vitoria
            ? "TITÃ DESTRUÍDO\nVocê dominou o espaço!\n\n"
            : "";

    resultado.textContent =
        mensagemVitoria +
        "Jogador: " + nomeJogador + "\n" +
        "Fase: " + formatarFase(faseAtual) +
        "/" + fases.length +
        " | Tempo: " + formatarTempo(tempoPartida) + "\n" +
        "Vidas restantes: " + vidasRestantes + "/3";

    resultado.hidden = false;

    exibirExtratoPontuacao(
        bonusTitanFinal,
        bonusVidasFinal,
        bonusTempoFinal
    );

    document.getElementById(
        "trofeu-vitoria"
    ).hidden = !vitoria;

    document.getElementById(
        "titulo-pausa"
    ).textContent =
        vitoria ? "MISSÃO CUMPRIDA!" : "GAME OVER";

    document.getElementById(
        "btn-continuar"
    ).hidden = true;

    document.getElementById(
        "btn-config-pausa"
    ).hidden = true;

    document.getElementById(
        "btn-pausar"
    ).hidden = true;

    const menu =
        document.getElementById("menu-pausa");

    menu.classList.toggle("vitoria", vitoria);

    menu.classList.add("partida-encerrada");

    menu.hidden = false;

    menu.querySelector(".painel-pausa").scrollTop = 0;
}

function pausarJogo() {

    if (
        !jogoAtivo ||
        jogoPausado ||
        acabamentoJogo.contagemAtiva()
    ) return;

    jogoPausado = true;

    cancelAnimationFrame(animacao);

    limparTeclas();

    limparControlesMobile();

    audioJogo.musica("silencio");

    audioJogo.pararEfeitos();

    ultimoSegundoAlerta = null;
}

function continuarJogo() {

    if (acabamentoJogo.contagemAtiva()) return;

    if (faseEmTransicao) {

        iniciarProximaFase();

        return;
    }

    if (!jogoAtivo || !jogoPausado) return;

    iniciarCombateComContagem();
}

function cancelarJogo() {

    acabamentoJogo.cancelarContagem();

    jogoAtivo = false;

    jogoPausado = false;

    faseEmTransicao = false;

    cancelAnimationFrame(animacao);

    limparTeclas();

    limparControlesMobile();
}

document.getElementById(
    "btn-voltar"
).addEventListener("click", function() {

    audioJogo.pararEfeitos();

    audioJogo.musica("menu");

    audioJogo.ativar();

    acabamentoJogo.atualizarIndicador();
});

window.addEventListener("resize", function() {

    if (!jogoAtivo && !faseEmTransicao) return;

    limparControlesMobile();

    const larguraAnterior = canvas.width;

    const alturaAnterior = canvas.height;

    const proporcaoX =
        nave.x / larguraAnterior;

    const proporcaoY =
        nave.y / alturaAnterior;

    ajustarCanvas();

    nave.x = Math.max(
        0,
        Math.min(
            proporcaoX * canvas.width,
            canvas.width - nave.largura
        )
    );

    nave.y = Math.max(
        0,
        Math.min(
            proporcaoY * canvas.height,
            canvas.height - nave.altura
        )
    );

    const fatorX =
        canvas.width / larguraAnterior;

    const fatorY =
        canvas.height / alturaAnterior;

    redimensionarTiros(fatorX, fatorY);

    redimensionarInimigos(fatorX, fatorY);

    redimensionarAsteroides(fatorX, fatorY);

    redimensionarExplosoes(fatorX, fatorY);

    redimensionarBonus(fatorX, fatorY);

    if (
        jogoPausado ||
        faseEmTransicao ||
        acabamentoJogo.contagemAtiva()
    ) {

        desenharCena(0);
    }
});
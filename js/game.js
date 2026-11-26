const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let nave;
let jogoAtivo = false;
let jogoPausado = false;
let faseEmTransicao = false;
let animacao;
let ultimoTempo = null;

let tempoPartida = 0;

const pontosPorInimigo = 100;

function formatarTempo(tempo) {

    const totalSegundos = Math.floor(tempo);

    const minutos = Math.floor(totalSegundos / 60);
    const segundos = totalSegundos % 60;

    return String(minutos).padStart(2, "0") + ":" +
           String(segundos).padStart(2, "0");
}

function atualizarPlacar() {

    const pontos = inimigosDestruidos * pontosPorInimigo;

    document.getElementById("pontuacao").textContent =
        "PONTOS: " + pontos;

    document.getElementById("cronometro").textContent =
        "TEMPO: " + formatarTempo(tempoPartida);
}

function limiteProporcional(limite, campo) {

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
        canvas.height = Math.round(540 / proporcao);

    } else {

        canvas.height = 720;
        canvas.width = Math.round(720 * proporcao);
    }
}

function prepararMenuPausa() {

    ocultarMelhorias();

    document.getElementById("titulo-pausa").textContent =
        "PAUSADO";

    document.getElementById("resultado-partida").hidden = true;

    document.getElementById("btn-continuar").textContent =
        "▶ CONTINUAR";

    document.getElementById("btn-continuar").hidden = false;

    document.getElementById("btn-pausar").hidden = false;

    document.getElementById("menu-pausa").hidden = true;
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

    atualizarVidas(nave);
    atualizarPlacar();

    prepararMenuPausa();

    posicaoFundo = 0;
    ultimoTempo = null;

    jogoAtivo = true;
    jogoPausado = false;
    faseEmTransicao = false;

    animacao = requestAnimationFrame(loop);
}

function loop(tempo) {

    if (!jogoAtivo || jogoPausado) return;

    const delta = ultimoTempo === null
        ? 0
        : Math.min((tempo - ultimoTempo) / 1000, 0.05);

    ultimoTempo = tempo;

    tempoPartida += delta;

    nave.atualizar(canvas, delta);

    atualizarTiros(
        nave,
        delta,
        teclas[" "] || disparoMobile
    );

    atualizarInimigos(canvas, nave, delta);

    atualizarAsteroides(canvas, delta);

    atualizarBonus(canvas, nave, delta);

    atualizarColisoes(nave, delta);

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

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    desenharFundo(ctx, canvas, delta);

    desenharAsteroides(ctx);

    desenharTiros(ctx);

    desenharInimigos(ctx);

    desenharBonus(ctx);

    desenharExplosoes(ctx);

    if (nave.vidas > 0) {

        if (
            tempoInvulneravel === 0 ||
            Math.floor(tempoInvulneravel * 10) % 2 === 0
        ) {
            nave.desenhar(ctx);
        }

        desenharEscudo(ctx, nave);
    }
}

function concluirFase() {

    if (faseAtual >= fases.length) {

        encerrarPartida(true);

        return;
    }

    cancelarJogo();

    faseEmTransicao = true;

    document.getElementById("titulo-pausa").textContent =
        "FASE " + formatarFase(faseAtual) + " CONCLUÍDA";

    const resultado =
        document.getElementById("resultado-partida");

    resultado.textContent =
        "Jogador: " + nomeJogador + "\n" +
        "Pontuação: " +
        inimigosDestruidos * pontosPorInimigo + "\n" +
        "Tempo: " + formatarTempo(tempoPartida) + "\n" +
        "Vidas restantes: " + nave.vidas;

    resultado.hidden = false;

    const botao =
        document.getElementById("btn-continuar");

    botao.textContent =
        "AVANÇAR PARA FASE " +
        formatarFase(faseAtual + 1);

    botao.hidden = false;

    document.getElementById("btn-pausar").hidden = true;

    mostrarMelhorias();

    document.getElementById("menu-pausa").hidden = false;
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

    animacao = requestAnimationFrame(loop);
}

function encerrarPartida(vitoria = false) {

    cancelarJogo();

    ocultarMelhorias();

    const pontos =
        inimigosDestruidos * pontosPorInimigo;

    const resultado =
        document.getElementById("resultado-partida");

    resultado.textContent =
        "Jogador: " + nomeJogador + "\n" +
        "Pontuação: " + pontos + "\n" +
        "Tempo: " + formatarTempo(tempoPartida) + "\n" +
        "Fase alcançada: " + formatarFase(faseAtual) + "/10\n" +
        "Inimigos destruídos: " + inimigosDestruidos;

    resultado.hidden = false;

    document.getElementById("titulo-pausa").textContent =
        vitoria ? "MISSÃO CUMPRIDA!" : "GAME OVER";

    document.getElementById("btn-continuar").hidden = true;

    document.getElementById("btn-pausar").hidden = true;

    document.getElementById("menu-pausa").hidden = false;
}

function pausarJogo() {

    if (!jogoAtivo || jogoPausado) return;

    jogoPausado = true;

    cancelAnimationFrame(animacao);

    limparTeclas();
    limparControlesMobile();
}

function continuarJogo() {

    if (faseEmTransicao) {

        iniciarProximaFase();

        return;
    }

    if (!jogoAtivo || !jogoPausado) return;

    jogoPausado = false;
    ultimoTempo = null;

    limparTeclas();
    limparControlesMobile();

    animacao = requestAnimationFrame(loop);
}

function cancelarJogo() {

    jogoAtivo = false;
    jogoPausado = false;
    faseEmTransicao = false;

    cancelAnimationFrame(animacao);

    limparTeclas();
    limparControlesMobile();
}

window.addEventListener("resize", function() {

    if (!jogoAtivo && !faseEmTransicao) return;

    limparControlesMobile();

    const larguraAnterior = canvas.width;
    const alturaAnterior = canvas.height;

    const proporcaoX = nave.x / larguraAnterior;
    const proporcaoY = nave.y / alturaAnterior;

    ajustarCanvas();

    nave.x = Math.max(0, Math.min(
        proporcaoX * canvas.width,
        canvas.width - nave.largura
    ));

    nave.y = Math.max(0, Math.min(
        proporcaoY * canvas.height,
        canvas.height - nave.altura
    ));

    const fatorX = canvas.width / larguraAnterior;
    const fatorY = canvas.height / alturaAnterior;

    redimensionarTiros(fatorX, fatorY);

    redimensionarInimigos(fatorX, fatorY);

    redimensionarAsteroides(fatorX, fatorY);

    redimensionarExplosoes(fatorX, fatorY);

    redimensionarBonus(fatorX, fatorY);

    if (jogoPausado || faseEmTransicao) {

        desenharCena(0);
    }
});
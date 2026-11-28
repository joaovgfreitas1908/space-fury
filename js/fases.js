const fases = [
    {
        meta: 5,
        inimigos: 1,
        vida: 1,
        asteroides: 1,
        velocidadeInimigo: 85,
        velocidadeAsteroide: 85,
        intervaloInimigo: 1.8,
        intervaloTiro: 2.5,
        velocidadeTiro: 280,
        intervaloAsteroide: 2.5
    },
    {
        meta: 8,
        inimigos: 2,
        vida: 1.5,
        asteroides: 1,
        velocidadeInimigo: 95,
        velocidadeAsteroide: 105,
        intervaloInimigo: 1.7,
        intervaloTiro: 2.3,
        velocidadeTiro: 295,
        intervaloAsteroide: 2.3
    },
    {
        meta: 10,
        inimigos: 2,
        vida: 2.5,
        asteroides: 2,
        velocidadeInimigo: 100,
        velocidadeAsteroide: 120,
        intervaloInimigo: 1.5,
        intervaloTiro: 2.15,
        velocidadeTiro: 305,
        intervaloAsteroide: 2.1
    },
    {
        meta: 12,
        inimigos: 3,
        vida: 3,
        asteroides: 2,
        velocidadeInimigo: 110,
        velocidadeAsteroide: 140,
        intervaloInimigo: 1.4,
        intervaloTiro: 2.0,
        velocidadeTiro: 320,
        intervaloAsteroide: 1.9
    },
    {
        meta: 15,
        inimigos: 4,
        vida: 3.5,
        asteroides: 3,
        velocidadeInimigo: 115,
        velocidadeAsteroide: 155,
        intervaloInimigo: 1.3,
        intervaloTiro: 1.95,
        velocidadeTiro: 330,
        intervaloAsteroide: 1.7
    },
    {
        meta: 18,
        inimigos: 4,
        vida: 3.5,
        asteroides: 3,
        velocidadeInimigo: 125,
        velocidadeAsteroide: 170,
        intervaloInimigo: 1.2,
        intervaloTiro: 1.85,
        velocidadeTiro: 345,
        intervaloAsteroide: 1.5
    },
    {
        meta: 20,
        inimigos: 4,
        vida: 4,
        asteroides: 4,
        velocidadeInimigo: 135,
        velocidadeAsteroide: 185,
        intervaloInimigo: 1.15,
        intervaloTiro: 1.75,
        velocidadeTiro: 355,
        intervaloAsteroide: 1.3
    },
    {
        meta: 25,
        inimigos: 5,
        vida: 4.5,
        asteroides: 4,
        velocidadeInimigo: 140,
        velocidadeAsteroide: 190,
        intervaloInimigo: 1.1,
        intervaloTiro: 1.7,
        velocidadeTiro: 365,
        intervaloAsteroide: 1.2
    },
    {
        meta: 30,
        inimigos: 6,
        vida: 5,
        asteroides: 5,
        velocidadeInimigo: 150,
        velocidadeAsteroide: 205,
        intervaloInimigo: 1.0,
        intervaloTiro: 1.6,
        velocidadeTiro: 380,
        intervaloAsteroide: 1.0
    },
    {
        meta: 11,
        inimigos: 4,
        vida: 5,
        vidaTitan: 100,
        asteroides: 2,
        velocidadeInimigo: 160,
        velocidadeAsteroide: 205,
        intervaloInimigo: 1.0,
        intervaloTiro: 1.5,
        velocidadeTiro: 400,
        intervaloAsteroide: 1.4
    }
];

const ciclos = [
    {
        nome: "CICLO I — INICIAÇÃO",
        inicio: 1,
        fim: 3,
        cor: "#00e5ff"
    },
    {
        nome: "CICLO II — EVOLUÇÃO",
        inicio: 4,
        fim: 6,
        cor: "#4ade80"
    },
    {
        nome: "CICLO III — DOMINAÇÃO",
        inicio: 7,
        fim: 9,
        cor: "#c084fc"
    },
    {
        nome: "CONFRONTO FINAL",
        inicio: 10,
        fim: 10,
        cor: "#ff496c"
    }
];

let faseAtual = 1;
let eliminadosInicioFase = 0;

function configuracaoFase() {
    return fases[faseAtual - 1];
}

function obterCicloAtual() {

    return ciclos.find(function(ciclo) {

        return faseAtual >= ciclo.inicio &&
               faseAtual <= ciclo.fim;
    });
}

function formatarFase(numero) {

    return String(numero).padStart(2, "0");
}

function eliminadosNaFase() {

    return inimigosDestruidos - eliminadosInicioFase;
}

function atualizarIndicadorFase() {

    const config = configuracaoFase();
    const ciclo = obterCicloAtual();

    const eliminados = Math.min(
        eliminadosNaFase(),
        config.meta
    );

    document.getElementById("numero-fase").textContent =
        "FASE: " + formatarFase(faseAtual) + "/10";

    const indicadorCiclo =
        document.getElementById("nome-ciclo");

    indicadorCiclo.textContent = ciclo.nome;
    indicadorCiclo.style.color = ciclo.cor;

    const meta =
        document.getElementById("meta-fase");

    const progresso =
        document.getElementById("progresso-fase");

    if (faseAtual === 10) {

        if (eliminados < config.meta - 1) {

            meta.textContent =
                "INIMIGOS: " +
                eliminados + "/" + (config.meta - 1);

            progresso.max = config.meta - 1;
            progresso.value = eliminados;

            return;
        }

        const titan = inimigos.find(function(inimigo) {

            return inimigo.ehBoss;
        });

        progresso.max = config.vidaTitan;

        if (titan) {

            const porcentagem = Math.ceil(
                titan.vidas / titan.vidasMaximas * 100
            );

            meta.textContent =
                "TITÃ: " + porcentagem + "%";

            progresso.value = titan.vidas;

        } else if (eliminados >= config.meta) {

            meta.textContent =
                "TITÃ DESTRUÍDO";

            progresso.value = 0;

        } else {

            meta.textContent =
                "TITÃ SE APROXIMA";

            progresso.value = config.vidaTitan;
        }

        return;
    }

    meta.textContent =
        "INIMIGOS: " + eliminados + "/" + config.meta;

    progresso.max = config.meta;
    progresso.value = eliminados;
}

function faseFoiConcluida() {

    return eliminadosNaFase() >= configuracaoFase().meta;
}

function avancarFase() {

    if (faseAtual >= fases.length) return false;

    faseAtual++;

    eliminadosInicioFase = inimigosDestruidos;

    atualizarIndicadorFase();

    return true;
}

function reiniciarFases() {

    faseAtual = 1;

    eliminadosInicioFase = 0;

    atualizarIndicadorFase();
}
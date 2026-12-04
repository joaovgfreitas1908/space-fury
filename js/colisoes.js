let tempoInvulneravel = 0;
let tempoProtecaoInicial = 0;
let inimigosDestruidos = 0;
let danosNaFase = 0;

let pontuacaoPartida = 0;
let comboAtual = 0;
let asteroidesDestruidos = 0;

let explosoes = [];

function obterMultiplicadorCombo() {

    if (comboAtual >= 20) return 2;
    if (comboAtual >= 10) return 1.5;
    if (comboAtual >= 5) return 1.2;

    return 1;
}

function registrarEliminacao() {

    inimigosDestruidos++;

    comboAtual++;

    pontuacaoPartida += Math.round(
        pontosPorInimigo * obterMultiplicadorCombo()
    );
}

function registrarAsteroideDestruido() {

    asteroidesDestruidos++;

    pontuacaoPartida += 20;
}

function verificarColisao(a, b) {
    return (
        a.x < b.x + b.largura &&
        a.x + a.largura > b.x &&
        a.y < b.y + b.altura &&
        a.y + a.altura > b.y
    );
}

function areaColisaoNave(nave) {
    return {
        x: nave.x + 8,
        y: nave.y + 5,
        largura: nave.largura - 16,
        altura: nave.altura * 0.65
    };
}

function colisaoAsteroide(retangulo, asteroide) {

    const raio = asteroide.tamanho * 0.45;

    const centroX =
        asteroide.x + asteroide.largura / 2;

    const centroY =
        asteroide.y + asteroide.altura / 2;

    const pontoX = Math.max(
        retangulo.x,
        Math.min(
            centroX,
            retangulo.x + retangulo.largura
        )
    );

    const pontoY = Math.max(
        retangulo.y,
        Math.min(
            centroY,
            retangulo.y + retangulo.altura
        )
    );

    return Math.hypot(
        centroX - pontoX,
        centroY - pontoY
    ) <= raio;
}

function atualizarVidas(nave) {

    document.getElementById("vidas-jogador").textContent =
        "VIDAS: " +
        "♥ ".repeat(nave.vidas) +
        "♡ ".repeat(3 - nave.vidas);
}

function receberDano(nave) {

    if (
        tempoProtecaoInicial > 0 ||
        tempoInvulneravel > 0 ||
        escudoAtivo() ||
        nave.vidas <= 0
    ) return;

    nave.vidas--;

    danosNaFase++;

    comboAtual = 0;

    tempoInvulneravel = 2;

    atualizarVidas(nave);
}

function criarExplosao(objeto, cor) {

    explosoes.push({
        x: objeto.x + objeto.largura / 2,
        y: objeto.y + objeto.altura / 2,
        tamanho: Math.max(
            objeto.largura,
            objeto.altura
        ),
        tempo: 0,
        duracao: 0.4,
        cor: cor
    });
}

function atualizarExplosoes(delta) {

    explosoes.forEach(function(explosao) {
        explosao.tempo += delta;
    });

    explosoes = explosoes.filter(function(explosao) {
        return explosao.tempo < explosao.duracao;
    });
}

function desenharExplosoes(ctx) {

    explosoes.forEach(function(explosao) {

        const progresso =
            explosao.tempo / explosao.duracao;

        const raio =
            8 + progresso * explosao.tamanho;

        ctx.save();

        ctx.globalAlpha = 1 - progresso;
        ctx.shadowColor = explosao.cor;
        ctx.shadowBlur = 20;
        ctx.strokeStyle = explosao.cor;
        ctx.lineWidth = 4;

        ctx.beginPath();

        ctx.arc(
            explosao.x,
            explosao.y,
            raio,
            0,
            Math.PI * 2
        );

        ctx.stroke();

        ctx.fillStyle = "#ffcc00";

        for (let i = 0; i < 8; i++) {

            const angulo = i * Math.PI / 4;

            const x =
                explosao.x + Math.cos(angulo) * raio;

            const y =
                explosao.y + Math.sin(angulo) * raio;

            ctx.fillRect(x, y, 5, 5);
        }

        ctx.restore();
    });
}

function atualizarColisoes(nave, delta) {

    tempoProtecaoInicial = Math.max(
        0,
        tempoProtecaoInicial - delta
    );

    tempoInvulneravel = Math.max(
        0,
        tempoInvulneravel - delta
    );

    atualizarExplosoes(delta);

    const areaNave = areaColisaoNave(nave);

    for (let i = tiros.length - 1; i >= 0; i--) {

        let atingiu = false;

        for (let j = asteroides.length - 1; j >= 0; j--) {

            if (colisaoAsteroide(tiros[i], asteroides[j])) {

                criarExplosao(
                    asteroides[j],
                    "#ffaa00"
                );

                asteroides.splice(j, 1);
                tiros.splice(i, 1);

                registrarAsteroideDestruido();

                atingiu = true;

                break;
            }
        }

        if (atingiu) continue;

        for (let j = inimigos.length - 1; j >= 0; j--) {

            if (verificarColisao(tiros[i], inimigos[j])) {

                inimigos[j].vidas = Math.max(
                    0,
                    inimigos[j].vidas - nave.dano
                );

                tiros.splice(i, 1);

                if (inimigos[j].vidas <= 0) {

                    criarExplosao(
                        inimigos[j],
                        "#ff003c"
                    );

                    inimigos.splice(j, 1);

                    registrarEliminacao();
                }

                break;
            }
        }
    }

    for (let i = tirosInimigos.length - 1; i >= 0; i--) {

        if (verificarColisao(areaNave, tirosInimigos[i])) {

            tirosInimigos.splice(i, 1);

            receberDano(nave);
        }
    }

    for (let i = asteroides.length - 1; i >= 0; i--) {

        if (colisaoAsteroide(areaNave, asteroides[i])) {

            criarExplosao(
                asteroides[i],
                "#ffaa00"
            );

            asteroides.splice(i, 1);

            receberDano(nave);
        }
    }

    inimigos.forEach(function(inimigo) {

        if (verificarColisao(areaNave, inimigo)) {

            receberDano(nave);

            inimigo.recuar(nave);
        }
    });
}

function prepararColisoesFase() {

    tempoProtecaoInicial = 2;
    tempoInvulneravel = 0;
    danosNaFase = 0;
}

function reiniciarColisoes() {

    tempoProtecaoInicial = 0;
    tempoInvulneravel = 0;
    inimigosDestruidos = 0;
    danosNaFase = 0;

    pontuacaoPartida = 0;
    comboAtual = 0;
    asteroidesDestruidos = 0;

    explosoes = [];
}

function redimensionarExplosoes(fatorX, fatorY) {

    explosoes.forEach(function(explosao) {

        explosao.x *= fatorX;
        explosao.y *= fatorY;
    });
}
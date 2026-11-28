class Inimigo {
    constructor(canvas, x) {
        const config = configuracaoFase();
        this.largura = 65;
        this.altura = 70;
        this.x = x;
        this.y = -this.altura;
        this.vidas = config.vida;
        this.vidasMaximas = config.vida;
        this.velocidade = config.velocidadeInimigo + Math.random() * 35;
        this.direcao = Math.random() < 0.5 ? -1 : 1;
        this.direcaoY = 1;
        this.tempoRecuo = 0;
        this.velocidadeRecuo = 130 + faseAtual * 12;
        this.tempoReacao = 1 + Math.random() * 2;
        this.tempoEsquiva = 0;
        this.tempoDesvio = 0;
        this.intervaloTiro = config.intervaloTiro;
        this.tempoDisparo = this.intervaloTiro + Math.random();
    }

    limiteInferior(canvas) {
        return Math.max(55, canvas.height * 0.62 - this.altura);
    }

    recuar(nave) {
        if (this.tempoRecuo > 0) return;

        const centroX = this.x + this.largura / 2;
        const centroY = this.y + this.altura / 2;
        const centroNaveX = nave.x + nave.largura / 2;
        const centroNaveY = nave.y + nave.altura / 2;

        this.direcao = centroX < centroNaveX ? -1 : 1;
        this.direcaoY = centroY < centroNaveY ? -1 : 1;

        if (this.x < 20) {
            this.direcao = 1;
        }

        if (this.x > canvas.width - this.largura - 20) {
            this.direcao = -1;
        }

        this.tempoRecuo = 0.4 + faseAtual * 0.035;
        this.tempoDesvio = 0;
    }

    perseguirJogador(nave) {
        if (this.tempoReacao > 0 || this.tempoDesvio > 0) return;

        const centroInimigo = this.x + this.largura / 2;
        const centroJogador = nave.x + nave.largura / 2;
        const distancia = centroJogador - centroInimigo;

        const chancePerseguicao = Math.min(
            0.9,
            0.45 + (faseAtual - 4) * 0.08
        );

        if (
            Math.abs(distancia) > 55 &&
            Math.random() < chancePerseguicao
        ) {
            this.direcao = distancia > 0 ? 1 : -1;
        }

        this.tempoReacao = Math.max(
            1.2,
            3 - (faseAtual - 4) * 0.3
        ) + Math.random() * 0.5;
    }

    desviarDisparos(canvas) {
        if (this.tempoEsquiva > 0 || this.tempoDesvio > 0) return;

        const centroX = this.x + this.largura / 2;
        const alcance = 110 + (faseAtual - 7) * 15;

        const ameaca = tiros.find(tiro => {

            const distanciaY =
                tiro.y - (this.y + this.altura);

            if (distanciaY < 0 || distanciaY > alcance) return false;

            const tempoAproximado =
                distanciaY / tiro.velocidade;

            const centroTiro =
                tiro.x + tiro.largura / 2 +
                (tiro.velocidadeX || 0) * tempoAproximado;

            return Math.abs(
                centroTiro - centroX
            ) < this.largura / 2 + 8;
        });

        if (!ameaca) return;

        const centroTiro =
            ameaca.x + ameaca.largura / 2;

        this.direcao = centroTiro < centroX ? 1 : -1;

        if (this.x < 45) {
            this.direcao = 1;
        }

        if (this.x > canvas.width - this.largura - 45) {
            this.direcao = -1;
        }

        this.tempoDesvio =
            0.35 + (faseAtual - 7) * 0.06;

        this.tempoEsquiva = Math.max(
            1.5,
            3 - (faseAtual - 7) * 0.5
        );
    }

    atualizar(canvas, delta, nave) {

        this.tempoReacao = Math.max(
            0, this.tempoReacao - delta
        );

        this.tempoEsquiva = Math.max(
            0, this.tempoEsquiva - delta
        );

        this.tempoDesvio = Math.max(
            0, this.tempoDesvio - delta
        );

        if (this.tempoRecuo > 0) {

            this.tempoRecuo = Math.max(
                0, this.tempoRecuo - delta
            );

            this.x +=
                this.direcao * this.velocidadeRecuo * delta;

            this.y +=
                this.direcaoY * this.velocidadeRecuo * delta;

            this.x = Math.max(0, Math.min(
                this.x, canvas.width - this.largura
            ));

            this.y = Math.max(0, Math.min(
                this.y, this.limiteInferior(canvas)
            ));

            return;
        }

        if (this.y >= 0) {

            if (faseAtual >= 7) this.desviarDisparos(canvas);

            if (faseAtual >= 4) this.perseguirJogador(nave);
        }

        const multiplicadorDesvio =
            this.tempoDesvio > 0
                ? 1.8 + (faseAtual - 7) * 0.1
                : 1;

        this.y +=
            this.direcaoY * this.velocidade * delta;

        this.x +=
            this.direcao *
            this.velocidade *
            0.45 *
            multiplicadorDesvio *
            delta;

        if (this.y >= this.limiteInferior(canvas)) {
            this.y = this.limiteInferior(canvas);
            this.direcaoY = -1;
        }

        if (this.direcaoY === -1 && this.y <= 55) {
            this.y = 55;
            this.direcaoY = 1;
        }

        if (this.x <= 0) {
            this.x = 0;
            this.direcao = 1;
        }

        if (this.x >= canvas.width - this.largura) {
            this.x = canvas.width - this.largura;
            this.direcao = -1;
        }

        this.tempoDisparo -= delta;

        if (
            this.tempoDisparo <= 0 &&
            this.y >= 0 &&
            intervaloGlobalTiros <= 0
        ) {

            tirosInimigos.push(new TiroInimigo(
                this.x + this.largura / 2,
                this.y + this.altura,
                nave
            ));

            this.tempoDisparo =
                this.intervaloTiro + Math.random();

            intervaloGlobalTiros =
                faseAtual <= 3 ? 0.75 :
                faseAtual <= 6 ? 0.25 : 0;
        }
    }

    desenhar(ctx) {

        ctx.save();

        ctx.translate(
            this.x + this.largura / 2,
            this.y + this.altura / 2
        );

        ctx.shadowColor = "#ff003c";
        ctx.shadowBlur = 12;

        ctx.fillStyle = "#8b1538";

        ctx.beginPath();
        ctx.moveTo(-32, -25);
        ctx.lineTo(-20, 15);
        ctx.lineTo(0, 35);
        ctx.lineTo(20, 15);
        ctx.lineTo(32, -25);
        ctx.lineTo(0, -10);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#cbd5e1";

        ctx.beginPath();
        ctx.moveTo(-10, -25);
        ctx.lineTo(10, -25);
        ctx.lineTo(15, 10);
        ctx.lineTo(0, 35);
        ctx.lineTo(-15, 10);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#ff003c";

        ctx.beginPath();
        ctx.ellipse(0, 8, 7, 13, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ff9800";

        ctx.fillRect(-8, -35, 5, 10);
        ctx.fillRect(3, -35, 5, 10);

        ctx.restore();

        this.desenharVida(ctx);
    }

    desenharVida(ctx) {

        if (this.vidasMaximas <= 1) return;

        const larguraBarra = this.largura;
        const alturaBarra = 5;

        const porcentagem =
            this.vidas / this.vidasMaximas;

        ctx.save();

        ctx.fillStyle = "#303044";

        ctx.fillRect(
            this.x,
            this.y - 12,
            larguraBarra,
            alturaBarra
        );

        if (porcentagem > 0.6) {
            ctx.fillStyle = "#22c55e";
        } else if (porcentagem > 0.3) {
            ctx.fillStyle = "#facc15";
        } else {
            ctx.fillStyle = "#ff003c";
        }

        ctx.fillRect(
            this.x,
            this.y - 12,
            larguraBarra * porcentagem,
            alturaBarra
        );

        ctx.restore();
    }
}

class TiroInimigo {
    constructor(x, y, nave) {

        this.largura = 6;
        this.altura = 18;

        this.x = x - this.largura / 2;
        this.y = y;

        this.velocidade =
            configuracaoFase().velocidadeTiro;

        const distanciaX =
            nave.x + nave.largura / 2 - x;

        const distanciaY =
            nave.y + nave.altura / 2 - y;

        const distancia =
            Math.hypot(distanciaX, distanciaY) || 1;

        this.velocidadeX =
            distanciaX / distancia * this.velocidade;

        this.velocidadeY =
            distanciaY / distancia * this.velocidade;
    }

    atualizar(delta) {

        this.x += this.velocidadeX * delta;
        this.y += this.velocidadeY * delta;
    }

    desenhar(ctx) {

        ctx.save();

        ctx.translate(
            this.x + this.largura / 2,
            this.y + this.altura / 2
        );

        ctx.rotate(
            Math.atan2(
                this.velocidadeY,
                this.velocidadeX
            ) - Math.PI / 2
        );

        ctx.shadowColor = "#ff003c";
        ctx.shadowBlur = 15;
        ctx.fillStyle = "#ff003c";

        ctx.fillRect(
            -this.largura / 2,
            -this.altura / 2,
            this.largura,
            this.altura
        );

        ctx.fillStyle = "#ffffff";

        ctx.fillRect(
            -1,
            -this.altura / 2,
            2,
            this.altura
        );

        ctx.restore();
    }
}

let inimigos = [];
let tirosInimigos = [];

let tempoInimigo = 1.5;
let intervaloGlobalTiros = 0;

let titanInvocado = false;
let tempoAlertaTitan = null;

function buscarPosicaoInimigo(canvas) {

    const largura = 65;
    const margem = 18;

    for (let tentativa = 0; tentativa < 15; tentativa++) {

        const x = Math.random() * Math.max(
            0,
            canvas.width - largura
        );

        const livre = inimigos.every(function(inimigo) {

            if (inimigo.y >= 80) return true;

            return (
                x + largura + margem <= inimigo.x ||
                x >= inimigo.x + inimigo.largura + margem
            );
        });

        if (livre) return x;
    }

    return null;
}

function atualizarChegadaTitan(canvas, delta) {

    if (titanInvocado) return;

    if (tempoAlertaTitan === null) {

        tempoAlertaTitan = 5;

        tirosInimigos = [];

        return;
    }

    tempoAlertaTitan = Math.max(
        0,
        tempoAlertaTitan - delta
    );

    if (tempoAlertaTitan <= 0) {

        inimigos.push(new Boss(canvas));

        titanInvocado = true;
        tempoAlertaTitan = null;
    }
}

function desenharAlertaTitan(ctx) {

    if (tempoAlertaTitan === null) return;

    const largura = ctx.canvas.width;
    const altura = ctx.canvas.height;

    const centroX = largura / 2;
    const centroY = altura * 0.40;

    const fonte = Math.min(
        30,
        largura / 17
    );

    ctx.save();

    ctx.fillStyle = "rgba(90, 0, 25, 0.55)";

    ctx.fillRect(
        0,
        centroY - 85,
        largura,
        170
    );

    ctx.strokeStyle = "#ff496c";
    ctx.lineWidth = 2;

    ctx.strokeRect(
        0,
        centroY - 85,
        largura,
        170
    );

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.shadowColor = "#ff003c";
    ctx.shadowBlur = 15;

    ctx.fillStyle = "#ff496c";

    ctx.font = "bold " + fonte + "px Courier New";

    ctx.fillText(
        "AMEAÇA DETECTADA",
        centroX,
        centroY - 52
    );

    ctx.fillStyle = "#ffffff";

    ctx.font =
        "bold " + fonte * 1.5 + "px Courier New";

    ctx.fillText(
        "TITÃ DESTRUIDOR",
        centroX,
        centroY - 8,
        largura * 0.94
    );

    ctx.font =
        "bold " + fonte * 0.65 + "px Courier New";

    ctx.fillText(
        "PREPARE-SE PARA O CONFRONTO FINAL",
        centroX,
        centroY + 28,
        largura * 0.94
    );

    ctx.fillStyle = "#ff496c";

    ctx.font = "bold 30px Courier New";

    ctx.fillText(
        Math.ceil(tempoAlertaTitan),
        centroX,
        centroY + 60
    );

    ctx.restore();
}

function atualizarInimigos(canvas, nave, delta) {

    const config = configuracaoFase();

    tempoInimigo = Math.max(
        0,
        tempoInimigo - delta
    );

    intervaloGlobalTiros = Math.max(
        0,
        intervaloGlobalTiros - delta
    );

    const metaComum =
        faseAtual === 10
            ? config.meta - 1
            : config.meta;

    const restantes =
        metaComum - eliminadosNaFase();

    if (faseAtual === 10 && restantes <= 0) {

        atualizarChegadaTitan(canvas, delta);

    } else {

        const limite = Math.min(
            limiteProporcional(config.inimigos, canvas),
            restantes
        );

        if (
            tempoInimigo <= 0 &&
            inimigos.length < limite
        ) {

            const x = buscarPosicaoInimigo(canvas);

            if (x !== null) {

                inimigos.push(new Inimigo(canvas, x));

                tempoInimigo = config.intervaloInimigo;

            } else {

                tempoInimigo = 0.25;
            }
        }
    }

    inimigos.forEach(function(inimigo) {
        inimigo.atualizar(canvas, delta, nave);
    });

    tirosInimigos.forEach(function(tiro) {
        tiro.atualizar(delta);
    });

    tirosInimigos = tirosInimigos.filter(function(tiro) {
        return (
            tiro.x > -30 &&
            tiro.x < canvas.width + 30 &&
            tiro.y > -30 &&
            tiro.y < canvas.height + 30
        );
    });
}

function desenharInimigos(ctx) {

    inimigos.forEach(function(inimigo) {
        inimigo.desenhar(ctx);
    });

    tirosInimigos.forEach(function(tiro) {
        tiro.desenhar(ctx);
    });

    desenharAlertaTitan(ctx);
}

function reiniciarInimigos() {

    inimigos = [];
    tirosInimigos = [];

    tempoInimigo = 1.5;
    intervaloGlobalTiros = 0;

    titanInvocado = false;
    tempoAlertaTitan = null;
}

function redimensionarInimigos(fatorX, fatorY) {

    inimigos.forEach(function(inimigo) {

        if (inimigo.ehBoss) {

            inimigo.ajustarTamanho(canvas);
        }

        inimigo.x = Math.max(0, Math.min(
            inimigo.x * fatorX,
            canvas.width - inimigo.largura
        ));

        inimigo.y = Math.max(
            -inimigo.altura,
            Math.min(
                inimigo.y * fatorY,
                inimigo.limiteInferior(canvas)
            )
        );
    });

    tirosInimigos.forEach(function(tiro) {

        tiro.x *= fatorX;
        tiro.y *= fatorY;
    });
}
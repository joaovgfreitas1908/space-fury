class Tiro {
    constructor(x, y, velocidadeX = 0, dano = null) {

        this.largura = 5;
        this.altura = 22;

        this.x = x - this.largura / 2;
        this.y = y - this.altura;

        this.velocidade = 650;
        this.velocidadeX = velocidadeX;

        this.dano = dano;
    }

    atualizar(delta) {

        this.y -= this.velocidade * delta;
        this.x += this.velocidadeX * delta;
    }

    desenhar(ctx) {

        ctx.save();

        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 15;

        ctx.fillStyle = "#00e5ff";

        ctx.fillRect(
            this.x,
            this.y,
            this.largura,
            this.altura
        );

        ctx.fillStyle = "#ffffff";

        ctx.fillRect(
            this.x + 1,
            this.y,
            3,
            this.altura
        );

        ctx.restore();
    }
}

let tiros = [];
let recargaTiro = 0;

function atualizarTiros(nave, delta, disparando) {

    if (disparando) {

        if (recargaTiro > 0) {
            recargaTiro -= delta;
        }

    } else {

        recargaTiro = Math.max(0, recargaTiro - delta);
    }

    if (disparando && recargaTiro <= 0) {

        const centroX = nave.x + nave.largura / 2;

        if (disparoTriploAtivo()) {

            const aberturaMaxima = canvas.width * 0.16;

            const deslocamentoLateral = Math.min(
                18,
                aberturaMaxima * 0.2
            );

            const velocidadeLateral = Math.min(
                90,
                (aberturaMaxima - deslocamentoLateral) *
                650 / Math.max(1, canvas.height)
            );

            tiros.push(new Tiro(
                centroX - deslocamentoLateral,
                nave.y,
                -velocidadeLateral,
                nave.dano * 0.5
            ));

            tiros.push(new Tiro(
                centroX,
                nave.y,
                0,
                nave.dano
            ));

            tiros.push(new Tiro(
                centroX + deslocamentoLateral,
                nave.y,
                velocidadeLateral,
                nave.dano * 0.5
            ));

        } else {

            tiros.push(new Tiro(
                centroX,
                nave.y,
                0,
                nave.dano
            ));
        }

        recargaTiro += intervaloTiroAtual(nave);
    }

    tiros.forEach(function(tiro) {
        tiro.atualizar(delta);
    });

    tiros = tiros.filter(function(tiro) {
        return (
            tiro.y + tiro.altura > 0 &&
            tiro.x + tiro.largura > 0 &&
            tiro.x < canvas.width
        );
    });
}

function desenharTiros(ctx) {

    tiros.forEach(function(tiro) {
        tiro.desenhar(ctx);
    });
}

function reiniciarTiros() {

    tiros = [];
    recargaTiro = 0;
}

function redimensionarTiros(fatorX, fatorY) {

    tiros.forEach(function(tiro) {

        tiro.x *= fatorX;
        tiro.y *= fatorY;
    });
}
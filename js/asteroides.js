const imagemAsteroide = new Image();
imagemAsteroide.src = "img/asteroide.png";

class Asteroide {
    constructor(canvas) {

        this.tamanho = 45 + Math.random() * 40;

        this.largura = this.tamanho;
        this.altura = this.tamanho;

        this.x = Math.random() * Math.max(
            0, canvas.width - this.largura
        );

        this.y = -this.altura;

        this.velocidade =
            configuracaoFase().velocidadeAsteroide
            + Math.random() * 45;

        this.rotacao = Math.random() * Math.PI * 2;

        this.velocidadeRotacao = 0.5 + Math.random();
    }

    atualizar(delta) {

        this.y += this.velocidade * delta;

        this.rotacao += this.velocidadeRotacao * delta;
    }

    desenhar(ctx) {

        if (!imagemAsteroide.complete || !imagemAsteroide.naturalWidth) return;

        ctx.save();

        ctx.translate(
            this.x + this.largura / 2,
            this.y + this.altura / 2
        );

        ctx.rotate(this.rotacao);

        ctx.drawImage(
            imagemAsteroide,
            -this.largura / 2,
            -this.altura / 2,
            this.largura,
            this.altura
        );

        ctx.restore();
    }
}

let asteroides = [];
let tempoAsteroide = 2;

function atualizarAsteroides(canvas, delta) {

    const config = configuracaoFase();

    const limiteAsteroides =
        limiteProporcional(config.asteroides, canvas);

    tempoAsteroide -= delta;

    if (
        tempoAsteroide <= 0 &&
        asteroides.length < limiteAsteroides
    ) {

        asteroides.push(new Asteroide(canvas));

        tempoAsteroide = config.intervaloAsteroide;
    }

    asteroides.forEach(function(asteroide) {
        asteroide.atualizar(delta);
    });

    asteroides = asteroides.filter(function(asteroide) {
        return asteroide.y < canvas.height;
    });
}

function desenharAsteroides(ctx) {

    asteroides.forEach(function(asteroide) {
        asteroide.desenhar(ctx);
    });
}

function reiniciarAsteroides() {

    asteroides = [];
    tempoAsteroide = 2;
}

function redimensionarAsteroides(fatorX, fatorY) {

    asteroides.forEach(function(asteroide) {

        asteroide.x = Math.max(0, Math.min(
            asteroide.x * fatorX,
            canvas.width - asteroide.largura
        ));

        asteroide.y *= fatorY;
    });
}
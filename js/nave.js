const imagemNave = new Image();
imagemNave.src = "img/nave.png";

class Nave {
    constructor(canvas) {

        this.largura = 64;
        this.altura = 100;

        this.x = canvas.width / 2 - this.largura / 2;

        this.y = canvas.height - this.altura - 30;

        this.velocidade = 300;
        this.vidas = 3;
    }

    atualizar(canvas, delta) {

        if (teclas["arrowleft"] || teclas["a"]) {
            this.x -= this.velocidade * delta;
        }

        if (teclas["arrowright"] || teclas["d"]) {
            this.x += this.velocidade * delta;
        }

        if (teclas["arrowup"] || teclas["w"]) {
            this.y -= this.velocidade * delta;
        }

        if (teclas["arrowdown"] || teclas["s"]) {
            this.y += this.velocidade * delta;
        }

        this.x = Math.max(0, Math.min(
            this.x, canvas.width - this.largura
        ));

        this.y = Math.max(0, Math.min(
            this.y, canvas.height - this.altura
        ));
    }

    aplicarVisualCiclo(ctx) {

        if (faseAtual >= 7) {

            ctx.filter =
                "hue-rotate(100deg) saturate(1.4)";

            ctx.shadowColor = "#c084fc";
            ctx.shadowBlur = 15;

        } else if (faseAtual >= 4) {

            ctx.filter =
                "hue-rotate(300deg) saturate(1.3)";

            ctx.shadowColor = "#4ade80";
            ctx.shadowBlur = 10;
        }
    }

    desenhar(ctx) {

        if (
            !imagemNave.complete ||
            !imagemNave.naturalWidth
        ) return;

        ctx.save();

        ctx.translate(
            this.x + this.largura / 2,
            this.y + this.altura / 2
        );

        ctx.rotate(-Math.PI / 2);

        this.aplicarVisualCiclo(ctx);

        ctx.drawImage(
            imagemNave,
            -this.altura / 2,
            -this.largura / 2,
            this.altura,
            this.largura
        );

        ctx.restore();

        this.desenharNome(ctx);
    }

    desenharNome(ctx) {

        ctx.save();

        ctx.font = "bold 20px Courier New";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        const larguraNome =
            ctx.measureText(nomeJogador).width;

        const xNome = Math.max(
            larguraNome / 2 + 5,
            Math.min(
                this.x + this.largura / 2,
                ctx.canvas.width - larguraNome / 2 - 5
            )
        );

        let yNome = this.y + this.altura + 15;

        if (yNome + 12 > ctx.canvas.height) {

            yNome = this.y - 15;
        }

        ctx.strokeStyle = "#030510";
        ctx.lineWidth = 4;

        ctx.strokeText(nomeJogador, xNome, yNome);

        ctx.fillStyle = "#ffffff";

        ctx.fillText(nomeJogador, xNome, yNome);

        ctx.restore();
    }
}
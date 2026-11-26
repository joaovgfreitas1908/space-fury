const imagemFundo = new Image();
imagemFundo.src = "img/fundo.png";

let posicaoFundo = 0;
const velocidadeFundo = 120;

function desenharFundo(ctx, canvas, delta) {
    if (!imagemFundo.complete || !imagemFundo.naturalWidth) {
        ctx.fillStyle = "#050817";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        return;
    }

    const altura = canvas.height;

    posicaoFundo += velocidadeFundo * delta;
    posicaoFundo %= altura;

    ctx.drawImage(
        imagemFundo,
        0,
        posicaoFundo,
        canvas.width,
        altura
    );

    ctx.drawImage(
        imagemFundo,
        0,
        posicaoFundo - altura,
        canvas.width,
        altura
    );
}
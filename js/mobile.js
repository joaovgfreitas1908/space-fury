const canvasMobile = document.getElementById("canvas");
const btnAtirar = document.getElementById("btn-atirar");

let dedoMovimento = null;
let dedoDisparo = null;
let disparoMobile = false;

let ultimoXMobile = 0;
let ultimoYMobile = 0;

function obterPosicaoToque(evento) {
    const rect = canvasMobile.getBoundingClientRect();

    return {
        x: (evento.clientX - rect.left - canvasMobile.clientLeft)
            * canvasMobile.width / canvasMobile.clientWidth,

        y: (evento.clientY - rect.top - canvasMobile.clientTop)
            * canvasMobile.height / canvasMobile.clientHeight
    };
}

canvasMobile.addEventListener("pointerdown", function(evento) {

    if (!jogoAtivo || jogoPausado) return;

    if (dedoMovimento !== null) return;

    if (
        evento.pointerType === "mouse" &&
        !window.matchMedia("(max-width: 600px)").matches
    ) return;

    evento.preventDefault();

    dedoMovimento = evento.pointerId;

    const posicao = obterPosicaoToque(evento);

    ultimoXMobile = posicao.x;
    ultimoYMobile = posicao.y;

    canvasMobile.setPointerCapture(evento.pointerId);
});

canvasMobile.addEventListener("pointermove", function(evento) {

    if (!jogoAtivo || jogoPausado) return;

    if (evento.pointerId !== dedoMovimento) return;

    const posicao = obterPosicaoToque(evento);

    const fatorMotor = nave.velocidade / 300;

    nave.x += (posicao.x - ultimoXMobile) * fatorMotor;
    nave.y += (posicao.y - ultimoYMobile) * fatorMotor;

    ultimoXMobile = posicao.x;
    ultimoYMobile = posicao.y;

    nave.x = Math.max(0, Math.min(
        nave.x, canvas.width - nave.largura
    ));

    nave.y = Math.max(0, Math.min(
        nave.y, canvas.height - nave.altura
    ));
});

function finalizarMovimento(evento) {
    if (evento.pointerId === dedoMovimento) {
        dedoMovimento = null;
    }
}

canvasMobile.addEventListener("pointerup", finalizarMovimento);
canvasMobile.addEventListener("pointercancel", finalizarMovimento);
canvasMobile.addEventListener("lostpointercapture", finalizarMovimento);

btnAtirar.addEventListener("pointerdown", function(evento) {

    if (!jogoAtivo || jogoPausado) return;

    if (dedoDisparo !== null) return;

    evento.preventDefault();

    dedoDisparo = evento.pointerId;
    disparoMobile = true;

    btnAtirar.classList.add("pressionado");

    btnAtirar.setPointerCapture(evento.pointerId);
});

function finalizarDisparo(evento) {
    if (evento.pointerId !== dedoDisparo) return;

    dedoDisparo = null;
    disparoMobile = false;

    btnAtirar.classList.remove("pressionado");
}

btnAtirar.addEventListener("pointerup", finalizarDisparo);
btnAtirar.addEventListener("pointercancel", finalizarDisparo);
btnAtirar.addEventListener("lostpointercapture", finalizarDisparo);

function limparControlesMobile() {

    if (
        dedoMovimento !== null &&
        canvasMobile.hasPointerCapture(dedoMovimento)
    ) {
        canvasMobile.releasePointerCapture(dedoMovimento);
    }

    if (
        dedoDisparo !== null &&
        btnAtirar.hasPointerCapture(dedoDisparo)
    ) {
        btnAtirar.releasePointerCapture(dedoDisparo);
    }

    dedoMovimento = null;
    dedoDisparo = null;
    disparoMobile = false;

    btnAtirar.classList.remove("pressionado");
}

window.addEventListener("blur", limparControlesMobile);
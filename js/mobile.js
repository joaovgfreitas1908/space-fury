const canvasMobile = document.getElementById("canvas");
const btnAtirar = document.getElementById("btn-atirar");

let dedoMovimento = null;
let dedoDisparo = null;
let disparoMobile = false;

let ultimoXMobile = 0;
let ultimoYMobile = 0;

let alvoXMobile = 0;
let alvoYMobile = 0;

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

    alvoXMobile = nave.x;
    alvoYMobile = nave.y;

    canvasMobile.setPointerCapture(evento.pointerId);
});

canvasMobile.addEventListener("pointermove", function(evento) {

    if (!jogoAtivo || jogoPausado) return;

    if (evento.pointerId !== dedoMovimento) return;

    const posicao = obterPosicaoToque(evento);

    alvoXMobile += posicao.x - ultimoXMobile;
    alvoYMobile += posicao.y - ultimoYMobile;

    ultimoXMobile = posicao.x;
    ultimoYMobile = posicao.y;

    alvoXMobile = Math.max(0, Math.min(
        alvoXMobile,
        canvas.width - nave.largura
    ));

    alvoYMobile = Math.max(0, Math.min(
        alvoYMobile,
        canvas.height - nave.altura
    ));
});

function atualizarMovimentoMobile(delta) {

    if (dedoMovimento === null) return;

    const distanciaX =
        alvoXMobile - nave.x;

    const distanciaY =
        alvoYMobile - nave.y;

    const distancia =
        Math.hypot(distanciaX, distanciaY);

    if (distancia === 0) return;

    const deslocamento = Math.min(
        distancia,
        nave.velocidade * delta
    );

    nave.x +=
        distanciaX / distancia * deslocamento;

    nave.y +=
        distanciaY / distancia * deslocamento;

    nave.x = Math.max(0, Math.min(
        nave.x,
        canvas.width - nave.largura
    ));

    nave.y = Math.max(0, Math.min(
        nave.y,
        canvas.height - nave.altura
    ));
}

function finalizarMovimento(evento) {

    if (evento.pointerId === dedoMovimento) {

        dedoMovimento = null;

        alvoXMobile = nave.x;
        alvoYMobile = nave.y;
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

    alvoXMobile = 0;
    alvoYMobile = 0;

    btnAtirar.classList.remove("pressionado");
}

window.addEventListener("blur", limparControlesMobile);
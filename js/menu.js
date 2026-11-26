const menuInicial = document.getElementById("menu-inicial");
const telaJogo = document.getElementById("tela-jogo");
const formulario = document.getElementById("form-jogador");
const inputNome = document.getElementById("nome-jogador");

const menuPausa = document.getElementById("menu-pausa");
const btnPausar = document.getElementById("btn-pausar");
const btnContinuar = document.getElementById("btn-continuar");
const btnReiniciar = document.getElementById("btn-reiniciar");
const btnVoltar = document.getElementById("btn-voltar");

let nomeJogador = "";

formulario.addEventListener("submit", function(evento) {
    evento.preventDefault();

    nomeJogador = inputNome.value.trim();

    if (nomeJogador === "") {
        inputNome.focus();
        return;
    }

    menuInicial.hidden = true;
    telaJogo.hidden = false;
    menuPausa.hidden = true;

    iniciarJogo();
});

function abrirPausa() {
    pausarJogo();
    menuPausa.hidden = false;
}

function fecharPausa() {
    menuPausa.hidden = true;
    continuarJogo();
}

btnPausar.addEventListener("click", abrirPausa);

btnContinuar.addEventListener("click", fecharPausa);

btnReiniciar.addEventListener("click", function() {
    menuPausa.hidden = true;

    iniciarJogo();
});

btnVoltar.addEventListener("click", function() {
    cancelarJogo();

    menuPausa.hidden = true;
    telaJogo.hidden = true;
    menuInicial.hidden = false;
});

document.addEventListener("keydown", function(evento) {

    if (evento.key !== "Escape" || evento.repeat) return;

    if (telaJogo.hidden || !jogoAtivo) return;

    if (jogoPausado) {
        fecharPausa();
    } else {
        abrirPausa();
    }

});
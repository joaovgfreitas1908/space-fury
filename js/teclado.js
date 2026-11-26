const teclas = {};

document.addEventListener("keydown", function(evento) {
    if (document.getElementById("tela-jogo").hidden) return;

    teclas[evento.key.toLowerCase()] = true;

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(evento.key)) {
        evento.preventDefault();
    }
});

document.addEventListener("keyup", function(evento) {
    teclas[evento.key.toLowerCase()] = false;
});

function limparTeclas() {
    for (const tecla in teclas) {
        delete teclas[tecla];
    }
}

window.addEventListener("blur", limparTeclas);
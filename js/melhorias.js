const LIMITE_MELHORIAS_CICLO = 2;

let melhoriaEscolhida = false;
let melhoriaSelecionada = null;

let cicloMelhorias = 0;
let melhoriasUtilizadas = new Set();

const niveisMelhorias = {
    armamento: 0,
    motor: 0,
    cadencia: 0
};

function reiniciarMelhorias(nave) {

    nave.dano = 1;
    nave.intervaloDisparo = 0.18;

    melhoriaEscolhida = false;
    melhoriaSelecionada = null;

    cicloMelhorias = 0;
    melhoriasUtilizadas.clear();

    niveisMelhorias.armamento = 0;
    niveisMelhorias.motor = 0;
    niveisMelhorias.cadencia = 0;
}

function nivelMelhoria() {

    if (faseAtual <= 3) return 1;

    if (faseAtual <= 6) return 2;

    return 3;
}

function atualizarPainelCiclo() {

    const ciclo = obterCicloAtual();

    const titulo =
        document.getElementById("ciclo-melhoria");

    titulo.textContent = ciclo.nome;
    titulo.style.color = ciclo.cor;

    document.getElementById(
        "progresso-melhorias-texto"
    ).textContent =
        melhoriasUtilizadas.size +
        "/" +
        LIMITE_MELHORIAS_CICLO +
        " melhorias confirmadas";

    const progresso = document.getElementById(
        "progresso-melhorias"
    );

    progresso.max = LIMITE_MELHORIAS_CICLO;

    progresso.value = melhoriasUtilizadas.size;

    const info = document.getElementById("info-ciclo");

    if (melhoriasUtilizadas.size >= LIMITE_MELHORIAS_CICLO) {

        if (faseAtual <= 3) {

            info.textContent =
                "Novas melhorias após a fase 4.";

        } else if (faseAtual <= 6) {

            info.textContent =
                "Novas melhorias após a fase 7.";

        } else {

            info.textContent =
                "Prepare-se para o confronto final!";
        }

    } else {

        info.textContent =
            "Escolha duas melhorias diferentes por ciclo.";
    }
}

function mostrarMelhorias() {

    const painel = document.getElementById("painel-melhorias");
    const lista = document.getElementById("opcoes-melhorias");
    const mensagem = document.getElementById("status-melhoria");
    const continuar = document.getElementById("btn-continuar");

    melhoriaEscolhida = false;
    melhoriaSelecionada = null;

    painel.hidden = false;

    lista.hidden = false;

    lista.replaceChildren();

    mensagem.textContent = "";

    continuar.disabled = true;

    const nivel = nivelMelhoria();

    if (nivel !== cicloMelhorias) {

        cicloMelhorias = nivel;

        melhoriasUtilizadas.clear();
    }

    atualizarPainelCiclo();

    if (melhoriasUtilizadas.size >= LIMITE_MELHORIAS_CICLO) {

        lista.hidden = true;

        melhoriaEscolhida = true;

        continuar.disabled = false;

        mensagem.textContent =
            "CICLO CONCLUÍDO!";

        return;
    }

    const percentual = nivel * 5;

    const aumentoDano = 0.5;

    const opcoes = [
        {
            titulo: "ARMAMENTO",

            descricao: "+" +
                aumentoDano.toFixed(2).replace(".", ",") +
                " de dano",

            classe: "armamento",

            disponivel: nave.dano < 2.5,

            aplicar: function() {

                nave.dano = Math.min(
                    2.5,
                    nave.dano + aumentoDano
                );
            }
        },

        {
            titulo: "MOTOR",

            descricao: "+" +
                percentual +
                "% de velocidade",

            classe: "motor",

            disponivel: nave.velocidade < 450,

            aplicar: function() {

                nave.velocidade = Math.min(
                    450,
                    nave.velocidade * (1 + percentual / 100)
                );
            }
        },

        {
            titulo: "CADÊNCIA",

            descricao: "+" +
                percentual +
                "% de frequência",

            classe: "cadencia",

            disponivel: nave.intervaloDisparo > 0.09,

            aplicar: function() {

                nave.intervaloDisparo = Math.max(
                    0.09,
                    nave.intervaloDisparo /
                    (1 + percentual / 100)
                );
            }
        }
    ];

    opcoes.forEach(function(opcao) {

        const jaUtilizada =
            melhoriasUtilizadas.has(opcao.classe);

        const botao = document.createElement("button");

        botao.type = "button";

        botao.className =
            "opcao-melhoria " + opcao.classe;

        botao.disabled =
            !opcao.disponivel || jaUtilizada;

        botao.setAttribute("aria-pressed", "false");

        const titulo = document.createElement("strong");

        titulo.textContent = opcao.titulo;

        const indicador = document.createElement("div");

        indicador.className = "nivel-melhoria";

        indicador.setAttribute(
            "aria-label",
            "Nível " + niveisMelhorias[opcao.classe] + " de 3"
        );

        for (let i = 0; i < 3; i++) {

            const ponto = document.createElement("span");

            ponto.className = "ponto-nivel";

            if (i < niveisMelhorias[opcao.classe]) {

                ponto.classList.add("ativo");
            }

            indicador.appendChild(ponto);
        }

        const descricao = document.createElement("span");

        descricao.className = "descricao-melhoria";

        if (jaUtilizada) {

            descricao.textContent =
                "JÁ UTILIZADA";

        } else if (!opcao.disponivel) {

            descricao.textContent =
                "NÍVEL MÁXIMO";

        } else {

            descricao.textContent =
                opcao.descricao;
        }

        botao.append(titulo, indicador, descricao);

        botao.addEventListener("click", function() {

            if (
                melhoriasUtilizadas.has(opcao.classe) ||
                !opcao.disponivel
            ) return;

            melhoriaSelecionada = opcao;

            melhoriaEscolhida = true;

            lista.querySelectorAll("button").forEach(function(item) {

                item.classList.remove("escolhida");

                item.setAttribute("aria-pressed", "false");
            });

            botao.classList.add("escolhida");

            botao.setAttribute("aria-pressed", "true");

            mensagem.textContent =
                opcao.titulo + " SELECIONADO";

            continuar.disabled = false;
        });

        lista.appendChild(botao);
    });

    const nenhumaDisponivel = opcoes.every(function(opcao) {

        return (
            !opcao.disponivel ||
            melhoriasUtilizadas.has(opcao.classe)
        );
    });

    if (nenhumaDisponivel) {

        melhoriaEscolhida = true;

        continuar.disabled = false;

        mensagem.textContent =
            "NENHUMA MELHORIA DISPONÍVEL!";
    }
}

function confirmarMelhoria() {

    if (!melhoriaEscolhida) return false;

    if (melhoriaSelecionada !== null) {

        melhoriaSelecionada.aplicar();

        niveisMelhorias[melhoriaSelecionada.classe]++;

        melhoriasUtilizadas.add(
            melhoriaSelecionada.classe
        );

        melhoriaSelecionada = null;

        atualizarPainelCiclo();
    }

    return true;
}

function ocultarMelhorias() {

    document.getElementById("painel-melhorias").hidden = true;

    document.getElementById("btn-continuar").disabled = false;

    melhoriaEscolhida = false;
    melhoriaSelecionada = null;
}
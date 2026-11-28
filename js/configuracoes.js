const configuracoesJogo = (() => {

    const chave = "spaceFuryConfiguracoes";

    const padroes = Object.freeze({
        som: true,
        geral: 70,
        musica: 50,
        efeitos: 80,
        brilho: true,
        particulas: true
    });

    const painel = document.getElementById("painel-configuracoes");
    const botaoMenu = document.getElementById("btn-config-menu");
    const botaoPausa = document.getElementById("btn-config-pausa");
    const botaoTelaCheia = document.getElementById("config-tela-cheia");
    const status = document.getElementById("status-config");

    const controles = {
        geral: document.getElementById("volume-geral"),
        musica: document.getElementById("volume-musica"),
        efeitos: document.getElementById("volume-efeitos")
    };

    const indicadores = {
        geral: document.getElementById("valor-geral"),
        musica: document.getElementById("valor-musica"),
        efeitos: document.getElementById("valor-efeitos")
    };

    const alternadores = painel.querySelectorAll("[data-preferencia]");

    const contextosSemBrilho = new WeakMap();

    let preferencias = carregarPreferencias();
    let botaoOrigem = null;
    let alterandoTela = false;

    function carregarPreferencias() {

        const resultado = { ...padroes };

        try {

            const dados = JSON.parse(
                localStorage.getItem(chave)
            );

            if (!dados || typeof dados !== "object") {
                return resultado;
            }

            ["som", "brilho", "particulas"].forEach(nome => {

                if (typeof dados[nome] === "boolean") {
                    resultado[nome] = dados[nome];
                }
            });

            ["geral", "musica", "efeitos"].forEach(nome => {

                if (Number.isFinite(dados[nome])) {

                    resultado[nome] = Math.max(
                        0,
                        Math.min(100, dados[nome])
                    );
                }
            });

        } catch (erro) {

            console.warn(
                "Não foi possível carregar as configurações:",
                erro
            );
        }

        return resultado;
    }

    function informarStatus(mensagem, cor = "#94a3b8") {

        status.textContent = mensagem;
        status.style.color = cor;
    }

    function salvarPreferencias() {

        try {

            localStorage.setItem(
                chave,
                JSON.stringify(preferencias)
            );

            informarStatus(
                "✓ Configurações salvas com sucesso.",
                "#4ade80"
            );

            return true;

        } catch (erro) {

            informarStatus(
                "Preferências aplicadas, mas não foi possível salvá-las.",
                "#facc15"
            );

            console.warn(
                "Não foi possível salvar as configurações:",
                erro
            );

            return false;
        }
    }

    function atualizarBotao(botao, ativo) {

        botao.textContent = ativo ? "ON" : "OFF";

        botao.setAttribute(
            "aria-pressed",
            String(ativo)
        );
    }

    function telaCheiaDisponivel() {

        return Boolean(
            document.fullscreenEnabled &&
            document.documentElement.requestFullscreen
        );
    }

    function atualizarTelaCheia() {

        if (
            !telaCheiaDisponivel() &&
            !document.fullscreenElement
        ) {

            botaoTelaCheia.disabled = true;
            botaoTelaCheia.textContent = "N/D";

            botaoTelaCheia.setAttribute(
                "aria-pressed",
                "false"
            );

            botaoTelaCheia.title =
                "Tela cheia não disponível neste navegador.";

            return;
        }

        botaoTelaCheia.disabled = alterandoTela;

        botaoTelaCheia.title = "";

        atualizarBotao(
            botaoTelaCheia,
            Boolean(document.fullscreenElement)
        );
    }

    function atualizarPainel() {

        alternadores.forEach(botao => {

            const nome = botao.dataset.preferencia;

            atualizarBotao(
                botao,
                preferencias[nome]
            );
        });

        Object.keys(controles).forEach(nome => {

            controles[nome].value = preferencias[nome];

            indicadores[nome].textContent =
                preferencias[nome] + "%";

            controles[nome].disabled =
                !preferencias.som;

            controles[nome].style.background =
                "linear-gradient(to right, " +
                "#00e5ff " + preferencias[nome] + "%, " +
                "#273449 " + preferencias[nome] + "%)";
        });

        atualizarTelaCheia();
    }

    function redesenharPartidaPausada() {

        if (
            typeof jogoPausado !== "undefined" &&
            jogoPausado &&
            typeof nave !== "undefined" &&
            nave &&
            typeof desenharCena === "function"
        ) {

            desenharCena(0);
        }
    }

    function aplicarPreferencias(redesenhar = false) {

        audioJogo.configurar({
            som: preferencias.som,
            geral: preferencias.geral,
            musica: preferencias.musica,
            efeitos: preferencias.efeitos
        });

        document.body.classList.toggle(
            "sem-brilho",
            !preferencias.brilho
        );

        atualizarPainel();

        if (redesenhar) {
            redesenharPartidaPausada();
        }
    }

    function alterarPreferencia(nome, valor) {

        preferencias[nome] = valor;

        aplicarPreferencias(
            nome === "brilho" ||
            nome === "particulas"
        );

        salvarPreferencias();
    }

    function abrirConfiguracoes(evento) {

        if (painel.open || alterandoTela) return;

        if (
            evento.currentTarget === botaoPausa &&
            !jogoPausado
        ) return;

        botaoOrigem = evento.currentTarget;

        informarStatus(
            "As preferências são salvas automaticamente."
        );

        atualizarPainel();

        painel.showModal();

        audioJogo.ativar();
    }

    function fecharConfiguracoes() {

        if (alterandoTela) return;

        if (painel.open) {

            painel.close();
        }
    }

    async function alternarTelaCheia() {

        if (alterandoTela) return false;

        if (
            !telaCheiaDisponivel() &&
            !document.fullscreenElement
        ) return false;

        alterandoTela = true;

        const estavaAberto = painel.open;

        let falhou = false;

        atualizarTelaCheia();

        try {

            if (estavaAberto) {
                painel.close();
            }

            if (document.fullscreenElement) {

                await document.exitFullscreen();

            } else {

                await document.documentElement.requestFullscreen();
            }

        } catch (erro) {

            falhou = true;

            console.warn(
                "Não foi possível alterar a tela cheia:",
                erro
            );

        } finally {

            alterandoTela = false;

            if (estavaAberto && !painel.open) {

                painel.showModal();
            }

            atualizarTelaCheia();

            if (falhou) {

                informarStatus(
                    "Não foi possível alterar o modo de tela.",
                    "#facc15"
                );

            } else {

                informarStatus(
                    document.fullscreenElement
                        ? "✓ Modo de tela cheia ativado."
                        : "✓ Modo de tela cheia desativado.",
                    "#4ade80"
                );
            }

            if (estavaAberto) {

                botaoTelaCheia.focus();
            }
        }

        return !falhou;
    }

    async function restaurarPadroes() {

        preferencias = { ...padroes };

        aplicarPreferencias(true);

        const salvou = salvarPreferencias();

        let restaurouTela = true;

        if (document.fullscreenElement) {

            restaurouTela = await alternarTelaCheia();
        }

        if (salvou && restaurouTela) {

            informarStatus(
                "✓ Configurações padrão restauradas.",
                "#4ade80"
            );

        } else if (!salvou) {

            informarStatus(
                "Padrões aplicados, mas não foi possível salvá-los.",
                "#facc15"
            );
        }
    }

    function particulasAtivas() {

        return preferencias.particulas;
    }

    function contextoVisual(contextoOriginal) {

        if (preferencias.brilho) {

            return contextoOriginal;
        }

        contextoOriginal.shadowBlur = 0;

        contextoOriginal.shadowColor = "transparent";

        if (
            !contextosSemBrilho.has(contextoOriginal)
        ) {

            const metodos = new Map();

            const contextoAdaptado = new Proxy(
                contextoOriginal,
                {
                    get(alvo, propriedade) {

                        const valor = Reflect.get(
                            alvo,
                            propriedade,
                            alvo
                        );

                        if (typeof valor !== "function") {

                            return valor;
                        }

                        if (!metodos.has(propriedade)) {

                            metodos.set(
                                propriedade,
                                valor.bind(alvo)
                            );
                        }

                        return metodos.get(propriedade);
                    },

                    set(alvo, propriedade, valor) {

                        if (propriedade === "shadowBlur") {

                            valor = 0;
                        }

                        if (propriedade === "shadowColor") {

                            valor = "transparent";
                        }

                        return Reflect.set(
                            alvo,
                            propriedade,
                            valor,
                            alvo
                        );
                    }
                }
            );

            contextosSemBrilho.set(
                contextoOriginal,
                contextoAdaptado
            );
        }

        return contextosSemBrilho.get(contextoOriginal);
    }

    alternadores.forEach(botao => {

        botao.addEventListener("click", function() {

            const nome = botao.dataset.preferencia;

            alterarPreferencia(
                nome,
                !preferencias[nome]
            );
        });
    });

    Object.keys(controles).forEach(nome => {

        controles[nome].addEventListener(
            "input",
            function() {

                alterarPreferencia(
                    nome,
                    Number(this.value)
                );
            }
        );

        if (nome !== "musica") {

            controles[nome].addEventListener(
                "change",
                function() {

                    audioJogo.efeito("clique");
                }
            );
        }
    });

    botaoMenu.addEventListener(
        "click",
        abrirConfiguracoes
    );

    botaoPausa.addEventListener(
        "click",
        abrirConfiguracoes
    );

    botaoTelaCheia.addEventListener(
        "click",
        alternarTelaCheia
    );

    document.getElementById("btn-fechar-config")
        .addEventListener(
            "click",
            fecharConfiguracoes
        );

    document.getElementById("btn-voltar-config")
        .addEventListener(
            "click",
            fecharConfiguracoes
        );

    document.getElementById("btn-restaurar-config")
        .addEventListener(
            "click",
            restaurarPadroes
        );

    document.addEventListener(
        "fullscreenchange",
        atualizarTelaCheia
    );

    painel.addEventListener("cancel", function(evento) {

        evento.preventDefault();

        fecharConfiguracoes();
    });

    painel.addEventListener("close", function() {

        if (alterandoTela || painel.open) return;

        limparTeclas();

        limparControlesMobile();

        if (botaoOrigem) {

            botaoOrigem.focus();
        }
    });

    window.addEventListener("keydown", function(evento) {

        if (!painel.open) return;

        if (evento.key === "Escape") {

            evento.preventDefault();

            evento.stopImmediatePropagation();

            fecharConfiguracoes();
        }

    }, true);

    painel.addEventListener("keydown", function(evento) {

        evento.stopPropagation();
    });

    painel.addEventListener("keyup", function(evento) {

        evento.stopPropagation();
    });

    aplicarPreferencias();

    return {
        particulasAtivas,
        contextoVisual
    };

})();
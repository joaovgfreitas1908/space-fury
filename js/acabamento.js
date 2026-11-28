const acabamentoJogo = (() => {

    const chaveRecordes = "spaceFuryRecordesPessoais";

    const indicador =
        document.getElementById("indicador-audio");

    const contagem =
        document.getElementById("contagem-regressiva");

    const numero =
        document.getElementById("numero-contagem");

    const texto =
        document.getElementById("texto-contagem");

    const botaoPausa =
        document.getElementById("btn-pausar");

    const aviso =
        document.getElementById("aviso-recorde");

    const pontosRecorde =
        document.getElementById("pontos-recorde");

    let temporizador = null;

    let contando = false;

    function atualizarIndicador() {

        const preferencias =
            audioJogo.estado().preferencias;

        const ativo =
            preferencias.som &&
            preferencias.geral > 0 &&
            (
                preferencias.musica > 0 ||
                preferencias.efeitos > 0
            );

        indicador.textContent = ativo ? "🔊" : "🔇";

        indicador.setAttribute(
            "aria-label",
            ativo ? "Som ativado" : "Som desativado"
        );
    }

    function normalizarNome(nome) {

        return String(nome)
            .trim()
            .toLocaleLowerCase("pt-BR");
    }

    function lerRecordes() {

        const recordes = new Map();

        try {

            const dados = JSON.parse(
                localStorage.getItem(chaveRecordes)
            );

            if (Array.isArray(dados)) {

                dados.forEach(item => {

                    if (
                        item &&
                        typeof item.nome === "string" &&
                        Number.isFinite(item.pontos) &&
                        item.pontos >= 0
                    ) {

                        const nome =
                            normalizarNome(item.nome);

                        recordes.set(
                            nome,
                            Math.max(
                                recordes.get(nome) ?? 0,
                                item.pontos
                            )
                        );
                    }
                });
            }

        } catch (erro) {

            console.warn(
                "Não foi possível ler os recordes pessoais:",
                erro
            );
        }

        try {

            obterRanking().forEach(item => {

                if (
                    typeof item.nome === "string" &&
                    Number.isFinite(item.pontos)
                ) {

                    const nome =
                        normalizarNome(item.nome);

                    recordes.set(
                        nome,
                        Math.max(
                            recordes.get(nome) ?? 0,
                            item.pontos
                        )
                    );
                }
            });

        } catch (erro) {

            console.warn(
                "Não foi possível consultar o ranking:",
                erro
            );
        }

        return recordes;
    }

    function registrarRecorde(nome, pontos) {

        const recordes = lerRecordes();

        const identificador =
            normalizarNome(nome);

        const anterior =
            recordes.get(identificador);

        const superou =
            anterior !== undefined &&
            pontos > anterior;

        if (
            !identificador ||
            !Number.isFinite(pontos) ||
            pontos < 0
        ) return null;

        recordes.set(
            identificador,
            Math.max(anterior ?? 0, pontos)
        );

        try {

            localStorage.setItem(
                chaveRecordes,
                JSON.stringify(
                    Array.from(
                        recordes,
                        ([nome, pontos]) => ({
                            nome,
                            pontos
                        })
                    )
                )
            );

        } catch (erro) {

            console.warn(
                "Não foi possível salvar o recorde pessoal:",
                erro
            );
        }

        return superou
            ? { anterior, atual: pontos }
            : null;
    }

    function ocultarRecorde() {

        aviso.hidden = true;

        pontosRecorde.textContent = "";
    }

    function mostrarRecorde(recorde) {

        ocultarRecorde();

        if (!recorde) return;

        const formato =
            new Intl.NumberFormat("pt-BR");

        pontosRecorde.textContent =
            formato.format(recorde.anterior) +
            " → " +
            formato.format(recorde.atual) +
            " PONTOS\n+" +
            formato.format(
                recorde.atual - recorde.anterior
            ) +
            " PONTOS";

        aviso.hidden = false;
    }

    function cancelarContagem() {

        clearTimeout(temporizador);

        temporizador = null;

        contando = false;

        contagem.hidden = true;

        contagem.classList.remove("go");

        botaoPausa.disabled = false;
    }

    function iniciarContagem(aoTerminar) {

        cancelarContagem();

        contando = true;

        contagem.hidden = false;

        botaoPausa.disabled = true;

        let restante = 3;

        function atualizar() {

            numero.textContent = String(restante);

            texto.textContent = "PREPARE-SE";

            audioJogo.efeito("clique");

            temporizador = setTimeout(() => {

                restante--;

                if (restante > 0) {

                    atualizar();

                    return;
                }

                numero.textContent = "GO!";

                texto.textContent = "COMBATE";

                contagem.classList.add("go");

                audioJogo.efeito("clique");

                temporizador = setTimeout(() => {

                    cancelarContagem();

                    aoTerminar();

                }, 300);

            }, 1000);
        }

        atualizar();
    }

    function contagemAtiva() {

        return contando;
    }

    function bloquearTeclado(evento) {

        if (!contando) return;

        evento.preventDefault();

        evento.stopImmediatePropagation();
    }

    window.addEventListener(
        "keydown",
        bloquearTeclado,
        true
    );

    window.addEventListener(
        "keyup",
        bloquearTeclado,
        true
    );

    document.addEventListener("DOMContentLoaded", () => {

        atualizarIndicador();

        const painel =
            document.getElementById(
                "painel-configuracoes"
            );

        const observador =
            new MutationObserver(
                atualizarIndicador
            );

        observador.observe(painel, {

            subtree: true,

            attributes: true,

            attributeFilter: [
                "aria-pressed"
            ]
        });

        painel.addEventListener(
            "input",
            atualizarIndicador
        );
    });

    return {
        atualizarIndicador,
        registrarRecorde,
        mostrarRecorde,
        ocultarRecorde,
        iniciarContagem,
        cancelarContagem,
        contagemAtiva
    };

})();

const navegacaoJogo = (() => {

    const painel =
        document.getElementById("painel-navegacao") ||
        document.createElement("dialog");

    painel.id = "painel-navegacao";

    painel.setAttribute(
        "aria-label",
        "Navegação"
    );

    if (!painel.isConnected) {

        document.body.appendChild(painel);
    }

    const linkManual =
        document.querySelector(
            "#menu-inicial .btn-manual"
        );

    const linkRanking =
        document.querySelector(
            "#menu-inicial .btn-ranking"
        );

    const caminhoInicial =
        new URL(
            "index.html",
            window.location.href
        ).pathname;

    const caminhoPasta =
        new URL(
            "./",
            window.location.href
        ).pathname;

    let quadro = null;

    let origem = null;

    function destinoMenu(destino) {

        return (
            destino.origin === window.location.origin &&
            (
                destino.pathname === caminhoInicial ||
                destino.pathname === caminhoPasta
            )
        );
    }

    function fecharPagina() {

        if (painel.open) {

            painel.close();
        }
    }

    function configurarPagina() {

        if (!quadro || !painel.open) return;

        try {

            const documento =
                quadro.contentDocument;

            if (!documento) return;

            const enderecoAtual = new URL(
                quadro.contentWindow.location.href
            );

            if (destinoMenu(enderecoAtual)) {

                fecharPagina();

                return;
            }

            documento.body.classList.toggle(
                "sem-brilho",
                document.body.classList.contains(
                    "sem-brilho"
                )
            );

            documento.addEventListener(
                "click",
                function(evento) {

                    const link =
                        evento.target.closest?.("a[href]");

                    if (!link) return;

                    const destino = new URL(
                        link.href,
                        quadro.contentWindow.location.href
                    );

                    if (destinoMenu(destino)) {

                        evento.preventDefault();

                        evento.stopImmediatePropagation();

                        fecharPagina();
                    }

                },
                true
            );

            documento.addEventListener(
                "keydown",
                function(evento) {

                    if (evento.key === "Escape") {

                        evento.preventDefault();

                        fecharPagina();
                    }
                }
            );

        } catch (erro) {

            console.warn(
                "Não foi possível configurar a navegação:",
                erro
            );
        }
    }

    function abrirPagina(evento, titulo) {

        if (
            evento.ctrlKey ||
            evento.metaKey ||
            evento.shiftKey ||
            evento.altKey
        ) return;

        evento.preventDefault();

        if (painel.open) return;

        origem = evento.currentTarget;

        audioJogo.musica("menu");

        audioJogo.ativar();

        quadro = document.createElement("iframe");

        quadro.id = "pagina-navegacao";

        quadro.title = titulo;

        quadro.addEventListener(
            "load",
            configurarPagina
        );

        quadro.src = origem.href;

        const botaoFechar =
            document.createElement("button");

        botaoFechar.id = "btn-fechar-navegacao";

        botaoFechar.type = "button";

        botaoFechar.textContent = "×";

        botaoFechar.setAttribute(
            "aria-label",
            "Voltar ao menu inicial"
        );

        botaoFechar.title =
            "Voltar ao menu inicial";

        botaoFechar.addEventListener(
            "click",
            fecharPagina
        );

        painel.setAttribute(
            "aria-label",
            titulo
        );

        painel.replaceChildren(
            quadro,
            botaoFechar
        );

        document.body.classList.add(
            "navegacao-aberta"
        );

        painel.showModal();
    }

    linkManual.addEventListener(
        "click",
        function(evento) {

            abrirPagina(
                evento,
                "Manual do Piloto"
            );
        }
    );

    linkRanking.addEventListener(
        "click",
        function(evento) {

            abrirPagina(
                evento,
                "Ranking"
            );
        }
    );

    painel.addEventListener(
        "cancel",
        function(evento) {

            evento.preventDefault();

            fecharPagina();
        }
    );

    painel.addEventListener(
        "close",
        function() {

            if (painel.open) return;

            painel.replaceChildren();

            quadro = null;

            document.body.classList.remove(
                "navegacao-aberta"
            );

            if (origem) {

                origem.focus();
            }

            audioJogo.musica("menu");

            acabamentoJogo.atualizarIndicador();
        }
    );

    window.addEventListener(
        "keydown",
        function(evento) {

            if (
                painel.open &&
                evento.key === "Escape"
            ) {

                evento.preventDefault();

                evento.stopImmediatePropagation();

                fecharPagina();
            }

        },
        true
    );

    return {
        fecharPagina
    };

})();
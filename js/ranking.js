const CHAVE_RANKING = "spaceFuryRanking";

function obterRanking() {

    try {

        const dados = JSON.parse(
            localStorage.getItem(CHAVE_RANKING) || "[]"
        );

        if (!Array.isArray(dados)) return [];

        return dados.filter(function(item) {

            return item &&
                typeof item.nome === "string" &&
                Number.isFinite(item.pontos) &&
                Number.isFinite(item.fase) &&
                Number.isFinite(item.tempo) &&
                typeof item.vitoria === "boolean";

        }).map(function(item) {

            return {
                ...item,
                vidas: Number.isInteger(item.vidas) &&
                    item.vidas >= 0 &&
                    item.vidas <= 3
                        ? item.vidas
                        : null
            };
        });

    } catch {

        return [];
    }
}

function compararRanking(a, b) {

    if (a.pontos !== b.pontos) {

        return b.pontos - a.pontos;
    }

    if (a.vitoria !== b.vitoria) {

        return Number(b.vitoria) - Number(a.vitoria);
    }

    const vidasA = a.vidas ?? -1;
    const vidasB = b.vidas ?? -1;

    if (vidasA !== vidasB) {

        return vidasB - vidasA;
    }

    return Math.floor(a.tempo) - Math.floor(b.tempo);
}

function salvarPontuacaoRanking(
    nome,
    pontos,
    fase,
    tempo,
    vitoria,
    vidas
) {

    const nomeLimpo = String(nome || "").trim();

    if (!nomeLimpo) return false;

    const ranking = obterRanking();

    const novoRegistro = {
        nome: nomeLimpo,
        pontos: pontos,
        fase: fase,
        tempo: tempo,
        vitoria: Boolean(vitoria),
        vidas: Number.isInteger(vidas) &&
            vidas >= 0 && vidas <= 3
                ? vidas
                : null
    };

    const indice = ranking.findIndex(function(jogador) {

        return jogador.nome.toLocaleLowerCase("pt-BR") ===
            nomeLimpo.toLocaleLowerCase("pt-BR");
    });

    if (indice !== -1) {

        if (compararRanking(novoRegistro, ranking[indice]) < 0) {

            ranking[indice] = novoRegistro;
        }

    } else {

        ranking.push(novoRegistro);
    }

    ranking.sort(compararRanking);

    try {

        localStorage.setItem(
            CHAVE_RANKING,
            JSON.stringify(ranking.slice(0, 10))
        );

        return true;

    } catch {

        return false;
    }
}

function formatarTempoRanking(tempo) {

    const total = Math.floor(tempo);

    const minutos = Math.floor(total / 60);
    const segundos = total % 60;

    return String(minutos).padStart(2, "0") + ":" +
        String(segundos).padStart(2, "0");
}

function criarDadoRanking(titulo, valor, classe) {

    const dado = document.createElement("div");

    dado.className = "ranking-dado " + classe;

    const legenda = document.createElement("small");

    legenda.textContent = titulo;

    const conteudo = document.createElement("strong");

    conteudo.textContent = valor;

    dado.append(legenda, conteudo);

    return dado;
}

function exibirRanking() {

    const lista = document.getElementById("lista-ranking");

    const mensagem = document.getElementById("ranking-vazio");

    if (!lista || !mensagem) return;

    const ranking = obterRanking()
        .sort(compararRanking)
        .slice(0, 10);

    lista.replaceChildren();

    mensagem.hidden = ranking.length !== 0;

    const medalhas = ["🥇", "🥈", "🥉"];

    ranking.forEach(function(jogador, indice) {

        const item = document.createElement("li");

        item.className =
            "ranking-item posicao-" + (indice + 1);

        const posicao = document.createElement("span");

        posicao.className = "ranking-posicao";

        posicao.textContent = medalhas[indice] ||
            String(indice + 1).padStart(2, "0");

        posicao.setAttribute(
            "aria-label",
            (indice + 1) + "º lugar"
        );

        const nome = criarDadoRanking(
            "PILOTO",
            jogador.nome,
            "ranking-nome"
        );

        const pontos = criarDadoRanking(
            "PONTOS",
            jogador.pontos.toLocaleString("pt-BR"),
            "ranking-pontos"
        );

        const fase = criarDadoRanking(
            "FASE",
            String(jogador.fase).padStart(2, "0") + "/10",
            "ranking-fase"
        );

        const vidas = criarDadoRanking(
            "VIDAS",
            jogador.vidas === null
                ? "—"
                : jogador.vidas + "/3 ♥",
            "ranking-vidas"
        );

        const tempo = criarDadoRanking(
            "TEMPO",
            formatarTempoRanking(jogador.tempo),
            "ranking-tempo"
        );

        const resultado = criarDadoRanking(
            "RESULTADO",
            jogador.vitoria ? "VITÓRIA" : "DERROTA",
            "ranking-resultado " +
            (jogador.vitoria ? "vitoria" : "derrota")
        );

        item.append(
            posicao,
            nome,
            pontos,
            fase,
            vidas,
            tempo,
            resultado
        );

        lista.appendChild(item);
    });
}

exibirRanking();
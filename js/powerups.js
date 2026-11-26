const tiposBonus = {
    vida: {
        cor: "#ff496c",
        simbolo: "♥"
    },
    escudo: {
        cor: "#00e5ff",
        simbolo: "⛨"
    },
    rapido: {
        cor: "#facc15",
        simbolo: "⚡"
    },
    triplo: {
        cor: "#c084fc",
        simbolo: "↑↑↑"
    }
};

let bonusCampo = [];

let ultimaVida = 0;
let tempoAtePoder = 20;

let escudoRestante = 0;
let rapidoRestante = 0;
let triploRestante = 0;

function intervaloVidaAtual() {

    if (faseAtual <= 4) return 40;
    if (faseAtual <= 6) return 35;
    if (faseAtual <= 8) return 30;

    return 25;
}

class Bonus {
    constructor(canvas, tipo) {

        this.tipo = tipo;

        this.largura = 42;
        this.altura = 42;

        this.x = Math.random() * Math.max(
            0,
            canvas.width - this.largura
        );

        this.y = -this.altura;

        this.velocidade = 110;
    }

    atualizar(delta) {

        this.y += this.velocidade * delta;
    }

    desenhar(ctx) {

        const config = tiposBonus[this.tipo];

        ctx.save();

        ctx.translate(
            this.x + this.largura / 2,
            this.y + this.altura / 2
        );

        ctx.shadowColor = config.cor;
        ctx.shadowBlur = 18;

        ctx.fillStyle = "#10182e";
        ctx.strokeStyle = config.cor;
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.arc(0, 0, 19, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = config.cor;

        ctx.font = this.tipo === "triplo"
            ? "bold 17px Arial"
            : "bold 26px Arial";

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(config.simbolo, 0, 1);

        ctx.restore();
    }
}

function aplicarBonus(tipo, nave) {

    switch (tipo) {

        case "vida":
            nave.vidas = Math.min(3, nave.vidas + 1);
            atualizarVidas(nave);
            break;

        case "escudo":
            escudoRestante = 5;
            break;

        case "rapido":
            rapidoRestante = 10;
            break;

        case "triplo":
            triploRestante = 10;
            break;
    }
}

function escudoAtivo() {

    return escudoRestante > 0;
}

function disparoTriploAtivo() {

    return triploRestante > 0;
}

function intervaloTiroAtual(nave) {

    const multiplicador = rapidoRestante > 0 ? 1.5 : 1;

    return Math.max(
        0.06,
        nave.intervaloDisparo / multiplicador
    );
}

function atualizarHudBonus() {

    const indicador = document.getElementById("bonus-ativos");

    const ativos = [];

    if (escudoRestante > 0) {
        ativos.push(
            "ESCUDO: " + Math.ceil(escudoRestante) + "s"
        );
    }

    if (rapidoRestante > 0) {
        ativos.push(
            "TIRO RÁPIDO: " + Math.ceil(rapidoRestante) + "s"
        );
    }

    if (triploRestante > 0) {
        ativos.push(
            "TIRO TRIPLO: " + Math.ceil(triploRestante) + "s"
        );
    }

    indicador.textContent = ativos.join(" | ");

    indicador.hidden = ativos.length === 0;
}

function atualizarBonus(canvas, nave, delta) {

    escudoRestante = Math.max(0, escudoRestante - delta);
    rapidoRestante = Math.max(0, rapidoRestante - delta);
    triploRestante = Math.max(0, triploRestante - delta);

    const existeVida = bonusCampo.some(function(bonus) {
        return bonus.tipo === "vida";
    });

    if (
        faseAtual >= 3 &&
        nave.vidas < 3 &&
        tempoPartida - ultimaVida >= intervaloVidaAtual() &&
        !existeVida
    ) {

        bonusCampo.push(new Bonus(canvas, "vida"));

        ultimaVida = tempoPartida;
    }

    if (faseAtual >= 5) {

        tempoAtePoder -= delta;

        const existePoder = bonusCampo.some(function(bonus) {
            return bonus.tipo !== "vida";
        });

        if (tempoAtePoder <= 0 && !existePoder) {

            const disponiveis = [];

            if (!escudoAtivo()) {
                disponiveis.push("escudo");
            }

            if (faseAtual >= 7 && rapidoRestante === 0) {
                disponiveis.push("rapido");
            }

            if (faseAtual >= 9 && triploRestante === 0) {
                disponiveis.push("triplo");
            }

            if (disponiveis.length > 0) {

                const tipo = disponiveis[
                    Math.floor(Math.random() * disponiveis.length)
                ];

                bonusCampo.push(new Bonus(canvas, tipo));

                tempoAtePoder = 22 + Math.random() * 6;
            }
        }
    }

    const areaNave = areaColisaoNave(nave);

    for (let i = bonusCampo.length - 1; i >= 0; i--) {

        const bonus = bonusCampo[i];

        bonus.atualizar(delta);

        if (verificarColisao(areaNave, bonus)) {

            aplicarBonus(bonus.tipo, nave);

            bonusCampo.splice(i, 1);

        } else if (bonus.y >= canvas.height) {

            bonusCampo.splice(i, 1);
        }
    }

    atualizarHudBonus();
}

function desenharBonus(ctx) {

    bonusCampo.forEach(function(bonus) {
        bonus.desenhar(ctx);
    });
}

function desenharEscudo(ctx, nave) {

    if (!escudoAtivo() || nave.vidas <= 0) return;

    ctx.save();

    ctx.translate(
        nave.x + nave.largura / 2,
        nave.y + nave.altura / 2
    );

    ctx.shadowColor = "#00e5ff";
    ctx.shadowBlur = 20;

    ctx.strokeStyle = "#00e5ff";
    ctx.fillStyle = "rgba(0, 229, 255, 0.10)";
    ctx.lineWidth = 3;

    ctx.beginPath();

    ctx.ellipse(
        0, 0,
        nave.largura / 2 + 12,
        nave.altura / 2 + 8,
        0, 0, Math.PI * 2
    );

    ctx.fill();
    ctx.stroke();

    ctx.restore();
}

function limparBonusFase() {

    bonusCampo = [];

    atualizarHudBonus();
}

function reiniciarBonus() {

    bonusCampo = [];

    ultimaVida = 0;
    tempoAtePoder = 20;

    escudoRestante = 0;
    rapidoRestante = 0;
    triploRestante = 0;

    atualizarHudBonus();
}

function redimensionarBonus(fatorX, fatorY) {

    bonusCampo.forEach(function(bonus) {

        bonus.x = Math.max(0, Math.min(
            bonus.x * fatorX,
            canvas.width - bonus.largura
        ));

        bonus.y *= fatorY;
    });
}
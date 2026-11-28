class Boss {

    constructor(canvas) {

        const config = configuracaoFase();

        this.ehBoss = true;

        this.ajustarTamanho(canvas);

        this.x = canvas.width / 2 - this.largura / 2;
        this.y = -this.altura;

        this.vidas = config.vidaTitan;
        this.vidasMaximas = config.vidaTitan;

        this.velocidade = 135;
        this.direcao = 1;

        this.tempoDisparo = 1.6;
        this.numeroAtaque = 0;

        this.tempoRecuo = 0;
    }

    ajustarTamanho(canvas) {

        this.largura = Math.min(
            210,
            canvas.width * 0.28
        );

        this.altura = this.largura * 0.56;
    }

    limiteInferior(canvas) {

        return Math.max(
            0,
            Math.min(
                65,
                canvas.height * 0.25 - this.altura
            )
        );
    }

    obterEstagio() {

        const porcentagem =
            this.vidas / this.vidasMaximas;

        if (porcentagem > 0.65) return 1;

        if (porcentagem > 0.30) return 2;

        return 3;
    }

    recuar(nave) {

        this.direcao =
            this.x + this.largura / 2 <
            nave.x + nave.largura / 2
                ? -1
                : 1;

        this.tempoRecuo = 0.35;
    }

    obterVelocidadeTiro() {

        const estagio = this.obterEstagio();

        const mobile =
            window.innerWidth <= 600;

        if (estagio === 1) {

            return mobile ? 360 : 370;
        }

        if (estagio === 2) {

            return mobile ? 375 : 385;
        }

        return mobile ? 385 : 400;
    }

    criarTiro(x, y, nave) {

        const tiro = new TiroInimigo(x, y, nave);

        const velocidade =
            this.obterVelocidadeTiro();

        const fator =
            velocidade / tiro.velocidade;

        tiro.velocidadeX *= fator;

        tiro.velocidadeY *= fator;

        tiro.velocidade = velocidade;

        return tiro;
    }

    dispararLeque(nave, quantidade, abertura) {

        const centroX =
            this.x + this.largura / 2;

        const origemY =
            this.y + this.altura;

        for (let i = 0; i < quantidade; i++) {

            const tiro = this.criarTiro(
                centroX,
                origemY,
                nave
            );

            const angulo =
                (i - (quantidade - 1) / 2) *
                abertura;

            const velocidadeX =
                tiro.velocidadeX;

            const velocidadeY =
                tiro.velocidadeY;

            tiro.velocidadeX =
                velocidadeX * Math.cos(angulo) -
                velocidadeY * Math.sin(angulo);

            tiro.velocidadeY =
                velocidadeX * Math.sin(angulo) +
                velocidadeY * Math.cos(angulo);

            tirosInimigos.push(tiro);
        }
    }

    dispararRajada(nave, quantidade) {

        const centroX =
            this.x + this.largura / 2;

        const origemY =
            this.y + this.altura;

        const alvoX =
            nave.x + nave.largura / 2;

        const alvoY =
            nave.y + nave.altura / 2;

        const distanciaX =
            alvoX - centroX;

        const distanciaY =
            alvoY - origemY;

        const distancia =
            Math.hypot(
                distanciaX,
                distanciaY
            ) || 1;

        const velocidade =
            this.obterVelocidadeTiro();

        const velocidadeX =
            distanciaX / distancia * velocidade;

        const velocidadeY =
            distanciaY / distancia * velocidade;

        const espacamento =
            this.largura * 0.8 /
            Math.max(1, quantidade - 1);

        const inicioX =
            this.x + this.largura * 0.1;

        for (let i = 0; i < quantidade; i++) {

            const tiro = this.criarTiro(
                inicioX + espacamento * i,
                origemY,
                nave
            );

            tiro.velocidadeX = velocidadeX;

            tiro.velocidadeY = velocidadeY;

            tirosInimigos.push(tiro);
        }
    }

    atacar(canvas, nave) {

        const estagio =
            this.obterEstagio();

        const mobile =
            window.innerWidth <= 600;

        const quantidade =
            mobile ? 4 : 5;

        const abertura =
            mobile ? 0.12 : 0.20;

        if (estagio === 1) {

            this.dispararLeque(
                nave,
                3,
                abertura
            );

            this.tempoDisparo = 1.6;

        } else if (estagio === 2) {

            if (this.numeroAtaque % 2 === 0) {

                this.dispararLeque(
                    nave,
                    quantidade,
                    abertura
                );

            } else {

                this.dispararRajada(
                    nave,
                    quantidade
                );
            }

            this.tempoDisparo =
                mobile ? 1.45 : 1.3;

        } else {

            if (this.numeroAtaque % 2 === 0) {

                this.dispararRajada(
                    nave,
                    quantidade
                );

            } else {

                this.dispararLeque(
                    nave,
                    quantidade,
                    abertura
                );
            }

            this.tempoDisparo =
                mobile ? 1.15 : 1.0;
        }

        this.numeroAtaque++;
    }

    atualizarMovimento(canvas, delta, nave) {

        const estagio =
            this.obterEstagio();

        const multiplicador =
            estagio === 1 ? 0.90 :
            estagio === 2 ? 1.15 : 1.40;

        this.tempoRecuo = Math.max(
            0,
            this.tempoRecuo - delta
        );

        const centroBoss =
            this.x + this.largura / 2;

        const centroNave =
            nave.x + nave.largura / 2;

        const distanciaX =
            centroNave - centroBoss;

        const limiteAcompanhamento =
            canvas.width * (
                estagio === 1 ? 0.24 :
                estagio === 2 ? 0.18 : 0.14
            );

        if (
            this.tempoRecuo === 0 &&
            Math.abs(distanciaX) >
            limiteAcompanhamento
        ) {

            this.direcao =
                distanciaX > 0 ? 1 : -1;
        }

        this.x +=
            this.direcao *
            this.velocidade *
            multiplicador *
            delta;

        const limiteX = Math.max(
            0,
            canvas.width - this.largura
        );

        if (this.x <= 0) {

            this.x = 0;

            this.direcao = 1;
        }

        if (this.x >= limiteX) {

            this.x = limiteX;

            this.direcao = -1;
        }
    }

    atualizar(canvas, delta, nave) {

        const limiteY =
            this.limiteInferior(canvas);

        if (this.y < limiteY) {

            this.y = Math.min(
                limiteY,
                this.y + 100 * delta
            );

            return;
        }

        this.y = limiteY;

        this.atualizarMovimento(
            canvas,
            delta,
            nave
        );

        this.tempoDisparo -= delta;

        if (this.tempoDisparo <= 0) {

            this.atacar(canvas, nave);
        }
    }

    desenhar(ctx) {

        const estagio =
            this.obterEstagio();

        const preparandoAtaque =
            this.tempoDisparo <= 0.35;

        const corEnergia =
            preparandoAtaque ? "#ffffff" :
            estagio === 3 ? "#ff9800" :
            "#ff003c";

        ctx.save();

        ctx.translate(
            this.x + this.largura / 2,
            this.y + this.altura / 2
        );

        ctx.scale(
            this.largura / 200,
            this.altura / 112
        );

        ctx.shadowColor = corEnergia;

        ctx.shadowBlur =
            preparandoAtaque ? 30 : 18;

        ctx.fillStyle = "#65132f";

        ctx.strokeStyle = corEnergia;

        ctx.lineWidth = 2;

        ctx.beginPath();

        ctx.moveTo(-98, -35);
        ctx.lineTo(-58, -15);
        ctx.lineTo(-38, -44);
        ctx.lineTo(38, -44);
        ctx.lineTo(58, -15);
        ctx.lineTo(98, -35);
        ctx.lineTo(78, 27);
        ctx.lineTo(40, 16);
        ctx.lineTo(0, 54);
        ctx.lineTo(-40, 16);
        ctx.lineTo(-78, 27);

        ctx.closePath();

        ctx.fill();

        ctx.stroke();

        ctx.fillStyle = "#cbd5e1";

        ctx.beginPath();

        ctx.moveTo(-24, -40);
        ctx.lineTo(24, -40);
        ctx.lineTo(35, 5);
        ctx.lineTo(0, 50);
        ctx.lineTo(-35, 5);

        ctx.closePath();

        ctx.fill();

        ctx.fillStyle = corEnergia;

        ctx.beginPath();

        ctx.moveTo(-12, -20);
        ctx.lineTo(12, -20);
        ctx.lineTo(18, 10);
        ctx.lineTo(0, 32);
        ctx.lineTo(-18, 10);

        ctx.closePath();

        ctx.fill();

        ctx.fillRect(-70, -5, 18, 23);
        ctx.fillRect(52, -5, 18, 23);

        ctx.fillStyle = "#ff9800";

        ctx.fillRect(-45, -54, 10, 15);
        ctx.fillRect(35, -54, 10, 15);

        ctx.restore();

        this.desenharVida(ctx);
    }

    desenharVida(ctx) {

        const porcentagem =
            this.vidas / this.vidasMaximas;

        ctx.save();

        ctx.fillStyle = "#303044";

        ctx.fillRect(
            this.x,
            this.y - 12,
            this.largura,
            6
        );

        ctx.fillStyle =
            porcentagem > 0.65 ? "#22c55e" :
            porcentagem > 0.30 ? "#facc15" :
            "#ff496c";

        ctx.fillRect(
            this.x,
            this.y - 12,
            this.largura * porcentagem,
            6
        );

        ctx.restore();
    }
}
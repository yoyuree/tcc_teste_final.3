// Preencha somente canais oficiais confirmados pela MRT Designs e Ambientais.
const canaisOficina = {
    email: "",
    telefone: "",
    whatsapp: "5551989968840",
    instagram: "",
    facebook: ""
};
const emailComercial = String(canaisOficina.email || "").trim();
const emailComercialValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailComercial);
const whatsappComercial = String(canaisOficina.whatsapp || "").trim().replace(/\D/g, "");
const whatsappComercialValido = /^\d{8,15}$/.test(whatsappComercial);

if (emailComercial && !emailComercialValido) {
    console.error("Configure o e-mail comercial da MRT Designs e Ambientais em um formato válido.");
}

document.documentElement.classList.add("js");

const accessibilityPanel = document.querySelector(".acessibilidade");
if (accessibilityPanel) {
    const textScaleKey = "mrt-accessibility-text-scale";
    const contrastKey = "mrt-accessibility-high-contrast";
    const allowedScales = [90, 100, 110, 120, 130];
    const savedScale = Number.parseInt(localStorage.getItem(textScaleKey), 10);
    let textScale = allowedScales.includes(savedScale) ? savedScale : 100;
    let highContrast = localStorage.getItem(contrastKey) === "true";
    const status = accessibilityPanel.querySelector("[data-acessibilidade-status]");
    const contrastButton = accessibilityPanel.querySelector('[data-acessibilidade="contraste"]');

    const applyTextScale = (announce = false) => {
        document.documentElement.style.fontSize = `${textScale}%`;
        localStorage.setItem(textScaleKey, String(textScale));
        if (announce && status) {
            status.textContent = `Tamanho do texto: ${textScale}%.`;
        }
    };

    const applyContrast = (announce = false) => {
        document.documentElement.classList.toggle("alto-contraste", highContrast);
        localStorage.setItem(contrastKey, String(highContrast));

        if (contrastButton) {
            contrastButton.setAttribute("aria-pressed", String(highContrast));
            contrastButton.textContent = highContrast ? "Desativar alto contraste" : "Ativar alto contraste";
        }

        if (announce && status) {
            status.textContent = highContrast ? "Alto contraste ativado." : "Alto contraste desativado.";
        }
    };

    applyTextScale();
    applyContrast();

    accessibilityPanel.querySelectorAll("button[data-acessibilidade]").forEach((button) => {
        button.addEventListener("click", () => {
            switch (button.dataset.acessibilidade) {
                case "texto-menor":
                    textScale = Math.max(90, textScale - 10);
                    applyTextScale(true);
                    break;
                case "texto-maior":
                    textScale = Math.min(130, textScale + 10);
                    applyTextScale(true);
                    break;
                case "contraste":
                    highContrast = !highContrast;
                    applyContrast(true);
                    break;
                case "restaurar":
                    textScale = 100;
                    highContrast = false;
                    applyTextScale();
                    applyContrast();
                    if (status) {
                        status.textContent = "Preferências visuais restauradas.";
                    }
                    break;
            }
        });
    });
}

const botaoMenu = document.querySelector(".menu-botao");
const menu = document.querySelector(".menu");

if (botaoMenu && menu) {
    const fecharMenu = () => {
        menu.classList.remove("aberto");
        botaoMenu.setAttribute("aria-expanded", "false");
        botaoMenu.setAttribute("aria-label", "Abrir menu");
    };

    botaoMenu.addEventListener("click", () => {
        const aberto = botaoMenu.getAttribute("aria-expanded") !== "true";
        menu.classList.toggle("aberto", aberto);
        botaoMenu.setAttribute("aria-expanded", String(aberto));
        botaoMenu.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
    });

    menu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", fecharMenu);
    });

    document.addEventListener("keydown", (evento) => {
        if (evento.key === "Escape" && botaoMenu.getAttribute("aria-expanded") === "true") {
            fecharMenu();
            botaoMenu.focus();
        }
    });
}

const ano = document.querySelector("#ano");
if (ano) {
    ano.textContent = new Date().getFullYear();
}

const adicionarLinkCanal = (container, nome, destino, novaAba = false) => {
    const link = document.createElement("a");
    link.href = destino;
    link.textContent = nome;

    if (novaAba) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
    }

    container.append(link);
};

document.querySelectorAll(".rodape-canais").forEach((container) => {
    if (emailComercialValido) {
        adicionarLinkCanal(container, "E-mail", `mailto:${emailComercial}`);
    }

    if (canaisOficina.telefone.trim()) {
        const telefone = canaisOficina.telefone.trim().replace(/[^\d+]/g, "");
        if (/^\+?\d{8,15}$/.test(telefone)) {
            adicionarLinkCanal(container, "Telefone", `tel:${telefone}`);
        } else {
            console.error("Configure o telefone da MRT Designs e Ambientais com 8 a 15 dígitos.");
        }
    }

    if (whatsappComercial && !whatsappComercialValido) {
        console.error("Configure o WhatsApp da MRT Designs e Ambientais com 8 a 15 dígitos, incluindo o código do país.");
    }

    [
        ["Instagram", canaisOficina.instagram, /^https:\/\/(?:www\.)?instagram\.com(?:\/|$)/i],
        ["Facebook", canaisOficina.facebook, /^https:\/\/(?:www\.)?facebook\.com(?:\/|$)/i]
    ].forEach(([nome, endereco, formato]) => {
        const url = endereco.trim();
        if (!url) {
            return;
        }

        if (formato.test(url)) {
            adicionarLinkCanal(container, nome, url, true);
        } else {
            console.error(`Configure o endereço oficial de ${nome} da MRT Designs e Ambientais usando HTTPS.`);
        }
    });
});

const filtros = document.querySelectorAll(".filtro-projeto");
const projetos = document.querySelectorAll(".projeto[data-categoria]");
const statusFiltro = document.querySelector("#filtro-status");

filtros.forEach((filtro) => {
    filtro.addEventListener("click", () => {
        const categoria = filtro.dataset.filtro;
        let quantidadeVisivel = 0;

        filtros.forEach((item) => {
            const ativo = item === filtro;
            item.classList.toggle("ativo", ativo);
            item.setAttribute("aria-pressed", String(ativo));
        });

        projetos.forEach((projeto) => {
            const visivel = categoria === "todos" || projeto.dataset.categoria === categoria;
            projeto.hidden = !visivel;
            quantidadeVisivel += Number(visivel);
        });

        if (statusFiltro) {
            statusFiltro.textContent = `${quantidadeVisivel} ${quantidadeVisivel === 1 ? "referência encontrada" : "referências encontradas"}.`;
        }
    });
});

const galeriaDialog = document.querySelector(".galeria-dialog");
const imagemAmpliada = document.querySelector(".galeria-imagem");
const legendaAmpliada = document.querySelector(".galeria-legenda");
const botaoFecharGaleria = document.querySelector(".galeria-fechar");
let botaoGaleriaAberto;

if (galeriaDialog && imagemAmpliada && legendaAmpliada && botaoFecharGaleria) {
    document.querySelectorAll(".projeto-abrir").forEach((botao) => {
        botao.addEventListener("click", () => {
            botaoGaleriaAberto = botao;
            imagemAmpliada.src = botao.dataset.imagem;
            imagemAmpliada.alt = botao.querySelector("img").alt;
            legendaAmpliada.textContent = botao.dataset.legenda;
            galeriaDialog.showModal();
            botaoFecharGaleria.focus();
        });
    });

    botaoFecharGaleria.addEventListener("click", () => galeriaDialog.close());

    galeriaDialog.addEventListener("click", (evento) => {
        if (evento.target === galeriaDialog) {
            galeriaDialog.close();
        }
    });

    galeriaDialog.addEventListener("close", () => {
        imagemAmpliada.removeAttribute("src");
        botaoGaleriaAberto?.focus();
    });

    document.addEventListener("keydown", (evento) => {
        if (evento.key === "Escape" && galeriaDialog.open) {
            evento.preventDefault();
            galeriaDialog.close();
        }
    });
}

const formulario = document.querySelector(".formulario");
if (formulario) {
    formulario.querySelectorAll("[required]").forEach((campo) => {
        const mensagemErro = document.querySelector(`#${campo.id}-erro`);

        if (!mensagemErro) {
            return;
        }

        const atualizarErro = () => {
            if (campo.validity.valid) {
                campo.removeAttribute("aria-invalid");
                mensagemErro.textContent = "";
                return;
            }

            campo.setAttribute("aria-invalid", "true");
            mensagemErro.textContent = campo.validity.typeMismatch
                ? "Digite um endereço de e-mail válido."
                : campo.id === "nome"
                    ? "Informe seu nome."
                    : campo.id === "email"
                        ? "Informe seu e-mail."
                        : "Conte um pouco sobre seu projeto.";
        };

        campo.addEventListener("invalid", atualizarErro);
        campo.addEventListener("input", () => {
            if (campo.validity.valid || campo.getAttribute("aria-invalid") === "true") {
                atualizarErro();
            }
        });
    });

    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();

        const dados = new FormData(formulario);
        const nome = String(dados.get("nome") || "").trim();
        const email = String(dados.get("email") || "").trim();
        const telefone = String(dados.get("telefone") || "").trim();
        const ambiente = String(dados.get("ambiente") || "").trim();
        const mensagem = String(dados.get("mensagem") || "").trim();
        const adicionais = String(dados.get("adicionais") || "").trim();
        const status = formulario.querySelector(".form-status");

        if (!whatsappComercialValido) {
            if (status) {
                status.textContent = "O WhatsApp comercial não está configurado. Avise a MRT Designs e Ambientais para atualizar o contato.";
            }
            console.error("Configure o WhatsApp da MRT Designs e Ambientais com 8 a 15 dígitos, incluindo o código do país.");
            return;
        }

        const texto = [
            "Olá! Gostaria de conversar com a MRT Designs e Ambientais sobre um projeto.",
            `Nome: ${nome}`,
            `Ambiente: ${ambiente || "Ainda não definido"}`,
            "",
            "O que procuro:",
            mensagem,
            "",
            "Informações adicionais:",
            adicionais || "Nenhuma"
        ].join("\n");
        const destinoWhatsApp = `https://wa.me/${whatsappComercial}?text=${encodeURIComponent(texto)}`;

        if (status) {
            status.textContent = "O WhatsApp será aberto com sua mensagem pronta. Revise as informações e toque em Enviar.";
        }

        const janelaWhatsApp = window.open(destinoWhatsApp, "_blank");
        if (janelaWhatsApp) {
            janelaWhatsApp.opener = null;
        } else {
            window.location.assign(destinoWhatsApp);
        }
    });
}

const elementosAnimados = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
    const observador = new IntersectionObserver((entradas, instancia) => {
        entradas.forEach((entrada) => {
            if (entrada.isIntersecting) {
                entrada.target.classList.add("is-visible");
                instancia.unobserve(entrada.target);
            }
        });
    }, { threshold: 0.12 });

    elementosAnimados.forEach((elemento) => observador.observe(elemento));
} else {
    elementosAnimados.forEach((elemento) => elemento.classList.add("is-visible"));
}

/**
 * Configurações centrais do portfólio.
 * Para ativar o formulário de contato em produção:
 * 1. Acesse https://web3forms.com e gere gratuitamente sua Access Key com seu e-mail.
 * 2. Substitua o valor de `web3formsAccessKey` pela sua chave.
 * 3. Atualize `contactEmail` com o seu e-mail público exibido no botão "Copiar".
 */
const PORTFOLIO_CONFIG = {
    web3formsAccessKey: "067e0bd3-dfc5-4d8f-bf75-0b69e25f83a6",
    contactEmail: "eduardocrispim.contato@gmail.com",
    defaultCover: "./imagens/postagens/capa-padrao.svg",
    postsIndexUrl: "./postagens/posts.json"
};

function escapeHtml(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function sanitizeUrl(url) {
    const trimmed = String(url || "").trim();
    if (/^(https?:\/\/|\.\/|\.\.\/|\/)/i.test(trimmed)) {
        return trimmed;
    }
    return "#";
}

function formatInlineMarkdown(text) {
    let html = escapeHtml(text);

    // Código inline preservado antes de formatações de ênfase
    const codeTokens = [];
    html = html.replace(/`([^`]+)`/g, (_, code) => {
        const token = `@@CODE_${codeTokens.length}@@`;
        codeTokens.push(`<code>${code}</code>`);
        return token;
    });

    // Imagens ![alt](url)
    html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, url) => {
        const safeUrl = sanitizeUrl(url);
        return `<img src="${escapeHtml(safeUrl)}" alt="${alt}" loading="lazy">`;
    });

    // Links [texto](url)
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
        const safeUrl = sanitizeUrl(url);
        const external = /^https?:\/\//i.test(safeUrl);
        const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : "";
        return `<a href="${escapeHtml(safeUrl)}"${attrs}>${label}</a>`;
    });

    // Negrito e itálico
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");

    // Restaura códigos inline
    codeTokens.forEach((snippet, index) => {
        html = html.replace(`@@CODE_${index}@@`, snippet);
    });

    return html;
}

/**
 * Converte Markdown básico de blog para HTML seguro (com escape prévio de HTML).
 */
function parseMarkdownToHtml(markdownText) {
    const lines = String(markdownText || "").replace(/\r\n?/g, "\n").split("\n");
    const htmlBlocks = [];
    let paragraphBuffer = [];
    let listBuffer = [];
    let listType = null;
    let inCodeBlock = false;
    let codeBuffer = [];

    const flushParagraph = () => {
        if (paragraphBuffer.length > 0) {
            htmlBlocks.push(`<p>${formatInlineMarkdown(paragraphBuffer.join(" "))}</p>`);
            paragraphBuffer = [];
        }
    };

    const flushList = () => {
        if (listBuffer.length > 0 && listType) {
            const items = listBuffer.map((item) => `<li>${formatInlineMarkdown(item)}</li>`).join("");
            htmlBlocks.push(`<${listType}>${items}</${listType}>`);
            listBuffer = [];
            listType = null;
        }
    };

    for (const rawLine of lines) {
        const trimmed = rawLine.trim();

        if (trimmed.startsWith("```")) {
            flushParagraph();
            flushList();
            if (inCodeBlock) {
                htmlBlocks.push(`<pre><code>${escapeHtml(codeBuffer.join("\n"))}</code></pre>`);
                codeBuffer = [];
                inCodeBlock = false;
            } else {
                inCodeBlock = true;
            }
            continue;
        }

        if (inCodeBlock) {
            codeBuffer.push(rawLine);
            continue;
        }

        if (!trimmed) {
            flushParagraph();
            flushList();
            continue;
        }

        const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
        if (headingMatch) {
            flushParagraph();
            flushList();
            const level = Math.min(headingMatch[1].length + 1, 4);
            htmlBlocks.push(`<h${level}>${formatInlineMarkdown(headingMatch[2])}</h${level}>`);
            continue;
        }

        if (trimmed.startsWith("> ")) {
            flushParagraph();
            flushList();
            htmlBlocks.push(`<blockquote>${formatInlineMarkdown(trimmed.slice(2))}</blockquote>`);
            continue;
        }

        const ulMatch = trimmed.match(/^[-*]\s+(.+)$/);
        if (ulMatch) {
            flushParagraph();
            if (listType && listType !== "ul") flushList();
            listType = "ul";
            listBuffer.push(ulMatch[1]);
            continue;
        }

        const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
        if (olMatch) {
            flushParagraph();
            if (listType && listType !== "ol") flushList();
            listType = "ol";
            listBuffer.push(olMatch[1]);
            continue;
        }

        flushList();
        paragraphBuffer.push(trimmed);
    }

    if (inCodeBlock && codeBuffer.length > 0) {
        htmlBlocks.push(`<pre><code>${escapeHtml(codeBuffer.join("\n"))}</code></pre>`);
    }
    flushParagraph();
    flushList();

    return htmlBlocks.join("\n");
}

function initTyping() {
    const elementoTexto = document.getElementById("digitando-texto");
    if (!elementoTexto) return;

    const palavras = ["Dev", "GameDev", "Entusiasta"];
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
        elementoTexto.textContent = palavras[0];
        return;
    }

    let indicePalavra = 0;
    let indiceCaractere = 0;
    let apagando = false;

    function digitar() {
        const palavraAtual = palavras[indicePalavra];

        if (apagando) {
            elementoTexto.textContent = palavraAtual.substring(0, indiceCaractere - 1);
            indiceCaractere--;
        } else {
            elementoTexto.textContent = palavraAtual.substring(0, indiceCaractere + 1);
            indiceCaractere++;
        }

        let velocidadeDigitacao = apagando ? 90 : 170;

        if (!apagando && indiceCaractere === palavraAtual.length) {
            velocidadeDigitacao = 2400;
            apagando = true;
        } else if (apagando && indiceCaractere === 0) {
            apagando = false;
            indicePalavra = (indicePalavra + 1) % palavras.length;
            velocidadeDigitacao = 450;
        }

        setTimeout(digitar, velocidadeDigitacao);
    }

    digitar();
}

function createCoverImage(src, alt) {
    const img = document.createElement("img");
    img.src = src || PORTFOLIO_CONFIG.defaultCover;
    img.alt = alt || "Imagem de capa da postagem";
    img.loading = "lazy";
    img.addEventListener("error", () => {
        if (!img.dataset.fallbackApplied) {
            img.dataset.fallbackApplied = "true";
            img.src = PORTFOLIO_CONFIG.defaultCover;
        }
    });
    return img;
}

const PT_MONTHS = {
    janeiro: 0,
    fevereiro: 1,
    marco: 2,
    abril: 3,
    maio: 4,
    junho: 5,
    julho: 6,
    agosto: 7,
    setembro: 8,
    outubro: 9,
    novembro: 10,
    dezembro: 11
};

function parsePostDate(dateStr) {
    const raw = String(dateStr || "").trim();
    if (!raw) return -Infinity;

    // Formato "12 de dezembro de 2026"
    const normalized = raw
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
    const ptMatch = normalized.match(/^(\d{1,2})\s+de\s+([a-z]+)\s+de\s+(\d{4})$/);
    if (ptMatch) {
        const day = Number(ptMatch[1]);
        const month = PT_MONTHS[ptMatch[2]];
        const year = Number(ptMatch[3]);
        if (month !== undefined) {
            return Date.UTC(year, month, day);
        }
    }

    // Formato "DD/MM/YYYY"
    const brMatch = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (brMatch) {
        return Date.UTC(Number(brMatch[3]), Number(brMatch[2]) - 1, Number(brMatch[1]));
    }

    // Formato "YYYY-MM-DD"
    const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (isoMatch) {
        return Date.UTC(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
    }

    const parsed = Date.parse(raw);
    return Number.isNaN(parsed) ? -Infinity : parsed;
}

async function initPostsList() {
    const container = document.getElementById("posts-list");
    if (!container) return;

    try {
        const response = await fetch(PORTFOLIO_CONFIG.postsIndexUrl, { cache: "no-cache" });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const posts = await response.json();
        container.innerHTML = "";

        if (!Array.isArray(posts) || posts.length === 0) {
            const emptyCard = document.createElement("article");
            emptyCard.className = "post-card vidro-container";
            emptyCard.innerHTML = '<p class="estado-vazio">Nenhuma postagem publicada ainda.</p>';
            container.appendChild(emptyCard);
            return;
        }

        const sortedPosts = posts
            .map((post, index) => ({ post, index, time: parsePostDate(post.data) }))
            .sort((a, b) => (b.time !== a.time ? b.time - a.time : b.index - a.index))
            .map((entry) => entry.post);

        for (const post of sortedPosts) {
            const postUrl = `post.html?slug=${encodeURIComponent(post.slug)}`;
            const card = document.createElement("article");
            card.className = "post-card vidro-container";

            const coverLink = document.createElement("a");
            coverLink.href = postUrl;
            coverLink.className = "post-cover-wrap";
            coverLink.setAttribute("aria-label", `Ler ${post.titulo}`);
            coverLink.appendChild(createCoverImage(post.capa, post.capaAlt || post.titulo));

            const body = document.createElement("div");
            body.className = "post-card-body";

            const dateSpan = document.createElement("span");
            dateSpan.className = "post-date";
            dateSpan.textContent = post.data || "";

            const titleEl = document.createElement("h2");
            titleEl.textContent = post.titulo || "Sem título";

            const summaryEl = document.createElement("p");
            summaryEl.textContent = post.resumo || "";

            const readBtn = document.createElement("a");
            readBtn.href = postUrl;
            readBtn.className = "btn-aero";
            readBtn.textContent = "Ler mais";

            body.append(dateSpan, titleEl, summaryEl, readBtn);
            card.append(coverLink, body);
            container.appendChild(card);
        }
    } catch (error) {
        container.innerHTML = "";
        const errorCard = document.createElement("article");
        errorCard.className = "post-card vidro-container";
        errorCard.innerHTML = `
            <h2>Não foi possível carregar as postagens</h2>
            <p>Se você abriu o arquivo HTML diretamente pelo explorador (<code>file://</code>), utilize um servidor local (como o Live Server ou <code>python3 -m http.server</code>) ou acesse pelo GitHub Pages.</p>
        `;
        container.appendChild(errorCard);
    }
}

async function initPostReader() {
    const article = document.getElementById("post-article");
    if (!article) return;

    const params = new URLSearchParams(window.location.search);
    const slug = params.get("slug");

    const renderNotFound = (message) => {
        document.title = "Postagem não encontrada - Portfolio Eduardo Crispim";
        article.innerHTML = `
            <div class="post-header">
                <h1>Postagem não encontrada</h1>
            </div>
            <div class="post-body">
                <p>${escapeHtml(message)}</p>
            </div>
            <div class="post-actions">
                <a href="posts.html" class="btn-aero">← Voltar para postagens</a>
            </div>
        `;
    };

    if (!slug) {
        renderNotFound("Nenhuma postagem foi selecionada na URL.");
        return;
    }

    try {
        const indexResponse = await fetch(PORTFOLIO_CONFIG.postsIndexUrl, { cache: "no-cache" });
        if (!indexResponse.ok) throw new Error(`HTTP ${indexResponse.status}`);
        const posts = await indexResponse.json();
        const post = Array.isArray(posts) ? posts.find((item) => item.slug === slug) : null;

        if (!post) {
            renderNotFound("O artigo solicitado não existe ou foi movido.");
            return;
        }

        const mdResponse = await fetch(post.arquivo, { cache: "no-cache" });
        if (!mdResponse.ok) throw new Error(`HTTP ${mdResponse.status}`);
        const markdown = await mdResponse.text();

        document.title = `${post.titulo} - Portfolio Eduardo Crispim`;
        article.innerHTML = "";

        const coverWrap = document.createElement("div");
        coverWrap.className = "post-hero-cover";
        coverWrap.appendChild(createCoverImage(post.capa, post.capaAlt || post.titulo));

        const header = document.createElement("header");
        header.className = "post-header";

        const dateSpan = document.createElement("span");
        dateSpan.className = "post-date";
        dateSpan.textContent = post.data || "";

        const titleEl = document.createElement("h1");
        titleEl.textContent = post.titulo;

        header.append(dateSpan, titleEl);

        const body = document.createElement("div");
        body.className = "post-body";
        body.innerHTML = parseMarkdownToHtml(markdown);

        const actions = document.createElement("div");
        actions.className = "post-actions";
        actions.innerHTML = '<a href="posts.html" class="btn-aero">← Voltar para postagens</a>';

        article.append(coverWrap, header, body, actions);
    } catch (error) {
        renderNotFound("Não foi possível carregar o conteúdo desta postagem no momento.");
    }
}

function initContactForm() {
    const form = document.getElementById("form-contato");
    const copyEmailBtn = document.getElementById("btn-copiar-email");
    const emailDisplay = document.getElementById("texto-email-contato");
    const copyActionLabel = document.getElementById("acao-copiar-email");

    if (emailDisplay) {
        emailDisplay.textContent = PORTFOLIO_CONFIG.contactEmail;
    }

    if (copyEmailBtn && copyActionLabel) {
        copyEmailBtn.addEventListener("click", async () => {
            const email = PORTFOLIO_CONFIG.contactEmail;
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(email);
                } else {
                    const tempInput = document.createElement("input");
                    tempInput.value = email;
                    document.body.appendChild(tempInput);
                    tempInput.select();
                    document.execCommand("copy");
                    tempInput.remove();
                }
                copyActionLabel.textContent = "Copiado!";
            } catch (err) {
                copyActionLabel.textContent = email;
            }

            setTimeout(() => {
                copyActionLabel.textContent = "Copiar";
            }, 2500);
        });
    }

    if (!form) return;

    const nomeInput = document.getElementById("nome");
    const emailInput = document.getElementById("email");
    const mensagemInput = document.getElementById("mensagem");
    const botcheckInput = document.getElementById("botcheck");
    const submitBtn = document.getElementById("btn-enviar");
    const statusBox = document.getElementById("form-status");

    const erroNome = document.getElementById("erro-nome");
    const erroEmail = document.getElementById("erro-email");
    const erroMensagem = document.getElementById("erro-mensagem");

    const setFieldError = (input, errorEl, message) => {
        if (errorEl) errorEl.textContent = message;
        if (input) input.classList.toggle("input-erro", Boolean(message));
    };

    const setStatus = (type, message) => {
        if (!statusBox) return;
        statusBox.className = `form-status visivel ${type}`;
        statusBox.textContent = message;
    };

    const clearStatus = () => {
        if (!statusBox) return;
        statusBox.className = "form-status";
        statusBox.textContent = "";
    };

    const validate = () => {
        let valid = true;
        const nome = nomeInput ? nomeInput.value.trim() : "";
        const email = emailInput ? emailInput.value.trim() : "";
        const mensagem = mensagemInput ? mensagemInput.value.trim() : "";

        if (nome.length < 2) {
            setFieldError(nomeInput, erroNome, "Informe seu nome (mínimo de 2 caracteres).");
            valid = false;
        } else {
            setFieldError(nomeInput, erroNome, "");
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setFieldError(emailInput, erroEmail, "Informe um endereço de e-mail válido.");
            valid = false;
        } else {
            setFieldError(emailInput, erroEmail, "");
        }

        if (mensagem.length < 10) {
            setFieldError(mensagemInput, erroMensagem, "Escreva uma mensagem com pelo menos 10 caracteres.");
            valid = false;
        } else {
            setFieldError(mensagemInput, erroMensagem, "");
        }

        return valid;
    };

    [
        [nomeInput, erroNome],
        [emailInput, erroEmail],
        [mensagemInput, erroMensagem]
    ].forEach(([input, errorEl]) => {
        if (!input) return;
        input.addEventListener("input", () => {
            setFieldError(input, errorEl, "");
            clearStatus();
        });
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        clearStatus();

        if (!validate()) {
            setStatus("erro", "Por favor, corrija os campos destacados antes de enviar.");
            return;
        }

        // Proteção honeypot: bots preenchem o campo oculto
        if (botcheckInput && botcheckInput.checked) {
            form.reset();
            setStatus("sucesso", "Mensagem enviada com sucesso! Obrigado pelo contato.");
            return;
        }

        const accessKey = (PORTFOLIO_CONFIG.web3formsAccessKey || "").trim();
        if (!accessKey || accessKey === "COLE_SUA_CHAVE_WEB3FORMS_AQUI") {
            setStatus(
                "aviso",
                "Formulário pronto para envio! Falta apenas inserir sua chave gratuita do Web3Forms em script.js (PORTFOLIO_CONFIG.web3formsAccessKey)."
            );
            return;
        }

        const originalBtnText = submitBtn ? submitBtn.textContent : "Enviar Mensagem";
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = "Enviando...";
        }

        try {
            const response = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json"
                },
                body: JSON.stringify({
                    access_key: accessKey,
                    name: nomeInput.value.trim(),
                    email: emailInput.value.trim(),
                    message: mensagemInput.value.trim(),
                    subject: `Novo contato no portfólio: ${nomeInput.value.trim()}`,
                    from_name: "Portfólio Eduardo Crispim"
                })
            });

            const result = await response.json();

            if (response.ok && result.success) {
                form.reset();
                setStatus("sucesso", "Mensagem enviada com sucesso! Responderei em breve.");
            } else {
                setStatus("erro", result.message || "Não foi possível enviar sua mensagem. Tente novamente em instantes.");
            }
        } catch (error) {
            setStatus("erro", "Erro de conexão ao enviar a mensagem. Verifique sua internet ou use os canais diretos ao lado.");
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = originalBtnText;
            }
        }
    });
}

function initBackToTop() {
    const btnTopo = document.getElementById("btn-topo");
    if (!btnTopo) return;

    const toggleVisibility = () => {
        btnTopo.classList.toggle("visivel", window.scrollY > 280);
    };

    window.addEventListener("scroll", toggleVisibility, { passive: true });
    toggleVisibility();

    btnTopo.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

document.addEventListener("DOMContentLoaded", () => {
    initTyping();
    initPostsList();
    initPostReader();
    initContactForm();
    initBackToTop();
});

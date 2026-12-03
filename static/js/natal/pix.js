document.addEventListener("DOMContentLoaded", () => {
    const botao = document.querySelector("[data-copiar-pix]");
    const campo = document.querySelector("#codigo-pix");
    const status = document.querySelector("[data-status-copia]");

    if (!botao || !campo || !status) return;

    botao.addEventListener("click", async () => {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(campo.value);
            } else {
                campo.focus();
                campo.select();
                campo.setSelectionRange(0, campo.value.length);
                if (!document.execCommand("copy")) throw new Error("Cópia indisponível");
                campo.setSelectionRange(0, 0);
            }
            status.textContent = "Código Pix copiado.";
        } catch (erro) {
            status.textContent = "Não foi possível copiar automaticamente. Selecione e copie o código acima.";
        }
    });
});

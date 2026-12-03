const lista = document.getElementById("lista-pessoas");
const busca = document.getElementById("busca-pessoas");
const ordem = document.getElementById("ordem-pessoas");
const contador = document.getElementById("contador-pessoas");
const semResultados = document.getElementById("sem-resultados");

if (lista && busca && ordem) {
    const cartoes = Array.from(lista.querySelectorAll(".cartao-pessoa"));
    const normalizar = (texto) => texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("pt-BR");

    function atualizarLista() {
        const termo = normalizar(busca.value.trim());
        const cartoesOrdenados = [...cartoes].sort((a, b) => {
            const nomeA = normalizar(a.dataset.nome || "");
            const nomeB = normalizar(b.dataset.nome || "");
            return ordem.value === "za" ? nomeB.localeCompare(nomeA, "pt-BR") : nomeA.localeCompare(nomeB, "pt-BR");
        });

        cartoesOrdenados.forEach((cartao) => {
            const nome = normalizar(cartao.dataset.nome || "");
            cartao.hidden = !nome.includes(termo);
            lista.appendChild(cartao);
        });

        const visiveis = cartoesOrdenados.filter((cartao) => !cartao.hidden).length;
        if (contador) {
            contador.textContent = `${visiveis} ${visiveis === 1 ? "pessoa" : "pessoas"}`;
        }
        if (semResultados) {
            semResultados.hidden = visiveis !== 0;
        }
    }

    busca.addEventListener("input", atualizarLista);
    ordem.addEventListener("change", atualizarLista);
    atualizarLista();
}

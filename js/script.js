const API_URL = "https://6b0f637cc997849d0c50ae20.mockapi.io/animes";

const listaAnimes = document.getElementById("lista-animes");

const totalAnimes = document.getElementById("total-animes");

const filtroGenero = document.getElementById("filtro-genero");

const btnFiltrar = document.getElementById("btn-filtrar");

let animeEditandoId = null;

// Buscar os animes na API
async function listarAnimes() {
    try {
        const resposta = await fetch(API_URL);

        if (!resposta.ok) {
            throw new Error("Erro ao buscar os animes.");
        }

        const animes = await resposta.json();

        const generoSelecionado = filtroGenero.value;

        const animesFiltrados = generoSelecionado
            ? animes.filter(anime => anime.genero === generoSelecionado)
            : animes;
        totalAnimes.textContent = `Total de animes: ${animesFiltrados.length}`;

        listaAnimes.innerHTML = "";

        if (animes.length === 0) {
            listaAnimes.textContent = "Sua coleção ainda está vazia.";
            return;
        }

        if (animesFiltrados.length === 0) {
            listaAnimes.textContent = "Nenhum anime encontrado nesse gênero.";
            return;
        }

        animesFiltrados.forEach((anime) => {
            const card = document.createElement("div");

            card.innerHTML = `
    <h3>${anime.nome}</h3>
    <p>Gênero: ${anime.genero}</p>
    <p>Episódios: ${anime.episodios}</p>
    <p>Ano: ${anime.ano}</p>
    <p>Status: ${anime.status}</p>
    <button type="button" class="botao-editar">Editar</button>
    <button type="button" class="botao-excluir">Excluir</button>
`;

            // Editar anime
            card.querySelector(".botao-editar").addEventListener("click", async () => {
                try {
                    const resposta = await fetch(`${API_URL}/${anime.id}`);

                    if (!resposta.ok) {
                        throw new Error("Erro ao buscar anime.");
                    }

                    const animeEncontrado = await resposta.json();

                    document.getElementById("nome").value = animeEncontrado.nome;
                    document.getElementById("genero").value = animeEncontrado.genero;
                    document.getElementById("episodios").value = animeEncontrado.episodios;
                    document.getElementById("ano").value = animeEncontrado.ano;
                    document.getElementById("status").value = animeEncontrado.status;

                    animeEditandoId = animeEncontrado.id;

                    document.getElementById("cadastro").scrollIntoView({
                        behavior: "smooth"
                    });

                } catch (erro) {
                    alert("Não foi possível buscar os dados do anime.");
                    console.error(erro);
                }
            });
            card.querySelector(".botao-excluir").addEventListener("click", async () => {
                const confirmar = confirm(`Deseja excluir ${anime.nome}?`);

                if (!confirmar) return;

                try {
                    const respostaExcluir = await fetch(`${API_URL}/${anime.id}`, {
                        method: "DELETE"
                    });

                    if (!respostaExcluir.ok) {
                        throw new Error("Erro ao excluir anime.");
                    }

                    await listarAnimes();
                    alert("Anime excluído com sucesso!");
                } catch (erro) {
                    alert("Não foi possível excluir o anime.");
                    console.error(erro);
                }
            });

            listaAnimes.appendChild(card);
        });

    } catch (erro) {
        console.error("Erro:", erro);
        listaAnimes.textContent = "Não foi possível carregar os animes.";
    }
}

// Carregar a coleção ao abrir a página
listarAnimes();


// Cadastrar um novo anime
const formulario = document.getElementById("form-anime");

formulario.addEventListener("submit", async (event) => {
    event.preventDefault();

    const mensagem = document.getElementById("mensagem-erro");

    mensagem.textContent = "";

    const novoAnime = {
        nome: document.getElementById("nome").value.trim(),
        genero: document.getElementById("genero").value,
        episodios: Number(document.getElementById("episodios").value),
        ano: Number(document.getElementById("ano").value),
        status: document.getElementById("status").value
    };

    // Validar os campos
    if (!novoAnime.nome || !novoAnime.genero || !novoAnime.status) {
        mensagem.textContent = "Preencha todos os campos!";
        return;
    }

    if (!Number.isInteger(novoAnime.episodios) || novoAnime.episodios < 1) {
        mensagem.textContent = "Informe uma quantidade válida de episódios!";
        return;
    }

    if (
        !Number.isInteger(novoAnime.ano) ||
        novoAnime.ano < 1900 ||
        novoAnime.ano > 2026
    ) {
        mensagem.textContent = "Informe um ano entre 1900 e 2026!";
        return;
    }

    const estavaEditando = animeEditandoId !== null;

    const url = estavaEditando
        ? `${API_URL}/${animeEditandoId}`
        : API_URL;

    const metodo = estavaEditando ? "PUT" : "POST";

    try {
        const resposta = await fetch(url, {
            method: metodo,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(novoAnime)
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível salvar o anime.");
        }

        formulario.reset();
        animeEditandoId = null;

        await listarAnimes();

        mensagem.textContent = estavaEditando
            ? "Anime atualizado com sucesso!"
            : "Anime cadastrado com sucesso!";

        setTimeout(() => {
            mensagem.textContent = "";
        }, 3000);

    } catch (erro) {
        mensagem.textContent = "Não foi possível salvar o anime.";
        console.error(erro);
    }
});

btnFiltrar.addEventListener("click", listarAnimes);
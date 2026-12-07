const normalizar = (texto) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
const compararNomes = new Intl.Collator('pt-BR', { sensitivity: 'base' }).compare;
const porPagina = 12;

for (const catalogo of document.querySelectorAll('[data-catalogo]')) {
    const form = catalogo.querySelector('[data-filtros]');
    if (!form) continue;

    const grade = catalogo.querySelector('.course-grid');
    const cards = [...grade.children];
    const resultados = catalogo.querySelector('.results');
    const vazio = catalogo.querySelector('[data-sem-resultados]');
    const mais = catalogo.querySelector('.load-more');
    let limite = porPagina;

    function atualizar() {
        const filtros = new FormData(form);
        const palavras = normalizar(filtros.get('busca')).split(/\s+/).filter(Boolean);
        const area = filtros.get('area');
        const horas = filtros.get('horas');
        const versao = filtros.get('versao');
        const preco = filtros.get('preco');
        const ordem = filtros.get('ordem');

        const filtrados = cards.filter((card) => {
            const dados = card.dataset;
            const texto = normalizar(dados.search);
            const minutos = Number(dados.minutos);
            if (!palavras.every((palavra) => texto.includes(palavra))) return false;
            if (area && !dados.areas.split(' ').includes(area)) return false;
            if (horas === 'curta' && (!minutos || minutos > 1200)) return false;
            if (horas === 'longa' && minutos <= 1200) return false;
            if (versao && dados.versao !== versao) return false;
            if (preco === 'baixo' && (dados.preco === '' || Number(dados.preco) > 10000)) return false;
            if (preco === 'alto' && Number(dados.preco) <= 10000) return false;
            return true;
        });

        if (ordem === 'nome') {
            filtrados.sort((a, b) => compararNomes(a.querySelector('h3').textContent, b.querySelector('h3').textContent));
        } else if (ordem === 'duracao') {
            const minutos = (card) => Number(card.dataset.minutos) || Infinity;
            filtrados.sort((a, b) => minutos(a) - minutos(b));
        }

        cards.forEach((card) => { card.hidden = true; });
        for (const card of filtrados.slice(0, limite)) {
            card.hidden = false;
            grade.append(card);
        }
        const total = filtrados.length;
        resultados.textContent = total === 1 ? '1 curso encontrado' : `${total} cursos encontrados`;
        vazio.hidden = total > 0;
        mais.hidden = total <= limite;
    }

    function reiniciar() {
        limite = porPagina;
        atualizar();
    }

    form.addEventListener('input', reiniciar);
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        reiniciar();
    });
    form.addEventListener('reset', () => setTimeout(reiniciar, 0));
    mais.addEventListener('click', () => {
        limite += porPagina;
        atualizar();
    });
    form.hidden = false;
    resultados.hidden = false;
    atualizar();
}

/* Página independente: Meu Mês. Dados fictícios para prototipação. */

export function montar({ container }) {
  container.innerHTML = `
    <section class="pagina pagina--meu-mes">
      <section class="page-hero">
        <span class="badge badge--primary">Base Inicial • v1</span>
        <h1 class="page-hero__title mt-4">Laboratório da Nova Ideia</h1>
        <p class="page-hero__subtitle">
          Esta é a página Meu Mês. A estrutura global é compartilhada, enquanto
          o conteúdo, os estilos e a lógica desta página permanecem independentes.
        </p>
      </section>

      <section>
        <h2 class="section-title">Elementos Principais da Base</h2>
        <div class="grid grid--2">
          <article class="card">
            <div class="card__header">
              <h3 class="card__title">Card Padrão</h3>
              <span class="badge badge--success">Ativo</span>
            </div>
            <p class="card__text">
              Modelo de cartão para perguntas, resumos ou blocos de conteúdo.
            </p>
            <div class="btn-group">
              <button class="btn btn--primary" type="button" data-demo="principal">Ação Principal</button>
              <button class="btn btn--secondary" type="button" data-demo="secundaria">Secundário</button>
            </div>
          </article>

          <article class="card">
            <div class="card__header">
              <h3 class="card__title">Setores do App</h3>
              <span class="badge">Em construção</span>
            </div>
            <p class="card__text">
              Cada setor terá sua própria página, ligada ao mesmo Shell e usando
              dados fictícios antes de qualquer integração financeira.
            </p>
            <div class="btn-group">
              <span class="badge badge--primary">Meu Mês</span>
              <span class="badge">Outras páginas em construção</span>
            </div>
          </article>
        </div>
      </section>
    </section>`;

  const demonstracao = (evento) => {
    const botao = evento.target.closest('[data-demo]');
    if (!botao) return;
    alert(botao.dataset.demo === 'principal'
      ? 'Botão principal funcionando!'
      : 'Botão secundário funcionando!');
  };

  container.addEventListener('click', demonstracao);
  return () => container.removeEventListener('click', demonstracao);
}

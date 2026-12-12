/* Página independente: Perspectiva. Estrutura inicial, sem motor financeiro. */

export function montar({ container }) {
  container.innerHTML = `
    <section class="pagina pagina--perspectiva">
      <header class="pagina__cabecalho">
        <span class="pagina__rotulo">Página independente</span>
        <h1 class="pagina__titulo">Perspectiva</h1>
        <p class="pagina__descricao">Área própria para a visão de planejamento e acompanhamento.</p>
      </header>
      <div class="pagina__estado">Em construção. Esta página possui módulo e estilos próprios e será desenvolvida separadamente.</div>
    </section>`;
}

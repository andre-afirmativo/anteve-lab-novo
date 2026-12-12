/* Página independente: Dashboard. Estrutura inicial, sem motor financeiro. */

export function montar({ container }) {
  container.innerHTML = `
    <section class="pagina pagina--dashboard">
      <header class="pagina__cabecalho">
        <span class="pagina__rotulo">Página independente</span>
        <h1 class="pagina__titulo">Dashboard</h1>
        <p class="pagina__descricao">Painel próprio para indicadores e visões consolidadas.</p>
      </header>
      <div class="pagina__estado">Em construção. Os indicadores e as regras de negócio serão definidos em etapa própria.</div>
    </section>`;
}

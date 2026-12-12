/* Página independente: Economia. Acesso pelo botão +. */

export function montar({ container }) {
  container.innerHTML = `
    <section class="pagina pagina--economia">
      <header class="pagina__cabecalho">
        <span class="pagina__rotulo">Novo lançamento</span>
        <h1 class="pagina__titulo">Economia</h1>
        <p class="pagina__descricao">Área independente para recursos de economia e reservas.</p>
      </header>
      <div class="pagina__estado">Estrutura inicial em construção. As regras financeiras não serão duplicadas nesta página.</div>
    </section>`;
}

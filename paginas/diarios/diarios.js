/* Página independente: Diários. Acesso pelo botão +. */

export function montar({ container }) {
  container.innerHTML = `
    <section class="pagina pagina--diarios">
      <header class="pagina__cabecalho">
        <span class="pagina__rotulo">Novo lançamento</span>
        <h1 class="pagina__titulo">Diários</h1>
        <p class="pagina__descricao">Área independente para os gastos e o acompanhamento diário.</p>
      </header>
      <div class="pagina__estado">Estrutura inicial em construção. Os dados e cálculos financeiros serão definidos na etapa de integração.</div>
    </section>`;
}

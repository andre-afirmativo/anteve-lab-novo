/* Página independente: Cartão. Acesso pelo botão +. */

export function montar({ container }) {
  container.innerHTML = `
    <section class="pagina pagina--cartao">
      <header class="pagina__cabecalho">
        <span class="pagina__rotulo">Novo lançamento</span>
        <h1 class="pagina__titulo">Cartão</h1>
        <p class="pagina__descricao">Área independente para cartões e lançamentos na fatura.</p>
      </header>
      <div class="pagina__estado">Estrutura inicial em construção. Nenhuma compra ou fatura é registrada nesta etapa.</div>
    </section>`;
}

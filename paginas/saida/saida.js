/* Página independente: Saída. Acesso pelo botão +. */

export function montar({ container }) {
  container.innerHTML = `
    <section class="pagina pagina--saida">
      <header class="pagina__cabecalho">
        <span class="pagina__rotulo">Novo lançamento</span>
        <h1 class="pagina__titulo">Saída</h1>
        <p class="pagina__descricao">Área independente para registrar saídas.</p>
      </header>
      <div class="pagina__estado">Estrutura inicial em construção. Nenhum lançamento é gravado nesta etapa.</div>
    </section>`;
}

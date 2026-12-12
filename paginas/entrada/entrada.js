/* Página independente: Entrada. Acesso pelo botão +. */

export function montar({ container }) {
  container.innerHTML = `
    <section class="pagina pagina--entrada">
      <header class="pagina__cabecalho">
        <span class="pagina__rotulo">Novo lançamento</span>
        <h1 class="pagina__titulo">Entrada</h1>
        <p class="pagina__descricao">Área independente para registrar entradas.</p>
      </header>
      <div class="pagina__estado">Estrutura inicial em construção. Nenhum lançamento é gravado nesta etapa.</div>
    </section>`;
}

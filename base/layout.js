/* ==========================================================================
   MOLDE BASE DO APP (CABEÇALHO, NAVEGAÇÃO DE SETORES E RODAPÉ)
   Adicionou um setor novo aqui? Ele aparece automaticamente no menu de
   TODAS as páginas.
   ========================================================================== */

window.ANTEVE_LAB = {
  appName: 'Antevê Lab',
  sectors: [
    { id: 'index', label: 'Index', href: 'index.html', status: 'Ativo' }
    // Novos setores serão adicionados aqui conforme formos criando!
  ]
};

function renderAppShell(activeId) {
  const { appName } = window.ANTEVE_LAB;

  // Peça separada: pecas/cabecalho/
  if (typeof window.renderCabecalho === 'function') {
    window.renderCabecalho(activeId);
  }

  const footerMount = document.getElementById('app-footer');
  if (footerMount) {
    footerMount.innerHTML = `
      <footer class="app-footer">
        ${appName} — Ambiente isolado com dados fictícios (sem conexão com banco de dados).
      </footer>
    `;
  }
}

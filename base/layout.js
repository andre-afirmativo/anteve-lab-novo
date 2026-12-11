/* ==========================================================================
   MOLDE BASE DO APP (CABEÇALHO, NAVEGAÇÃO DE SETORES E RODAPÉ)
   Adicionou um setor novo aqui? Ele aparece automaticamente no menu de
   TODAS as páginas.
   ========================================================================== */

window.ANTEVE_LAB = {
  appName: 'Antevê Lab',
  version: 'v0.3',
  updatedAt: '11/12/2026',
  sectors: [
    { id: 'index', label: 'Index', href: 'index.html', status: 'Ativo' }
    // Novos setores serão adicionados aqui conforme formos criando!
  ]
};

function renderAppShell(activeId) {
  const { appName } = window.ANTEVE_LAB;

  // Peças separadas: pecas/menu/ e pecas/cabecalho/
  if (window.Menu && typeof window.Menu.iniciar === 'function') {
    window.Menu.iniciar();
  }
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

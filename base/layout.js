/* ==========================================================================
   MOLDE BASE DO APP (CABEÇALHO, NAVEGAÇÃO DE SETORES E RODAPÉ)
   Adicionou um setor novo aqui? Ele aparece automaticamente no menu de
   TODAS as páginas.
   ========================================================================== */

window.ANTEVE_LAB = {
  appName: 'Antevê Lab',
  version: 'v0.7',
  previousVersion: 'v0.6',
  updatedAt: '11/12/2026',
  sectors: [
    { id: 'index', label: 'Meu Mês', href: 'index.html', status: 'Em construção' } // index.html = Meu Mês (tela principal)
    // Novos setores serão adicionados aqui conforme formos criando!
  ]
};

function renderAppShell(activeId) {
  const { appName } = window.ANTEVE_LAB;

  // Peças separadas: pecas/menu-lateral/, pecas/menu-inferior/ e pecas/cabecalho/
  if (window.MenuLateral && typeof window.MenuLateral.iniciar === 'function') {
    window.MenuLateral.iniciar();
  }
  if (window.MenuInferior && typeof window.MenuInferior.iniciar === 'function') {
    window.MenuInferior.iniciar();
  }
  if (window.AlertasFinanceiros) window.AlertasFinanceiros.iniciar();
  if (window.AnteveInteligente) window.AnteveInteligente.iniciar();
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

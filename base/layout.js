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
  const { appName, sectors } = window.ANTEVE_LAB;

  const headerMount = document.getElementById('app-header');
  if (headerMount) {
    const navLinks = sectors
      .map((sector) => {
        const isActive = sector.id === activeId ? ' app-nav__link--active' : '';
        return `<a class="app-nav__link${isActive}" href="${sector.href}">${sector.label}</a>`;
      })
      .join('');

    headerMount.innerHTML = `
      <header class="app-header">
        <div class="app-header__inner">
          <a class="app-brand" href="index.html">
            <span class="app-brand__dot"></span>
            <span>${appName}</span>
          </a>
          <nav class="app-nav" aria-label="Navegação de setores">
            ${navLinks}
          </nav>
        </div>
      </header>
    `;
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

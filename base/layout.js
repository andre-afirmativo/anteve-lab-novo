/* ==========================================================================
   SHELL GLOBAL ÚNICO — ANTEVÊ LAB NOVO
   Inicializa uma única vez os componentes compartilhados e a navegação.
   As páginas vivem em módulos independentes dentro de /paginas.
   ========================================================================== */

(function () {
  window.ANTEVE_LAB = {
    appName: 'Antevê Lab',
    version: 'v0.8.14',
    previousVersion: 'v0.8.13',
    updatedAt: '12/12/2026',
    sectors: [
      { id: 'meu-mes', label: 'Meu Mês', href: '#/meu-mes' },
      { id: 'perspectiva', label: 'Perspectiva', href: '#/perspectiva' },
      { id: 'dashboard', label: 'Dashboard', href: '#/dashboard' },
      { id: 'recursos', label: 'Recursos', href: '#/recursos' }
    ]
  };

  let iniciado = false;

  function renderAppShell() {
    if (iniciado) return;

    const montagemCabecalho = document.getElementById('app-header');
    const montagemPagina = document.getElementById('app-page');
    const montagemRodape = document.getElementById('app-footer');

    if (!montagemCabecalho || !montagemPagina || !montagemRodape) {
      throw new Error('Estrutura do Shell incompleta: confira app-header, app-page e app-footer.');
    }

    // Componentes globais: uma única instância durante toda a navegação.
    if (window.MenuLateral) window.MenuLateral.iniciar();
    if (window.MenuInferior) window.MenuInferior.iniciar();
    if (window.AlertasFinanceiros) window.AlertasFinanceiros.iniciar();
    if (window.AnteveInteligente) window.AnteveInteligente.iniciar();
    if (typeof window.renderCabecalho === 'function') window.renderCabecalho();

    montagemRodape.innerHTML = `
      <footer class="app-footer">
        ${window.ANTEVE_LAB.appName} — Ambiente isolado com dados fictícios (sem conexão com banco de dados).
      </footer>
    `;

    iniciado = true;
    if (window.Navegacao) window.Navegacao.iniciar();
  }

  window.renderAppShell = renderAppShell;
})();

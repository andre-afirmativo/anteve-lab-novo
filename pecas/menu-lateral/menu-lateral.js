/* ==========================================================================
   PEÇA: MENU LATERAL
   Personalização • Segurança • Suporte (Sobre e versão) • Sair
   Dados 100% fictícios.
   ========================================================================== */

(function () {
  const IC = {
    seta: '<svg class="menu__item-seta" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    voltar: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    aparencia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 3v18"/></svg>',
    notificacoes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 1112 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 003.4 0"/></svg>',
    privacidade: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    bloqueio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>',
    aparelhos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/></svg>',
    copias: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z"/><path d="M9 12l2 2 4-4"/></svg>',
    sobre: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    ajuda: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 014.5 1.5c0 1.5-2 2-2 3M12 17h.01"/></svg>',
    sair: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>'
  };

  function escaparHtml(valor) {
    return String(valor == null ? '' : valor).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }
  function obterSessaoAtual() {
    try { return window.MotorSync && typeof window.MotorSync.obterSessao === 'function' ? window.MotorSync.obterSessao() : null; }
    catch (_) { return null; }
  }
  function emailSessaoAtual() {
    const sessao = obterSessaoAtual();
    return sessao && typeof sessao.email === 'string' && sessao.email.trim() ? sessao.email.trim() : 'Demonstração local';
  }
  function saudacao() {
    const h = new Date().getHours();
    return h < 12 ? 'Bom dia,' : h < 18 ? 'Boa tarde,' : 'Boa noite,';
  }

  function dataHoje() {
    const d = new Date();
    const sem = d.toLocaleDateString('pt-BR', { weekday: 'long' });
    const cap = sem.charAt(0).toUpperCase() + sem.slice(1);
    return `${cap}, ${d.toLocaleDateString('pt-BR')}`;
  }

  let raiz;

  function item(id, icone, texto, badge) {
    return `
      <button type="button" class="menu__item" data-menu-item="${id}">
        <span class="menu__item-icone">${icone}</span>
        <span class="menu__item-texto">${texto}</span>
        ${badge ? `<span class="menu__item-badge">${badge}</span>` : ''}
        ${IC.seta}
      </button>`;
  }

  function abrir() {
    if (!raiz) return;
    atualizarPerfil();
    mostrarSobre(false);
    raiz.classList.add('menu-raiz--aberto');
    document.body.classList.add('menu-lateral-aberto');
  }

  function fechar() {
    if (!raiz) return;
    raiz.classList.remove('menu-raiz--aberto');
    document.body.classList.remove('menu-lateral-aberto');
  }

  function mostrarSobre(sim) {
    raiz.querySelector('.menu__corpo').style.display = sim ? 'none' : '';
    raiz.querySelector('.menu__sobre').classList.toggle('menu__sobre--aberto', sim);
  }

  function atualizarPerfil() {
    if (!raiz) return;
    let perfil = null;
    try { perfil = JSON.parse(localStorage.getItem('anteve-lab-demo-profile-v1') || 'null'); } catch (_) {}
    const sessao = obterSessaoAtual();
    const autenticada = !!(sessao && sessao.authenticated === true && !sessao.demo);
    const nome = autenticada && typeof sessao.firstName === 'string' && sessao.firstName.trim() ? sessao.firstName.trim() : perfil && typeof perfil.firstName === 'string' ? perfil.firstName : 'Demonstração';
    const sobrenome = autenticada && typeof sessao.lastName === 'string' ? sessao.lastName.trim() : perfil && typeof perfil.lastName === 'string' ? perfil.lastName : '';
    const foto = perfil && typeof perfil.photo === 'string' && /^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+=*$/.test(perfil.photo) ? perfil.photo : '';
    const avatar = raiz.querySelector('.menu__avatar');
    const nomeEl = raiz.querySelector('.menu__nome');
    if (avatar) {
      if (foto) avatar.innerHTML = '<img src="' + foto + '" alt="Foto do perfil">';
      else avatar.textContent = (nome.trim().charAt(0) + sobrenome.trim().charAt(0)).toUpperCase();
    }
    if (nomeEl) nomeEl.textContent = (nome + ' ' + sobrenome).trim();
    const emailEl = raiz.querySelector('[data-menu-email]');
    if (emailEl) emailEl.textContent = emailSessaoAtual();
  }

  function iniciar() {
    if (raiz) return;
    const lab = window.ANTEVE_LAB || {};
    const versao = lab.version || 'v0.4';
    const atualizada = lab.updatedAt || '11/12/2026';

    raiz = document.createElement('div');
    raiz.className = 'menu-raiz';
    raiz.innerHTML = `
      <div class="menu-fundo" data-menu-acao="fechar"></div>
      <aside class="menu-drawer" aria-label="Menu principal">
        <div class="menu__perfil">
          <div class="menu__avatar">UL</div>
          <button type="button" class="menu__perfil-info" data-menu-item="perfil">
            <div class="menu__saudacao">${saudacao()}</div>
            <div class="menu__nome">Sua conta</div>
            <div class="menu__data">${dataHoje()}</div>
          </button>
          <button type="button" class="menu__fechar" data-menu-acao="fechar" aria-label="Fechar menu">✕</button>
        </div>

        <div class="menu__corpo">
          <div class="menu__grupo">
            <div class="menu__grupo-titulo">Personalização</div>
            ${item('aparencia', IC.aparencia, 'Aparência')}
            ${item('notificacoes', IC.notificacoes, 'Notificações')}
          </div>

          <div class="menu__grupo">
            <div class="menu__grupo-titulo">Segurança</div>
            ${item('privacidade', IC.privacidade, 'Privacidade')}
            ${item('bloqueio', IC.bloqueio, 'Bloqueio')}
            ${item('aparelhos', IC.aparelhos, 'Meus aparelhos')}
            ${item('copias', IC.copias, 'Cópias de segurança')}
          </div>

          <div class="menu__grupo">
            <div class="menu__grupo-titulo">Suporte</div>
            ${item('sobre', IC.sobre, 'Sobre e versão')}
            ${item('ajuda', IC.ajuda, 'Ajuda')}
          </div>
        </div>

        <div class="menu__sobre">
          <button type="button" class="menu__voltar" data-menu-acao="voltar">${IC.voltar} Voltar ao menu</button>
          <div class="menu__sobre-card">
            <div class="menu__sobre-linha"><span>App</span><span>${lab.appName || 'Antevê Lab'}</span></div>
            <div class="menu__sobre-linha"><span>Versão atual</span><span>${versao}</span></div>
            <div class="menu__sobre-linha"><span>Versão anterior</span><span>${lab.previousVersion || '—'}</span></div>
            <div class="menu__sobre-linha"><span>Atualização</span><span>${atualizada}</span></div>
            <div class="menu__sobre-linha"><span>Ambiente</span><span>Dados fictícios</span></div>
          </div>
          <button type="button" class="btn btn--secondary" data-menu-acao="recarregar">
            Forçar atualização (limpar cache)
          </button>
        </div>

        <div class="menu__rodape">
          <button type="button" class="menu__sair" data-menu-item="sair">
            <span class="menu__item-icone">${IC.sair}</span>
            <span>
              <div class="menu__sair-titulo">Sair</div>
              <div class="menu__sair-email" data-menu-email>${escaparHtml(emailSessaoAtual())}</div>
            </span>
          </button>
        </div>
      </aside>
    `;

    document.body.appendChild(raiz);
    atualizarPerfil();

    raiz.addEventListener('click', (e) => {
      const acao = e.target.closest('[data-menu-acao]');
      if (acao) {
        if (acao.dataset.menuAcao === 'fechar') fechar();
        if (acao.dataset.menuAcao === 'voltar') mostrarSobre(false);
        if (acao.dataset.menuAcao === 'recarregar') {
          const url = new URL(window.location.href);
          url.searchParams.set('v', Date.now());
          window.location.replace(url.toString());
        }
        return;
      }

      const it = e.target.closest('[data-menu-item]');
      if (!it) return;
      if (it.dataset.menuItem === 'sobre') {
        mostrarSobre(true);
        return;
      }
      if (it.dataset.menuItem === 'sair') {
        fechar();
        if (window.AcessoApp && typeof window.AcessoApp.sair === 'function') window.AcessoApp.sair();
        return;
      }
      if (window.MenuLateralTelas && typeof window.MenuLateralTelas.abrir === 'function' && window.MenuLateralTelas.abrir(it.dataset.menuItem)) {
        fechar();
        return;
      }
      document.dispatchEvent(new CustomEvent('menu-item-selecionado', { detail: { id: it.dataset.menuItem } }));
      fechar();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') fechar();
    });
  }

  window.MenuLateral = { iniciar, abrir, fechar, atualizarPerfil };
})();

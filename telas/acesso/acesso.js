/* TELA DE ACESSO — abertura demonstrativa, sem autenticação ou serviços externos. */
(function () {
  'use strict';
  let modo = 'entrar';
  let mensagem = '';
  let appInicializado = false;
  let principal = null;

  function escapar(valor) {
    return String(valor == null ? '' : valor).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }

  function marca() {
    return '<div class="acesso__marca" aria-label="ANTEVÊ">'
      + '<svg class="acesso__simbolo" viewBox="0 0 48 48" role="img" aria-label="Símbolo ANTEVÊ">'
      + '<rect x="6" y="10" width="36" height="32" rx="9" fill="none" stroke="currentColor" stroke-width="2.8"/>'
      + '<path d="M15 6v8M33 6v8M7 20h34" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>'
      + '<path d="M13 33c5-6 11-8 22-7-4 5-9 9-17 11" fill="none" stroke="var(--color-success)" stroke-width="3.6" stroke-linecap="round"/>'
      + '<circle cx="24" cy="25.5" r="2.8" fill="var(--color-primary)"/></svg>'
      + '<strong>ANTEVÊ</strong><span>Planeje hoje. Veja o futuro.</span></div>';
  }

  function googleIcon() {
    return '<svg class="acesso__google-icone" viewBox="0 0 24 24" aria-hidden="true">'
      + '<path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.64v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.9z"/>'
      + '<path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.02c-1.08.72-2.45 1.15-4.05 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.12A12 12 0 0 0 12 24z"/>'
      + '<path fill="#FBBC05" d="M5.28 14.27A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.27V6.61H1.27A12 12 0 0 0 1.27 17.39z"/>'
      + '<path fill="#EA4335" d="M12 4.78c1.76 0 3.35.61 4.6 1.8l3.45-3.45C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.61l4.01 3.12c.95-2.84 3.6-4.95 6.72-4.95z"/></svg>';
  }

  function iconeOlho(visivel) {
    return visivel
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A11.6 11.6 0 0 1 12 5c5.2 0 9 4.6 10 7-.3.8-1.2 2-2.6 3.2M6.2 6.2C3.8 7.8 2.3 10 2 12c1 2.4 4.8 7 10 7 1.3 0 2.5-.3 3.6-.8"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
  }

  function campoSenha(nome, rotulo, autoComplete) {
    return '<label class="acesso__campo"><span>' + rotulo + '</span><span class="acesso__senha">'
      + '<input id="acesso-' + nome + '" name="' + nome + '" type="password" autocomplete="' + autoComplete + '" maxlength="128" required>'
      + '<button type="button" class="acesso__olho" data-acesso-olho="' + nome + '" aria-label="Mostrar senha" aria-pressed="false">' + iconeOlho(false) + '</button>'
      + '</span></label>';
  }

  function aviso() {
    return mensagem ? '<p class="acesso__mensagem" role="status" aria-live="polite">' + escapar(mensagem) + '</p>' : '';
  }

  function alternador() {
    if (modo !== 'entrar' && modo !== 'criar') return '';
    return '<div class="acesso__alternador" role="tablist" aria-label="Tipo de acesso">'
      + '<button type="button" role="tab" data-acesso-modo="entrar" aria-selected="' + (modo === 'entrar') + '" class="' + (modo === 'entrar' ? 'acesso__aba acesso__aba--ativa' : 'acesso__aba') + '">Entrar</button>'
      + '<button type="button" role="tab" data-acesso-modo="criar" aria-selected="' + (modo === 'criar') + '" class="' + (modo === 'criar' ? 'acesso__aba acesso__aba--ativa' : 'acesso__aba') + '">Criar conta</button></div>';
  }

  function vistaPrivacidade() {
    return '<section class="acesso__conteudo acesso__conteudo--privacidade" aria-labelledby="acesso-titulo">'
      + '<button type="button" class="acesso__voltar" data-acesso-acao="voltar">‹ <span>Voltar para entrar</span></button>'
      + '<div class="acesso__texto"><h1 id="acesso-titulo">Privacidade e segurança</h1>'
      + '<p>Controles ativos para proteger sua conta e seus dados financeiros no ANTEVÊ.</p></div>'
      + '<div class="acesso__informacoes">'
      + '<section class="acesso__informacao"><span class="acesso__info-icone" aria-hidden="true">✓</span><div><h2>Entrada com e-mail ou Google</h2><p>Você acessa sua conta com e-mail e senha ou usando sua conta Google com confirmação segura.</p></div></section>'
      + '<section class="acesso__informacao"><span class="acesso__info-icone" aria-hidden="true">⌑</span><div><h2>Sessão protegida</h2><p>Sua sessão usa cookie seguro gerenciado pelo serviço oficial de contas, sem guardar sua senha no formulário.</p></div></section>'
      + '<section class="acesso__informacao"><span class="acesso__info-icone" aria-hidden="true">▯</span><div><h2>PIN e biometria no aparelho</h2><p>Depois de entrar, você pode proteger a abertura do app e suas contas com PIN de 4 dígitos e biometria.</p></div></section>'
      + '<section class="acesso__informacao"><span class="acesso__info-icone" aria-hidden="true">◉</span><div><h2>Modo discreto</h2><p>Oculte valores e descrições em um toque sempre que estiver usando o app em público.</p></div></section>'
      + '</div><p class="acesso__nota-legal">Este resumo apresenta os recursos de proteção disponíveis no aplicativo. A política legal completa e os canais de suporte ficam nos documentos oficiais do ANTEVÊ.</p>'
      + '<p class="acesso__demo">No laboratório, o acesso, o Google, a recuperação de senha e os controles de segurança são apenas demonstrativos. Nenhum serviço de conta ou e-mail é acionado.</p>'
      + '</section>';
  }

  function render() {
    if (!principal) principal = document.getElementById('app-main');
    if (!principal) return;
    if (modo === 'privacidade') {
      principal.innerHTML = '<section class="acesso">' + vistaPrivacidade() + '</section>';
      return;
    }

    const titulo = modo === 'entrar' ? 'Acesse sua conta' : modo === 'criar' ? 'Crie sua conta' : 'Recuperar senha';
    const descricao = modo === 'entrar'
      ? 'Continue seu planejamento financeiro de onde parou.'
      : modo === 'criar'
        ? 'Organize seus lançamentos e acompanhe seu planejamento financeiro no ANTEVÊ.'
        : 'Informe seu e-mail para receber o link de recuperação.';

    let campos = '';
    if (modo === 'criar') {
      campos += '<label class="acesso__campo"><span>Nome</span><input name="nome" type="text" autocomplete="name" maxlength="80" placeholder="Seu nome" required></label>';
    }
    campos += '<label class="acesso__campo"><span>E-mail</span><input name="email" type="email" autocomplete="email" maxlength="160" placeholder="seuemail@exemplo.com" required></label>';
    if (modo === 'entrar') campos += campoSenha('senha', 'Senha', 'current-password');
    if (modo === 'criar') campos += campoSenha('senha', 'Senha', 'new-password') + '<small class="acesso__ajuda">Use pelo menos 6 caracteres.</small>' + campoSenha('confirmar', 'Confirmar senha', 'new-password');

    const google = modo === 'entrar' || modo === 'criar'
      ? '<button type="button" class="acesso__google" data-acesso-google>' + googleIcon() + '<span>Continuar com Google</span></button>'
        + '<div class="acesso__divisor"><span>' + (modo === 'entrar' ? 'ou entre com e-mail' : 'ou cadastre com e-mail') + '</span></div>'
      : '';

    const esqueci = modo === 'entrar'
      ? '<button type="button" class="acesso__link acesso__esqueci" data-acesso-acao="recuperar">Esqueceu a senha?</button>'
      : '';

    const botao = modo === 'entrar' ? 'Entrar' : modo === 'criar' ? 'Criar conta' : 'Enviar instruções';
    principal.innerHTML = '<section class="acesso"><div class="acesso__conteudo">'
      + marca() + alternador()
      + '<div class="acesso__texto"><h1 id="acesso-titulo">' + titulo + '</h1><p>' + descricao + '</p></div>'
      + google
      + '<form class="acesso__form" data-acesso-form>' + campos
      + (esqueci ? '<div class="acesso__acoes-link">' + esqueci + '</div>' : '')
      + aviso() + '<button class="acesso__principal" type="submit">' + botao + '</button></form>'
      + (modo === 'recuperar' ? '<button type="button" class="acesso__voltar acesso__voltar--centro" data-acesso-acao="voltar">‹ <span>Voltar para entrar</span></button>' : '')
      + '<button type="button" class="acesso__privacidade" data-acesso-acao="privacidade"><span aria-hidden="true">◈</span> Privacidade e segurança</button>'
      + '<p class="acesso__demo">Ambiente de demonstração · dados fictícios</p>'
      + '</div></section>';
  }

  function entrar() {
    mensagem = '';
    modo = 'entrar';
    if (document.body) document.body.classList.remove('modo-acesso');
    if (!appInicializado) {
      if (typeof window.renderAppShell === 'function') window.renderAppShell('meu-mes');
      appInicializado = true;
    } else if (window.MapaApp && typeof window.MapaApp.trocarTela === 'function') {
      window.MapaApp.trocarTela('meu-mes');
    }
    if (window.MenuLateral && typeof window.MenuLateral.atualizarPerfil === 'function') window.MenuLateral.atualizarPerfil();
  }

  function sair() {
    if (window.FolhaLancamentos && typeof window.FolhaLancamentos.fechar === 'function') window.FolhaLancamentos.fechar();
    if (window.AlertasFinanceiros && typeof window.AlertasFinanceiros.fechar === 'function') window.AlertasFinanceiros.fechar();
    if (window.MenuLateral && typeof window.MenuLateral.fechar === 'function') window.MenuLateral.fechar();
    if (window.TelaInterna && typeof window.TelaInterna.encerrar === 'function') window.TelaInterna.encerrar();
    mensagem = '';
    modo = 'entrar';
    const main = document.getElementById('app-main');
    if (document.body) document.body.classList.add('modo-acesso');
    if (main) main.innerHTML = '';
    render();
    window.scrollTo(0, 0);
  }

  function clique(evento) {
    const aba = evento.target.closest('[data-acesso-modo]');
    if (aba) { modo = aba.dataset.acessoModo; mensagem = ''; render(); return; }
    const acao = evento.target.closest('[data-acesso-acao]');
    if (acao) {
      const tipo = acao.dataset.acessoAcao;
      if (tipo === 'recuperar') modo = 'recuperar';
      else if (tipo === 'privacidade') modo = 'privacidade';
      else modo = 'entrar';
      mensagem = '';
      render();
      return;
    }
    const olho = evento.target.closest('[data-acesso-olho]');
    if (olho) {
      const nome = olho.dataset.acessoOlho;
      const input = principal.querySelector('#acesso-' + nome);
      if (!input) return;
      const visivel = input.type === 'password';
      input.type = visivel ? 'text' : 'password';
      olho.setAttribute('aria-pressed', String(visivel));
      olho.setAttribute('aria-label', visivel ? 'Ocultar senha' : 'Mostrar senha');
      olho.innerHTML = iconeOlho(visivel);
      return;
    }
    if (evento.target.closest('[data-acesso-google]')) {
      entrar();
    }
  }

  function enviar(evento) {
    const form = evento.target.closest('[data-acesso-form]');
    if (!form) return;
    evento.preventDefault();
    const valores = new FormData(form);
    const email = String(valores.get('email') || '').trim();
    if (modo === 'recuperar') {
      mensagem = 'Se houver uma conta, enviaremos o link de recuperação. No modo demonstração, nenhum e-mail é enviado.';
      render();
      const campoEmail = principal.querySelector('input[name="email"]');
      if (campoEmail) campoEmail.value = email;
      return;
    }
    if (modo === 'criar') {
      const nome = String(valores.get('nome') || '').trim();
      const senha = String(valores.get('senha') || '');
      const confirmacao = String(valores.get('confirmar') || '');
      if (!nome || !email || senha.length < 6 || senha !== confirmacao) {
        mensagem = senha !== confirmacao ? 'As senhas não coincidem.' : 'Confira o nome, o e-mail e a senha.';
        render();
        return;
      }
      entrar();
      return;
    }
    if (!email || !String(valores.get('senha') || '')) {
      mensagem = 'Informe seu e-mail e sua senha para continuar.';
      render();
      return;
    }
    entrar();
  }

  function iniciar() {
    if (!principal) principal = document.getElementById('app-main');
    if (!principal) return false;
    document.body.classList.add('modo-acesso');
    principal.addEventListener('click', clique);
    principal.addEventListener('submit', enviar);
    render();
    return true;
  }

  window.AcessoApp = Object.freeze({
    iniciar: iniciar,
    entrar: entrar,
    sair: sair,
    estaNoApp: function () { return !!appInicializado && !document.body.classList.contains('modo-acesso'); }
  });
})();

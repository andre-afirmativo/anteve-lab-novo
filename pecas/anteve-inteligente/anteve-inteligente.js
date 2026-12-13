/* ==========================================================================
   PEÇA: ANTEVÊ INTELIGENTE
   Dicas rápidas • Sugestões • Conversa fictícia • Campo (escrever / falar)
   Respostas 100% fictícias — sem IA real nem banco de dados.
   ========================================================================== */

(function () {
  const IC = {
    carteira: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/></svg>',
    tendencia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>',
    calendario: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    barras: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 20h16M6 20v-6M11 20V9M16 20V4"/></svg>',
    seta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    mais: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>',
    enviar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M21 3L3 10.5l7 2.5 2.5 7L21 3z"/><path d="M10 13l4-4"/></svg>'
  };

  const SUGESTOES = [
    { icone: IC.carteira, texto: 'Quero registrar uma compra', resposta: 'Claro! Me diga o valor, onde comprou e a forma de pagamento. Ex.: "R$ 15 no mercado, débito, hoje".' },
    { icone: IC.tendencia, texto: 'Como está meu mês?', resposta: 'Seu mês (fictício): entradas de R$ 4.200,00, saídas de R$ 3.580,00 e saldo previsto de R$ 620,00.' },
    { icone: IC.calendario, texto: 'Quais contas vencem este mês?', resposta: 'Vencem este mês (fictício): Energia R$ 180,00 (dia 15), Internet R$ 99,90 (dia 20) e Cartão R$ 1.240,00 (dia 25).' },
    { icone: IC.barras, texto: 'Quanto posso gastar por dia?', resposta: 'Com base no saldo previsto (fictício), você pode gastar até R$ 31,00 por dia até o fim do mês.' }
  ];

  let tela;

  function adicionarMsg(texto, quem) {
    const conversa = tela.corpo.querySelector('.ia__conversa');
    const m = document.createElement('div');
    m.className = `ia__msg ia__msg--${quem}`;
    m.textContent = texto;
    conversa.appendChild(m);
    tela.corpo.scrollTop = tela.corpo.scrollHeight;
  }

  function perguntar(texto, resposta) {
    if (!texto.trim()) return;
    adicionarMsg(texto, 'eu');
    setTimeout(() => adicionarMsg(resposta || 'Entendi! (resposta fictícia) — no app final, o motor do Antevê responde aqui.', 'ia'), 450);
  }

  function iniciar() {
    if (tela) return;
    tela = window.TelaCheia.criar('ia', 'ANTEVÊ Inteligente');
    const nome = (window.DADOS_FICTICIOS && window.DADOS_FICTICIOS.usuario && window.DADOS_FICTICIOS.usuario.nome) || 'Usuário';

    tela.corpo.innerHTML = `
      <div class="ia__dicas">Dicas rápidas <button type="button" class="ia__info" data-ia="info" aria-label="Sobre as dicas">i</button></div>
      <div class="ia__ola">Olá, ${nome}!</div>
      <p class="ia__sub">Fale ou escreva direto — ex.: “registre uma compra hoje de 15 reais”.</p>
      <div>
        ${SUGESTOES.map((s, i) => `
          <button type="button" class="ia__sugestao" data-ia-sug="${i}">
            ${s.icone}<span>${s.texto}</span>${IC.seta}
          </button>`).join('')}
      </div>
      <div class="ia__conversa"></div>`;

    const entrada = document.createElement('div');
    entrada.className = 'ia__entrada';
    entrada.innerHTML = `
      <form class="ia__campo">
        <button type="button" class="ia__campo-btn" data-ia="anexo" aria-label="Anexar">${IC.mais}</button>
        <input type="text" placeholder="Escreva ou fale seu pedido" aria-label="Mensagem" />
        <button type="button" class="ia__campo-btn" data-ia="mic" aria-label="Falar">${IC.mic}</button>
        <button type="submit" class="ia__campo-btn ia__campo-btn--enviar" aria-label="Enviar">${IC.enviar}</button>
      </form>`;
    tela.el.appendChild(entrada);

    const input = entrada.querySelector('input');

    tela.el.addEventListener('click', (e) => {
      const sug = e.target.closest('[data-ia-sug]');
      if (sug) { const s = SUGESTOES[sug.dataset.iaSug]; return perguntar(s.texto, s.resposta); }
      const a = e.target.closest('[data-ia]');
      if (!a) return;
      if (a.dataset.ia === 'info') adicionarMsg('Toque em uma sugestão ou escreva/fale seu pedido. Tudo aqui usa dados fictícios.', 'ia');
      if (a.dataset.ia === 'anexo') adicionarMsg('Anexos (foto de nota, comprovante) — em breve.', 'ia');
      if (a.dataset.ia === 'mic') {
        a.classList.add('ia__campo-btn--ouvindo');
        input.placeholder = 'Ouvindo... (simulação)';
        setTimeout(() => {
          a.classList.remove('ia__campo-btn--ouvindo');
          input.placeholder = 'Escreva ou fale seu pedido';
          input.value = 'registre uma compra hoje de 15 reais';
          input.focus();
        }, 1200);
      }
    });

    entrada.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      const t = input.value;
      input.value = '';
      perguntar(t, /compra|gast/i.test(t) ? 'Pronto! Compra de R$ 15,00 registrada hoje (fictício).' : null);
    });
  }

  function abrir() { iniciar(); tela.abrir(); }

  window.AnteveInteligente = { iniciar, abrir };
})();

/* ==========================================================================
   PEÇA: CALENDÁRIO (Dia • Mês • Ano)
   Peça independente e reutilizável. O cabeçalho usa ela, mas qualquer outra
   página pode usar também. A área tem altura fixa: trocar de visão não
   faz a tela "pular".
   ========================================================================== */

(function () {
  const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const SEMANA = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
  const NIVEL = { dia: 0, mes: 1, ano: 2 };
  const ESQ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
  const DIR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
  const BAIXO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';

  const mesmoDia = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

  /**
   * opcoes: { valor: Date, modo: 'dia'|'mes'|'ano', onSelecionar(data, modo), onFechar() }
   */
  function criar(container, opcoes) {
    const st = {
      valor: new Date(opcoes.valor || new Date()),
      modo: opcoes.modo || 'mes',
      visao: null,
      cursor: null // ano/mês exibidos
    };

    container.innerHTML = `
      <div class="cal">
        <div class="cal__topo">
          <div class="cal__modos" role="tablist">
            <button type="button" data-modo="dia">Dia</button>
            <button type="button" data-modo="mes">Mês</button>
            <button type="button" data-modo="ano">Ano</button>
          </div>
          <button type="button" class="cal__fechar" data-c="fechar" aria-label="Fechar">✕</button>
        </div>
        <div class="cal__nav">
          <button type="button" class="cal__seta" data-c="ant" aria-label="Anterior">${ESQ}</button>
          <button type="button" class="cal__titulo" data-c="subir"><span></span><i>${BAIXO}</i></button>
          <button type="button" class="cal__seta" data-c="prox" aria-label="Próximo">${DIR}</button>
        </div>
        <div class="cal__area"></div>
        <button type="button" class="cal__hoje" data-c="hoje"></button>
      </div>`;

    const el = container.querySelector('.cal');

    function abrir(valor, modo) {
      if (valor) st.valor = new Date(valor);
      if (modo) st.modo = modo;
      st.visao = st.modo;
      st.cursor = new Date(st.valor.getFullYear(), st.valor.getMonth(), 1);
      render();
    }

    function render() {
      el.querySelectorAll('[data-modo]').forEach(b => b.classList.toggle('cal__modo--ativo', b.dataset.modo === st.modo));
      el.querySelector('.cal__hoje').textContent = { dia: 'Hoje', mes: 'Mês atual', ano: 'Ano atual' }[st.modo];

      const ano = st.cursor.getFullYear();
      const mes = st.cursor.getMonth();
      const titulo = el.querySelector('.cal__titulo');
      const area = el.querySelector('.cal__area');
      const hoje = new Date();

      if (st.visao === 'dia') {
        titulo.querySelector('span').textContent = `${MESES[mes]} ${ano}`;
        const inicio = (new Date(ano, mes, 1).getDay() + 6) % 7; // segunda = 0
        const total = new Date(ano, mes + 1, 0).getDate();
        let html = SEMANA.map(d => `<span class="cal__sem">${d}</span>`).join('');
        for (let i = 0; i < 42; i++) {
          const d = i - inicio + 1;
          if (d < 1 || d > total) { html += '<span></span>'; continue; }
          const dt = new Date(ano, mes, d);
          const cls = [mesmoDia(dt, st.valor) && 'cal__item--ativo', mesmoDia(dt, hoje) && 'cal__item--hoje'].filter(Boolean).join(' ');
          html += `<button type="button" class="cal__item ${cls}" data-v="${d}">${d}</button>`;
        }
        area.className = 'cal__area cal__area--dia';
        area.innerHTML = html;
      } else if (st.visao === 'mes') {
        titulo.querySelector('span').textContent = ano;
        area.className = 'cal__area cal__area--grade';
        area.innerHTML = MESES.map((m, i) => {
          const ativo = ano === st.valor.getFullYear() && i === st.valor.getMonth() ? ' cal__item--ativo' : '';
          const atual = ano === hoje.getFullYear() && i === hoje.getMonth() ? ' cal__item--hoje' : '';
          return `<button type="button" class="cal__item${ativo}${atual}" data-v="${i}">${m}</button>`;
        }).join('');
      } else {
        const base = Math.floor(ano / 12) * 12;
        titulo.querySelector('span').textContent = `${base} – ${base + 11}`;
        area.className = 'cal__area cal__area--grade';
        area.innerHTML = Array.from({ length: 12 }, (_, i) => base + i).map(a => {
          const ativo = a === st.valor.getFullYear() ? ' cal__item--ativo' : '';
          const atual = a === hoje.getFullYear() ? ' cal__item--hoje' : '';
          return `<button type="button" class="cal__item${ativo}${atual}" data-v="${a}">${a}</button>`;
        }).join('');
      }
    }

    function selecionar(data) {
      st.valor = data;
      opcoes.onSelecionar && opcoes.onSelecionar(new Date(data), st.modo);
    }

    el.addEventListener('click', (e) => {
      const modoBtn = e.target.closest('[data-modo]');
      if (modoBtn) { abrir(null, modoBtn.dataset.modo); opcoes.onModo && opcoes.onModo(st.modo); return; }

      const item = e.target.closest('[data-v]');
      if (item) {
        const v = Number(item.dataset.v);
        const y = st.cursor.getFullYear(), m = st.cursor.getMonth();
        if (st.visao === 'dia') return selecionar(new Date(y, m, v));
        if (st.visao === 'mes') {
          if (st.modo === 'mes') return selecionar(new Date(y, v, 1));
          st.cursor = new Date(y, v, 1); st.visao = 'dia'; return render();
        }
        if (st.modo === 'ano') return selecionar(new Date(v, 0, 1));
        st.cursor = new Date(v, m, 1); st.visao = 'mes'; return render();
      }

      const c = e.target.closest('[data-c]');
      if (!c) return;
      const y = st.cursor.getFullYear(), m = st.cursor.getMonth();
      switch (c.dataset.c) {
        case 'fechar': opcoes.onFechar && opcoes.onFechar(); break;
        case 'subir': st.visao = { dia: 'mes', mes: 'ano', ano: 'dia' }[st.visao]; render(); break; // seta ⌄: dias → meses → anos → dias
        case 'ant':
        case 'prox': {
          const s = c.dataset.c === 'ant' ? -1 : 1;
          st.cursor = st.visao === 'dia' ? new Date(y, m + s, 1)
            : st.visao === 'mes' ? new Date(y + s, m, 1) : new Date(y + 12 * s, m, 1);
          render(); break;
        }
        case 'hoje': selecionar(new Date()); break;
      }
    });

    return { abrir, get modo() { return st.modo; } };
  }

  window.Calendario = { criar, MESES };
})();

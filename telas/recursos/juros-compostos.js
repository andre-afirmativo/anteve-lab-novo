/* SUBTELA: JUROS COMPOSTOS — simulação mensal fictícia. */
(function () {
  let tela = null;
  const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

  function valor(nome) {
    const campo = tela.corpo.querySelector('[name="' + nome + '"]');
    return campo && campo.value.trim() !== '' ? Number(campo.value) : NaN;
  }

  function atualizar() {
    const inicial = valor('inicial');
    const aporte = valor('aporte');
    const taxa = valor('taxa');
    const meses = valor('meses');
    const saidas = tela.corpo.querySelectorAll('[data-juros-resultado]');
    const valido = [inicial, aporte, taxa, meses].every(Number.isFinite)
      && inicial >= 0 && aporte >= 0 && taxa >= 0 && meses >= 0
      && Number.isInteger(meses);
    if (!valido) {
      saidas.forEach(function (el) { el.textContent = '—'; });
      return;
    }

    const i = taxa / 100;
    const fator = Math.pow(1 + i, meses);
    const montanteAportes = i === 0 ? aporte * meses : aporte * ((fator - 1) / i);
    const montante = inicial * fator + montanteAportes;
    const investido = inicial + aporte * meses;
    const juros = montante - investido;
    saidas[0].textContent = moeda.format(investido);
    saidas[1].textContent = moeda.format(juros);
    saidas[2].textContent = moeda.format(montante);
  }

  function abrir() {
    if (!tela) {
      tela = window.TelaCheia.criar('recurso-juros-compostos', 'Juros compostos');
      tela.corpo.addEventListener('input', atualizar);
    }
    tela.corpo.innerHTML = '<section class="rf">'
      + '<p class="rf__apoio">Simule o crescimento do valor com aportes e juros compostos mensais.</p>'
      + '<div class="rf__form"><div class="rf__campos">'
      + '<label>Valor inicial (R$)<input name="inicial" type="number" min="0" step="any" placeholder="0,00"></label>'
      + '<label>Aporte mensal (R$)<input name="aporte" type="number" min="0" step="any" placeholder="0,00"></label>'
      + '<label>Taxa (% ao mês)<input name="taxa" type="number" min="0" step="any" placeholder="Ex.: 0,8"></label>'
      + '<label>Meses<input name="meses" type="number" min="0" step="1" placeholder="Ex.: 24"></label>'
      + '</div></div>'
      + '<div class="rf__resumo">'
      + '<div><span>Total investido</span><strong data-juros-resultado>—</strong></div>'
      + '<div><span>Juros</span><strong data-juros-resultado>—</strong></div>'
      + '<div><span>Montante final</span><strong data-juros-resultado>—</strong></div>'
      + '</div><p class="rf__nota">Aportes considerados no fim de cada mês. Simulação sem impostos ou taxas.</p>'
      + '</section>';
    tela.abrir();
  }

  window.SubtelaJurosCompostos = { abrir: abrir };
})();
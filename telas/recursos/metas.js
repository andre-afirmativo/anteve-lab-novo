/* SUBTELA: METAS — previsão de prazo para atingir uma meta financeira. */
(function () {
  let tela = null;

  function valor(nome) {
    const campo = tela.corpo.querySelector('[name="' + nome + '"]');
    return campo && campo.value.trim() !== '' ? Number(campo.value) : NaN;
  }

  function atualizar() {
    const meta = valor('meta');
    const atual = valor('atual');
    const mensal = valor('mensal');
    const saida = tela.corpo.querySelector('[data-meta-meses]');
    const detalhe = tela.corpo.querySelector('[data-meta-detalhe]');

    if (![meta, atual, mensal].every(Number.isFinite) || meta <= 0 || atual < 0 || mensal < 0) {
      saida.textContent = '—';
      detalhe.textContent = 'Preencha os três campos para calcular.';
      return;
    }
    if (atual >= meta) {
      saida.textContent = '0 meses';
      detalhe.textContent = 'Sua meta já foi atingida.';
      return;
    }
    if (mensal === 0) {
      saida.textContent = '—';
      detalhe.textContent = 'Informe um valor mensal maior que zero.';
      return;
    }

    const meses = Math.ceil((meta - atual) / mensal);
    saida.textContent = meses + (meses === 1 ? ' mês' : ' meses');
    detalhe.textContent = 'Faltam ' + new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(meta - atual) + ' para alcançar a meta.';
  }

  function abrir() {
    if (!tela) {
      tela = window.TelaCheia.criar('recurso-metas', 'Metas');
      tela.corpo.addEventListener('input', atualizar);
    }
    tela.corpo.innerHTML = '<section class="rf">'
      + '<p class="rf__apoio">Descubra em quanto tempo você alcança sua meta com seus aportes mensais.</p>'
      + '<div class="rf__form"><div class="rf__campos">'
      + '<label>Quanto quero juntar (R$)<input name="meta" type="number" min="0.01" step="any" placeholder="Ex.: 10000"></label>'
      + '<label>Quanto já tenho (R$)<input name="atual" type="number" min="0" step="any" placeholder="Ex.: 2500"></label>'
      + '<label>Quanto guardo por mês (R$)<input name="mensal" type="number" min="0" step="any" placeholder="Ex.: 500"></label>'
      + '</div></div>'
      + '<div class="rf__destaque"><span>Tempo estimado para atingir a meta</span><strong data-meta-meses>—</strong></div>'
      + '<p class="rf__nota" data-meta-detalhe>Preencha os três campos para calcular.</p>'
      + '</section>';
    tela.abrir();
  }

  window.SubtelaMetas = { abrir: abrir };
})();
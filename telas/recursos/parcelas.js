/* SUBTELA: PARCELAS — parcelas fixas pelo sistema Price quando há juros. */
(function () {
  let tela = null;
  const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

  function valor(nome) {
    const campo = tela.corpo.querySelector('[name="' + nome + '"]');
    return campo && campo.value.trim() !== '' ? Number(campo.value) : NaN;
  }

  function atualizar() {
    const total = valor('total');
    const quantidade = valor('quantidade');
    const campoTaxa = tela.corpo.querySelector('[name="taxa"]');
    const taxa = campoTaxa.value.trim() === '' ? 0 : Number(campoTaxa.value);
    const parcelaSaida = tela.corpo.querySelector('[data-parcela-valor]');
    const totalSaida = tela.corpo.querySelector('[data-parcela-total]');
    const valido = Number.isFinite(total) && total > 0
      && Number.isFinite(quantidade) && quantidade > 0 && Number.isInteger(quantidade)
      && Number.isFinite(taxa) && taxa >= 0;
    if (!valido) {
      parcelaSaida.textContent = '—';
      totalSaida.textContent = '—';
      return;
    }

    const i = taxa / 100;
    const parcela = i === 0 ? total / quantidade : total * i / (1 - Math.pow(1 + i, -quantidade));
    parcelaSaida.textContent = moeda.format(parcela);
    totalSaida.textContent = moeda.format(parcela * quantidade);
  }

  function abrir() {
    if (!tela) {
      tela = window.TelaCheia.criar('recurso-parcelas', 'Parcelas');
      tela.corpo.addEventListener('input', atualizar);
    }
    tela.corpo.innerHTML = '<section class="rf">'
      + '<p class="rf__apoio">Veja o valor das parcelas e o total pago.</p>'
      + '<div class="rf__form"><div class="rf__campos">'
      + '<label>Valor total (R$)<input name="total" type="number" min="0.01" step="any" placeholder="Ex.: 1200"></label>'
      + '<label>Número de parcelas<input name="quantidade" type="number" min="1" step="1" placeholder="Ex.: 12"></label>'
      + '<label>Juros (% ao mês, opcional)<input name="taxa" type="number" min="0" step="any" placeholder="0"></label>'
      + '</div></div>'
      + '<div class="rf__resumo rf__resumo--duplo">'
      + '<div><span>Valor da parcela</span><strong data-parcela-valor>—</strong></div>'
      + '<div><span>Total pago</span><strong data-parcela-total>—</strong></div>'
      + '</div><p class="rf__nota">Com juros, o cálculo usa parcelas fixas pelo sistema Price. Sem juros, o valor é dividido igualmente.</p>'
      + '</section>';
    tela.abrir();
  }

  window.SubtelaParcelas = { abrir: abrir };
})();
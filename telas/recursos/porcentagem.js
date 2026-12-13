/* SUBTELA: PORCENTAGEM — resultados atualizados durante a digitação. */
(function () {
  let tela = null;
  const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const percentual = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function ler(campo) {
    const el = tela.corpo.querySelector('[name="' + campo + '"]');
    return el && el.value.trim() !== '' ? Number(el.value) : NaN;
  }

  function atualizar() {
    const x = ler('percentual');
    const base = ler('base');
    const saida = tela.corpo.querySelector('[data-percentual-resultado]');
    if (Number.isFinite(x) && Number.isFinite(base)) saida.textContent = moeda.format(x * base / 100);
    else saida.textContent = '—';

    const inicial = ler('inicial');
    const final = ler('final');
    const variacao = tela.corpo.querySelector('[data-variacao-resultado]');
    if (Number.isFinite(inicial) && Number.isFinite(final) && inicial !== 0) {
      const taxa = ((final - inicial) / Math.abs(inicial)) * 100;
      const sinal = taxa > 0 ? '+' : '';
      variacao.textContent = sinal + percentual.format(taxa) + '%';
    } else {
      variacao.textContent = '—';
    }
  }

  function abrir() {
    if (!tela) {
      tela = window.TelaCheia.criar('recurso-porcentagem', 'Porcentagem');
      tela.corpo.addEventListener('input', atualizar);
    }
    tela.corpo.innerHTML = '<section class="rf">'
      + '<p class="rf__apoio">Calcule percentuais e compare a variação entre dois valores.</p>'
      + '<article class="rf__card"><h3 class="rf__titulo-secao">X% de Y</h3>'
      + '<div class="rf__campos">'
      + '<label>Percentual (%)<input name="percentual" type="number" step="any" placeholder="Ex.: 15"></label>'
      + '<label>Valor base (R$)<input name="base" type="number" step="any" placeholder="Ex.: 250"></label>'
      + '</div><div class="rf__calc-resultado"><span>Resultado</span><strong data-percentual-resultado>—</strong></div></article>'
      + '<article class="rf__card"><h3 class="rf__titulo-secao">Variação percentual</h3>'
      + '<div class="rf__campos">'
      + '<label>Valor inicial (R$)<input name="inicial" type="number" step="any" placeholder="Ex.: 200"></label>'
      + '<label>Valor final (R$)<input name="final" type="number" step="any" placeholder="Ex.: 240"></label>'
      + '</div><div class="rf__calc-resultado"><span>Variação</span><strong data-variacao-resultado>—</strong></div>'
      + '<p class="rf__nota">A variação é calculada em relação ao valor inicial.</p></article>'
      + '</section>';
    tela.abrir();
  }

  window.SubtelaPorcentagem = { abrir: abrir };
})();
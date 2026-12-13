/* SUBTELA: PARCELAS — simulação com taxa mensal e arredondamento do total. */
(function () {
  let tela = null;
  const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  function decimal(texto) {
    const raw = String(texto || '').trim().replace(/R\$\s?/gi, '').replace(/\s/g, '');
    const value = raw.includes(',') ? raw.replace(/\./g, '').replace(',', '.') : raw;
    return value === '' ? NaN : Number(value);
  }
  function atualizar() {
    const compra = decimal(tela.corpo.querySelector('[name="compra"]').value);
    const meses = Number(tela.corpo.querySelector('[name="parcelas"]').value);
    const taxa = decimal(tela.corpo.querySelector('[name="taxa"]').value);
    const box = tela.corpo.querySelector('[data-parcelas-resultado]');
    const detalhe = tela.corpo.querySelector('[data-parcelas-detalhe]');
    const totalEl = tela.corpo.querySelector('[data-parcelas-total]');
    const jurosEl = tela.corpo.querySelector('[data-parcelas-juros]');
    if (!Number.isFinite(compra) || compra < 0 || !Number.isInteger(meses) || meses < 1 || meses > 600 ||
        !Number.isFinite(taxa) || taxa < 0 || taxa > 1000) {
      box.textContent = '—'; detalhe.textContent = 'Preencha os campos para calcular.'; totalEl.textContent = '—'; jurosEl.textContent = '—'; return;
    }
    const amount = Math.round(compra * 100), interest = taxa / 100;
    const payment = interest === 0 ? amount / meses : amount * interest / (1 - Math.pow(1 + interest, -meses));
    const total = Math.round(payment * meses), low = Math.floor(total / meses), high = low + 1;
    const extra = total % meses, regular = Math.round(payment) === high ? high : low;
    const last = total - regular * (meses - 1);
    const lastOnly = extra > 0 && last >= 0 && Math.abs(last - regular) === 1;
    box.textContent = moeda.format((lastOnly ? regular : low) / 100);
    detalhe.textContent = lastOnly ? (meses - 1) + ' × ' + moeda.format(regular / 100) + ' + última de ' + moeda.format(last / 100)
      : extra > 0 ? extra + ' × ' + moeda.format(high / 100) + ' + ' + (meses - extra) + ' × ' + moeda.format(low / 100) : '';
    totalEl.textContent = moeda.format(total / 100);
    jurosEl.textContent = moeda.format(Math.max(0, total - amount) / 100);
  }
  function preencher(){
    tela.corpo.innerHTML = '<section class="rf"><p class="rf__apoio">Calcule o valor das parcelas considerando a taxa de juros ao mês.</p>'
      + '<div class="rf__form"><div class="rf__campos">'
      + '<label>Valor da compra (R$)<input name="compra" type="text" inputmode="decimal" placeholder="Ex.: 1.200,00" autocomplete="off"></label>'
      + '<label>Parcelas<input name="parcelas" type="text" inputmode="numeric" placeholder="Ex.: 12" maxlength="3" autocomplete="off"></label>'
      + '<label>Juros ao mês (%)<input name="taxa" type="text" inputmode="decimal" value="0" placeholder="0" autocomplete="off"></label>'
      + '</div><button type="button" class="rf__texto-botao" data-parcelas-limpar>Limpar campos</button></div>'
      + '<section class="rf__destaque" aria-live="polite"><span>Valor da parcela</span><strong data-parcelas-resultado>—</strong><p class="rf__nota" data-parcelas-detalhe>Informe o valor, a quantidade e a taxa.</p></section>'
      + '<div class="rf__resumo rf__resumo--duplo"><div><span>Total</span><strong data-parcelas-total>—</strong></div><div><span>Juros</span><strong data-parcelas-juros>—</strong></div></div></section>';
    tela.corpo.querySelector('[data-parcelas-limpar]').addEventListener('click', function () {
      tela.corpo.querySelectorAll('input').forEach(function (input) { input.value = input.name === 'taxa' ? '0' : ''; }); atualizar();
    });
  }
  function ligar(root){if(root._toolHandlersSubtelaParcelas)return;
    root.addEventListener('input',atualizar);
    root.addEventListener('click',function(event){if(event.target.closest('[data-parcelas-limpar]')){root.querySelectorAll('input').forEach(function(input){input.value=input.name==='taxa'?'0':'';});atualizar();}});
    root._toolHandlersSubtelaParcelas=true;}
  function montar(container){if(!container)return;tela={el:container,corpo:container};ligar(container);preencher();}
  function abrir(){if(!tela||!tela.el||!tela.el.classList.contains('tc')){tela=window.TelaCheia.criar('SubtelaParcelas','SubtelaParcelas');ligar(tela.corpo);}preencher();tela.abrir();}
  window.SubtelaParcelas = { abrir: abrir, montar: montar };
})();
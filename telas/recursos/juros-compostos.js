/* SUBTELA: JUROS COMPOSTOS — fórmula mensal com aportes ao fim do mês. */
(function () {
  let tela = null;
  const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  function decimal(texto) {
    const raw = String(texto || '').trim().replace(/R\$\s?/gi, '').replace(/\s/g, '');
    const value = raw.includes(',') ? raw.replace(/\./g, '').replace(',', '.') : raw;
    return value === '' ? NaN : Number(value);
  }
  function atualizar() {
    const inicial = decimal(tela.corpo.querySelector('[name="inicial"]').value);
    const aporteTexto = tela.corpo.querySelector('[name="aporte"]').value;
    const aporte = aporteTexto.trim() === '' ? 0 : decimal(aporteTexto);
    const taxa = decimal(tela.corpo.querySelector('[name="taxa"]').value);
    const meses = Number(tela.corpo.querySelector('[name="meses"]').value);
    const saidas = tela.corpo.querySelectorAll('[data-juros-resultado]');
    const valido = [inicial, aporte, taxa].every(Number.isFinite) && inicial >= 0 && aporte >= 0 && taxa >= 0 && taxa <= 1000
      && Number.isInteger(meses) && meses >= 1 && meses <= 1200;
    if (!valido) { saidas.forEach(function (el) { el.textContent = '—'; }); return; }
    const i = taxa / 100, fator = Math.pow(1 + i, meses);
    const aporteFuturo = i === 0 ? aporte * meses : aporte * ((fator - 1) / i);
    const montante = inicial * fator + aporteFuturo;
    const investido = inicial + aporte * meses;
    const juros = Math.max(0, montante - investido);
    saidas[0].textContent = moeda.format(montante);
    saidas[1].textContent = moeda.format(investido);
    saidas[2].textContent = moeda.format(juros);
  }
  function preencher(){
    tela.corpo.innerHTML = '<section class="rf"><p class="rf__apoio">Simule o crescimento do valor inicial com aportes mensais e juros compostos.</p>'
      + '<div class="rf__form"><div class="rf__campos">'
      + '<label>Valor inicial (R$)<input name="inicial" type="text" inputmode="decimal" placeholder="0,00" autocomplete="off"></label>'
      + '<label>Aporte mensal (R$)<input name="aporte" type="text" inputmode="decimal" placeholder="0,00" autocomplete="off"></label>'
      + '<label>Juros ao mês (%)<input name="taxa" type="text" inputmode="decimal" placeholder="Ex.: 1,2" autocomplete="off"></label>'
      + '<label>Prazo (meses)<input name="meses" type="text" inputmode="numeric" placeholder="Ex.: 12" maxlength="4" autocomplete="off"></label>'
      + '</div><button type="button" class="rf__texto-botao" data-juros-limpar>Limpar campos</button></div>'
      + '<section class="rf__card"><h3 class="rf__titulo-secao">Valor acumulado</h3><div class="rf__destaque"><strong data-juros-resultado>—</strong></div>'
      + '<p class="rf__nota">Considerando aportes ao fim de cada mês.</p>'
      + '<ul class="rf__lista"><li><span><small>Total investido</small></span><b data-juros-resultado>—</b></li>'
      + '<li><span><small>Juros estimados</small></span><b data-juros-resultado>—</b></li></ul>'
      + '<p class="rf__nota">Simulação ilustrativa, sem consulta a taxas reais.</p></section></section>';
    tela.corpo.querySelector('[data-juros-limpar]').addEventListener('click', function () {
      tela.corpo.querySelectorAll('input').forEach(function (input) { input.value = ''; }); atualizar();
    });
  }
  function ligar(root){if(root._toolHandlersSubtelaJurosCompostos)return;
    root.addEventListener('input',atualizar);
    root.addEventListener('click',function(event){if(event.target.closest('[data-juros-limpar]')){root.querySelectorAll('input').forEach(function(input){input.value='';});atualizar();}});
    root._toolHandlersSubtelaJurosCompostos=true;}
  function montar(container){if(!container)return;tela={el:container,corpo:container};ligar(container);preencher();}
  function abrir(){if(!tela||!tela.el||!tela.el.classList.contains('tc')){tela=window.TelaCheia.criar('SubtelaJurosCompostos','SubtelaJurosCompostos');ligar(tela.corpo);}preencher();tela.abrir();}
  window.SubtelaJurosCompostos = { abrir: abrir, montar: montar };
})();
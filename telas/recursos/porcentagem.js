/* SUBTELA: PORCENTAGEM — cálculo local com valor monetário e taxa percentual. */
(function () {
  let tela = null;
  const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  function numero(texto) {
    const raw = String(texto || '').trim().replace(/R\$\s?/gi, '').replace(/\s/g, '');
    const value = raw.includes(',') ? raw.replace(/\./g, '').replace(',', '.') : raw;
    return value === '' ? NaN : Number(value);
  }
  function atualizar() {
    const valor = numero(tela.corpo.querySelector('[name="valor"]').value);
    const taxa = numero(tela.corpo.querySelector('[name="taxa"]').value);
    const resultado = tela.corpo.querySelector('[data-percentual-resultado]');
    const detalhe = tela.corpo.querySelector('[data-percentual-detalhe]');
    if (!Number.isFinite(valor) || !Number.isFinite(taxa) || valor < 0 || taxa < 0 || taxa > 100000) {
      resultado.textContent = '—';
      detalhe.textContent = 'Preencha o valor e a porcentagem para calcular.';
      return;
    }
    const calculado = valor * taxa / 100;
    resultado.textContent = moeda.format(calculado);
    detalhe.textContent = taxa.toLocaleString('pt-BR', { maximumFractionDigits: 4 }) + '% de ' + moeda.format(valor);
  }
  function preencher(){
    tela.corpo.innerHTML = '<section class="rf"><p class="rf__apoio">Calcule a porcentagem de um valor, com atualização automática enquanto digita.</p>'
      + '<div class="rf__form"><div class="rf__campos">'
      + '<label>Valor (R$)<input name="valor" type="text" inputmode="decimal" placeholder="Ex.: 250,00" autocomplete="off"></label>'
      + '<label>Porcentagem (%)<input name="taxa" type="text" inputmode="decimal" placeholder="Ex.: 15" autocomplete="off"></label>'
      + '</div><p class="rf__nota">Informe o valor e a taxa percentual.</p></div>'
      + '<section class="rf__calc-resultado" aria-live="polite"><span>Resultado</span><strong data-percentual-resultado>—</strong><small class="rf__nota" data-percentual-detalhe>Preencha os dois campos.</small></section></section>';
  }
  function ligar(root){if(root._toolHandlersSubtelaPorcentagem)return;
    root.addEventListener('input',atualizar);
    root._toolHandlersSubtelaPorcentagem=true;}
  function montar(container){if(!container)return;tela={el:container,corpo:container};ligar(container);preencher();}
  function abrir(){if(!tela||!tela.el||!tela.el.classList.contains('tc')){tela=window.TelaCheia.criar('SubtelaPorcentagem','SubtelaPorcentagem');ligar(tela.corpo);}preencher();tela.abrir();}
  window.SubtelaPorcentagem = { abrir: abrir, montar: montar };
})();
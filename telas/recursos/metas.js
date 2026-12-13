/* SUBTELA: METAS — simulação do valor mensal necessário para alcançar o alvo. */
(function () {
  let tela = null;
  const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  function decimal(texto) {
    const raw = String(texto || '').trim().replace(/R\$\s?/gi, '').replace(/\s/g, '');
    const value = raw.includes(',') ? raw.replace(/\./g, '').replace(',', '.') : raw;
    return value === '' ? NaN : Number(value);
  }
  function atualizar() {
    const meta = decimal(tela.corpo.querySelector('[name="meta"]').value);
    const atualTexto = tela.corpo.querySelector('[name="atual"]').value;
    const atual = atualTexto.trim() === '' ? 0 : decimal(atualTexto);
    const meses = Number(tela.corpo.querySelector('[name="meses"]').value);
    const mensal = tela.corpo.querySelector('[data-meta-mensal]');
    const detalhe = tela.corpo.querySelector('[data-meta-detalhe]');
    const faltaEl = tela.corpo.querySelector('[data-meta-falta]');
    if (!Number.isFinite(meta) || !Number.isFinite(atual) || meta <= 0 || atual < 0 ||
        !Number.isInteger(meses) || meses < 1 || meses > 1200) {
      mensal.textContent = '—'; faltaEl.textContent = '—'; detalhe.textContent = 'Preencha a meta e o prazo.'; return;
    }
    const falta = Math.max(0, meta - atual);
    faltaEl.textContent = moeda.format(falta);
    if (falta === 0) {
      mensal.textContent = moeda.format(0); detalhe.textContent = 'Você já alcançou essa meta.'; return;
    }
    mensal.textContent = moeda.format(Math.ceil(falta * 100 / meses) / 100);
    detalhe.textContent = 'Guardando esse valor por mês, você alcança a meta em ' + meses + (meses === 1 ? ' mês.' : ' meses.');
  }
  function preencher(){
    tela.corpo.innerHTML = '<section class="rf"><p class="rf__apoio">Planeje quanto guardar por mês para alcançar uma meta no prazo escolhido.</p>'
      + '<div class="rf__form"><div class="rf__campos">'
      + '<label>Meta desejada (R$)<input name="meta" type="text" inputmode="decimal" placeholder="Ex.: 10.000,00" autocomplete="off"></label>'
      + '<label>Já guardado (R$)<input name="atual" type="text" inputmode="decimal" placeholder="Ex.: 2.500,00" autocomplete="off"></label>'
      + '<label>Prazo (meses)<input name="meses" type="text" inputmode="numeric" placeholder="Ex.: 12" maxlength="4" autocomplete="off"></label>'
      + '</div><button type="button" class="rf__texto-botao" data-meta-limpar>Limpar campos</button></div>'
      + '<section class="rf__destaque" aria-live="polite"><span>Guardar por mês</span><strong data-meta-mensal>—</strong><p class="rf__nota" data-meta-detalhe>Preencha os três campos.</p></section>'
      + '<div class="rf__calc-resultado"><span>Falta para a meta</span><strong data-meta-falta>—</strong></div></section>';
    tela.corpo.querySelector('[data-meta-limpar]').addEventListener('click', function () {
      tela.corpo.querySelectorAll('input').forEach(function (input) { input.value = ''; }); atualizar();
    });
  }
  function ligar(root){if(root._toolHandlersSubtelaMetas)return;
    root.addEventListener('input',atualizar);
    root.addEventListener('click',function(event){if(event.target.closest('[data-meta-limpar]')){root.querySelectorAll('input').forEach(function(input){input.value='';});atualizar();}});
    root._toolHandlersSubtelaMetas=true;}
  function montar(container){if(!container)return;tela={el:container,corpo:container};ligar(container);preencher();}
  function abrir(){if(!tela||!tela.el||!tela.el.classList.contains('tc')){tela=window.TelaCheia.criar('SubtelaMetas','SubtelaMetas');ligar(tela.corpo);}preencher();tela.abrir();}
  window.SubtelaMetas = { abrir: abrir, montar: montar };
})();
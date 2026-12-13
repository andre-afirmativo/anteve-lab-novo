/* SUBTELA: ECONOMIA — aportes fictícios em memória. */
(function(){
  let tela=null,formVisivel=false;
  const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  const escapar=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function dados(){
    const raiz=window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={});raiz.recursos=raiz.recursos||{};
    if(!raiz.recursos.economia)raiz.recursos.economia={totalGuardado:4250,metaMensal:600,realizadoMes:350,aportes:[{id:'aporte-01',descricao:'Aporte inicial',valor:500,data:'2026-12-02'},{id:'aporte-02',descricao:'Reserva mensal',valor:250,data:'2026-12-08'}]};
    if(typeof raiz.recursos.economia.realizadoMes!=='number')raiz.recursos.economia.realizadoMes=0;
    return raiz.recursos.economia;
  }
  function render(){
    const d=dados(),percentual=d.metaMensal>0?Math.min(100,d.realizadoMes/d.metaMensal*100):0;
    tela.corpo.innerHTML='<section class="rf"><div class="rf__destaque"><span>Total guardado</span><strong>'+moeda.format(d.totalGuardado)+'</strong></div>'
      +'<div class="rf__progresso"><div class="rf__progresso-topo"><span>Meta mensal</span><strong>'+moeda.format(d.metaMensal)+'</strong></div><div class="rf__trilho"><span style="width:'+percentual.toFixed(1)+'%"></span></div><p class="rf__nota">Realizado no mês: '+moeda.format(d.realizadoMes)+'</p></div>'
      +'<button class="rf__botao" type="button" data-economia-aporte>'+window.ICONES.mais+' Registrar aporte</button>'
      +(formVisivel?'<form class="rf__form" data-economia-form><label>Descrição<input name="descricao" type="text" maxlength="60" placeholder="Ex.: Aporte do mês"></label>'
        +'<label>Valor do aporte<input name="valor" type="number" min="0.01" step="0.01" required placeholder="0,00"></label><button class="rf__botao" type="submit">Salvar aporte</button></form>':'')
      +'<h3 class="rf__titulo-secao">Aportes recentes</h3><ul class="rf__lista">'+d.aportes.slice().reverse().map(a=>'<li><span><strong>'+escapar(a.descricao)+'</strong><small>'+escapar(a.data)+'</small></span><b>+'+moeda.format(a.valor)+'</b></li>').join('')+'</ul></section>';
  }
  function abrir(){
    if(!tela){tela=window.TelaCheia.criar('recurso-economia','Economia');
      tela.corpo.addEventListener('click',e=>{if(e.target.closest('[data-economia-aporte]')){formVisivel=!formVisivel;render();}});
      tela.corpo.addEventListener('submit',e=>{const f=e.target.closest('[data-economia-form]');if(!f)return;e.preventDefault();const valor=Number(f.elements.valor.value);if(!Number.isFinite(valor)||valor<=0)return;
        const d=dados(),descricao=f.elements.descricao.value.trim()||'Aporte';d.totalGuardado+=valor;d.realizadoMes+=valor;d.aportes.push({id:'aporte-'+Date.now(),descricao:descricao,valor:valor,data:new Date().toLocaleDateString('pt-BR')});formVisivel=false;render();});
    }
    formVisivel=false;render();tela.abrir();
  }
  window.SubtelaEconomia={abrir:abrir};
})();
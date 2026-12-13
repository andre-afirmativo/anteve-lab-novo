/* SUBTELA: OBJETIVOS — metas fictícias em memória. */
(function(){
  let tela=null,formVisivel=false;
  const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  const escapar=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function dados(){
    const raiz=window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={});raiz.recursos=raiz.recursos||{};
    if(!Array.isArray(raiz.recursos.objetivos))raiz.recursos.objetivos=[
      {id:'objetivo-01',nome:'Viagem de férias',atual:2350,alvo:5000},
      {id:'objetivo-02',nome:'Reserva de emergência',atual:4200,alvo:10000}
    ];
    return raiz.recursos.objetivos;
  }
  function render(){
    const itens=dados().map(o=>{const progresso=o.alvo>0?Math.min(100,Math.max(0,o.atual/o.alvo*100)):0;
      return '<article class="rf__card"><div class="rf__card-topo"><span class="rf__icone">'+window.ICONES.alvo+'</span><strong>'+escapar(o.nome)+'</strong></div>'
        +'<div class="rf__progresso-topo"><span>'+moeda.format(o.atual)+' guardados</span><strong>'+Math.round(progresso)+'%</strong></div>'
        +'<div class="rf__trilho"><span style="width:'+progresso.toFixed(1)+'%"></span></div><small class="rf__nota">Objetivo: '+moeda.format(o.alvo)+'</small></article>';
    }).join('');
    tela.corpo.innerHTML='<section class="rf"><p class="rf__apoio">Acompanhe o progresso das suas metas.</p>'+itens
      +'<button class="rf__botao" type="button" data-objetivo-novo>'+window.ICONES.mais+' Novo objetivo</button>'
      +(formVisivel?'<form class="rf__form" data-objetivo-form><label>Nome do objetivo<input name="nome" type="text" maxlength="60" required placeholder="Ex.: Trocar de carro"></label>'
        +'<label>Valor atual<input name="atual" type="number" min="0" step="0.01" value="0"></label><label>Valor alvo<input name="alvo" type="number" min="0.01" step="0.01" required placeholder="0,00"></label>'
        +'<button class="rf__botao" type="submit">Salvar objetivo</button></form>':'')+'</section>';
  }
  function abrir(){
    if(!tela){tela=window.TelaCheia.criar('recurso-objetivos','Objetivos');
      tela.corpo.addEventListener('click',e=>{if(e.target.closest('[data-objetivo-novo]')){formVisivel=!formVisivel;render();}});
      tela.corpo.addEventListener('submit',e=>{const f=e.target.closest('[data-objetivo-form]');if(!f)return;e.preventDefault();const nome=f.elements.nome.value.trim(),atual=Number(f.elements.atual.value),alvo=Number(f.elements.alvo.value);if(!nome||!Number.isFinite(atual)||atual<0||!Number.isFinite(alvo)||alvo<=0)return;
        dados().push({id:'objetivo-'+Date.now(),nome:nome,atual:atual,alvo:alvo});formVisivel=false;render();});
    }
    formVisivel=false;render();tela.abrir();
  }
  window.SubtelaObjetivos={abrir:abrir};
})();
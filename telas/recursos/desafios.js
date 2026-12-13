/* SUBTELA: DESAFIOS — progresso fictício e interativo. */
(function(){
  let tela=null;
  const escapar=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function dados(){
    const raiz=window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={});raiz.recursos=raiz.recursos||{};
    if(!Array.isArray(raiz.recursos.desafios))raiz.recursos.desafios=[
      {id:'desafio-01',nome:'52 semanas',descricao:'Guardar um valor a cada semana.',progresso:8,total:52,unidade:'semanas'},
      {id:'desafio-02',nome:'Sem delivery 7 dias',descricao:'Completar sete dias sem pedir delivery.',progresso:4,total:7,unidade:'dias'}
    ];
    return raiz.recursos.desafios;
  }
  function render(){
    const itens=dados().map(d=>{const p=Math.min(100,Math.max(0,d.progresso/d.total*100)),concluido=d.progresso>=d.total;
      return '<article class="rf__card"><div class="rf__card-topo"><span class="rf__icone">'+window.ICONES.desafio+'</span><strong>'+escapar(d.nome)+'</strong></div>'
        +'<p class="rf__apoio">'+escapar(d.descricao)+'</p><div class="rf__progresso-topo"><span>'+d.progresso+' de '+d.total+' '+escapar(d.unidade)+'</span><strong>'+Math.round(p)+'%</strong></div>'
        +'<div class="rf__trilho"><span style="width:'+p.toFixed(1)+'%"></span></div>'
        +'<button class="rf__botao rf__botao--secundario" type="button" data-desafio-progresso="'+escapar(d.id)+'" '+(concluido?'disabled':'')+'>'+(concluido?'Concluído':window.ICONES.check+' Marcar progresso')+'</button></article>';
    }).join('');
    tela.corpo.innerHTML='<section class="rf"><p class="rf__apoio">Pequenos passos para acompanhar hábitos de economia.</p>'+itens+'</section>';
  }
  function abrir(){
    if(!tela){tela=window.TelaCheia.criar('recurso-desafios','Desafios');
      tela.corpo.addEventListener('click',e=>{const b=e.target.closest('[data-desafio-progresso]');if(!b)return;const d=dados().find(x=>x.id===b.dataset.desafioProgresso);if(!d)return;d.progresso=Math.min(d.total,d.progresso+1);render();});
    }
    render();tela.abrir();
  }
  window.SubtelaDesafios={abrir:abrir};
})();
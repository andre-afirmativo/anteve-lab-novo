/* SUBTELA: CALCULADORAS E SIMULADORES — abas internas inspiradas no V2. */
(function(){
  const ABAS=[
    {id:'calculadora',nome:'Calculadora',modulo:'SubtelaCalculadora'},
    {id:'porcentagem',nome:'Porcentagem',modulo:'SubtelaPorcentagem'},
    {id:'juros',nome:'Juros compostos',modulo:'SubtelaJurosCompostos'},
    {id:'parcelas',nome:'Parcelas',modulo:'SubtelaParcelas'},
    {id:'metas',nome:'Metas',modulo:'SubtelaMetas'}
  ];
  let tela=null,montadas=Object.create(null);
  function selecionar(id){
    const aba=ABAS.find(function(item){return item.id===id;});if(!aba||!tela)return;
    tela.corpo.querySelectorAll('[data-tool-tab]').forEach(function(botao){const ativa=botao.getAttribute('data-tool-tab')===id;botao.classList.toggle('rf__tool-tab--ativo',ativa);botao.setAttribute('aria-selected',ativa?'true':'false');});
    tela.corpo.querySelectorAll('[data-tool-pane]').forEach(function(painel){painel.hidden=painel.getAttribute('data-tool-pane')!==id;});
    if(!montadas[id]){const painel=tela.corpo.querySelector('[data-tool-pane="'+id+'"]'),modulo=window[aba.modulo];if(modulo&&typeof modulo.montar==='function'){modulo.montar(painel);montadas[id]=true;}else painel.innerHTML='<p class="rf__vazio">Esta ferramenta não foi carregada.</p>';}
  }
  function clicar(evento){const botao=evento.target.closest('[data-tool-tab]');if(botao)selecionar(botao.getAttribute('data-tool-tab'));}
  function abrir(){
    tela=window.TelaInterna.abrir('Calculadoras e simuladores','ferramentas');if(!tela)return;montadas=Object.create(null);
    tela.corpo.innerHTML='<section class="rf"><p class="rf__apoio">Escolha uma ferramenta para fazer cálculos e simulações locais.</p><nav class="rf__tool-tabs" role="tablist" aria-label="Calculadoras e simuladores">'
      +ABAS.map(function(aba){return '<button type="button" class="rf__tool-tab" role="tab" data-tool-tab="'+aba.id+'" aria-selected="false">'+aba.nome+'</button>';}).join('')
      +'</nav>'+ABAS.map(function(aba){return '<div class="rf__tool-panel" role="tabpanel" data-tool-pane="'+aba.id+'" hidden></div>';}).join('')+'</section>';
    tela.el.addEventListener('click',clicar);selecionar('calculadora');
  }
  window.SubtelaFerramentas={abrir:abrir};
})();

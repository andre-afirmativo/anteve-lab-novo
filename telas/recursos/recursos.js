/* TELA: RECURSOS — catálogo por áreas, com ícone em todos os itens. */
(function(){
  const SECOES=[
    {titulo:'Financeiro',itens:['Contas','Cartões','Diários','Economia','Objetivos','Desafios','Cashback']},
    {titulo:'Ferramentas',itens:['Calculadora','Porcentagem','Juros compostos','Parcelas','Metas']},
    {titulo:'Consultas',itens:['Resumo','Atividades','Exportar informações']},
    {titulo:'Organização',itens:['Notas','Lista de Compras','Lixeira']}
  ];
  const ICONE={
    'Contas':'carteira','Cartões':'cartao','Diários':'diarios','Economia':'economia','Objetivos':'alvo','Desafios':'desafio','Cashback':'cashback',
    'Calculadora':'calculadora','Porcentagem':'porcentagem','Juros compostos':'juros','Parcelas':'parcelas','Metas':'metas',
    'Resumo':'resumo','Atividades':'atividades','Exportar informações':'exportar','Notas':'notas','Lista de Compras':'compras','Lixeira':'lixeira'
  };
  function esc(v){return String(v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function render(container){
    if(!container)return false;
    container.innerHTML='<section class="recursos" aria-label="Recursos">'+SECOES.map(function(s){
      return '<section class="rec__secao"><h2>'+esc(s.titulo)+'</h2><div class="rec__itens">'+s.itens.map(function(nome){
        const icon=window.ICONES&&window.ICONES[ICONE[nome]]?window.ICONES[ICONE[nome]]:'';
        return '<button type="button" class="rec__item" data-recurso="'+esc(nome)+'"><span class="rec__item-icone">'+icon+'</span><span class="rec__item-texto"><strong>'+esc(nome)+'</strong></span><span class="rec__seta" aria-hidden="true">›</span></button>';
      }).join('')+'</div></section>';
    }).join('')+'<p class="rec__aviso" role="status" aria-live="polite"></p></section>';
    if(!container._recursosDelegado){
      container.addEventListener('click',function(e){
        const item=e.target.closest('[data-recurso]');if(!item||!container.contains(item))return;
        const nome=item.getAttribute('data-recurso');
        const telas={
          'Cartões':window.SubtelaCartoes,'Diários':window.SubtelaDiarios,'Economia':window.SubtelaEconomia,'Objetivos':window.SubtelaObjetivos,'Desafios':window.SubtelaDesafios,'Cashback':window.SubtelaCashback,
          'Calculadora':window.SubtelaCalculadora,'Porcentagem':window.SubtelaPorcentagem,'Juros compostos':window.SubtelaJurosCompostos,'Parcelas':window.SubtelaParcelas,'Metas':window.SubtelaMetas,
          'Resumo':window.SubtelaResumo,'Atividades':window.SubtelaAtividades,'Exportar informações':window.SubtelaExportar,'Notas':window.SubtelaNotas,'Lista de Compras':window.SubtelaListaCompras,'Lixeira':window.SubtelaLixeira
        };
        if(telas[nome]&&typeof telas[nome].abrir==='function'){telas[nome].abrir();return;}
        const aviso=container.querySelector('.rec__aviso');if(aviso){aviso.textContent=nome==='Contas'?'Em breve':nome+' — Em breve';aviso.classList.add('rec__aviso--visivel');}
      });
      container._recursosDelegado=true;
    }
    return true;
  }
  window.Recursos={render:render};
})();
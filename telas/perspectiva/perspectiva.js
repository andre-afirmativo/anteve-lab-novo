(function(){
 const DADOS=window.DADOS_FICTICIOS||{};
 const MESES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
 const MOEDA=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
 const estado={ano:new Date().getFullYear(),mes:new Date().getMonth()+1,container:null};
 function previsao(ano,mes){return(DADOS.previsoesMensais||[]).find(function(item){return item.ano===ano&&item.mes===mes;});}
 function desenhar(){
  const cards=MESES.map(function(nome,indice){
   const mes=indice+1,item=previsao(estado.ano,mes);
   return '<article class="persp__mes'+(mes===estado.mes?' persp__mes--ativo':'')+'"><span class="persp__mes-nome">'+nome+'</span><strong>'+(item?MOEDA.format(item.previsto):'Sem previsão')+'</strong></article>';
  }).join('');
  return '<section class="perspectiva" aria-label="Perspectiva anual"><header class="persp__cabecalho"><div><h1>Perspectiva</h1><p>Saldos previstos ao longo do ano</p></div><span class="persp__ano">'+estado.ano+'</span></header><div class="persp__grade">'+cards+'</div></section>';
 }
 function render(container){if(!container)return false;estado.container=container;container.innerHTML=desenhar();return true;}
 document.addEventListener('periodo-alterado',function(evento){
  if(!evento.detail||!evento.detail.data)return;
  const data=evento.detail.data instanceof Date?evento.detail.data:new Date(evento.detail.data);
  if(Number.isNaN(data.getTime()))return;
  estado.ano=data.getFullYear();estado.mes=data.getMonth()+1;
  if(estado.container&&estado.container.querySelector('.perspectiva'))render(estado.container);
 });
 window.Perspectiva={render:render};
})();

(function(){
 const DASH=(window.DADOS_FICTICIOS||{}).dashboard||{};
 const MOEDA=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
 const ROTULOS=['Alim.','Moradia','Transp.','Saúde','Serv.','Lazer'];
 function escapar(valor){return String(valor).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
 function desenharBarras(){
  const cats=DASH.categorias||[];if(!cats.length)return '<p class="dash__vazio">Sem dados fictícios de categorias.</p>';
  const maior=Math.max.apply(null,cats.map(function(i){return i.valor;}))||1;
  const barras=cats.map(function(item,i){
   const x=18+i*53,h=Math.max(4,item.valor/maior*108),y=124-h;
   return '<g><title>'+escapar(item.nome)+': '+MOEDA.format(item.valor)+'</title><rect class="dash__barra" x="'+x+'" y="'+y.toFixed(1)+'" width="30" height="'+h.toFixed(1)+'" rx="4"></rect><text class="dash__rotulo" x="'+(x+15)+'" y="143">'+ROTULOS[i]+'</text></g>';
  }).join('');
  return '<svg class="dash__grafico" viewBox="0 0 340 154" role="img" aria-label="Despesas fictícias por categoria"><line class="dash__grade" x1="8" y1="16" x2="332" y2="16"></line><line class="dash__grade" x1="8" y1="70" x2="332" y2="70"></line><line class="dash__grade" x1="8" y1="124" x2="332" y2="124"></line>'+barras+'</svg>';
 }
 function render(container){
  if(!container)return false;
  const cards=[{n:'Receitas',v:DASH.receitas},{n:'Despesas',v:DASH.despesas},{n:'Saldo',v:DASH.saldo},{n:'Economia',v:DASH.economia}];
  container.innerHTML='<section class="dashboard" aria-label="Dashboard"><header class="dash__cabecalho"><h1>Dashboard</h1><p>Visão geral dos números fictícios</p></header><div class="dash__resumos">'
   +cards.map(function(i){return '<article class="dash__card"><span>'+i.n+'</span><strong>'+MOEDA.format(Number(i.v)||0)+'</strong></article>';}).join('')
   +'</div><section class="dash__categorias"><div class="dash__secao-titulo"><h2>Despesas por categoria</h2><span>Valores fictícios</span></div>'+desenharBarras()
   +'<ul class="dash__lista-categorias">'+(DASH.categorias||[]).map(function(i){return '<li><span>'+escapar(i.nome)+'</span><strong>'+MOEDA.format(i.valor)+'</strong></li>';}).join('')+'</ul></section></section>';
  return true;
 }
 window.Dashboard={render:render};
})();

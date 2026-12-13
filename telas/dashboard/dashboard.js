(function(){
 let ultimoContainer=null;
 const MOEDA=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
 function dadosDash(){return window.MotorPrincipal?window.MotorPrincipal.dashboard():((window.DADOS_FICTICIOS||{}).dashboard||{});}
 function escapar(valor){return String(valor).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
 function rotuloCurto(nome){
  const s=String(nome||'').replace(/^Fatura\s*[·•-]\s*/i,'').trim();
  return s.length>9?s.slice(0,8)+'…':s;
 }
 function desenharBarras(DASH){
  const cats=DASH.categorias||[];if(!cats.length)return '<p class="dash__vazio">Sem despesas registradas neste mês.</p>';
  const maior=Math.max.apply(null,cats.map(function(i){return i.valor;}))||1;
  const barras=cats.map(function(item,i){
   const x=18+i*53,h=Math.max(4,item.valor/maior*108),y=124-h;
   return '<g><title>'+escapar(item.nome)+': '+MOEDA.format(item.valor)+'</title><rect class="dash__barra" x="'+x+'" y="'+y.toFixed(1)+'" width="30" height="'+h.toFixed(1)+'" rx="4"></rect><text class="dash__rotulo" x="'+(x+15)+'" y="143">'+escapar(rotuloCurto(item.nome))+'</text></g>';
  }).join('');
  return '<svg class="dash__grafico" viewBox="0 0 340 154" role="img" aria-label="Maiores gastos do mês"><line class="dash__grade" x1="8" y1="16" x2="332" y2="16"></line><line class="dash__grade" x1="8" y1="70" x2="332" y2="70"></line><line class="dash__grade" x1="8" y1="124" x2="332" y2="124"></line>'+barras+'</svg>';
 }
 function render(container){
  if(!container)return false;
  ultimoContainer=container;
  const DASH=dadosDash();
  const faixa=function(v){const c=Math.round((Number(v)||0)*100);return c<-50000?'vermelho-intenso':c<0?'vermelho-claro':c===0?'amarelo-muito-claro':c<100000?'amarelo-forte':c<200000?'verde-claro':'verde-escuro';};
  const fmtNeg=function(v){const n=Number(v)||0;return n>0?'− '+MOEDA.format(n):MOEDA.format(n);};
  const fmtSaldo=function(v){const n=Number(v)||0;return (n<0?'− ':'')+MOEDA.format(Math.abs(n));};
  const cards=[
   {n:'Receitas',v:MOEDA.format(Number(DASH.receitas)||0),cls:'val--pos'},
   {n:'Despesas',v:fmtNeg(DASH.despesas),cls:'val--neg'},
   {n:'Saldo',v:fmtSaldo(DASH.saldo),cls:'band-txt--'+faixa(DASH.saldo)},
   {n:'Economia',v:MOEDA.format(Number(DASH.economia)||0),cls:'val--savings'}
  ];
  container.innerHTML='<section class="dashboard" aria-label="Dashboard"><div class="dash__resumos">'
   +cards.map(function(i){return '<article class="dash__card"><span>'+i.n+'</span><strong class="'+i.cls+'">'+i.v+'</strong></article>';}).join('')
   +'</div><section class="dash__categorias"><div class="dash__secao-titulo"><h2>Maiores gastos</h2><span>Por descrição</span></div>'+desenharBarras(DASH)
   +'<ul class="dash__lista-categorias">'+(DASH.categorias||[]).map(function(i){return '<li><span>'+escapar(i.nome)+'</span><strong class="val--neg">− '+MOEDA.format(Math.abs(Number(i.valor)||0))+'</strong></li>';}).join('')+'</ul></section></section>';
  return true;
 }
 function atualizar(){if(ultimoContainer&&ultimoContainer.querySelector('.dashboard'))render(ultimoContainer);}
 document.addEventListener('motor-principal-atualizado',atualizar);
 document.addEventListener('motor-sync-dados-carregados',atualizar);
 window.Dashboard={render:render};
})();

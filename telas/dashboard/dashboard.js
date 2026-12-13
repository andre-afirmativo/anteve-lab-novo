/* TELA: DASHBOARD — 8 seções completas no padrão V2 */
(function(){
 let ultimoContainer=null;
 const MOEDA=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
 function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
 function faixa(v){const c=Math.round((Number(v)||0)*100);return c<-50000?'vermelho-intenso':c<0?'vermelho-claro':c===0?'amarelo-muito-claro':c<100000?'amarelo-forte':c<200000?'verde-claro':'verde-escuro';}
 function fmtSinal(v,maisPos){const n=Number(v)||0;return (n<0?'− ':(maisPos&&n>0?'+ ':''))+MOEDA.format(Math.abs(n));}
 function rotuloCurto(nome){const s=String(nome||'').replace(/^Fatura\s*[·•-]\s*/i,'').trim();return s.length>9?s.slice(0,8)+'…':s;}
 function isoAtual(){return window.PeriodoApp&&typeof window.PeriodoApp.dataISO==='function'?window.PeriodoApp.dataISO():new Date().toISOString().slice(0,10);}

 function obterMes(iso){
  if(window.MotorPrincipal&&typeof window.MotorPrincipal.obterMes==='function')return window.MotorPrincipal.obterMes(iso,false);
  const p=iso.split('-').map(Number),meses=(window.DADOS_FICTICIOS&&window.DADOS_FICTICIOS.meses)||[];
  return meses.find(function(m){return m.ano===p[0]&&m.mes===p[1];})||null;
 }

 function desenharBarras(cats){
  if(!cats.length)return '<p class="dash__vazio">Sem despesas registradas neste mês.</p>';
  const maior=Math.max.apply(null,cats.map(function(i){return i.valor;}))||1;
  const barras=cats.map(function(item,i){
   const x=18+i*53,h=Math.max(4,item.valor/maior*108),y=124-h;
   return '<g><title>'+esc(item.nome)+': − '+MOEDA.format(item.valor)+'</title><rect class="dash__barra" x="'+x+'" y="'+y.toFixed(1)+'" width="30" height="'+h.toFixed(1)+'" rx="4"></rect><text class="dash__rotulo" x="'+(x+15)+'" y="143">'+esc(rotuloCurto(item.nome))+'</text></g>';
  }).join('');
  return '<svg class="dash__grafico" viewBox="0 0 340 154" role="img" aria-label="Maiores gastos do mês"><line class="dash__grade" x1="8" y1="16" x2="332" y2="16"></line><line class="dash__grade" x1="8" y1="70" x2="332" y2="70"></line><line class="dash__grade" x1="8" y1="124" x2="332" y2="124"></line>'+barras+'</svg>';
 }

 function render(container){
  if(!container)return false;
  ultimoContainer=container;
  const iso=isoAtual(),ym=iso.slice(0,7),p=ym.split('-').map(Number);
  const diasMes=new Date(p[0],p[1],0).getDate()||30;
  const ultimoDiaBR=String(diasMes).padStart(2,'0')+'/'+String(p[1]).padStart(2,'0')+'/'+p[0];
  const mes=obterMes(iso);
  const movs=(mes&&mes.movimentacoes)||[];
  const res=(mes&&mes.resumo)||{inicial:0,saldo:0,previsto:0};
  const previsto=Number(res.previsto)||0,saldoHoje=Number(res.saldo)||0,dif=previsto-saldoHoje;
  const serie=(mes&&mes.serieSaldo)||[];
  const menor=serie.reduce(function(b,x){return !b||Number(x.saldo)<Number(b.saldo)?x:b;},null);
  const menorLabel=menor?('Menor previsto · '+String(menor.data).slice(8,10)+'/'+String(menor.data).slice(5,7)):'Menor previsto';
  const menorVal=menor?Number(menor.saldo)||0:previsto;

  /* Movimentações por tipo */
  const totais={entrada:0,saida:0,diarios:0,economia:0,cartao:0};
  const porDesc={};
  movs.forEach(function(m){
   const k=window.LinhaMovimentacao?window.LinhaMovimentacao.tipo(m):(m.tipo==='entrada'?'entrada':'saida');
   const val=Number(m.valor)||0,abs=Math.abs(val);
   if(Object.prototype.hasOwnProperty.call(totais,k))totais[k]+=abs;
   if(val<0&&k!=='economia'){
    const nome=String(m.nome||'Outros').trim()||'Outros';
    porDesc[nome]=(porDesc[nome]||0)+abs;
   }
  });
  const maxTipo=Math.max(1,totais.entrada,totais.saida,totais.diarios,totais.economia,totais.cartao);
  const linhasTipos=[
   {n:'Entradas',v:'+ '+MOEDA.format(totais.entrada),val:totais.entrada,cor:'var(--positive)'},
   {n:'Saídas',v:totais.saida>0?'− '+MOEDA.format(totais.saida):MOEDA.format(0),val:totais.saida,cor:'var(--negative)'},
   {n:'Diários',v:totais.diarios>0?'− '+MOEDA.format(totais.diarios):MOEDA.format(0),val:totais.diarios,cor:'var(--daily)'},
   {n:'Economias',v:MOEDA.format(totais.economia),val:totais.economia,cor:'var(--savings)'},
   {n:'Cartão',v:totais.cartao>0?'− '+MOEDA.format(totais.cartao):MOEDA.format(0),val:totais.cartao,cor:'var(--credit-card)'}
  ];
  const topGastos=Object.keys(porDesc).map(function(n){return{nome:n,valor:porDesc[n]};}).sort(function(a,b){return b.valor-a.valor;}).slice(0,6);

  /* Recursos */
  const rec=(window.DADOS_FICTICIOS&&window.DADOS_FICTICIOS.recursos)||{};
  /* 4. Seu ritmo diário */
  const budgets=((rec.diarios&&rec.diarios.budgets)||[]).filter(function(b){return b&&b.period===ym;});
  const orcDiarios=budgets.reduce(function(s,b){return s+(Number(b.amountCents)||0)/100;},0);
  const gastoDiarios=totais.diarios;
  const dispDiarios=orcDiarios-gastoDiarios;
  const hojeReal=new Date().toISOString().slice(0,10);
  const diasRest=ym===hojeReal.slice(0,7)?Math.max(1,diasMes-Number(hojeReal.slice(8,10))+1):(ym>hojeReal.slice(0,7)?diasMes:1);
  const limDia=dispDiarios>0?dispDiarios/diasRest:0;
  const pctDiarios=orcDiarios>0?Math.min(100,gastoDiarios/orcDiarios*100):0;

  /* 5. Economia */
  const econ=rec.economia||{goalPercent:10,registros:[]};
  const pctMeta=Math.max(10,Math.min(100,Number(econ.goalPercent)||10));
  const metaEst=totais.entrada*pctMeta/100;
  const regsEcon=(econ.registros||[]).filter(function(r){return String(r.data||'').slice(0,7)===ym;});
  const depEcon=regsEcon.filter(function(r){return r.tipo!=='retirada';}).reduce(function(s,r){return s+(Number(r.valorCents)||0)/100;},0);
  const saqEcon=regsEcon.filter(function(r){return r.tipo==='retirada'&&!r.revertida;}).reduce(function(s,r){return s+(Number(r.valorCents)||0)/100;},0);
  const liqEcon=depEcon-saqEcon;
  const pctEcon=metaEst>0?Math.max(0,Math.min(100,liqEcon/metaEst*100)):0;

  /* 6. Objetivos e 7. Desafios */
  const objetivos=(rec.objetivos||[]).filter(function(o){return o&&!o.archived;}).slice(0,3);
  const desafios=(rec.desafios||[]).filter(function(d){return d&&!d.closedAt;}).slice(0,3);

  /* 8. Cashback */
  const cb=rec.cashback||{registros:[],conversoes:[]};
  const cbRegs=Array.isArray(cb.registros)?cb.registros:[];
  const cbConvs=Array.isArray(cb.conversoes)?cb.conversoes:[];
  const cbDisp=Math.max(0,(cbRegs.reduce(function(s,x){return s+(Number(x.amountCents)||0);},0)-cbConvs.filter(function(x){return !x.reversedAt;}).reduce(function(s,x){return s+(Number(x.amountCents)||0);},0))/100);
  const cbRecMes=cbRegs.filter(function(x){return String(x.date||'').slice(0,7)===ym;}).reduce(function(s,x){return s+(Number(x.amountCents)||0);},0)/100;
  const cbConvMes=cbConvs.filter(function(x){return !x.reversedAt&&String(x.date||'').slice(0,7)===ym;}).reduce(function(s,x){return s+(Number(x.amountCents)||0);},0)/100;

  container.innerHTML='<section class="dashboard" aria-label="Dashboard">'
   /* 1. Sua situação financeira */
   +'<section class="dash__secao"><h2>Sua situação financeira</h2><div class="dash__grid2">'
   +'<article class="dash__kpi"><span>Saldo previsto em '+ultimoDiaBR+'</span><strong class="band-txt--'+faixa(previsto)+'">'+fmtSinal(previsto,false)+'</strong></article>'
   +'<article class="dash__kpi"><span>Saldo de hoje</span><strong class="band-txt--'+faixa(saldoHoje)+'">'+fmtSinal(saldoHoje,false)+'</strong></article>'
   +'<article class="dash__kpi"><span>Diferença até o fim do mês</span><strong class="'+(dif>=0?'val--pos':'val--neg')+'">'+fmtSinal(dif,true)+'</strong></article>'
   +'<article class="dash__kpi"><span>'+menorLabel+'</span><strong class="band-txt--'+faixa(menorVal)+'">'+fmtSinal(menorVal,false)+'</strong></article>'
   +'</div></section>'
   /* 2. Movimentações por tipo */
   +'<section class="dash__secao"><h2>Movimentações por tipo</h2><div class="dash__tipos">'
   +linhasTipos.map(function(t){
    const w=Math.min(100,t.val/maxTipo*100).toFixed(1);
    return '<div class="dash__tipo-card"><div class="dash__tipo-topo" style="color:'+t.cor+'"><span>'+t.n+'</span><strong>'+t.v+'</strong></div><div class="dash__trilho"><span style="width:'+w+'%;background:'+t.cor+'"></span></div></div>';
   }).join('')
   +'</div></section>'
   /* 3. Maiores gastos */
   +'<section class="dash__secao"><div class="dash__secao-titulo"><h2>Maiores gastos</h2><span>Por descrição</span></div>'+desenharBarras(topGastos)
   +'<ul class="dash__lista-categorias">'+topGastos.map(function(i){return '<li><span>'+esc(i.nome)+'</span><strong class="val--neg">− '+MOEDA.format(i.valor)+'</strong></li>';}).join('')+'</ul></section>'
   /* 4. Seu ritmo diário */
   +'<section class="dash__secao"><h2>Seu ritmo diário</h2><div class="dash__grid2">'
   +'<article class="dash__kpi"><span>Disponível</span><strong class="'+(dispDiarios>=0?'val--daily':'val--neg')+'">'+fmtSinal(dispDiarios,false)+'</strong></article>'
   +'<article class="dash__kpi"><span>Limite restante/dia</span><strong class="val--daily">'+MOEDA.format(limDia)+'</strong></article></div>'
   +'<div class="dash__trilho"><span style="width:'+pctDiarios.toFixed(1)+'%;background:'+(orcDiarios>0&&gastoDiarios>orcDiarios?'var(--negative)':'var(--daily)')+'"></span></div>'
   +'<p class="dash__nota"><strong class="val--daily">'+pctDiarios.toLocaleString('pt-BR',{maximumFractionDigits:1})+'%</strong> usado · '+MOEDA.format(gastoDiarios)+' de '+MOEDA.format(orcDiarios)+'</p>'
   +'<button type="button" class="dash__link" data-dash-abrir="diarios">Abrir Diários</button></section>'
   /* 5. Economia */
   +'<section class="dash__secao"><h2>Economia</h2><div class="dash__grid2">'
   +'<article class="dash__kpi"><span>Guardado no mês</span><strong class="val--savings">'+fmtSinal(liqEcon,false)+'</strong></article>'
   +'<article class="dash__kpi"><span>Meta estimada</span><strong class="val--savings">'+MOEDA.format(metaEst)+'</strong></article></div>'
   +'<div class="dash__trilho"><span style="width:'+pctEcon.toFixed(1)+'%;background:var(--savings)"></span></div>'
   +'<p class="dash__nota"><strong class="val--savings">'+Math.round(pctEcon)+'%</strong> da meta</p>'
   +'<button type="button" class="dash__link" data-dash-abrir="economia">Abrir Economia</button></section>'
   /* 6. Objetivos */
   +'<section class="dash__secao"><h2>Objetivos</h2>'
   +(objetivos.length?'<ul class="dash__lista-mini">'+objetivos.map(function(o){return '<li><span>'+esc(o.name||o.nome||'Objetivo')+'</span><strong style="color:var(--objective)">'+MOEDA.format((Number(o.savedCents)||0)/100)+' / '+MOEDA.format((Number(o.amountCents)||0)/100)+'</strong></li>';}).join('')+'</ul>':'<p class="dash__vazio">Nenhum objetivo ativo.</p>')
   +'<button type="button" class="dash__link" data-dash-abrir="objetivos">Abrir Objetivos</button></section>'
   /* 7. Desafios */
   +'<section class="dash__secao"><h2>Desafios</h2>'
   +(desafios.length?'<ul class="dash__lista-mini">'+desafios.map(function(d){const sv=(d.slots||[]).reduce(function(s,x){return s+(Number(x.savedCents)||0);},0);return '<li><span>'+esc(d.name||'Desafio')+'</span><strong style="color:var(--challenge)">'+MOEDA.format(sv/100)+' / '+MOEDA.format((Number(d.targetCents)||0)/100)+'</strong></li>';}).join('')+'</ul>':'<p class="dash__vazio">Nenhum desafio ativo.</p>')
   +'<button type="button" class="dash__link" data-dash-abrir="desafios">Abrir Desafios</button></section>'
   /* 8. Cashback */
   +'<section class="dash__secao"><h2>Cashback</h2><div class="dash__grid2">'
   +'<article class="dash__kpi"><span>Disponível</span><strong style="color:var(--cashback)">'+MOEDA.format(cbDisp)+'</strong></article>'
   +'<article class="dash__kpi"><span>Recebido no mês</span><strong>'+MOEDA.format(cbRecMes)+'</strong></article></div>'
   +(cbConvMes>0?'<p class="dash__nota">Convertido no mês: <strong class="val--pos">'+MOEDA.format(cbConvMes)+'</strong></p>':'')
   +'<button type="button" class="dash__link" data-dash-abrir="cashback">Abrir Cashback</button></section>'
   +'</section>';

  container.onclick=function(e){
   const b=e.target.closest('[data-dash-abrir]');if(!b)return;
   const id=b.dataset.dashAbrir;
   if(id==='diarios'&&window.SubtelaDiarios)window.SubtelaDiarios.abrir();
   else if(id==='economia'&&window.SubtelaEconomia)window.SubtelaEconomia.abrir();
   else if(id==='objetivos'&&window.SubtelaObjetivos)window.SubtelaObjetivos.abrir();
   else if(id==='desafios'&&window.SubtelaDesafios)window.SubtelaDesafios.abrir();
   else if(id==='cashback'&&window.SubtelaCashback)window.SubtelaCashback.abrir();
  };
  return true;
 }
 function atualizar(){if(ultimoContainer&&ultimoContainer.querySelector('.dashboard'))render(ultimoContainer);}
 document.addEventListener('motor-principal-atualizado',atualizar);
 document.addEventListener('motor-sync-dados-carregados',atualizar);
 document.addEventListener('periodo-alterado',atualizar);
 window.Dashboard={render:render};
})();

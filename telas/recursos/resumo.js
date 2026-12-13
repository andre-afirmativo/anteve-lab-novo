/* SUBTELA: RESUMO — situação financeira, relatórios e maiores gastos por categoria. */
(function () {
  let tela=null,busca='',ordem='maior',tipo='Todos';
  const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  const filtros=[['Todos','Todos'],['Saída','saida'],['Diários','diarios'],['Cartão','cartao']];
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function cent(value){return Math.round((Number(value)||0)*100);}
  function periodo(){
    const iso=window.PeriodoApp?window.PeriodoApp.dataISO():(window.MeuMes&&window.MeuMes.dataSelecionada?window.MeuMes.dataSelecionada():new Date().toISOString().slice(0,10));
    const p=String(iso).split('-').map(Number),months=window.MotorPrincipal?window.MotorPrincipal.obterMeses():((window.DADOS_FICTICIOS&&window.DADOS_FICTICIOS.meses)||[]);
    return{iso:iso,ano:p[0],mes:p[1],registro:months.find(function(m){return m.ano===p[0]&&m.mes===p[1];})||null,
      label:new Date(p[0],p[1]-1,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'})};
  }
  function tipoLinha(item){return window.LinhaMovimentacao?window.LinhaMovimentacao.tipo(item):(item.tipo==='entrada'?'entrada':'saida');}
  function recursos(){if(window.MotorPrincipal)return window.MotorPrincipal.obterRecursos();const root=window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={});root.recursos=root.recursos||{};return root.recursos;}
  function economiaDados(){
    const r=recursos().economia||{totalGuardado:4250,goalPercent:10,rendimentoLiquido:75,aportes:[
      {id:'aporte-01',descricao:'Aporte inicial',valor:500,data:'2026-12-02'},
      {id:'aporte-02',descricao:'Reserva mensal',valor:250,data:'2026-12-08'}
    ]};
    const entries=Array.isArray(r.registros)?r.registros:(r.aportes||[]).map(function(a){return{id:a.id,descricao:a.descricao,valorCents:cent(a.valor),data:a.data,tipo:'deposito'};});
    return{root:r,entries:entries};
  }
  function cashbackDados(){
    const r=recursos().cashback||{saldo:184.90,entradas:[
      {id:'cash-01',nome:'Compra no mercado',data:'10/12/2026',valor:12.5},
      {id:'cash-02',nome:'Compra em loja parceira',data:'06/12/2026',valor:28.4},
      {id:'cash-03',nome:'Compra de combustível',data:'02/12/2026',valor:8}
    ]};
    const records=Array.isArray(r.registros)?r.registros:(r.entradas||[]).map(function(row){const m=String(row.data||'').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);return{origin:row.nome,date:m?m[3]+'-'+m[2]+'-'+m[1]:row.data,amountCents:cent(row.valor)};});
    const conversions=Array.isArray(r.conversoes)?r.conversoes:[];
    const total=records.reduce(function(sum,row){return sum+(Number(row.amountCents)||0);},0);
    if(!Array.isArray(r.registros)&&Number.isFinite(Number(r.saldo))&&total<cent(r.saldo)){
      records.push({origin:'Saldo anterior',date:'2026-11-30',amountCents:cent(r.saldo)-total});
    }
    const converted=conversions.filter(function(row){return !row.reversedAt;}).reduce(function(sum,row){return sum+(Number(row.amountCents)||0);},0);
    const balance=Array.isArray(r.registros)?Math.max(0,total-converted):Math.max(0,Number(r.saldo)||total/100);
    return{balance:Math.max(0,cent(balance/100)-converted),records:records,conversions:conversions};
  }
  function getData(){
    const p=periodo(),items=(p.registro&&p.registro.movimentacoes)||[];
    const totals={entrada:0,saida:0,diarios:0,cartao:0,economia:0},groups=Object.create(null);
    items.forEach(function(item){
      const key=tipoLinha(item),value=Number(item.valor)||0,abs=Math.abs(value);
      if(Object.prototype.hasOwnProperty.call(totals,key))totals[key]+=abs;
      if(value<0&&(tipo==='Todos'||key===tipo)){
        const name=String(item.categoria||'Sem categoria');
        const row=groups[name]||(groups[name]={name:name,value:0,type:key,mixed:false});
        row.value+=abs;if(row.type!==key)row.mixed=true;
      }
    });
    const r=p.registro&&p.registro.resumo||{inicial:0,saldo:0,previsto:0};
    const points=p.registro&&p.registro.serieSaldo||[];
    const lowest=points.reduce(function(best,row){return !best||Number(row.saldo)<Number(best.saldo)?row:best;},null);
    const daily=recursos().diarios||{limite:180};
    const limit=Math.max(0,Number(daily.limite)||180);
    const spentToday=items.filter(function(item){return item.data===p.iso&&tipoLinha(item)==='diarios';}).reduce(function(s,item){return s+Math.abs(Number(item.valor)||0);},0);
    const spentMonth=items.filter(function(item){return tipoLinha(item)==='diarios'&&Number(item.valor)<0;}).reduce(function(s,item){return s+Math.abs(Number(item.valor)||0);},0);
    const econ=economiaDados(),periodRecords=econ.entries.filter(function(row){return String(row.data||'').slice(0,7)===p.iso.slice(0,7);});
    const deposits=periodRecords.filter(function(row){return row.tipo!=='retirada';}).reduce(function(s,row){return s+(Number(row.valorCents)||0);},0);
    const withdrawals=periodRecords.filter(function(row){return row.tipo==='retirada'&&!row.revertida;}).reduce(function(s,row){return s+(Number(row.valorCents)||0);},0);
    const net=deposits-withdrawals;
    const inflows=items.filter(function(item){return Number(item.valor)>0&&tipoLinha(item)==='entrada';}).reduce(function(s,item){return s+cent(item.valor);},0);
    const percent=Math.max(0,Math.min(100,Number(econ.root.goalPercent)||10));
    const savingsGoal=Math.round(inflows*percent/100);
    const cash=cashbackDados(),monthlyCash=cash.records.filter(function(row){return String(row.date||'').slice(0,7)===p.iso.slice(0,7);}).reduce(function(s,row){return s+(Number(row.amountCents)||0);},0);
    const cashConverted=cash.conversions.filter(function(row){return !row.reversedAt&&String(row.date||'').slice(0,7)===p.iso.slice(0,7);}).reduce(function(s,row){return s+(Number(row.amountCents)||0);},0);
    const objectives=(recursos().objetivos||[]).filter(function(row){return !row.archived;}).slice(0,3);
    const challenges=(recursos().desafios||[]).filter(function(row){return !row.closedAt;}).slice(0,3);
    return{period:p,items:items,totals:totals,categories:Object.keys(groups).map(function(key){return groups[key];}),
      opening:Number(r.inicial)||0,current:Number(r.saldo)||0,forecast:Number(r.previsto)||0,lowest:lowest,
      daily:{limit:limit,spentToday:spentToday,available:limit-spentToday,spentMonth:spentMonth},
      economy:{saved:Number(econ.root.totalGuardado)||0,yield:Number(econ.root.rendimentoLiquido)||0,net:net,goal:savingsGoal,percent:percent},
      cashback:{balance:cash.balance,received:monthlyCash,converted:cashConverted},objectives:objectives,challenges:challenges};
  }
  function renderProgress(value,max){const pct=max>0?Math.max(0,Math.min(100,value/max*100)):0;return '<div class="rf__ranking-trilho"><span style="width:'+pct.toFixed(1)+'%"></span></div>';}
  function render(){
    if(!tela)return;
    const d=getData(),inflows=d.totals.entrada,outflows=d.totals.saida+d.totals.diarios+d.totals.cartao+d.totals.economia;
    const rows=d.categories.filter(function(row){return !busca||row.name.toLocaleLowerCase('pt-BR').includes(busca.toLocaleLowerCase('pt-BR'));});
    if(ordem==='menor')rows.sort(function(a,b){return a.value-b.value||a.name.localeCompare(b.name,'pt-BR');});
    else if(ordem==='nome')rows.sort(function(a,b){return a.name.localeCompare(b.name,'pt-BR');});
    else rows.sort(function(a,b){return b.value-a.value||a.name.localeCompare(b.name,'pt-BR');});
    const categoryTotal=rows.reduce(function(s,row){return s+row.value;},0),maxCategory=Math.max(1,...rows.map(function(row){return row.value;}));
    const movementTypes=[['Entradas','entrada',d.totals.entrada],['Saídas','saida',d.totals.saida],['Diários','diarios',d.totals.diarios],['Economias','economia',d.totals.economia],['Cartão','cartao',d.totals.cartao]];
    const objectiveHTML=d.objectives.length?'<ul class="rf__lista">'+d.objectives.map(function(row){const pct=row.amountCents>0?Math.min(100,(Number(row.savedCents)||0)/row.amountCents*100):0;return '<li><span><strong>'+esc(row.name||row.nome||'Objetivo')+'</strong><small>'+Math.round(pct)+'% concluído</small></span><b>'+moeda.format((Number(row.savedCents)||0)/100)+' / '+moeda.format((Number(row.amountCents)||0)/100)+'</b></li>';}).join('')+'</ul>':'<p class="rf__vazio">Nenhum objetivo ativo.</p>';
    const challengeHTML=d.challenges.length?'<ul class="rf__lista">'+d.challenges.map(function(row){const saved=(row.slots||[]).reduce(function(s,slot){return s+(Number(slot.savedCents)||0);},0),target=Number(row.targetCents)||0,pct=target>0?Math.min(100,saved/target*100):0;return '<li><span><strong>'+esc(row.name||'Desafio')+'</strong><small>'+Math.round(pct)+'% concluído</small></span><b>'+moeda.format(saved/100)+' / '+moeda.format(target/100)+'</b></li>';}).join('')+'</ul>':'<p class="rf__vazio">Nenhum desafio ativo.</p>';
    const variance=d.forecast-d.current,periodLabel=esc(d.period.label);
    tela.corpo.innerHTML='<section class="rf"><p class="rf__apoio">Visão consolidada fictícia de '+periodLabel+'.</p>'
      +'<section class="rf__card"><h3 class="rf__titulo-secao">Sua situação financeira</h3><div class="rf__resumo rf__resumo--consultas">'
      +'<div><span>Saldo previsto</span><strong>'+moeda.format(d.forecast)+'</strong></div><div><span>Saldo atual</span><strong>'+moeda.format(d.current)+'</strong></div>'
      +'<div><span>Diferença até o fim do mês</span><strong>'+ (variance>0?'+ ':'')+moeda.format(variance)+'</strong></div>'
      +'<div><span>Menor saldo previsto</span><strong>'+(d.lowest?moeda.format(Number(d.lowest.saldo)||0):'—')+'</strong><small>'+(d.lowest?esc(window.CampoData.dataBR(d.lowest.data)):'Sem série')+'</small></div></div></section>'
      +'<section class="rf__card"><h3 class="rf__titulo-secao">Movimentações por tipo</h3><ul class="rf__lista">'+movementTypes.map(function(row){const pct=inflows+outflows?Math.min(100,row[2]/(inflows+outflows)*100):0;return '<li><span><strong>'+row[0]+'</strong><small>'+pct.toLocaleString('pt-BR',{maximumFractionDigits:1})+'% do volume</small></span><b>'+moeda.format(row[2])+'</b></li>';}).join('')+'</ul></section>'
      +'<section class="rf__card"><h3 class="rf__titulo-secao">Maiores gastos por categoria</h3><p class="rf__nota">Categorias com maior volume de despesas no período.</p>'
      +'<label class="rf__busca">Pesquisar categoria<input type="text" data-ranking-busca value="'+esc(busca)+'" placeholder="Pesquisar categoria"></label>'
      +'<div class="rf__filtros rf__filtros--ranking" aria-label="Filtrar tipo">'+filtros.map(function(row){return '<button type="button" data-ranking-tipo="'+row[1]+'" aria-pressed="'+(tipo===row[1])+'" class="'+(tipo===row[1]?'rf__filtro--ativo':'')+'">'+row[0]+'</button>';}).join('')+'</div>'
      +'<label class="rf__busca">Ordenar<select data-ranking-ordem><option value="maior" '+(ordem==='maior'?'selected':'')+'>Maior valor</option><option value="menor" '+(ordem==='menor'?'selected':'')+'>Menor valor</option><option value="nome" '+(ordem==='nome'?'selected':'')+'>A–Z</option></select></label>'
      +'<p class="rf__nota">'+rows.length+' '+(rows.length===1?'categoria':'categorias')+' · Total '+moeda.format(categoryTotal)+'</p>'
      +(rows.length?'<ol class="rf__ranking">'+rows.map(function(row,index){return '<li><div class="rf__ranking-topo"><span><strong>'+String(index+1).padStart(2,'0')+'. '+esc(row.name)+'</strong><small>'+(row.mixed?'Tipos combinados':({saida:'Saída',diarios:'Diários',cartao:'Cartão',economia:'Economias'}[row.type]||'Saída'))+'</small></span><b>'+moeda.format(row.value)+'</b></div>'+renderProgress(row.value,maxCategory)+'</li>';}).join('')+'</ol>':'<p class="rf__vazio">Nenhum gasto encontrado neste filtro.</p>')+'</section>'
      +'<section class="rf__card"><h3 class="rf__titulo-secao">Seu ritmo diário</h3><div class="rf__resumo rf__resumo--consultas">'
      +'<div><span>Disponível hoje</span><strong>'+moeda.format(d.daily.available)+'</strong></div><div><span>Limite diário</span><strong>'+moeda.format(d.daily.limit)+'</strong></div>'
      +'<div><span>Gastos hoje</span><strong>'+moeda.format(d.daily.spentToday)+'</strong></div><div><span>Gastos no mês</span><strong>'+moeda.format(d.daily.spentMonth)+'</strong></div></div>'
      +'<p class="rf__nota">Utilização do limite diário: '+(d.daily.limit>0?Math.max(0,d.daily.spentToday/d.daily.limit*100).toLocaleString('pt-BR',{maximumFractionDigits:1}):'0')+'%</p>'
      +renderProgress(Math.max(0,d.daily.spentToday),Math.max(1,d.daily.limit))+'</section>'
      +'<section class="rf__card"><h3 class="rf__titulo-secao">Economia</h3><div class="rf__resumo rf__resumo--consultas">'
      +'<div><span>Guardado no mês</span><strong>'+moeda.format(d.economy.net/100)+'</strong></div><div><span>Meta estimada</span><strong>'+moeda.format(d.economy.goal/100)+'</strong></div>'
      +'<div><span>Saldo acumulado</span><strong>'+moeda.format(d.economy.saved)+'</strong></div><div><span>Rendimento líquido acumulado</span><strong>'+moeda.format(d.economy.yield)+'</strong></div></div>'
      +'<p class="rf__nota">Meta mensal calculada com '+d.economy.percent+'% das entradas.</p>'+renderProgress(Math.max(0,d.economy.net),Math.max(1,d.economy.goal))+'</section>'
      +'<section class="rf__card"><h3 class="rf__titulo-secao">Objetivos</h3>'+objectiveHTML+'</section>'
      +'<section class="rf__card"><h3 class="rf__titulo-secao">Desafios</h3>'+challengeHTML+'</section>'
      +'<section class="rf__card"><h3 class="rf__titulo-secao">Cashback</h3><div class="rf__resumo rf__resumo--consultas">'
      +'<div><span>Disponível</span><strong>'+moeda.format(d.cashback.balance/100)+'</strong></div><div><span>Recebido no mês</span><strong>'+moeda.format(d.cashback.received/100)+'</strong></div>'
      +'</div>'+(d.cashback.converted?'<p class="rf__nota">Convertido no mês: '+moeda.format(d.cashback.converted/100)+'</p>':'')+'</section></section>';
  }
  function clicar(evento){const f=evento.target.closest('[data-ranking-tipo]');if(f){tipo=f.getAttribute('data-ranking-tipo');render();}}
  function alterar(evento){
    if(evento.target.matches('[data-ranking-busca]')){busca=evento.target.value;const pos=busca.length;render();const input=tela.corpo.querySelector('[data-ranking-busca]');if(input){input.focus();input.setSelectionRange(pos,pos);}}
    if(evento.target.matches('[data-ranking-ordem]')){ordem=evento.target.value;render();}
  }
  function abrir(){tela=window.TelaInterna.abrir('Resumo','resumo');if(!tela)return;tela.el.addEventListener('click',clicar);tela.el.addEventListener('input',alterar);tela.el.addEventListener('change',alterar);busca='';ordem='maior';tipo='Todos';render();}
  document.addEventListener('periodo-alterado',function(){if(window.TelaInterna&&window.TelaInterna.estaAtiva('resumo'))render();});
  document.addEventListener('movimentacoes-atualizadas',function(){if(window.TelaInterna&&window.TelaInterna.estaAtiva('resumo'))render();});
  window.SubtelaResumo={abrir:abrir};
})();
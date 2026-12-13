/* PEÇA: ALERTAS FINANCEIROS — calculados a partir de DADOS_FICTICIOS e do motor carregado. */
(function(){
'use strict';
const READ_KEY='anteve-lab-alertas-lidos-v1';
const DEFAULT_PREFS=[true,true,true,true,true,false];
const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
let tela=null,rows=[];
function esc(value){return String(value==null?'':value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function hojeISO(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function addDays(iso,days){const p=iso.split('-').map(Number),d=new Date(p[0],p[1]-1,p[2]);d.setDate(d.getDate()+days);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function endOfMonth(iso){const p=iso.split('-').map(Number);return new Date(p[0],p[1],0).getDate();}
function dataBR(iso){const p=iso.split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:iso;}
function monthData(root,today){const p=today.split('-').map(Number);return (root.meses||[]).find(m=>Number(m.ano)===p[0]&&Number(m.mes)===p[1])||null;}
function prefs(){try{const value=JSON.parse(localStorage.getItem('anteve-lab-demo-notifications-v1')||'null');if(Array.isArray(value))return DEFAULT_PREFS.map((_,i)=>value[i]!==false);}catch(_){}return DEFAULT_PREFS.slice();}
function readState(){try{const value=JSON.parse(localStorage.getItem(READ_KEY)||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{};}catch(_){return {};}}
function saveState(value){try{localStorage.setItem(READ_KEY,JSON.stringify(value));}catch(_){}}
function collect(){
 const root=window.DADOS_FICTICIOS||{},today=hojeISO(),month=monthData(root,today),settings=prefs(),state=readState(),list=[];
 if(month&&settings[1]){
  const summary=month.resumo||{},series=(Array.isArray(month.serieSaldo)?month.serieSaldo:[]).filter(x=>x&&/^\d{4}-\d{2}-\d{2}$/.test(x.data)&&Number.isFinite(Number(x.saldo))).slice().sort((a,b)=>a.data.localeCompare(b.data));
  let current=Number(summary.saldo);
  if(!Number.isFinite(current)){const past=series.filter(x=>x.data<=today);current=past.length?Number(past[past.length-1].saldo):Number(summary.inicial)||0;}
  if(current<0)list.push({id:'saldo-atual:'+today,kind:'negative',nome:'Saldo atual negativo',valor:current,data:today});
  const first=series.find(x=>x.data>today&&Number(x.saldo)<0);
  if(first)list.push({id:'saldo-primeiro:'+first.data,kind:'negative',nome:'Primeiro saldo negativo',valor:Number(first.saldo),data:first.data});
  const closing=Number(summary.previsto),closingDate=today.slice(0,7)+'-'+String(endOfMonth(today)).padStart(2,'0');
  if(Number.isFinite(closing)&&closing<0&&closingDate!==today&&closingDate!==first?.data)list.push({id:'saldo-fechamento:'+closingDate,kind:'negative',nome:'Previsão de fechamento',valor:closing,data:closingDate});
 }
 if(settings[0]||settings[2]){
  const limit=addDays(today,3),seen=new Set();
  (root.meses||[]).forEach(m=>(Array.isArray(m.movimentacoes)?m.movimentacoes:[]).forEach(item=>{
   const date=String(item.data||'');if(date<today||date>limit||Number(item.valor)>=0||!Number.isFinite(Number(item.valor)))return;
   const kind=item.tipoLancamento==='cartao'?'Cartão':item.tipoLancamento==='diarios'?'Diários':item.tipoLancamento==='economia'?'Economias':'Saída';
   if(kind==='Economias'||kind==='Cartão'&&!settings[2]||kind!=='Cartão'&&!settings[0])return;
   const id='compromisso:'+String(item.id||item.nome||'mov')+':'+date+':'+kind;
   if(seen.has(id))return;seen.add(id);
   list.push({id:id,kind:'commitment',nome:String(item.nome||item.descricao||kind),valor:Number(item.valor),data:date,tipo:kind});
  }));
 }
 if(settings[3]&&root.recursos&&root.recursos.diarios){
  const diario=root.recursos.diarios,limite=Number(diario.limiteCents!==undefined?diario.limiteCents/100:diario.limite);
  const dayRows=(month&&month.movimentacoes||[]).filter(x=>x&&x.data&&x.data.slice(0,7)===today.slice(0,7)&&x.tipoLancamento==='diarios'&&Number(x.valor)<0);
  const spent=dayRows.reduce((sum,x)=>sum+Math.abs(Number(x.valor)||0),0);
  if(limite>0&&spent/limite>=.8)list.push({id:'diarios-limite:'+today.slice(0,7),kind:'budget',nome:'Diários perto do limite',valor:-(limite-spent),data:today});
 }
 return list.map(item=>{const fingerprint=JSON.stringify([item.id,item.data,item.valor,item.nome,item.kind]);return Object.assign({},item,{fingerprint:fingerprint,lido:state[fingerprint]===true});}).sort((a,b)=>a.data.localeCompare(b.data)||a.kind.localeCompare(b.kind));
}
function atualizarContador(){
 const settings=prefs(),unread=settings[4]?rows.filter(x=>!x.lido).length:0;
 if(window.DADOS_FICTICIOS&&typeof window.DADOS_FICTICIOS==='object')window.DADOS_FICTICIOS.alertasNaoLidos=unread;
 document.dispatchEvent(new CustomEvent('alertas-atualizados'));
}
function card(item,withDate){
 return '<button type="button" class="al__card'+(item.lido?' al__card--lido':'')+'" data-al-id="'+esc(item.fingerprint)+'"><span class="al__ponto"></span><span class="al__nome">'+esc(item.nome)+'</span><span class="al__valor-neg">'+moeda.format(item.valor)+'</span>'+(withDate?'<span class="al__data">'+dataBR(item.data)+'</span>':'')+'</button>';
}
function render(){
 if(!tela)return;
 rows=collect();
 const balance=rows.filter(x=>x.kind==='negative'||x.kind==='budget');
 const upcoming=new Map();
 rows.filter(x=>x.kind==='commitment').forEach(x=>{const group=upcoming.get(x.data)||[];group.push(x);upcoming.set(x.data,group);});
 const days=[...upcoming].map(([date,items])=>'<div class="al__dia">'+dataBR(date)+(date===hojeISO()?' (hoje)':'')+' · <span class="al__valor-neg">'+moeda.format(items.reduce((sum,x)=>sum+x.valor,0))+'</span></div>'+items.map(x=>card(x,false)).join('')).join('');
 tela.corpo.innerHTML='<div class="al__topo"><span class="al__titulo">Avisos ativos</span></div>'+
 '<div class="al__acoes"><button type="button" class="btn btn--secondary" data-al="marcar">Marcar lidos</button><button type="button" class="btn btn--secondary" data-al="configurar">Configurar</button></div>'+
 (balance.length?'<div class="al__grupo"><div class="al__grupo-titulo">Atenção no saldo</div>'+balance.map(x=>card(x,true)).join('')+'</div>':'')+
 '<div class="al__secao">Próximos 3 dias</div><div class="al__legenda"><span><i class="al__ponto"></i> Não lido</span><span><i class="al__ponto al__ponto--vazio"></i> Lido</span></div>'+
 (days||'<p class="al__vazio">Nenhum compromisso previsto nos próximos 3 dias.</p>')+
 (rows.length?'<button type="button" class="al__link" data-al="mes">Ver mês completo em Atividades →</button>':'<p class="al__vazio">Nenhum alerta financeiro ativo.</p>');
 atualizarContador();
}
function sincronizar(){rows=collect();atualizarContador();if(tela&&tela.el.classList.contains('tc--aberta'))render();}
function navigate(fn){if(window.MapaApp&&typeof window.MapaApp.fecharCamadas==='function')window.MapaApp.fecharCamadas();else if(window.TelaCheia&&window.TelaCheia.fecharTodas)window.TelaCheia.fecharTodas();fn&&fn();}
function iniciar(){
 if(tela)return;
 if(!window.TelaCheia||typeof window.TelaCheia.criar!=='function')return;
 tela=window.TelaCheia.criar('alertas','Alertas');tela.el.classList.add('tc--alertas-sem-barra');tela.aoAbrir=render;
 tela.corpo.addEventListener('click',event=>{
  const selected=event.target.closest('[data-al-id]');
  if(selected){const item=rows.find(x=>x.fingerprint===selected.dataset.alId);if(item){const state=readState();state[item.fingerprint]=!item.lido;saveState(state);render();}return;}
  const button=event.target.closest('[data-al]');if(!button)return;
  if(button.dataset.al==='marcar'){const state=readState();rows.forEach(x=>state[x.fingerprint]=true);saveState(state);render();return;}
  if(button.dataset.al==='configurar'){navigate(()=>{if(window.MenuLateralTelas)window.MenuLateralTelas.abrir('notificacoes');});return;}
  if(button.dataset.al==='mes'){navigate(()=>{if(window.SubtelaAtividades)window.SubtelaAtividades.abrir();});}
 });
 sincronizar();
}
function abrir(){iniciar();if(tela)tela.abrir();}
function fechar(){if(tela)tela.fechar();}
function alternar(){iniciar();if(tela){if(tela.el.classList.contains('tc--aberta'))tela.fechar();else tela.abrir();}}
['motor-principal-atualizado','movimentacoes-atualizadas','motor-contas-atualizado','alertas-preferencias-alteradas','periodo-alterado'].forEach(name=>document.addEventListener(name,sincronizar));
window.addEventListener('storage',event=>{if(!event.key||event.key===READ_KEY||event.key==='anteve-lab-demo-notifications-v1')sincronizar();});
document.addEventListener('alertas-atualizados',()=>{if(window.TelaCheia)window.TelaCheia.atualizarBadges();});
window.AlertasFinanceiros={iniciar,abrir,fechar,alternar,atualizar:sincronizar};
})();

/* MOTOR DE CONTA E SINCRONIZAÇÃO — /api/v49/ */
(function(){
'use strict';
const API='/api/v49/',APP='novo-app-do-andre-laboratorio',DEMO='anteve-lab-motor-sync-v1',USER='anteve-lab-conta-v5:',GOOGLE='anteve-lab-google-attempt-v1';
const REAL=!!(window.location&&/\.workers\.dev$/i.test(window.location.hostname)),WAIT=2000,RES=['financial-accounts-v1','fixed-income-v1','investments-v1','shopping-list-v1','juntar-v1','objectives-history-v1','objective-steps-v1'];
let timer=null,state='ocioso',pending=false,error='',savedAt=null,user=null,ledger=null,resources={},pendingNotes={},revision=0,generation=0,ready=false,saving=false,baseHash='',viewHash='',baseLedgerHash='',conflict=null;
const clone=v=>JSON.parse(JSON.stringify(v));
function appData(){return window.DADOS_FICTICIOS;}

function atualizarInPlace(destino,origem){
 if(!destino||typeof destino!=='object'||Array.isArray(destino))return clone(origem);
 Object.keys(destino).forEach(key=>{if(!Object.prototype.hasOwnProperty.call(origem,key))delete destino[key];});
 Object.keys(origem).forEach(key=>{const atual=destino[key],novo=origem[key];if(atual&&novo&&typeof atual==='object'&&typeof novo==='object'&&!Array.isArray(atual)&&!Array.isArray(novo))atualizarInPlace(atual,novo);else destino[key]=clone(novo);});
 return destino;
}
function canonical(v){if(v===null||typeof v!=='object')return JSON.stringify(v);if(Array.isArray(v))return '['+v.map(canonical).join(',')+']';return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';}
async function hash(v){if(!window.crypto||!window.crypto.subtle)throw Error('Criptografia segura indisponível neste navegador.');const r=await window.crypto.subtle.digest('SHA-256',new TextEncoder().encode(typeof v==='string'?v:canonical(v)));return Array.from(new Uint8Array(r),b=>b.toString(16).padStart(2,'0')).join('');}
function notify(s){state=s;document.dispatchEvent(new CustomEvent('motor-sync-estado',{detail:{estado:state,pendente:pending,erro:error,ultimaGravacao:savedAt}}));}
function fail(e,fallback){const c=Number(e&&e.status),m=String(e&&e.message||''),l=m.toLowerCase();if(navigator.onLine===false||e instanceof TypeError||/failed to fetch|networkerror|load failed/.test(l))return 'Sem conexão com a internet. Verifique sua conexão e tente novamente.';if(c===401)return 'E-mail ou senha não conferem. Verifique seus dados.';if(c===403)return 'Acesso não autorizado. Entre novamente.';if(c===404)return 'O serviço de contas não foi encontrado. Tente novamente.';if(c===409)return 'Os dados foram alterados em outro aparelho. Seus dados locais foram preservados.';if(c===429)return 'Muitas tentativas. Aguarde um pouco e tente novamente.';if(c>=500)return 'O serviço está temporariamente indisponível.';return fallback||m||'Não foi possível concluir. Tente novamente.';}
function uidOk(v){return typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);}
async function api(path,method,body,query){
 if(!['session','login','register','reset-request','logout','sync','notes'].includes(path))throw Error('Rota inválida.');
 const q=query?'?'+Object.keys(query).map(k=>encodeURIComponent(k)+'='+encodeURIComponent(query[k])).join('&'):'';
 const init={method:method||'GET',credentials:'include',cache:'no-store',redirect:'error'};
 if(body!==undefined){init.headers={'content-type':'application/json'};init.body=JSON.stringify(body);}
 if(window.AbortSignal&&window.AbortSignal.timeout)init.signal=window.AbortSignal.timeout(12000);
 const r=await window.fetch(API+path+q,init);if(!/^application\/json(?:;|$)/i.test(r.headers.get('content-type')||''))throw Object.assign(Error('Resposta inválida do serviço de contas.'),{status:r.status});
 const data=await r.json();if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Formato de resposta inesperado.');
 if(!r.ok)throw Object.assign(Error(data.error||'Erro no serviço de contas.'),{status:r.status,code:data.code});return data;
}
function sessionOk(s){if(!s||!uidOk(s.uid)||s.authenticated!==true)throw Error('Sessão não confirmada.');return s;}
function emptyLedger(){return {records:[],cards:[],purchases:[],budgets:[],trash:[]};}
function emptyResources(){const out={};RES.forEach(k=>{out[k]={schema:1,revision:0,items:[]};});return out;}
function emptyRoot(name){return {usuario:{nome:name||'Usuário'},alertasNaoLidos:0,previsoesMensais:[],dashboard:{receitas:0,despesas:0,saldo:0,economia:0,categorias:[]},meses:[],lixeira:[],historicoAtividades:[],recursos:{contas:[],cartoes:[],diarios:{limite:0,budgets:[]},economia:{totalGuardado:0,metaMensal:0,realizadoMes:0,aportes:[],registros:[],saques:[]},cashback:{saldo:0,registros:[],conversoes:[],migrado:true},desafios:[],objetivos:[],listaCompras:[]}};}
function cacheKey(uid){return USER+uid;}
function readCache(uid){try{const x=JSON.parse(localStorage.getItem(cacheKey(uid))||'null');return x&&x.v===1&&x.uid===uid&&x.ledger&&x.resources&&Number.isSafeInteger(x.revision)&&Number.isSafeInteger(x.generation)?x:null;}catch(_){return null;}}
function writeCache(){if(!user||!ledger)return false;try{localStorage.setItem(cacheKey(user.uid),JSON.stringify({v:1,uid:user.uid,ledger:ledger,resources:resources,revision:revision,generation:generation,baseHash:baseHash,viewHash:viewHash}));savedAt=new Date().toISOString();return true;}catch(_){error='Não foi possível atualizar o cache local.';return false;}}
async function parseBackup(raw){
 if(typeof raw!=='string'||new TextEncoder().encode(raw).length>10485760)throw Error('Cópia oficial inválida ou muito grande.');
 let x;try{x=JSON.parse(raw);}catch(_){throw Error('Cópia oficial danificada.');}
 const data=(x&&x.data&&typeof x.data==='object')?x.data:x;
 if(!data||typeof data!=='object')throw Error('Estrutura financeira oficial incompatível.');
 if(!Array.isArray(data.records))data.records=[];
 data.records=data.records.filter(r=>{
  if(!r||typeof r!=='object')return false;
  const id=String(r.id||''),desc=String(r.description||'');
  if(id.startsWith('["fatura",')||id.startsWith('["registro",'))return false;
  if(r.type==='Saída'&&/^Fatura\s*[·•-]\s*/i.test(desc))return false;
  return true;
 });
 if(!Array.isArray(data.cards))data.cards=[];
 if(!Array.isArray(data.purchases))data.purchases=[];
 return clone(data);
}
async function makeBackup(data){
 const v13=data.trash!==undefined||data.activityLog!==undefined||data.v13Meta!==undefined||data.bankAccounts!==undefined||data.savingsAccountLinks!==undefined||data.savingsYields!==undefined||(data.records||[]).some(r=>r.symbol!==undefined||r.budgetId!==undefined)||(data.cards||[]).some(c=>c.color!==undefined);
 const body={application:APP,kind:'full-backup',formatVersion:v13?6:(data.budgets!==undefined?2:1),createdAt:new Date().toISOString(),data:data};
 return JSON.stringify(Object.assign({},body,{checksum:{algorithm:'SHA-256',value:await hash(body)}}));
}
const labColor=c=>c==='grafite'||c==='preto'?'cinza':c||'cinza',apiColor=(c,o)=>c==='cinza'?(o&&o.color||'grafite'):c;
const fixKind=v=>({'Prefixado':'fixed','Pós-fixado CDI':'cdi','Tesouro Selic':'selic','Poupança':'savings','LCI / LCA':'lci-lca','IPCA+':'ipca'})[v]||(['fixed','cdi','selic','savings','lci-lca','ipca'].includes(v)?v:'cdi');
const fixLabel=v=>({fixed:'Prefixado',cdi:'Pós-fixado CDI',selic:'Tesouro Selic',savings:'Poupança','lci-lca':'LCI / LCA',ipca:'IPCA+'})[v]||'Pós-fixado CDI';
const varClass=v=>({STOCK:'acao',FII:'fii',ETF:'etf',BDR:'bdr'})[v]||'acao',apiClass=v=>({acao:'STOCK',fii:'FII',etf:'ETF',bdr:'BDR'})[v]||'STOCK';
function mapResources(src){
 const a=src[RES[0]]||{items:[]},f=src[RES[1]]||{items:[]},v=src[RES[2]]||{items:[]};
 const accounts=(a.items||[]).map(x=>({id:x.id,nome:x.name,tipo:({bank:'banco',wallet:'carteira',building:'banco',cash:'carteira','piggy-bank':'reserva'})[x.icon]||'banco',cor:labColor(x.color),tonalidade:50,arquivada:!!x.archived,rendaFixa:[],rendaVariavel:[],extrato:Array.isArray(x.extrato)?clone(x.extrato):[],_v2:clone(x)})),byId=new Map(accounts.map(x=>[x.id,x]));
 (f.items||[]).forEach(x=>{const a=byId.get(x.accountId);if(a)a.rendaFixa.push({id:x.id,nome:x.name,emissor:x.issuer,modalidade:fixLabel(x.kind),valor:x.principalCents/100,data:x.since,taxa:x.rate===undefined?'100':String(x.rate),vencimento:x.maturityDate||'',_v2:clone(x)});});
 (v.items||[]).forEach(x=>{const a=byId.get(x.accountId);if(!a)return;let invested=0,quantity=0,realized=0;(x.operations||[]).forEach(o=>{const gross=(o.quantityMilli||0)*(o.priceCents||0)/1000;if(o.side==='buy'){invested+=gross+(o.feesCents||0);quantity+=o.quantityMilli||0;}else{quantity-=o.quantityMilli||0;realized+=gross-(o.feesCents||0);}});let qFinal=quantity/1000,pmFinal=quantity>0?Math.round(invested*1000/quantity):0;if(qFinal<=0&&Array.isArray(a.extrato)&&a.extrato.length){const tkUp=String(x.ticker||'').toUpperCase();let eq=0,ec=0;a.extrato.forEach(ev=>{if(!ev||String(ev.ticker||'').toUpperCase()!==tkUp)return;const qv=Number(ev.qtd)||0,vc=Number(ev.valorCents)||0;if(ev.tipo==='compra_rv'&&qv>0){eq+=qv;ec+=vc;}else if(ev.tipo==='venda_rv'&&qv>0){if(eq>0)ec=Math.round(ec*Math.max(0,eq-qv)/eq);eq=Math.max(0,eq-qv);}});if(eq>0){qFinal=Number(eq.toFixed(6));pmFinal=Math.round(ec/eq);}}const cotAt=x.manualQuoteCents>0?(Number(x.manualQuoteCents)/100):0;const current=cotAt>0&&qFinal>0?Number((qFinal*cotAt).toFixed(2)):0;const invFinal=qFinal>0&&pmFinal>0?(qFinal*pmFinal/100):(invested/100);a.rendaVariavel.push({id:x.id,ticker:x.ticker,nome:x.name,classe:varClass(x.kind),classeNome:({STOCK:'Ação',FII:'Fundo imobiliário (FII)',ETF:'ETF',BDR:'BDR'})[x.kind]||x.kind,quantidade:qFinal,precoMedioCents:pmFinal,cotacaoAtual:cotAt||undefined,valorInvestido:invFinal,valorAtual:current,resultadoAberto:current?current-invFinal:0,resultadoRealizado:realized/100,irEstimado:0,_v2:clone(x)});});
 accounts.forEach(a=>{if(!Array.isArray(a.extrato)||!a.extrato.length)return;const porTk={};a.extrato.forEach(ev=>{if(!ev||!ev.ticker)return;const tk=String(ev.ticker).trim().toUpperCase();const qv=Number(ev.qtd)||0,vc=Number(ev.valorCents)||0;if(!porTk[tk])porTk[tk]={q:0,c:0};if(ev.tipo==='compra_rv'&&qv>0){porTk[tk].q+=qv;porTk[tk].c+=vc;}else if(ev.tipo==='venda_rv'&&qv>0){if(porTk[tk].q>0)porTk[tk].c=Math.round(porTk[tk].c*Math.max(0,porTk[tk].q-qv)/porTk[tk].q);porTk[tk].q=Math.max(0,porTk[tk].q-qv);}});Object.keys(porTk).forEach(tk=>{const st=porTk[tk];if(st.q<=0)return;const existe=a.rendaVariavel.some(x=>String(x.ticker||'').toUpperCase()===tk);if(!existe){const pm=Math.round(st.c/st.q);a.rendaVariavel.push({id:'rv-'+tk.toLowerCase()+'-'+Date.now(),ticker:tk,nome:tk,classe:'etf',classeNome:'ETF',quantidade:Number(st.q.toFixed(6)),precoMedioCents:pm,valorInvestido:st.c/100,valorAtual:0,resultadoAberto:0,resultadoRealizado:0,irEstimado:0});}});});
 return accounts;
}
function applyData(l,r,s){
 const root=emptyRoot([s.firstName,s.lastName].filter(Boolean).join(' ')||'Usuário');
 const nowIso=new Date().toISOString().slice(0,10),ym=nowIso.slice(0,7);
 root.recursos.cartoes=(l.cards||[]).map(c=>({id:c.id,name:c.name,closingDay:c.closingDay,dueDay:c.dueDay,limitCents:c.limitCents,color:c.color||'grafite',tone:0,history:clone(c.history||[]),purchases:(l.purchases||[]).filter(p=>p.cardId===c.id).map(p=>({id:p.id,description:p.description,date:p.date,amountCents:p.amountCents,installments:p.installments||1,installmentMode:p.amountMode==='parcela'?'per-installment':'total',symbol:p.symbol,series:p.series?clone(p.series):undefined,structure:p.structure?clone(p.structure):undefined,allocation:p.allocation?clone(p.allocation):undefined,_v2:clone(p)}))}));
 root.recursos.contas=mapResources(r);
 if(!root.recursos.contas.length&&!(r[RES[0]]&&Number(r[RES[0]].revision)>0)&&(l.bankAccounts||[]).length)root.recursos.contas=l.bankAccounts.map(a=>({id:a.id,nome:a.name,tipo:'banco',cor:labColor(a.color),tonalidade:50,arquivada:!!a.archived,rendaFixa:[],rendaVariavel:[],extrato:[],_ledger:clone(a)}));
 /* Diários (budgets) */
 const budgets=Array.isArray(l.budgets)?clone(l.budgets):[];
 const mesBudgets=budgets.filter(b=>b&&b.period===ym);
 const limiteMesCents=mesBudgets.reduce((acc,b)=>acc+(Number(b.amountCents)||0),0);
 const diasMes=new Date(Number(ym.slice(0,4)),Number(ym.slice(5,7)),0).getDate()||30;
 root.recursos.diarios={limite:limiteMesCents>0?Math.round(limiteMesCents/diasMes)/100:0,limiteMensal:limiteMesCents/100,budgets:budgets};
 /* Economia (records Economias + economias-resgate-) */
 const econDep=(l.records||[]).filter(x=>x&&x.type==='Economias');
 const econSaq=(l.records||[]).filter(x=>x&&typeof x.id==='string'&&x.id.startsWith('economias-resgate-'));
 const totDep=econDep.reduce((acc,x)=>acc+(Number(x.amountCents)||0),0);
 const totSaq=econSaq.reduce((acc,x)=>acc+(Number(x.amountCents)||0),0);
 const mesDep=econDep.filter(x=>String(x.date||'').startsWith(ym)).reduce((acc,x)=>acc+(Number(x.amountCents)||0),0);
 const mesSaq=econSaq.filter(x=>String(x.date||'').startsWith(ym)).reduce((acc,x)=>acc+(Number(x.amountCents)||0),0);
 const econGoalPct=l.indicatorSettings&&Number.isSafeInteger(l.indicatorSettings.goalBasisPoints)?Math.max(10,Math.min(100,Math.round(l.indicatorSettings.goalBasisPoints/100))):10;
 const econRegs=econDep.map(x=>({id:x.id,descricao:x.description||'Economia',valorCents:Number(x.amountCents)||0,data:x.date||'',tipo:'deposito'})).concat(econSaq.map(x=>({id:x.id,descricao:x.description||'Retirada de Economias',valorCents:Number(x.amountCents)||0,data:x.date||'',tipo:'retirada'})));
 root.recursos.economia={totalGuardado:Math.max(0,(totDep-totSaq)/100),metaMensal:0,realizadoMes:(mesDep-mesSaq)/100,goalPercent:econGoalPct,rendimentoLiquido:0,aportes:econDep.map(x=>({id:x.id,nome:x.description,data:x.date,valor:(Number(x.amountCents)||0)/100})),registros:econRegs,saques:econSaq.map(x=>({id:x.id,nome:x.description,data:x.date,valor:(Number(x.amountCents)||0)/100}))};
 /* Cashback (cashbackEntries + cashbackConversions) */
 const cbEntries=Array.isArray(l.cashbackEntries)?clone(l.cashbackEntries):[];
 const cbConvs=Array.isArray(l.cashbackConversions)?clone(l.cashbackConversions):[];
 const cbTotalCents=cbEntries.reduce((acc,x)=>acc+(Number(x.amountCents)||0),0)-cbConvs.filter(x=>!x.reversedAt).reduce((acc,x)=>acc+(Number(x.amountCents)||0),0);
 root.recursos.cashback={saldo:Math.max(0,cbTotalCents/100),registros:cbEntries,conversoes:cbConvs,migrado:true};
 /* Desafios, Objetivos e Lista de compras (/api/v49/notes) */
 root.recursos.desafios=clone((r['juntar-v1']&&r['juntar-v1'].items)||[]);
 const objSteps=(r['objective-steps-v1']&&r['objective-steps-v1'].items)||[];
 root.recursos.objetivos=clone((r['objectives-history-v1']&&r['objectives-history-v1'].items)||[]).map(o=>{const grp=objSteps.find(st=>st&&st.objectiveId===o.id&&Array.isArray(st.steps));return Object.assign({},o,{advances:Array.isArray(o.advances)?o.advances:[],steps:Array.isArray(o.steps)?o.steps:(grp?clone(grp.steps):objSteps.filter(st=>st&&st.objectiveId===o.id&&!Array.isArray(st.steps)))});});
 root.recursos.listaCompras=clone((r['shopping-list-v1']&&r['shopping-list-v1'].items)||[]);
 /* Lixeira e Atividades */
 root.lixeira=Array.isArray(l.trash)?clone(l.trash):[];
 root.historicoAtividades=Array.isArray(l.activityLog)?clone(l.activityLog):[];
 if(!window.MotorPrincipal||typeof window.MotorPrincipal.calcularDadosFinanceiros!=='function')throw Error('Motor financeiro V2 não está disponível no carregamento.');
 const calculado=window.MotorPrincipal.calcularDadosFinanceiros(l,new Date());
 root.meses=calculado.meses;root.previsoesMensais=calculado.previsoesMensais;root.dashboard=calculado.dashboard;
 window.MODO_DADOS_REAIS=true;window.DADOS_OFICIAIS=clone(l);
 if(window.DADOS_FICTICIOS&&typeof window.DADOS_FICTICIOS==='object')atualizarInPlace(window.DADOS_FICTICIOS,root);else window.DADOS_FICTICIOS=root;
 document.dispatchEvent(new CustomEvent('motor-sync-dados-carregados',{detail:{uid:s.uid}}));
 document.dispatchEvent(new CustomEvent('motor-principal-atualizado'));document.dispatchEvent(new CustomEvent('motor-contas-atualizado'));
}
function collectResources(){
 const root=appData()||{},accounts=root.recursos&&Array.isArray(root.recursos.contas)?root.recursos.contas:[],a=resources[RES[0]]||{schema:1,revision:0,items:[]},f=resources[RES[1]]||{schema:1,revision:0,items:[]},v=resources[RES[2]]||{schema:1,revision:0,items:[]};
 const accountItems=accounts.map(x=>{const old=x._v2||a.items.find(y=>y.id===x.id)||{},now=new Date().toISOString(),row={id:String(x.id),name:String(x.nome||old.name||'Conta').trim(),color:apiColor(x.cor,old),icon:({banco:'bank',carteira:'wallet',reserva:'piggy-bank'})[x.tipo]||old.icon||'bank',archived:!!x.arquivada,createdAt:old.createdAt||now,updatedAt:old.updatedAt||now};x._v2=clone(row);return row;});
 const known=new Set(accountItems.map(x=>x.id)),fixed=[],variable=[];
 accounts.forEach(a=>{
  (a.rendaFixa||[]).forEach(x=>{const old=x._v2||f.items.find(y=>y.id===x.id)||{},kind=fixKind(x.modalidade||old.kind),row=Object.assign({},old,{id:String(x.id||'rf-'+Date.now()),accountId:String(a.id),name:String(x.nome||old.name||'Aplicação').trim(),issuer:String(x.emissor||old.issuer||'Não informado').trim(),kind:kind,principalCents:Math.round((Number(x.valor)||0)*100),since:x.data||old.since||new Date().toISOString().slice(0,10),taxExempt:old.taxExempt!==undefined?old.taxExempt:(kind==='lci-lca'||kind==='savings')});if(kind==='savings')delete row.rate;else row.rate=Number(String(x.taxa||old.rate||'100').replace(',','.'));if(x.vencimento||old.maturityDate)row.maturityDate=x.vencimento||old.maturityDate;else delete row.maturityDate;if(known.has(row.accountId)){fixed.push(row);x._v2=clone(row);}});
  (a.rendaVariavel||[]).forEach(x=>{const old=x._v2||v.items.find(y=>y.id===x.id)||{},q=Number(x.quantidade)||0,pm=Math.round(Number(x.precoMedioCents)||0),nowIso=new Date().toISOString(),ops=(q>0&&pm>0)?[{id:'op-'+String(x.id||'rv').replace(/[^a-zA-Z0-9-]/g,'-'),side:'buy',date:nowIso.slice(0,10),quantityMilli:Math.round(q*1000),priceCents:pm,feesCents:0,dayTrade:false}]:(Array.isArray(x.operations)?x.operations:(Array.isArray(old.operations)?old.operations:[])),row={id:String(x.id||'rv-'+Date.now()),accountId:String(a.id),ticker:String(x.ticker||old.ticker||'').toUpperCase(),name:String(x.nome||old.name||'Ativo').trim(),kind:apiClass(x.classe||varClass(old.kind)),currency:'BRL',createdAt:old.createdAt||nowIso,operations:ops};const cotCents=Math.round((Number(x.cotacaoAtual)||0)*100);if(cotCents>0){row.manualQuoteCents=cotCents;row.manualQuoteUpdatedAt=x.cotacaoAtualizadaEm||old.manualQuoteUpdatedAt||nowIso;}else if(old.manualQuoteCents>0&&old.manualQuoteUpdatedAt){row.manualQuoteCents=old.manualQuoteCents;row.manualQuoteUpdatedAt=old.manualQuoteUpdatedAt;}variable.push(row);x._v2=clone(row);});
 });
 const out={[RES[0]]:{schema:1,revision:a.revision||0,items:accountItems},[RES[1]]:{schema:1,revision:f.revision||0,items:fixed},[RES[2]]:{schema:1,revision:v.revision||0,items:variable}};
 RES.slice(3).forEach(k=>{const cur=resources[k]||{schema:1,revision:0,items:[]};const items=Object.prototype.hasOwnProperty.call(pendingNotes,k)?pendingNotes[k]:cur.items;out[k]={schema:cur.schema||1,revision:cur.revision||0,items:clone(items||[])};});
 return out;
}
function collectLedger(){
 const out=clone(ledger||emptyLedger());
 if(!Array.isArray(out.records))out.records=[];
 if(!Array.isArray(out.cards))out.cards=[];
 if(!Array.isArray(out.purchases))out.purchases=[];
 if(!Array.isArray(out.budgets))out.budgets=[];
 if(!Array.isArray(out.trash))out.trash=[];
 return out;
}
function view(){return {ledger:collectLedger(),resources:collectResources()};}
async function getResources(s){const out={};await Promise.all(RES.map(async key=>{try{const x=await api('notes','GET',undefined,{resource:key});const arr=x&&(Array.isArray(x.items)?x.items:Array.isArray(x.goals)?x.goals:Array.isArray(x.entries)?x.entries:Array.isArray(x.objectives)?x.objectives:Array.isArray(x.steps)?x.steps:(x.data&&Array.isArray(x.data.items)?x.data.items:x.data&&Array.isArray(x.data.goals)?x.data.goals:null));if(x&&(!x.uid||x.uid===s.uid)&&arr){out[key]={schema:1,revision:Number(x.revision)||0,items:clone(arr)};return;}}catch(_){}out[key]={schema:1,revision:0,items:[]};}));return out;}
function applyBundle(b,s){ledger=clone(b.ledger);resources=clone(b.resources);revision=b.revision;generation=b.generation;applyData(ledger,resources,s);}
function restaurarConta(s){if(!REAL||!s||!uidOk(s.uid))return false;user=s;const c=readCache(s.uid);if(!c){ledger=emptyLedger();resources=emptyResources();revision=0;generation=0;ready=false;applyData(ledger,resources,s);return false;}applyBundle({ledger:c.ledger,resources:c.resources,revision:c.revision,generation:c.generation},s);baseHash=c.baseHash||'';viewHash=c.viewHash||'';ready=true;return true;}
function validarAntesDeEnviar(alvo){
 if(window.MotorPrincipal&&typeof window.MotorPrincipal.validarLedgerOficial==='function')window.MotorPrincipal.validarLedgerOficial(alvo);
 return true;
}

let trashSequence=0;
function idLixeira(kind,entityId,scope,slot){return 'trash-'+kind+'-'+String(Date.now())+'-'+String(++trashSequence);}
function adicionarItemLixeira(draft,item){
 if(!Array.isArray(draft.trash))draft.trash=[];
 if(draft.trash.some(function(x){return x&&x.status==='trashed'&&x.kind===item.kind&&x.entityId===item.entityId&&x.scope===item.scope&&x.slot===item.slot;}))return;
 item.id=idLixeira(item.kind,item.entityId,item.scope,item.slot);draft.trash.unshift(item);
}
function vistaOcorrencia(id,slot){
 const root=appData();
 for(const mes of (root&&root.meses)||[])for(const row of mes.movimentacoes||[])
  if(String(row.serieId||'')===String(id)&&Number(row.ocorrencia)===slot)return row;
 return null;
}
function criarItemLixeira(kind,source,extra,payload,view){
 const now=new Date(),stamp=now.toISOString();
 const financial=kind==='budget'?'Diários':kind==='card'||kind==='purchase'?'Cartão':source.type||'Saída';
 const date=(view&&view.data)||source.date||(source.period?source.period+'-01':stamp.slice(0,10));
 return Object.assign({id:'',kind:kind,entityId:source.id,scope:'all',slot:0,
  financialType:financial,name:(view&&view.nome)||source.description||source.name||'Registro',
  symbol:source.symbol||'',amountCents:(view&&Number.isFinite(Number(view.valor)))?Math.round(Math.abs(Number(view.valor))*100):(Number(source.amountCents)||0),
  date:date,deletedAt:stamp,expiresAt:new Date(now.getTime()+30*86400000).toISOString(),status:'trashed',payload:payload
 },extra||{});
}
function registrarExclusoes(before,draft){
 if(!Array.isArray(draft.trash))draft.trash=[];
 const afterCards=new Set((draft.cards||[]).map(x=>String(x.id))),cardsRemovidos=new Set();
 for(const card of before.cards||[]){
  if(afterCards.has(String(card.id)))continue;
  cardsRemovidos.add(String(card.id));
  const purchases=(before.purchases||[]).filter(p=>p&&p.cardId===card.id);
  adicionarItemLixeira(draft,criarItemLixeira('card',card,{financialType:'Cartão',name:card.name,amountCents:0,date:new Date().toISOString().slice(0,10)},{card:clone(card),purchases:clone(purchases)},null));
 }
 const afterRecords=new Set((draft.records||[]).map(x=>String(x.id)));
 for(const record of before.records||[]){
  if(afterRecords.has(String(record.id)))continue;
  adicionarItemLixeira(draft,criarItemLixeira('record',record,{scope:'all',slot:0},
   {record:clone(record),hadSeries:Object.prototype.hasOwnProperty.call(record,'series'),prevSeries:record.series===undefined?null:clone(record.series)},null));
 }
 const currentRecords=new Map((draft.records||[]).map(x=>[String(x.id),x]));
 for(const record of before.records||[]){
  const current=currentRecords.get(String(record.id));if(!current)continue;
  const oldSeries=record.series||{},newSeries=current.series||{};
  const payload={record:clone(record),hadSeries:Object.prototype.hasOwnProperty.call(record,'series'),prevSeries:record.series===undefined?null:clone(record.series)};
  if(!oldSeries.deleted&&newSeries.deleted){
   adicionarItemLixeira(draft,criarItemLixeira('record',record,{scope:'all',slot:0},payload,null));continue;
  }
  const oldFrom=Number.isInteger(oldSeries.deletedFrom)?oldSeries.deletedFrom:Infinity;
  const newFrom=Number.isInteger(newSeries.deletedFrom)?newSeries.deletedFrom:Infinity;
  if(newFrom<oldFrom){
   adicionarItemLixeira(draft,criarItemLixeira('record',record,{scope:'future',slot:newFrom},payload,vistaOcorrencia(record.id,newFrom)));
  }
  const oldExceptions=oldSeries.exceptions||{},newExceptions=newSeries.exceptions||{};
  for(const key of Object.keys(newExceptions)){
   const slot=Number(key),was=oldExceptions[key]&&oldExceptions[key].deleted;
   if(newExceptions[key]&&newExceptions[key].deleted&&!was&&Number.isSafeInteger(slot)){
    adicionarItemLixeira(draft,criarItemLixeira('record',record,{scope:'one',slot:slot},payload,vistaOcorrencia(record.id,slot)));
   }
  }
 }
 const afterPurchases=new Set((draft.purchases||[]).map(x=>String(x.id)));
 for(const purchase of before.purchases||[]){
  if(afterPurchases.has(String(purchase.id))||cardsRemovidos.has(String(purchase.cardId)))continue;
  adicionarItemLixeira(draft,criarItemLixeira('purchase',purchase,{financialType:'Cartão',name:purchase.description,scope:'all',slot:0},{purchase:clone(purchase)},null));
 }
 const afterBudgets=new Set((draft.budgets||[]).map(x=>String(x.id)));
 for(const budget of before.budgets||[]){
  if(afterBudgets.has(String(budget.id)))continue;
  adicionarItemLixeira(draft,criarItemLixeira('budget',budget,{financialType:'Diários',name:budget.description||budget.name,scope:'all',slot:0},{budget:clone(budget)},null));
 }
}

function registrarAtividade(anterior,draft){
 if(!anterior||!draft)return;
 if(!Array.isArray(draft.activityLog))draft.activityLog=[];
 const agora=new Date().toISOString();
 const checar=(colecao,rotulo)=>{
  const antes=Array.isArray(anterior[colecao])?anterior[colecao]:[];
  const depois=Array.isArray(draft[colecao])?draft[colecao]:[];
  const mapA=new Map(antes.map(x=>[x&&x.id,x]));
  const mapD=new Map(depois.map(x=>[x&&x.id,x]));
  depois.forEach(x=>{
   if(!x||!x.id)return;
   if(!mapA.has(x.id)){
    draft.activityLog.unshift({id:'act-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),action:'create',entity:rotulo,description:x.description||x.name||rotulo,at:agora});
   }
  });
  antes.forEach(x=>{
   if(!x||!x.id)return;
   if(!mapD.has(x.id)){
    draft.activityLog.unshift({id:'act-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),action:'delete',entity:rotulo,description:x.description||x.name||rotulo,at:agora});
   }
  });
 };
 checar('records','Lançamento');
 checar('purchases','Compra no cartão');
 checar('cards','Cartão');
 checar('budgets','Orçamento');
 if(draft.activityLog.length>200)draft.activityLog=draft.activityLog.slice(0,200);
}

function mutarLedger(fn){
 if(!REAL||!user||!ledger||typeof fn!=='function')return false;
 const draft=clone(ledger);
 fn(draft);
 registrarExclusoes(ledger,draft);
 registrarAtividade(ledger,draft);
 validarAntesDeEnviar(draft);
 ledger=draft;
 applyData(ledger,resources,user);
 writeCache();
 agendar();
 return true;
}
function salvarNota(key,items){
 if(!REAL||!user||!RES.includes(key)||!Array.isArray(items))return false;
 pendingNotes[key]=clone(items);
 writeCache();
 if(ready&&!saving&&!conflict)Promise.resolve(salvarAgora()); else agendar();
 return true;
}
async function saveCloud(){
 if(!REAL||!user||!ready||saving||conflict)return false;saving=true;
 try{
  const s=sessionOk(await api('session'));if(s.uid!==user.uid)throw Error('A conta mudou durante a sincronização.');
  const current=view(),nextHash=await hash(current);
  if(nextHash===viewHash){pending=false;error='';notify('salvo');return true;}
  notify('salvando');
  const currentLedgerHash=await hash(current.ledger);
  if(currentLedgerHash!==baseLedgerHash){
   validarAntesDeEnviar(current.ledger);
   const r=await api('sync','PUT',{expectedRevision:revision,generation:generation,data:await makeBackup(current.ledger)});
   if(Number(r.revision)!==revision+1||Number(r.generation)!==generation)throw Error('Confirmação inesperada do histórico financeiro.');
   revision=Number(r.revision);ledger=clone(current.ledger);baseLedgerHash=await hash(ledger);
  }
  let resErr=null;
  for(const key of RES){
   const next=current.resources[key],prior=resources[key]||{revision:0,items:[]};
   if(canonical(next.items)===canonical(prior.items))continue;
   try{
    const r=await api('notes','PUT',{uid:user.uid,expectedRevision:prior.revision,items:next.items},{resource:key});
    if(r.uid!==user.uid||Number(r.revision)!==prior.revision+1||!Array.isArray(r.items))throw Error('Confirmação inesperada do recurso '+key+'.');
    resources[key]={schema:1,revision:Number(r.revision),items:clone(r.items)};
    delete pendingNotes[key];
   }catch(err){
    if(Number(err&&err.status)===409)throw err;
    resErr=err;
   }
  }
  if(resErr)throw resErr;
  baseHash=await hash({ledger:ledger,resources:resources});viewHash=await hash(view());pending=false;error='';conflict=null;writeCache();savedAt=new Date().toISOString();notify('salvo');return true;
 }catch(e){
  if(Number(e&&e.status)===409){
   conflict={tipo:'divergencia',mensagem:'A base na nuvem mudou em outro aparelho. Escolha qual versão deseja manter.'};
   error=conflict.mensagem;pending=true;notify('conflito');return false;
  }
  error=fail(e,'Não foi possível salvar. Seus dados locais foram preservados.');pending=true;notify('ocioso');return false;
 }finally{saving=false;}
}
async function carregarDados(s){
 if(!REAL||!s||!uidOk(s.uid))return false;
 try{
  const remote=await api('sync'),rev=Number(remote.revision),gen=remote.generation==null?0:Number(remote.generation);
  if(!Number.isSafeInteger(rev)||rev<0||!Number.isSafeInteger(gen)||gen<0)throw Error('Revisão oficial inválida.');
  const incoming=rev===0?emptyLedger():await parseBackup(typeof remote.data==='string'?remote.data:JSON.stringify(remote.data)),incomingResources=await getResources(s);
  if(user&&user.uid!==s.uid)throw Error('A conta mudou durante a sincronização.');
  const remoteHash=await hash({ledger:incoming,resources:incomingResources});
  const localDirty=ready&&pending&&baseHash&&(await hash(view())!==baseHash);
  if(localDirty&&(rev!==revision||gen!==generation||remoteHash!==baseHash)){
   conflict={tipo:'divergencia',mensagem:'Encontramos diferença entre os dados deste aparelho e a nuvem. Escolha qual versão manter.',remote:{ledger:incoming,resources:incomingResources,revision:rev,generation:gen,hash:remoteHash}};
   error=conflict.mensagem;notify('conflito');return false;
  }
  applyBundle({ledger:incoming,resources:incomingResources,revision:rev,generation:gen},s);
  baseHash=remoteHash;baseLedgerHash=await hash(ledger);viewHash=await hash(view());conflict=null;ready=true;pending=false;error='';writeCache();notify('salvo');return true;
 }catch(e){error=(e&&e.message)?e.message:'Não foi possível carregar a base oficial.';notify('ocioso');throw Error(error);}
}
async function atualizarAgora(){
 if(!REAL||!user)return false;
 return carregarDados(user);
}
async function resolverConflito(escolha){
 if(!REAL||!user)return false;
 if(escolha==='nuvem'){
  conflict=null;pending=false;
  return carregarDados(user);
 }
 if(escolha==='aparelho'){
  const remote=await api('sync'),rev=Number(remote.revision),gen=remote.generation==null?0:Number(remote.generation);
  revision=rev;generation=gen;baseLedgerHash='';viewHash='';conflict=null;pending=true;
  return saveCloud();
 }
 return false;
}
function excluirDadosAparelho(){
 clear();
 if(REAL&&user){
  ledger=emptyLedger();resources=emptyResources();revision=0;generation=0;ready=false;conflict=null;baseHash='';baseLedgerHash='';viewHash='';
  applyData(ledger,resources,user);
 }
 return true;
}
async function apagarTodosDadosFinanceiros(){
 if(!REAL||!user)return false;
 const remote=await api('sync'),rev=Number(remote.revision),gen=remote.generation==null?0:Number(remote.generation);
 const vazio=emptyLedger();
 const r=await api('sync','PUT',{expectedRevision:rev,generation:gen,data:await makeBackup(vazio)});
 revision=Number(r.revision);generation=Number(r.generation);ledger=clone(vazio);resources=emptyResources();conflict=null;pending=false;error='';
 applyData(ledger,resources,user);
 baseLedgerHash=await hash(ledger);baseHash=await hash({ledger:ledger,resources:resources});viewHash=await hash(view());
 writeCache();notify('salvo');return true;
}
function saveDemo(){const d=appData();if(!d){pending=false;notify('ocioso');return false;}try{const p={v:1,data:clone(d),updatedAt:new Date().toISOString()};localStorage.setItem(DEMO,JSON.stringify(p));savedAt=p.updatedAt;pending=false;error='';notify('salvo');return true;}catch(_){error='Não foi possível salvar o cache demonstrativo.';pending=false;notify('ocioso');return false;}}
async function salvarAgora(){if(timer!==null){clearTimeout(timer);timer=null;}pending=true;notify('salvando');return REAL?saveCloud():saveDemo();}
function agendar(){if(timer!==null)clearTimeout(timer);pending=true;notify('ocioso');if(REAL&&(!user||!ready))return true;timer=setTimeout(()=>{timer=null;Promise.resolve(salvarAgora());},WAIT);return true;}
function restaurar(){if(REAL)return false;try{const p=JSON.parse(localStorage.getItem(DEMO)||'null');if(!p||p.v!==1||!p.data)return false;if(window.DADOS_FICTICIOS&&typeof window.DADOS_FICTICIOS==='object')atualizarInPlace(window.DADOS_FICTICIOS,p.data);else window.DADOS_FICTICIOS=clone(p.data);savedAt=p.updatedAt||null;notify('salvo');return true;}catch(_){return false;}}
async function googleRequest(tx,action,extra){return api('login','POST',{email:'google-'+tx+'@auth.invalid',google:Object.assign({action:action},extra||{})});}
function randomHex(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');}
async function entrarGoogle(){if(!REAL)throw Error('O acesso Google real está disponível no domínio oficial workers.dev.');const tx=randomHex(),proof=randomHex(),proofHash=await hash(proof);sessionStorage.setItem(GOOGLE,JSON.stringify({tx:tx,proof:proof,mode:'web',expires:Date.now()+600000}));try{const r=await googleRequest(tx,'start',{mode:'web',proofHash:proofHash}),url=new URL(r.authorizationUrl);if(url.origin!=='https://accounts.google.com'||url.pathname!=='/o/oauth2/v2/auth'||url.username||url.password)throw Error('Destino do acesso Google inválido.');location.assign(url.href);return {redirected:true};}catch(e){sessionStorage.removeItem(GOOGLE);throw e;}}
async function googleCallback(){if(!REAL||!location.search)return null;const p=new URLSearchParams(location.search),st=p.get('state')||'',code=p.get('code')||'',bad=p.get('error')||'';if(!st&&!bad)return null;['state','code','error','error_description','scope','authuser','prompt'].forEach(k=>p.delete(k));const q=p.toString();history.replaceState(null,'',location.pathname+(q?'?'+q:'')+location.hash);if(bad||!code||!/^[a-f0-9]{64}\.[a-f0-9]{64}$/.test(st))throw Error('Acesso com Google cancelado ou retorno inválido.');const tx=st.split('.')[0],saved=JSON.parse(sessionStorage.getItem(GOOGLE)||'null');if(!saved||saved.tx!==tx||saved.mode!=='web'||saved.expires<Date.now()||!/^[a-f0-9]{64}$/.test(saved.proof))throw Error('Tentativa Google ausente ou expirada.');await googleRequest(tx,'callback',{state:st,code:code});const done=await googleRequest(tx,'complete',{proof:saved.proof}),s=sessionOk(await api('session'));if(s.uid!==done.uid)throw Error('Identidade da conta divergente.');sessionStorage.removeItem(GOOGLE);return s;}
async function sessao(){if(!REAL)return null;const cb=await googleCallback();if(cb){user=cb;return cb;}try{user=sessionOk(await api('session'));return user;}catch(e){if(Number(e.status)===401){user=null;return null;}throw e;}}
async function entrar(email,password){if(!REAL)return {authenticated:true,demo:true,uid:'demo',firstName:'Usuário',lastName:'Lab'};const r=await api('login','POST',{email:String(email||'').trim(),password:String(password||'')});if(!uidOk(r.uid))throw Error('Identidade da conta divergente.');const s=sessionOk(await api('session'));if(s.uid!==r.uid)throw Error('Identidade da conta divergente.');user=s;return s;}
async function criarConta(nome,email,password){if(!REAL)return {authenticated:true,demo:true,uid:'demo',firstName:String(nome||'Usuário').trim().split(/\s+/)[0],lastName:'Lab'};const parts=String(nome||'').trim().split(/\s+/).filter(Boolean),r=await api('register','POST',{email:String(email||'').trim(),password:String(password||''),firstName:parts.shift()||'',lastName:parts.join(' ')});if(!uidOk(r.uid))throw Error('Identidade da conta divergente.');const s=sessionOk(await api('session'));if(s.uid!==r.uid)throw Error('Identidade da conta divergente.');user=s;return s;}
async function esqueceuSenha(email){return REAL?api('reset-request','POST',{email:String(email||'').trim()}):{message:'A recuperação real está disponível no ambiente oficial. Nenhum e-mail foi enviado na demonstração.'};}
async function sair(){if(timer!==null)clearTimeout(timer);timer=null;try{if(REAL&&user)await api('logout','POST',{});}finally{user=null;ledger=null;resources={};revision=0;generation=0;ready=false;saving=false;pending=false;conflict=null;viewHash='';baseHash='';baseLedgerHash='';window.MODO_DADOS_REAIS=false;window.DADOS_OFICIAIS=null;if(REAL){if(window.DADOS_FICTICIOS&&typeof window.DADOS_FICTICIOS==='object')atualizarInPlace(window.DADOS_FICTICIOS,emptyRoot('Usuário'));else window.DADOS_FICTICIOS=emptyRoot('Usuário');}notify('ocioso');}return true;}
function clear(){if(timer!==null)clearTimeout(timer);timer=null;pending=false;try{localStorage.removeItem(REAL&&user?cacheKey(user.uid):DEMO);}catch(_){}notify('ocioso');return true;}
function getState(){return Object.freeze({estado:state,pendente:pending,erro:error,conflito:conflict?clone(conflict):null,ultimaGravacao:savedAt,endpoint:API,conectado:REAL&&!!user,ambiente:REAL?'workers.dev':'demonstracao',revisao:revision,geracao:generation,pronto:ready});}
window.MotorSync=Object.freeze({agendar:agendar,salvarAgora:salvarAgora,atualizarAgora:atualizarAgora,resolverConflito:resolverConflito,mutarLedger:mutarLedger,salvarNota:salvarNota,obterLedgerOficial:()=>ledger?clone(ledger):null,excluirDadosAparelho:excluirDadosAparelho,apagarTodosDadosFinanceiros:apagarTodosDadosFinanceiros,restaurar:restaurar,restaurarConta:restaurarConta,carregarDados:carregarDados,sessao:sessao,entrar:entrar,criarConta:criarConta,esqueceuSenha:esqueceuSenha,entrarGoogle:entrarGoogle,sair:sair,cancelar:function(){if(timer!==null)clearTimeout(timer);timer=null;pending=false;notify('ocioso');},limpar:clear,obterEstado:getState,obterSessao:()=>user,explicarErro:fail,ehAmbienteReal:()=>REAL,endpoint:API});
if(!REAL&&window.DADOS_FICTICIOS)restaurar();
})();
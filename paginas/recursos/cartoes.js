/* Cartões — módulo independente, com estados locais de demonstração. */
export function montar({ container }) {
  const UI = window.AnteveUI;
  let cards = [{id:'c1',name:'Cartão principal',issuer:'Instituição demonstrativa',color:'#6754A6',limit:6000,used:1840,closing:20,due:28,purchases:[{name:'Mercado',value:320,date:'12/12/2026'},{name:'Streaming',value:39.9,date:'08/12/2026'}]}];
  let sheet = null;
  let notice = '';
  const esc = UI.escape;
  function formCard(card) {
    return '<div class="ui-sheet-backdrop" data-action="backdrop"><section class="ui-sheet" role="dialog" aria-modal="true" aria-label="'+(card?'Editar cartão':'Novo cartão')+'"><header class="ui-sheet__head"><h2>'+(card?'Editar cartão':'Novo cartão')+'</h2>'+UI.button('Fechar',{variant:'icon',icon:'close',action:'close'})+'</header><form class="ui-form" data-form="card">'+
      UI.field('Nome do cartão','name',{value:card?.name||'',required:true,placeholder:'Ex.: Cartão principal'})+
      UI.field('Instituição','issuer',{value:card?.issuer||'',required:true,placeholder:'Nome do banco'})+
      UI.field('Limite total (R$)','limit',{type:'number',step:'0.01',min:'0',value:card?.limit??'',required:true})+
      '<div class="ui-grid">'+UI.field('Fechamento','closing',{type:'number',min:'1',max:'31',value:card?.closing??20,required:true})+UI.field('Vencimento','due',{type:'number',min:'1',max:'31',value:card?.due??28,required:true})+'</div>'+
      UI.field('Cor de identificação','color',{type:'color',value:card?.color||'#6754A6'})+
      '<div class="ui-sheet__footer">'+UI.button('Cancelar',{variant:'ghost',action:'close'})+UI.button('Salvar cartão',{type:'submit'})+'</div></form></section></div>';
  }
  function formPurchase(card) {
    return '<div class="ui-sheet-backdrop" data-action="backdrop"><section class="ui-sheet" role="dialog" aria-modal="true" aria-label="Registrar compra"><header class="ui-sheet__head"><h2>Registrar compra</h2>'+UI.button('Fechar',{variant:'icon',icon:'close',action:'close'})+'</header><form class="ui-form" data-form="purchase">'+
      UI.field('Descrição','name',{required:true,placeholder:'Ex.: Compra no mercado'})+
      UI.field('Valor (R$)','value',{type:'number',step:'0.01',min:'0.01',required:true})+
      UI.field('Data','date',{type:'date',value:'2026-12-12',required:true})+
      '<div class="ui-sheet__footer">'+UI.button('Cancelar',{variant:'ghost',action:'close'})+UI.button('Registrar compra',{type:'submit'})+'</div></form></section></div>';
  }
  function render() {
    container.innerHTML='<section class="ui-page ui-page--cartoes"><header class="ui-page__head"><h1>Cartões</h1>'+UI.button('Novo cartão',{icon:'plus',action:'new-card'})+'</header><p class="ui-muted">Cartões, limites, compras e faturas. Dados demonstrativos, sem vínculo bancário.</p>'+
      (cards.length?cards.map(card=>'<article class="ui-card-account" style="--card-color:'+esc(card.color)+'"><div class="ui-card-account__face"><div><small>'+esc(card.issuer)+'</small><h2>'+esc(card.name)+'</h2></div>'+UI.icon('cards',{size:30})+'</div><div class="ui-card-account__metrics"><div class="ui-metric"><span>Limite total</span><strong>'+UI.money(card.limit)+'</strong></div><div class="ui-metric"><span>Disponível</span><strong>'+UI.money(Math.max(0,card.limit-card.used))+'</strong></div></div>'+UI.progress(card.used,card.limit,'primary')+'<p class="ui-muted">Utilizado '+UI.money(card.used)+' · Fecha dia '+card.closing+' · Vence dia '+card.due+'</p><details class="ui-manage"><summary>Gerenciar cartão</summary><div class="ui-actions">'+UI.button('Registrar compra',{variant:'secondary',icon:'plus',action:'purchase:'+card.id})+UI.button('Editar',{variant:'ghost',icon:'edit',action:'edit:'+card.id})+UI.button('Excluir',{variant:'danger',icon:'trash',action:'delete:'+card.id})+'</div><h3 class="ui-subheading">Compras registradas</h3>'+(card.purchases.length?'<ul class="ui-list">'+card.purchases.map(p=>'<li class="ui-row"><span class="ui-row__main"><strong>'+esc(p.name)+'</strong><small>'+esc(p.date)+'</small></span><strong>'+UI.money(p.value)+'</strong></li>').join('')+'</ul>':'<p class="ui-empty">Nenhuma compra registrada.</p>')+'</details></article>').join(''):'<p class="ui-empty">Nenhum cartão cadastrado.</p>')+
      (notice?'<p class="ui-notice" role="status">'+esc(notice)+'</p>':'')+(sheet?.kind==='card'?formCard(sheet.card):sheet?.kind==='purchase'?formPurchase(sheet.card):'')+'</section>';
  }
  function click(event) {
    const button=event.target.closest('[data-action]'); if(!button)return;
    const action=button.dataset.action;
    if(action==='close'||action==='backdrop'&&event.target===button){sheet=null;render();return;}
    if(action==='new-card'){sheet={kind:'card'};render();return;}
    const [kind,id]=action.split(':'); const card=cards.find(row=>row.id===id);
    if(kind==='edit'){sheet={kind:'card',card};render();}
    if(kind==='purchase'){sheet={kind:'purchase',card};render();}
    if(kind==='delete'&&card&&window.confirm('Excluir este cartão da demonstração?')){cards=cards.filter(row=>row.id!==id);notice='Cartão excluído do estado local.';render();}
  }
  function submit(event) {
    const form=event.target.closest('form[data-form]');if(!form)return;
    event.preventDefault();const data=new FormData(form);
    if(form.dataset.form==='card'){
      const id=sheet.card?.id||'c'+Date.now();const old=cards.find(row=>row.id===id);
      const next={id,name:String(data.get('name')).trim(),issuer:String(data.get('issuer')).trim(),limit:Number(data.get('limit')),closing:Number(data.get('closing')),due:Number(data.get('due')),color:String(data.get('color')),used:old?.used||0,purchases:old?.purchases||[]};
      if(!next.name||!next.issuer||!Number.isFinite(next.limit)||next.limit<0||next.closing<1||next.closing>31||next.due<1||next.due>31){notice='Confira os dados do cartão.';}
      else{cards=old?cards.map(row=>row.id===id?next:row):[...cards,next];notice='Cartão salvo somente nesta demonstração.';}
    }else if(form.dataset.form==='purchase'){
      const card=sheet.card;const value=Number(data.get('value'));
      if(!card||!String(data.get('name')).trim()||!Number.isFinite(value)||value<=0){notice='Informe descrição e valor válido.';}
      else{card.used+=value;card.purchases.unshift({name:String(data.get('name')).trim(),value,date:String(data.get('date')).split('-').reverse().join('/')});notice='Compra adicionada à demonstração.';}
    }
    sheet=null;render();
  }
  container.addEventListener('click',click);container.addEventListener('submit',submit);render();
  return()=>{container.removeEventListener('click',click);container.removeEventListener('submit',submit);};
}
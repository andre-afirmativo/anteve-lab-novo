/* SUBTELA: DIÁRIOS — modelo mensal oficial V2 (4 KPIs, acompanhamento e budgets cadastrados). */
(function(){
  let tela=null,formulario=false,editBudgetId=null,delBudgetId=null;
  const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  function hoje(){return window.PeriodoApp?window.PeriodoApp.dataISO():(window.MeuMes&&window.MeuMes.dataSelecionada?window.MeuMes.dataSelecionada():window.CampoData.dataISO(new Date()));}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function raiz(){const d=window.MotorPrincipal?window.MotorPrincipal.obterDados():(window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={}));d.recursos=d.recursos||{};if(!d.recursos.diarios)d.recursos.diarios=window.MotorPrincipal?window.MotorPrincipal.diarios():{limite:0,budgets:[]};return d;}
  function mensal(data){
    const p=String(data).split('-').map(Number),d=raiz();
    d.meses=Array.isArray(d.meses)?d.meses:[];
    let mes=d.meses.find(function(m){return m.ano===p[0]&&m.mes===p[1];});
    if(!mes){mes={ano:p[0],mes:p[1],resumo:{inicial:0,saldo:0,previsto:0},serieSaldo:[],movimentacoes:[]};d.meses.push(mes);}
    if(!Array.isArray(mes.movimentacoes))mes.movimentacoes=[];
    return mes;
  }
  function linhasMes(data){return mensal(data).movimentacoes.filter(function(m){return window.LinhaMovimentacao.tipo(m)==='diarios';}).sort(function(a,b){return String(b.data||'').localeCompare(String(a.data||''));});}
  function nomeMes(ym){const p=ym.split('-').map(Number);return new Date(p[0],p[1]-1,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'});}
  function render(data){
    if(!tela)return;
    const d=raiz().recursos.diarios,iso=data||hoje(),ym=iso.slice(0,7);
    const p=ym.split('-').map(Number),diasNoMes=new Date(p[0],p[1],0).getDate()||30;
    const hojeReal=window.CampoData.dataISO(new Date());
    const diasRestantes=ym===hojeReal.slice(0,7)?Math.max(1,diasNoMes-Number(hojeReal.slice(8,10))+1):(ym>hojeReal.slice(0,7)?diasNoMes:1);
    const allBudgets=Array.isArray(d.budgets)?d.budgets:[];
    const budgetsMes=allBudgets.filter(function(b){return b&&b.period===ym;});
    const cadastrado=budgetsMes.length?budgetsMes.reduce(function(s,b){return s+(Number(b.amountCents)||0)/100;},0):(Number(d.limiteMensal)||(Number(d.limite)?Number(d.limite)*diasNoMes:0));
    const movs=linhasMes(iso);
    const gastoMes=movs.reduce(function(s,m){return s+Math.abs(Number(m.valor)||0);},0);
    const disponivel=cadastrado-gastoMes;
    const mediaDia=cadastrado>0?cadastrado/diasNoMes:0;
    const limiteRestante=disponivel>0?disponivel/diasRestantes:0;
    const pct=cadastrado>0?Math.min(100,(gastoMes/cadastrado)*100):0;
    const editBudget=editBudgetId?budgetsMes.find(function(b){return b.id===editBudgetId;}):null;
    const budgetsHtml=budgetsMes.map(function(b){
      const conf=delBudgetId===b.id;
      const icEd='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
      const icEx='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>';
      return '<li><span><strong>'+esc(b.description||b.name||'Diário')+'</strong><small>Mês cadastrado: '+esc(nomeMes(ym))+'</small></span><span class="rf__inline-acoes"><b class="val--daily">'+moeda.format((Number(b.amountCents)||0)/100)+'</b><button type="button" class="rf__icone-acao" data-budget-edit="'+esc(b.id)+'" aria-label="Editar orçamento" title="Editar">'+icEd+'</button><button type="button" class="rf__icone-acao rf__icone-acao--perigo" data-budget-del="'+esc(b.id)+'" aria-label="Excluir orçamento" title="Excluir">'+icEx+'</button></span></li>'
        +(conf?'<li class="rf__confirmar"><p>Excluir orçamento?</p><button type="button" class="rf__texto-botao" data-diario-cancelar>Cancelar</button><button type="button" class="rf__texto-botao" data-budget-del="'+esc(b.id)+'">Confirmar exclusão</button></li>':'');
    }).join('');
    const rows=movs.map(function(m){return '<li class="lm__item">'+window.LinhaMovimentacao.render(m,{clicavel:true})+'</li>';}).join('');
    tela.corpo.innerHTML='<section class="rf">'
      +'<div class="rf__diarios-grid">'
      +'<article class="rf__diarios-kpi"><span>Limite diário restante</span><strong class="'+(limiteRestante>0?'val--pos':'val--neg')+'">'+moeda.format(limiteRestante)+'</strong></article>'
      +'<article class="rf__diarios-kpi"><span>Gasto em Diários</span><strong class="val--neg">'+moeda.format(gastoMes)+'</strong></article>'
      +'<article class="rf__diarios-kpi"><span>Disponível</span><strong class="'+(disponivel>=0?'val--pos':'val--neg')+'">'+moeda.format(disponivel)+'</strong></article>'
      +'<article class="rf__diarios-kpi"><span>Média por dia</span><strong class="val--daily">'+moeda.format(mediaDia)+'</strong></article>'
      +'</div>'
      +'<section class="rf__card"><h3 class="rf__titulo-secao">Acompanhamento de Diários</h3>'
      +'<p class="rf__apoio">Diários cadastrados: <strong class="val--daily">'+moeda.format(cadastrado)+'</strong></p>'
      +'<div class="rf__progresso"><div class="rf__trilho '+(cadastrado>0&&gastoMes>cadastrado?'rf__trilho--danger':'rf__trilho--diarios')+'"><span style="width:'+pct.toFixed(1)+'%"></span></div></div>'
      +'<p class="rf__apoio"><strong class="val--daily">'+pct.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})+'%</strong> de Diários usado · Gasto em Diários: <strong class="val--neg">'+moeda.format(gastoMes)+'</strong> de <strong class="val--daily">'+moeda.format(cadastrado)+'</strong></p>'
      +'</section>'
      +'<button class="rf__botao" type="button" data-diario-novo>Adicionar Diários</button>'
      +(formulario||editBudget?'<form class="rf__form" data-diario-form><label>Tipo<select name="modo"><option value="gasto" '+(!editBudget?'selected':'')+'>Gasto diário</option><option value="orcamento" '+(editBudget?'selected':'')+'>Orçamento mensal (Diários)</option></select></label><label>Descrição<input type="text" name="nome" maxlength="80" required value="'+esc(editBudget?editBudget.description||editBudget.name||'':'')+'" placeholder="Ex.: Alimentação ou Almoço"></label><label>Valor (R$)<input type="number" inputmode="decimal" name="valor" min="0.01" step="0.01" required value="'+(editBudget?((Number(editBudget.amountCents)||0)/100).toFixed(2):'')+'"></label>'+window.CampoData.html('data','Data',editBudget?(editBudget.period+'-01'):iso)+'<div class="rf__acoes-form"><button type="button" class="rf__botao rf__botao--secundario" data-diario-cancelar>Cancelar</button><button type="submit" class="rf__botao">'+(editBudget?'Salvar orçamento':'Salvar')+'</button></div></form>':'')
      +'<div class="ct-det__abas" role="tablist">'
      +'<button type="button" class="ct-det__aba'+(abaDiarios==='orcamentos'?' ct-det__aba--ativa':'')+'" data-diario-aba="orcamentos">Orçamentos · '+budgetsMes.length+'</button>'
      +'<button type="button" class="ct-det__aba'+(abaDiarios==='lancamentos'?' ct-det__aba--ativa':'')+'" data-diario-aba="lancamentos">Lançamentos · '+movs.length+'</button>'
      +'</div>'
      +(abaDiarios==='orcamentos'
        ?(budgetsHtml?'<ul class="rf__lista">'+budgetsHtml+'</ul>':'<p class="rf__vazio">Nenhum orçamento de Diários cadastrado para '+esc(nomeMes(ym))+'.</p>')
        :'<ul class="lm__lista">'+(rows||'<li class="rf__vazio">Nenhum gasto diário neste mês.</li>')+'</ul>')
      +'</section>';
    window.CampoData.iniciar(tela.corpo);
  }
  let abaDiarios='lancamentos';
  function submit(e){
    const f=e.target.closest('[data-diario-form]');if(!f)return;
    e.preventDefault();
    const modo=f.elements.modo?f.elements.modo.value:'gasto';
    const nome=f.elements.nome.value.trim(),valor=Number(f.elements.valor.value),data=f.elements.data.value;
    if(!nome||!Number.isFinite(valor)||valor<=0||!/^\d{4}-\d{2}-\d{2}$/.test(data))return;
    if(modo==='orcamento'||editBudgetId){
      const period=data.slice(0,7),cents=Math.round(valor*100),alvoId=editBudgetId;
      if(window.MODO_DADOS_REAIS&&window.MotorSync&&typeof window.MotorSync.mutarLedger==='function'){
        window.MotorSync.mutarLedger(function(l){
          if(!Array.isArray(l.budgets))l.budgets=[];
          const ex=alvoId?l.budgets.find(function(b){return b.id===alvoId;}):null;
          if(ex){ex.period=period;ex.description=nome;ex.amountCents=cents;}
          else l.budgets.push({id:'budget-'+Date.now(),period:period,description:nome,amountCents:cents});
        });
      }else{
        const d=raiz().recursos.diarios;if(!Array.isArray(d.budgets))d.budgets=[];
        const ex=alvoId?d.budgets.find(function(b){return b.id===alvoId;}):null;
        if(ex){ex.period=period;ex.description=nome;ex.amountCents=cents;}
        else d.budgets.push({id:'budget-'+Date.now(),period:period,description:nome,amountCents:cents});
      }
      formulario=false;editBudgetId=null;render(data);return;
    }
    const registro={id:'diario-'+Date.now(),data:data,nome:nome,categoria:'Diários',tipo:'saida',tipoLancamento:'diarios',valor:-valor};
    if(window.MotorPrincipal)window.MotorPrincipal.adicionarMovimentacao(registro);else mensal(data).movimentacoes.push(registro);
    formulario=false;render(data);
    document.dispatchEvent(new CustomEvent('movimentacoes-atualizadas',{detail:{data:data}}));
  }
  function clicar(e){
    const aba=e.target.closest('[data-diario-aba]');if(aba){abaDiarios=aba.dataset.diarioAba;render();return;}
    const b=e.target.closest('[data-diario-novo]');if(b){editBudgetId=null;delBudgetId=null;formulario=!formulario;render();return;}
    if(e.target.closest('[data-diario-cancelar]')){formulario=false;editBudgetId=null;delBudgetId=null;render();return;}
    const ed=e.target.closest('[data-budget-edit]');if(ed){editBudgetId=ed.dataset.budgetEdit;delBudgetId=null;formulario=true;render();return;}
    const dl=e.target.closest('[data-budget-del]');if(dl){
      const id=dl.dataset.budgetDel;
      if(delBudgetId===id){
        delBudgetId=null;
        if(window.MODO_DADOS_REAIS&&window.MotorSync&&typeof window.MotorSync.mutarLedger==='function'){
          window.MotorSync.mutarLedger(function(l){if(Array.isArray(l.budgets))l.budgets=l.budgets.filter(function(x){return x.id!==id;});});
        }else{
          const d=raiz().recursos.diarios;if(Array.isArray(d.budgets))d.budgets=d.budgets.filter(function(x){return x.id!==id;});
        }
        render();return;
      }
      delBudgetId=id;render();return;
    }
    const m=e.target.closest('[data-lm-movimento]');if(m&&window.DetalhesLancamento)window.DetalhesLancamento.abrir(m.getAttribute('data-lm-movimento'));
  }
  function abrir(){tela=window.TelaInterna.abrir('Diários','diarios');if(!tela)return;tela.el.addEventListener('click',clicar);tela.el.addEventListener('submit',submit);formulario=false;editBudgetId=null;delBudgetId=null;render(hoje());}
  document.addEventListener('periodo-alterado',function(){if(window.TelaInterna&&window.TelaInterna.estaAtiva('diarios'))render(hoje());});
  window.SubtelaDiarios={abrir:abrir};
})();
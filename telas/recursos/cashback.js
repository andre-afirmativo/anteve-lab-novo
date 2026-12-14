/* SUBTELA: CASHBACK — saldo, registros e conversões fictícias. */
(function(){
  let tela=null,formMode='',editingId=null,deleteId=null,originFilter='',reversalId=null;
  const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function hoje(){return window.PeriodoApp?window.PeriodoApp.dataISO():(window.MeuMes&&window.MeuMes.dataSelecionada?window.MeuMes.dataSelecionada():window.CampoData.dataISO(new Date()));}
  function iso(data){const m=String(data||'').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);return m?m[3]+'-'+m[2]+'-'+m[1]:data;}
  function cent(v){return Math.round((Number(v)||0)*100);}
  function dados(){
    const r=window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={});r.recursos=r.recursos||{};
    if(!r.recursos.cashback)r.recursos.cashback={saldo:184.90,entradas:[{id:'cash-01',nome:'Compra no mercado',data:'10/12/2026',valor:12.50},{id:'cash-02',nome:'Compra em loja parceira',data:'06/12/2026',valor:28.40},{id:'cash-03',nome:'Compra de combustível',data:'02/12/2026',valor:8.00}]};
    const d=r.recursos.cashback;
    if(!Array.isArray(d.registros))d.registros=(d.entradas||[]).map(function(x){return{id:x.id,origin:x.nome,date:iso(x.data),amountCents:cent(x.valor)};});
    if(!Array.isArray(d.conversoes))d.conversoes=[];
    if(!d.migrado){const total=d.registros.reduce(function(s,x){return s+x.amountCents;},0);if(total<cent(d.saldo))d.registros.push({id:'cash-saldo-anterior',origin:'Saldo anterior',date:'2026-11-30',amountCents:cent(d.saldo)-total});d.migrado=true;}
    return d;
  }
  function total(rows){return rows.reduce(function(s,x){return s+x.amountCents;},0);}
  function podeEditar(row){
    const d=dados();
    return !d.conversoes.some(function(x){return !x.reversedAt&&x.origin===row.origin;});
  }
  function disponivel(origin){
    const d=dados(),entradas=total(d.registros.filter(function(x){return !origin||x.origin===origin;})),convertido=total(d.conversoes.filter(function(x){return !x.reversedAt&&(!origin||x.origin===origin);}));
    return Math.max(0,entradas-convertido);
  }
  function mes(){return hoje().slice(0,7);}
  function form(){
    const d=dados(),row=d.registros.find(function(x){return x.id===editingId;});
    if(formMode==='register'||formMode==='edit')return '<form class="rf__form" data-cashback-form><label>Origem<input type="text" name="origin" maxlength="100" required value="'+esc(row&&row.origin||'')+'" placeholder="Ex.: Cartão, Banco, Loja"></label>'
      +window.CampoData.html('date','Data',row&&row.date||hoje())+'<label>Valor (R$)<input type="number" inputmode="decimal" name="amount" min="0.01" step="0.01" required value="'+(row?(row.amountCents/100).toFixed(2):'')+'"></label>'
      +'<div class="rf__acoes-form"><button type="button" class="rf__botao rf__botao--secundario" data-cashback-cancelar>Cancelar</button><button type="submit" class="rf__botao">'+(row?'Salvar':'Registrar')+'</button></div></form>';
    if(formMode==='convert')return '<form class="rf__form" data-cashback-convert><label>Origem<select name="origin"><option value="">Todas as origens</option>'+d.registros.map(function(x){return x.origin;}).filter(function(x,i,a){return a.indexOf(x)===i;}).map(function(x){return'<option value="'+esc(x)+'">'+esc(x)+'</option>';}).join('')+'</select></label>'
      +'<label>Valor a converter (R$)<input type="number" inputmode="decimal" name="amount" min="0.01" step="0.01" required></label><small class="rf__nota" data-cashback-available>Disponível: '+moeda.format(disponivel('')/100)+'</small>'
      +window.CampoData.html('date','Data da conversão',hoje())+'<p class="rf__nota">Disponível: '+moeda.format(disponivel('')/100)+'</p>'
      +'<div class="rf__acoes-form"><button type="button" class="rf__botao rf__botao--secundario" data-cashback-cancelar>Cancelar</button><button type="submit" class="rf__botao">Converter</button></div></form>';
    return '';
  }
  function addEntradaConversion(row){
    const p=row.date.split('-').map(Number),r=window.DADOS_FICTICIOS;r.meses=r.meses||[];
    let m=r.meses.find(function(x){return x.ano===p[0]&&x.mes===p[1];});
    if(!m){m={ano:p[0],mes:p[1],resumo:{inicial:0,saldo:0,previsto:0},serieSaldo:[],movimentacoes:[]};r.meses.push(m);}
    m.movimentacoes.push({id:'cash-conv-'+row.id,data:row.date,nome:'Cashback convertido · '+row.origin,categoria:'Cashback',tipo:'entrada',tipoLancamento:'entrada',valor:row.amountCents/100,cashbackConversionId:row.id});
  }
  function removeEntradaConversion(id){
    (window.DADOS_FICTICIOS.meses||[]).forEach(function(m){m.movimentacoes=(m.movimentacoes||[]).filter(function(x){return x.cashbackConversionId!==id;});});
  }
  const IC_CB={
    editar:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    excluir:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>',
    reverter:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>'
  };
  let abaAtiva='registros';
  function render(){
    if(!tela)return;
    const d=dados(),entries=d.registros.filter(function(x){return x.date.slice(0,7)===mes();});
    const conversions=d.conversoes.filter(function(x){return x.date.slice(0,7)===mes();});
    const balance=disponivel(''),origins=d.registros.map(function(x){return x.origin;}).filter(function(x,i,a){return a.indexOf(x)===i;});
    const registros=entries.filter(function(x){return !originFilter||x.origin===originFilter;}).sort(function(a,b){return b.date.localeCompare(a.date);});
    const history=registros.map(function(x){return '<li class="lm__item">'+window.LinhaMovimentacao.render({id:x.id,nome:x.origin,data:x.date,tipo:'entrada',tipoLancamento:'entrada',valor:x.amountCents/100},{clicavel:false})+'<div class="rf__item-actions"><span class="rf__nota">'+(disponivel(x.origin)===x.amountCents?'Disponível':'Já convertido')+'</span>'+(podeEditar(x)?'<button type="button" class="rf__icone-acao" data-cashback-edit="'+x.id+'" aria-label="Editar" title="Editar">'+IC_CB.editar+'</button><button type="button" class="rf__icone-acao rf__icone-acao--perigo" data-cashback-delete="'+x.id+'" aria-label="Excluir" title="Excluir">'+IC_CB.excluir+'</button>':'')+'</div></li>';}).join('');
    const conversionRows=conversions.map(function(x){return'<li class="lm__item"><div class="lm__linha-wrap">'+window.LinhaMovimentacao.render({id:x.id,nome:'Conversão · '+(x.origin||'Todas as origens'),data:x.date,tipo:'entrada',tipoLancamento:'entrada',valor:x.amountCents/100},{clicavel:false})+'</div>'+(x.reversedAt?'<small class="rf__nota">Estornada</small>':'<button type="button" class="rf__icone-acao" data-cashback-reverter="'+x.id+'" aria-label="Reverter conversão" title="Reverter conversão">'+IC_CB.reverter+'</button>')+'</li>';}).join('');
    let corpoAba='';
    if(abaAtiva==='conversoes'){
      corpoAba='<ul class="lm__lista">'+(conversionRows||'<li class="rf__vazio">Nenhuma conversão neste mês.</li>')+'</ul>';
    }else if(abaAtiva==='origens'){
      corpoAba='<ul class="rf__lista">'+(origins.map(function(o){return'<li><span>'+esc(o)+'</span><b>'+moeda.format(disponivel(o)/100)+'</b></li>';}).join('')||'<li class="rf__vazio">Nenhuma origem registrada.</li>')+'</ul>';
    }else{
      corpoAba=(origins.length>1?'<label class="rf__filtro-origem">Filtrar origem<select data-cashback-filter><option value="">Todas as origens</option>'+origins.map(function(x){return'<option value="'+esc(x)+'" '+(originFilter===x?'selected':'')+'>'+esc(x)+'</option>';}).join('')+'</select></label>':'')
        +'<ul class="lm__lista">'+(history||'<li class="rf__vazio">Nenhum registro de cashback neste mês.</li>')+'</ul>';
    }
    tela.corpo.innerHTML='<section class="rf"><div class="rf__destaque"><span>Saldo acumulado</span><strong>'+moeda.format(balance/100)+'</strong></div>'
      +'<div class="rf__resumo rf__resumo--duplo"><div><span>Registrado no mês</span><strong>'+moeda.format(total(entries)/100)+'</strong></div><div><span>Convertido no mês</span><strong>'+moeda.format(total(conversions.filter(function(x){return !x.reversedAt;}))/100)+'</strong></div></div>'
      +'<div class="rf__acoes-duplas"><button type="button" class="rf__botao" data-cashback-acao="register">+ Registrar</button><button type="button" class="rf__botao rf__botao--secundario" data-cashback-acao="convert" '+(balance<=0?'disabled':'')+'>↗ Converter</button></div>'
      +(form()?form():'')
      +(deleteId?'<div class="rf__confirmar"><p>Excluir este registro de cashback?</p><button type="button" class="rf__texto-botao" data-cashback-cancelar-delete>Cancelar</button><button type="button" class="rf__texto-botao" data-cashback-confirm-delete>Confirmar exclusão</button></div>':'')
      +(reversalId?'<div class="rf__confirmar"><p>Reverter esta conversão?</p><button type="button" class="rf__texto-botao" data-cashback-cancelar-reversao>Cancelar</button><button type="button" class="rf__texto-botao" data-cashback-confirm-reversao>Reverter</button></div>':'')
      +'<div class="ct-det__abas" role="tablist">'
      +'<button type="button" class="ct-det__aba'+(abaAtiva==='registros'?' ct-det__aba--ativa':'')+'" data-cashback-aba="registros">Registros · '+entries.length+'</button>'
      +'<button type="button" class="ct-det__aba'+(abaAtiva==='conversoes'?' ct-det__aba--ativa':'')+'" data-cashback-aba="conversoes">Conversões · '+conversions.length+'</button>'
      +'<button type="button" class="ct-det__aba'+(abaAtiva==='origens'?' ct-det__aba--ativa':'')+'" data-cashback-aba="origens">Origens · '+origins.length+'</button>'
      +'</div>'+corpoAba
      +'</section>';
    window.CampoData.iniciar(tela.corpo);
  }
  function click(e){
    const aba=e.target.closest('[data-cashback-aba]');if(aba){abaAtiva=aba.dataset.cashbackAba;render();return;}
    const a=e.target.closest('[data-cashback-acao]');if(a){formMode=a.dataset.cashbackAcao;editingId=null;render();return;}
    const edit=e.target.closest('[data-cashback-edit]');if(edit){const row=dados().registros.find(function(x){return x.id===edit.dataset.cashbackEdit;});if(podeEditar(row)){editingId=row.id;formMode='edit';render();}return;}
    const del=e.target.closest('[data-cashback-delete]');if(del){deleteId=del.dataset.cashbackDelete;render();return;}
    if(e.target.closest('[data-cashback-cancelar]')){formMode='';editingId=null;render();return;}
    if(e.target.closest('[data-cashback-cancelar-delete]')){deleteId=null;render();return;}
    if(e.target.closest('[data-cashback-confirm-delete]')){
      const alvoId=deleteId;deleteId=null;
      if(window.MODO_DADOS_REAIS&&window.MotorSync&&typeof window.MotorSync.mutarLedger==='function'){
        window.MotorSync.mutarLedger(function(l){
          if(Array.isArray(l.cashbackEntries))l.cashbackEntries=l.cashbackEntries.filter(function(x){return x.id!==alvoId;});
        });
        render();return;
      }
      const d=dados();d.registros=d.registros.filter(function(x){return x.id!==alvoId;});render();return;
    }
    if(e.target.closest('[data-cashback-cancelar-reversao]')){reversalId=null;render();return;}
    if(e.target.closest('[data-cashback-confirm-reversao]')){
      const alvoId=reversalId;reversalId=null;
      if(window.MODO_DADOS_REAIS&&window.MotorSync&&typeof window.MotorSync.mutarLedger==='function'){
        window.MotorSync.mutarLedger(function(l){
          const conv=Array.isArray(l.cashbackConversions)&&l.cashbackConversions.find(function(x){return x.id===alvoId;});
          if(conv){
            conv.reversedAt=new Date().toISOString();
            if(Array.isArray(l.records))l.records=l.records.filter(function(x){return x.id!==conv.recordId&&x.cashbackConversionId!==conv.id;});
          }
        });
        render();return;
      }
      const row=dados().conversoes.find(function(x){return x.id===alvoId;});if(row){row.reversedAt=new Date().toISOString();removeEntradaConversion(row.id);}render();return;
    }
    const rev=e.target.closest('[data-cashback-reverter]');if(rev){reversalId=rev.dataset.cashbackReverter;render();}
  }
  function change(e){
    if(e.target&&e.target.name==='origin'&&formMode==='convert'){
      const v=tela.corpo.querySelector('[data-cashback-available]');
      if(v)v.textContent='Disponível: '+moeda.format(disponivel(e.target.value)/100);
    }
  }
  function submit(e){
    const f=e.target.closest('[data-cashback-form]');if(f){
      e.preventDefault();const origin=f.elements.origin.value.trim(),date=f.elements.date.value,amount=cent(f.elements.amount.value);
      if(!origin||!date||amount<=0)return;
      if(window.MODO_DADOS_REAIS&&window.MotorSync&&typeof window.MotorSync.mutarLedger==='function'){
        window.MotorSync.mutarLedger(function(l){
          if(!Array.isArray(l.cashbackEntries))l.cashbackEntries=[];
          const row=editingId?l.cashbackEntries.find(function(x){return x.id===editingId;}):null;
          if(row){row.origin=origin;row.date=date;row.amountCents=amount;}
          else l.cashbackEntries.push({id:'cash-'+Date.now(),origin:origin,date:date,amountCents:amount});
        });
        formMode='';editingId=null;render();return;
      }
      const d=dados(),row=d.registros.find(function(x){return x.id===editingId;});
      if(row){row.origin=origin;row.date=date;row.amountCents=amount;}else d.registros.push({id:'cash-'+Date.now(),origin:origin,date:date,amountCents:amount});
      formMode='';editingId=null;render();return;
    }
    const c=e.target.closest('[data-cashback-convert]');if(c){
      e.preventDefault();const origin=c.elements.origin.value,amount=cent(c.elements.amount.value),date=c.elements.date.value,available=disponivel(origin);
      if(amount<=0||amount>available||!date)return;
      if(window.MODO_DADOS_REAIS&&window.MotorSync&&typeof window.MotorSync.mutarLedger==='function'){
        window.MotorSync.mutarLedger(function(l){
          if(!Array.isArray(l.cashbackConversions))l.cashbackConversions=[];
          if(!Array.isArray(l.records))l.records=[];
          const convId='conversion-'+Date.now(),recId='cb-rec-'+Date.now(),orig=origin||'Todas as origens';
          l.cashbackConversions.push({id:convId,origin:orig,date:date,amountCents:amount,recordId:recId,reversedAt:null});
          l.records.push({id:recId,type:'Entrada',description:'Cashback · '+orig,date:date,amountCents:amount,frequency:'unico',cashbackConversionId:convId});
        });
        formMode='';render();return;
      }
      const row={id:'conversion-'+Date.now(),origin:origin||'Todas as origens',date:date,amountCents:amount,reversedAt:null};
      dados().conversoes.push(row);addEntradaConversion(row);formMode='';render();
    }
  }
  function abrir(){tela=window.TelaInterna.abrir('Cashback','cashback');if(!tela)return;tela.el.addEventListener('click',click);tela.el.addEventListener('change',change);tela.el.addEventListener('submit',submit);formMode='';editingId=null;deleteId=null;reversalId=null;originFilter='';render();}
  document.addEventListener('periodo-alterado',function(){if(window.TelaInterna&&window.TelaInterna.estaAtiva('cashback'))render();});
  window.SubtelaCashback={abrir:abrir};
})();
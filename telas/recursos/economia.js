/* SUBTELA: ECONOMIA — orçamento pessoal, depósitos, retiradas e extrato. */
(function(){
  let tela=null,formulario='',reverter=null,percentualRascunho=null,temporizadorBloqueio=null;
  const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function hoje(){return window.PeriodoApp?window.PeriodoApp.dataISO():(window.MeuMes&&window.MeuMes.dataSelecionada?window.MeuMes.dataSelecionada():window.CampoData.dataISO(new Date()));}
  function centavos(v){return Math.round((Number(v)||0)*100);}
  function dados(){
     const r=window.MotorPrincipal?window.MotorPrincipal.obterDados():(window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={}));
     r.recursos=r.recursos||{};
     const d=window.MotorPrincipal?window.MotorPrincipal.economia():(r.recursos.economia||(r.recursos.economia={totalGuardado:0,metaMensal:0,realizadoMes:0,aportes:[],registros:[]}));
     if(!Array.isArray(d.registros)||(!d.registros.length&&(d.aportes||[]).length))d.registros=(d.aportes||[]).map(function(a){return{id:a.id,descricao:a.descricao,valorCents:centavos(a.valor),data:/^\d{4}-/.test(a.data)?a.data:'2026-12-08',tipo:'deposito'};});
     if(!Array.isArray(d.saques))d.saques=[];
     if(typeof d.goalPercent!=='number')d.goalPercent=10;
     if(typeof d.rendimentoLiquido!=='number')d.rendimentoLiquido=0;
     return d;
   }
  function mesRegistros(){
    const iso=hoje(),mes=iso.slice(0,7),hojeReal=window.CampoData.dataISO(new Date());
    return dados().registros.filter(function(x){
      const d=String(x.data||'');
      if(d.slice(0,7)!==mes)return false;
      if(mes===hojeReal.slice(0,7)&&d>hojeReal)return false;
      return true;
    });
  }
  function entradasDoMes(){
    const p=hoje().split('-').map(Number),m=window.MotorPrincipal?window.MotorPrincipal.obterMes(hoje(),false):((window.DADOS_FICTICIOS||{}).meses||[]).find(function(x){return x.ano===p[0]&&x.mes===p[1];});
    return (m&&m.movimentacoes||[]).filter(function(x){return x.valor>0&&window.LinhaMovimentacao.tipo(x)==='entrada';}).reduce(function(s,x){return s+centavos(x.valor);},0);
  }
  function resumo(percentual){
    const d=dados(),r=mesRegistros(),depositos=r.filter(function(x){return x.tipo==='deposito';}).reduce(function(s,x){return s+x.valorCents;},0);
    const retiradas=r.filter(function(x){return x.tipo==='retirada'&&!x.revertida;}).reduce(function(s,x){return s+x.valorCents;},0);
    const net=depositos-retiradas,entrada=entradasDoMes(),percentualAtivo=percentual===undefined?d.goalPercent:Number(percentual),meta=Math.round(entrada*percentualAtivo/100),faltam=meta-net;
    return{d:d,registros:r,depositos:depositos,retiradas:retiradas,net:net,entrada:entrada,meta:meta,faltam:faltam,percentual:percentualAtivo,pct:meta>0?Math.max(0,Math.min(100,net/meta*100)):0};
  }
  function iconeCadeado(aberto){return aberto?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.4-2"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';}
  function limparTemporizador(){if(temporizadorBloqueio!==null){window.clearTimeout(temporizadorBloqueio);temporizadorBloqueio=null;}}
  function agendarBloqueio(){limparTemporizador();if(percentualRascunho===null)return;temporizadorBloqueio=window.setTimeout(function(){percentualRascunho=null;temporizadorBloqueio=null;if(window.TelaInterna&&window.TelaInterna.estaAtiva('economia'))render();},5000);}
  function formularioHTML(r){
    const titulo=r==='deposito'?'Guardar':'Retirar';
    const contasAtivas=r==='deposito'&&window.MotorContas&&typeof window.MotorContas.ativas==='function'?window.MotorContas.ativas():[];
    const campoConta=contasAtivas.length>=2
      ?'<label>Conta de destino<select name="contaDestino" required><option value="">Selecione a conta</option>'+contasAtivas.map(function(c){return'<option value="'+esc(c.id)+'">'+esc(c.nome)+'</option>';}).join('')+'</select></label>'
      :(contasAtivas.length===1?'<input type="hidden" name="contaDestino" value="'+esc(contasAtivas[0].id)+'">':'');
    return '<form class="rf__form" data-economia-form><label>Descrição<input type="text" name="descricao" maxlength="80" placeholder="Ex.: '+(r==='deposito'?'Aporte mensal':'Retirada')+'" required></label>'
      +'<label>Valor (R$)<input type="number" inputmode="decimal" name="valor" min="0.01" step="0.01" required></label>'+campoConta+window.CampoData.html('data','Data',hoje())
      +'<div class="rf__acoes-form"><button type="button" class="rf__botao rf__botao--secundario" data-economia-cancelar>Cancelar</button><button type="submit" class="rf__botao">'+titulo+'</button></div></form>';
  }
  const IC_EXCLUIR='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>';
  let excluir=null,abaEcon='depositos';
  function linhaRegisto(x){
    return '<li class="lm__item"><div class="lm__linha-wrap">'+window.LinhaMovimentacao.render({id:x.id,nome:x.descricao,data:x.data,tipo:'saida',tipoLancamento:'economia',valor:(x.tipo==='retirada'?-1:1)*x.valorCents/100},{clicavel:false})+'</div>'
      +(x.tipo==='retirada'&&!x.revertida?'<button class="rf__texto-botao" type="button" data-economia-reverter="'+esc(x.id)+'">Reverter retirada</button>':'')
      +(x.tipo==='deposito'?'<button class="rf__icone-acao rf__icone-acao--perigo" type="button" data-economia-excluir="'+esc(x.id)+'" aria-label="Excluir depósito" title="Excluir depósito">'+IC_EXCLUIR+'</button>':'')
      +'</li>'
      +(excluir&&excluir.id===x.id?'<li class="rf__confirmar"><p>Excluir depósito de '+moeda.format(x.valorCents/100)+'?</p><button type="button" class="rf__texto-botao" data-economia-cancelar-exclusao>Cancelar</button><button type="button" class="rf__texto-botao" data-economia-confirmar-exclusao>Confirmar exclusão</button></li>':'');
  }
  function render(){
    if(!tela)return;
    const d=dados(),locked=percentualRascunho===null,r=resumo(locked?d.goalPercent:percentualRascunho);
    const valorDisponivel=Math.max(0,centavos(d.totalGuardado));
    const historyDeposit=r.registros.filter(function(x){return x.tipo==='deposito';});
    const historyWithdraw=r.registros.filter(function(x){return x.tipo==='retirada';});
    const listaAtual=abaEcon==='retiradas'
      ?(historyWithdraw.map(linhaRegisto).join('')||'<li class="rf__vazio">Nenhuma retirada registrada neste mês.</li>')
      :(historyDeposit.map(linhaRegisto).join('')||'<li class="rf__vazio">Nenhum depósito registrado neste mês.</li>');
    tela.corpo.innerHTML='<section class="rf">'
      +'<section class="rf__meta-economia"><button class="rf__meta-toggle" type="button" data-economia-meta aria-label="'+(locked?'Desbloquear meta':'Bloquear meta')+'" aria-pressed="'+(!locked)+'"><strong>'+r.percentual+'%</strong><span class="rf__meta-toggle-icone">'+iconeCadeado(!locked)+'</span></button>'
      +'<p class="rf__apoio">Percentual aplicado às entradas do mês.</p><input class="rf__slider" type="range" min="10" max="100" step="1" value="'+r.percentual+'" '+(locked?'disabled':'')+' data-economia-slider>'
      +'<p class="rf__nota">Progresso da meta: <strong>'+r.pct.toLocaleString('pt-BR',{maximumFractionDigits:1})+'%</strong></p><small class="rf__nota">A meta ideal é guardar 25% ou mais do seu orçamento</small></section>'
      +'<div class="rf__resumo rf__resumo--consultas"><div><span>Entradas do mês</span><strong>'+moeda.format(r.entrada/100)+'</strong></div><div><span>Meta estimada</span><strong>'+moeda.format(r.meta/100)+'</strong></div><div><span>Líquido do mês</span><strong>'+moeda.format(r.net/100)+'</strong></div><div><span>Falta para a meta</span><strong>'+moeda.format(Math.max(0,r.faltam)/100)+'</strong></div></div>'
      +'<section class="rf__destaque"><span>Saldo disponível</span><strong>'+moeda.format(valorDisponivel/100)+'</strong></section>'
      +'<div class="rf__acoes-duplas"><button type="button" class="rf__botao" data-economia-acao="deposito">+ Guardar</button><button type="button" class="rf__botao rf__botao--secundario" data-economia-acao="retirada">↗ Retirar</button></div>'
      +'<p class="rf__nota">Retirado: <strong>'+moeda.format(r.retiradas/100)+'</strong></p>'
      +(formulario?formularioHTML(formulario):'')
      +(reverter?'<div class="rf__confirmar"><p>O valor de '+moeda.format(reverter.valorCents/100)+' voltará às Economias.</p><button type="button" class="rf__texto-botao" data-economia-cancelar-reversao>Cancelar</button><button type="button" class="rf__texto-botao" data-economia-confirmar-reversao>Reverter retirada</button></div>':'')
      +'<div class="ct-det__abas" role="tablist">'
      +'<button type="button" class="ct-det__aba'+(abaEcon==='depositos'?' ct-det__aba--ativa':'')+'" data-economia-aba="depositos">Depósitos · '+historyDeposit.length+'</button>'
      +'<button type="button" class="ct-det__aba'+(abaEcon==='retiradas'?' ct-det__aba--ativa':'')+'" data-economia-aba="retiradas">Retiradas · '+historyWithdraw.length+'</button>'
      +'</div><ul class="lm__lista">'+listaAtual+'</ul>'
      +'</section>';
    window.CampoData.iniciar(tela.corpo);
  }
  function submit(e){
    const f=e.target.closest('[data-economia-form]');if(!f)return;
    e.preventDefault();
    const descricao=f.elements.descricao.value.trim(),valor=Number(f.elements.valor.value),data=f.elements.data.value;
    const contaDestino=f.elements.contaDestino?f.elements.contaDestino.value:'';
    if(!descricao||!Number.isFinite(valor)||valor<=0||!/^\d{4}-\d{2}-\d{2}$/.test(data))return;
    const d=dados(),c=centavos(valor);
    if(formulario==='retirada'&&c>centavos(d.totalGuardado))return;
    const recId='economia-'+Date.now();
    if(window.MODO_DADOS_REAIS&&window.MotorSync&&typeof window.MotorSync.mutarLedger==='function'){
      window.MotorSync.mutarLedger(function(l){
        if(!Array.isArray(l.records))l.records=[];
        if(formulario==='retirada'){
          l.records.push({id:'economias-resgate-'+Date.now(),type:'Entrada',description:'Retirada de Economias',date:data,amountCents:c,frequency:'unico'});
        }else{
          l.records.push({id:recId,type:'Economias',description:descricao,date:data,amountCents:c,frequency:'unico'});
        }
      });
      if(formulario!=='retirada'&&window.MotorContas&&typeof window.MotorContas.registrarEconomia==='function'){
        window.MotorContas.registrarEconomia(contaDestino||null,c,descricao,data,recId);
      }
      formulario='';render();return;
    }
    if(formulario==='retirada'){d.totalGuardado=Math.max(0,d.totalGuardado-valor);d.registros.push({id:recId,descricao:descricao,valorCents:c,data:data,tipo:'retirada'});}
    else{
      d.totalGuardado+=valor;d.registros.push({id:recId,descricao:descricao,valorCents:c,data:data,tipo:'deposito'});
      if(window.MotorContas&&typeof window.MotorContas.registrarEconomia==='function')window.MotorContas.registrarEconomia(contaDestino||null,c,descricao,data,recId);
    }
    formulario='';render();
  }
  function alterar(e){
    const slider=e.target.closest('[data-economia-slider]');if(!slider||percentualRascunho===null)return;
    percentualRascunho=Number(slider.value);agendarBloqueio();
    const strong=tela.corpo.querySelector('.rf__meta-percent strong');if(strong)strong.textContent=percentualRascunho+'%';
    const r=resumo(percentualRascunho),goal=tela.corpo.querySelector('.rf__resumo--consultas');
    if(goal)goal.innerHTML='<div><span>Entradas do mês</span><strong>'+moeda.format(r.entrada/100)+'</strong></div><div><span>Meta estimada</span><strong>'+moeda.format(r.meta/100)+'</strong></div><div><span>Líquido do mês</span><strong>'+moeda.format(r.net/100)+'</strong></div><div><span>Falta para a meta</span><strong>'+moeda.format(Math.max(0,r.faltam)/100)+'</strong></div>';
  }
  function clicar(e){
    const aba=e.target.closest('[data-economia-aba]');if(aba){abaEcon=aba.dataset.economiaAba;excluir=null;render();return;}
    const a=e.target.closest('[data-economia-acao]');if(a){formulario=a.dataset.economiaAcao;render();return;}
    if(e.target.closest('[data-economia-cancelar]')){formulario='';render();return;}
    if(e.target.closest('[data-economia-meta]')){
      if(percentualRascunho===null){percentualRascunho=Number(dados().goalPercent)||10;agendarBloqueio();}
      else{
        const novoPct=Math.max(10,Math.min(100,Math.round(Number(percentualRascunho)||10)));
        dados().goalPercent=novoPct;percentualRascunho=null;limparTemporizador();
        if(window.MODO_DADOS_REAIS&&window.MotorSync&&typeof window.MotorSync.mutarLedger==='function'){
          window.MotorSync.mutarLedger(function(l){
            l.indicatorSettings=Object.assign({},l.indicatorSettings||{},{goalBasisPoints:novoPct*100});
          });
        }else if(window.MotorPrincipal)window.MotorPrincipal.marcarAlteracao();
      }
      render();return;
    }
    const slider=e.target.closest('[data-economia-slider]');
    if(slider)alterar({target:slider,closest:function(){return slider;}});
    const exc=e.target.closest('[data-economia-excluir]');if(exc){excluir=dados().registros.find(function(x){return x.id===exc.dataset.economiaExcluir;})||null;render();return;}
    if(e.target.closest('[data-economia-cancelar-exclusao]')){excluir=null;render();return;}
    if(e.target.closest('[data-economia-confirmar-exclusao]')&&excluir){
      const alvoId=excluir.id,alvoVal=excluir.valorCents/100;
      if(window.MODO_DADOS_REAIS&&window.MotorSync&&typeof window.MotorSync.mutarLedger==='function'){
        window.MotorSync.mutarLedger(function(l){
          if(Array.isArray(l.records))l.records=l.records.filter(function(x){return x.id!==alvoId;});
        });
        excluir=null;render();return;
      }
      const d=dados();d.totalGuardado=Math.max(0,(Number(d.totalGuardado)||0)-alvoVal);d.registros=d.registros.filter(function(x){return x.id!==alvoId;});excluir=null;if(window.MotorPrincipal)window.MotorPrincipal.marcarAlteracao();render();return;
    }
    const rev=e.target.closest('[data-economia-reverter]');if(rev){reverter=dados().registros.find(function(x){return x.id===rev.dataset.economiaReverter;});render();return;}
    if(e.target.closest('[data-economia-cancelar-reversao]')){reverter=null;render();return;}
    if(e.target.closest('[data-economia-confirmar-reversao]')&&reverter){
      const alvoId=reverter.id;
      if(window.MODO_DADOS_REAIS&&window.MotorSync&&typeof window.MotorSync.mutarLedger==='function'){
        window.MotorSync.mutarLedger(function(l){
          if(Array.isArray(l.records))l.records=l.records.filter(function(x){return x.id!==alvoId;});
        });
        reverter=null;render();return;
      }
      dados().totalGuardado+=reverter.valorCents/100;reverter.revertida=true;reverter=null;if(window.MotorPrincipal)window.MotorPrincipal.marcarAlteracao();render();
    }
  }
  function abrir(){limparTemporizador();percentualRascunho=null;tela=window.TelaInterna.abrir('Economia','economia');if(!tela)return;tela.el.addEventListener('click',clicar);tela.el.addEventListener('submit',submit);tela.el.addEventListener('input',alterar);formulario='';reverter=null;excluir=null;abaEcon='depositos';render();}
  document.addEventListener('periodo-alterado',function(){if(window.TelaInterna&&window.TelaInterna.estaAtiva('economia'))render();});
  document.addEventListener('tela-interna-saiu',function(evento){if(evento.detail&&evento.detail.id==='economia'){limparTemporizador();percentualRascunho=null;}});
  window.SubtelaEconomia={abrir:abrir};
})();
/* SUBTELA: CARTÕES — demonstração do módulo V2 em memória. */
(function () {
  let tela = null;
  let formulario = '';
  let cartaoAtual = null;
  let excluirId = null;
  let confirmarTimer = null;
  const IC_CARTAO = {editar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L8 18l-4 1 1-4Z"/></svg>',excluir:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/></svg>'};
  const moeda = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  const cores = ['grafite','cinza','prata','claro'];
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function hoje(){return window.PeriodoApp?window.PeriodoApp.dataISO():(window.MeuMes&&window.MeuMes.dataSelecionada?window.MeuMes.dataSelecionada():window.CampoData.dataISO(new Date()));}
  function mesRef(){return String(hoje()).slice(0,7);}
  function centavos(v){return Math.round((Number(v)||0)*100);}
  function dataBR(iso){return window.CampoData.dataBR(iso);}
  function dados(){
    const lista=window.MotorPrincipal?window.MotorPrincipal.cartoes():[];
    lista.forEach(function(c){
      if(c.limitCents===undefined&&c.limite!==undefined)c.limitCents=centavos(c.limite);
      if(c.name===undefined)c.name=c.nome||'Cartão';
      if(c.closingDay===undefined)c.closingDay=20;
      if(c.dueDay===undefined)c.dueDay=Number(String(c.vencimento||'').slice(8,10))||5;
      if(!Array.isArray(c.purchases))c.purchases=[];
      if(c.fatura&&c.purchases.length===0)c.purchases.push({id:c.id+'-legado',description:'Fatura anterior',date:mesRef()+'-10',amountCents:centavos(c.fatura),installments:1});
    });
    if(!lista.length&&!window.MODO_DADOS_REAIS)lista.push(
      {id:'cartao-01',name:'Cartão principal',closingDay:20,dueDay:10,limitCents:800000,color:'grafite',tone:0,purchases:[{id:'compra-01',description:'Compras do mês',date:'2026-12-10',amountCents:124050,installments:1}]},
      {id:'cartao-02',name:'Cartão digital',closingDay:25,dueDay:15,limitCents:350000,color:'prata',tone:0,purchases:[{id:'compra-02',description:'Compras digitais',date:'2026-12-08',amountCents:68520,installments:1}]}
    );
    return lista;
  }
  function marcarAlteracao(){if(window.MotorPrincipal)window.MotorPrincipal.marcarAlteracao();}
  function config(c, data) {
    const historico=(c.history||[]).filter(function(h){return !h.effectiveDate||h.effectiveDate<=data;}).sort(function(a,b){return String(a.effectiveDate||'').localeCompare(String(b.effectiveDate||''));});
    const h=historico[historico.length-1]||{};
    return {closingDay:h.closingDay||c.closingDay||20,dueDay:h.dueDay||c.dueDay||5};
  }
  function comprasDoMes(c) {
    return c.purchases.filter(function(p){return String(p.date||'').slice(0,7)===mesRef();});
  }
  function valorCompra(p) {
    return p.installmentMode==='per-installment' ? Number(p.amountCents)||0 : Math.round((Number(p.amountCents)||0)/Math.max(1,Number(p.installments)||1));
  }
  function avancarMes(iso,meses){
    const p=String(iso).split('-').map(Number),dia=Math.min(p[2]||1,28),d=new Date(p[0],p[1]-1+meses,dia);
    return window.CampoData.dataISO(d);
  }
  function resumoCartao(c) {
    const compras=comprasDoMes(c);
    let usada=compras.reduce(function(s,p){return s+valorCompra(p);},0);
    let fatura=usada;
    const limite=Number(c.limitCents)||0;
    if(window.MODO_DADOS_REAIS&&window.MotorFinanceiroV2&&window.DADOS_OFICIAIS&&Array.isArray(window.DADOS_OFICIAIS.cards)){
      try{
        const bills=window.MotorFinanceiroV2.invoiceSchedule(window.DADOS_OFICIAIS.cards,window.DADOS_OFICIAIS.purchases||[]).filter(function(b){return b.cardId===c.id;});
        const ym=mesRef(),hojeIso=hoje();
        fatura=bills.filter(function(b){return String(b.dueDate||'').slice(0,7)===ym;}).reduce(function(s,b){return s+(Number(b.amountCents)||0);},0);
        usada=bills.filter(function(b){return String(b.dueDate||'')>=hojeIso;}).reduce(function(s,b){return s+(Number(b.amountCents)||0);},0);
      }catch(_){}
    }
    return {compras:compras,usada:usada,fatura:fatura,disponivel:c.limitCents===undefined?null:limite-usada,percentual:limite>0?Math.min(100,usada/limite*100):0};
  }
  const CORES_V2=[['grafite','Grafite'],['preto','Preto'],['vermelho','Vermelho'],['verde','Verde'],['roxo','Roxo'],['azul','Azul'],['laranja','Laranja'],['amarelo','Amarelo'],['dourado','Dourado'],['prata','Prata'],['rosa','Rosa'],['azul-marinho','Azul-marinho']];
  const CHIP_SVG='<svg class="rf__cartao-chip" viewBox="0 0 36 26" width="34" height="24" aria-hidden="true"><rect x="1" y="1" width="34" height="24" rx="5" fill="#cdbb87" stroke="#8a7956" stroke-width="1.2"/><path d="M1 9h10M25 9h10M1 17h10M25 17h10M12 1v24M24 1v24" stroke="#8a7956" stroke-width="1"/></svg>';
  function formCartao(c) {
    const data=c&&c.history&&c.history.length?c.history[c.history.length-1].effectiveDate:hoje();
    const corAtual=(c&&c.color)||'grafite';
    const opts=CORES_V2.map(function(par){return '<option value="'+par[0]+'" '+(corAtual===par[0]?'selected':'')+'>'+par[1]+'</option>';}).join('');
    return '<form class="rf__form" data-cartao-form>'
      +'<label>Nome do cartão<input type="text" name="name" maxlength="80" required value="'+esc(c&&c.name||'')+'" placeholder="Ex.: Cartão principal"></label>'
      +'<div class="rf__campos"><label>Fechamento<input type="number" inputmode="numeric" name="closing" min="1" max="31" step="1" required value="'+(c?config(c,hoje()).closingDay:20)+'"></label>'
      +'<label>Vencimento<input type="number" inputmode="numeric" name="due" min="1" max="31" step="1" required value="'+(c?config(c,hoje()).dueDay:5)+'"></label></div>'
      +(c?window.CampoData.html('effective','Vigência dos novos dias',data):'')
      +'<label>Cor do cartão<select name="color">'+opts+'</select></label>'
      +'<label>Limite (R$)<input type="number" inputmode="decimal" name="limit" min="0" step="0.01" placeholder="Opcional" value="'+(c&&c.limitCents!==undefined?(c.limitCents/100).toFixed(2):'')+'"></label>'
      +'<div class="rf__acoes-form"><button type="button" class="rf__botao rf__botao--secundario" data-cartao-cancelar>Cancelar</button><button type="submit" class="rf__botao">'+(c?'Salvar cartão':'Cadastrar cartão')+'</button></div></form>';
  }
  function formCompra(c) {
    return '<form class="rf__form" data-compra-cartao>'
      +'<label>Descrição<input type="text" name="description" maxlength="90" required placeholder="Ex.: Compra no supermercado"></label>'
      +'<label>Valor (R$)<input type="number" inputmode="decimal" name="amount" min="0.01" step="0.01" required placeholder="0,00"></label>'
      +'<div class="rf__campos">'+window.CampoData.html('date','Data',hoje())+'<label>Parcelas<input type="number" inputmode="numeric" name="installments" min="1" max="36" step="1" value="1" required></label></div>'
      +'<label>Modo do valor<select name="mode"><option value="total">Valor total</option><option value="per-installment">Valor por parcela</option></select></label>'
      +'<div class="rf__acoes-form"><button type="button" class="rf__botao rf__botao--secundario" data-cartao-cancelar>Cancelar</button><button class="rf__botao" type="submit">Registrar compra</button></div></form>';
  }
  function render() {
    if(!tela)return;
    const lista=dados();
    const cards=lista.map(function(c){
      const r=resumoCartao(c),cfg=config(c,hoje()),tone=esc(c.color||'grafite');
      const excedido=c.limitCents!==undefined&&r.usada>c.limitCents?r.usada-c.limitCents:0;
      const dispClasse=r.disponivel===null?'':(r.disponivel<=0?'val--neg':'val--pos');
      const available=r.disponivel===null?'—':moeda.format(Math.max(0,r.disponivel)/100);
      const compras=r.compras.slice().sort(function(a,b){return b.date.localeCompare(a.date);});
      const due=mesRef()+'-'+String(cfg.dueDay).padStart(2,'0');
      const abaCard=abasCartao[c.id]||'compras';
      const purchaseRows=compras.map(function(p){
        const conf=excluirId==='compra:'+p.id;
        return '<li class="lm__item"><div class="lm__linha-wrap">'+window.LinhaMovimentacao.render({id:p.id,nome:p.description,data:p.date,tipo:'saida',tipoLancamento:'cartao',valor:-valorCompra(p)/100},{clicavel:false})+'</div><button type="button" class="rf__icone-acao rf__icone-acao--perigo" data-compra-excluir="'+esc(p.id)+'" data-compra-cartao-id="'+esc(c.id)+'" aria-label="Excluir compra" title="Excluir compra">'+IC_CARTAO.excluir+'</button></li>'
          +(conf?'<li class="rf__confirmar"><p>Excluir compra?</p><button type="button" class="rf__texto-botao" data-cartao-cancelar>Cancelar</button><button type="button" class="rf__texto-botao" data-compra-excluir="'+esc(p.id)+'" data-compra-cartao-id="'+esc(c.id)+'">Confirmar exclusão</button></li>':'');
      }).join('');
      let upcoming=[];
      if(window.MODO_DADOS_REAIS&&window.MotorFinanceiroV2&&typeof window.MotorFinanceiroV2.invoiceSchedule==='function'&&window.DADOS_OFICIAIS){
        upcoming=window.MotorFinanceiroV2.invoiceSchedule(window.DADOS_OFICIAIS.cards||[],window.DADOS_OFICIAIS.purchases||[])
          .filter(function(inv){return inv.cardId===c.id&&String(inv.dueDate||'').slice(0,7)>mesRef();})
          .map(function(inv){return{id:c.id+'-'+inv.dueDate,description:'Fatura · '+c.name,date:inv.dueDate,amountCents:inv.amountCents};});
      }else{
        c.purchases.forEach(function(p){
          const count=Math.max(1,Number(p.installments)||1);
          for(let i=1;i<count;i++){
            const date=avancarMes(p.date,i);
            if(date.slice(0,7)>mesRef())upcoming.push({id:p.id+'-parcela-'+(i+1),description:p.description+' · '+(i+1)+'/'+count,date:date,amountCents:valorCompra(p)});
          }
        });
      }
      upcoming.sort(function(a,b){return a.date.localeCompare(b.date);});
      const corpoAba=abaCard==='futuras'
        ?'<ul class="lm__lista">'+(upcoming.map(function(p){return '<li class="lm__item">'+window.LinhaMovimentacao.render({id:p.id,nome:p.description,data:p.date,tipo:'saida',tipoLancamento:'cartao',valor:-p.amountCents/100},{clicavel:false})+'</li>';}).join('')||'<li class="rf__vazio">Nenhuma fatura futura registrada.</li>')+'</ul>'
        :'<ul class="lm__lista">'+(purchaseRows||'<li class="rf__vazio">Nenhuma compra registrada neste mês.</li>')+'</ul>';
      const inlineForm=cartaoAtual===c.id?(formulario==='editar'?formCartao(c):formulario==='compra'?formCompra(c):''):'';
      return '<article class="rf__cartao rf__cartao--'+tone+'"><div class="rf__cartao-topo"><strong>'+esc(c.name)+'</strong>'+CHIP_SVG+'</div>'
        +'<div class="rf__cartao-dias"><div><small>Fechamento</small><strong>Dia '+cfg.closingDay+'</strong></div><div class="rf__cartao-dir"><small>Vencimento</small><strong>Dia '+cfg.dueDay+'</strong></div></div>'
        +'<div class="rf__cartao-metricas"><div><small>Fatura do mês</small><strong>'+moeda.format(r.fatura/100)+'</strong></div><div class="rf__cartao-dir"><small>Limite disponível</small><strong class="'+dispClasse+'">'+available+'</strong></div></div>'
        +(c.limitCents===undefined?'<p class="rf__nota">Limite não informado.</p>':'<div class="rf__progresso"><div class="rf__trilho"><span style="width:'+r.percentual.toFixed(1)+'%"></span></div><div class="rf__cartao-limites"><span>Total: '+moeda.format(c.limitCents/100)+'</span><span>Utilizado: '+moeda.format(r.usada/100)+'</span></div>'+(excedido>0?'<p class="rf__cartao-excedido">Limite estimado excedido em <strong>'+moeda.format(excedido/100)+'</strong>.</p>':'')+'</div>')
        +'<div class="ct__barra-icones"><button type="button" class="rf__texto-botao" style="margin-right:auto" data-cartao-compra="'+c.id+'">+ Registrar compra</button><button type="button" class="ct__btn-icone" data-cartao-editar="'+c.id+'" aria-label="Editar cartão" title="Editar cartão">'+IC_CARTAO.editar+'</button><button type="button" class="ct__btn-icone'+(excluirId===c.id?' ct__btn-icone--confirmar':'')+'" data-cartao-excluir="'+c.id+'" aria-label="'+(excluirId===c.id?'Toque novamente para confirmar exclusão':'Excluir cartão')+'" title="'+(excluirId===c.id?'Confirmar exclusão':'Excluir cartão')+'">'+IC_CARTAO.excluir+(excluirId===c.id?'<span class="ct__confirmar-txt">Confirmar?</span>':'')+'</button></div>'
        +inlineForm
        +'<div class="ct-det__abas" role="tablist" style="margin-top:8px">'
        +'<button type="button" class="ct-det__aba'+(abaCard==='compras'?' ct-det__aba--ativa':'')+'" data-cartao-aba="compras" data-cartao-aba-id="'+c.id+'">Compras · '+compras.length+'</button>'
        +'<button type="button" class="ct-det__aba'+(abaCard==='futuras'?' ct-det__aba--ativa':'')+'" data-cartao-aba="futuras" data-cartao-aba-id="'+c.id+'">Próximas · '+upcoming.length+'</button>'
        +'</div>'+corpoAba+'</article>';
    }).join('');
    tela.corpo.innerHTML='<section class="rf"><button class="rf__botao" type="button" data-cartao-novo>Cadastrar cartão</button>'
      +(formulario==='novo'?formCartao(null):'')
      +'<h3 class="rf__titulo-secao">Meus cartões</h3>'
      +(cards||'<p class="rf__vazio">Nenhum cartão ativo cadastrado.</p>')
      +'</section>';
    window.CampoData.iniciar(tela.corpo);
    if(formulario){const f=tela.corpo.querySelector('[data-cartao-form],[data-compra-cartao]');if(f&&f.scrollIntoView)f.scrollIntoView({behavior:'smooth',block:'nearest'});}
  }
  function submit(e) {
    const cardForm=e.target.closest('[data-cartao-form]');
    if(cardForm){
      e.preventDefault();
      const nome=cardForm.elements.name.value.trim(),closing=Number(cardForm.elements.closing.value),due=Number(cardForm.elements.due.value);
      const color=cardForm.elements.color.value,limit=cardForm.elements.limit.value;
      if(!nome||closing<1||closing>31||due<1||due>31)return;
      if(window.MODO_DADOS_REAIS&&window.MotorSync&&typeof window.MotorSync.mutarLedger==='function'){
        window.MotorSync.mutarLedger(function(l){
          if(!Array.isArray(l.cards))l.cards=[];
          const existing=cartaoAtual?l.cards.find(function(x){return x.id===cartaoAtual;}):null;
          if(existing){
            existing.name=nome;existing.closingDay=closing;existing.dueDay=due;existing.color=color;
            if(limit!=='')existing.limitCents=centavos(limit);
          }else{
            const novo={id:'cartao-'+Date.now(),name:nome,closingDay:closing,dueDay:due,color:color};
            if(limit!=='')novo.limitCents=centavos(limit);
            l.cards.push(novo);
          }
        });
        formulario='';cartaoAtual=null;render();return;
      }
      const lista=dados(),c=lista.find(function(x){return x.id===cartaoAtual;});
      if(c){
        if(closing!==config(c,hoje()).closingDay||due!==config(c,hoje()).dueDay){
          c.history=c.history||[];c.history.push({closingDay:closing,dueDay:due,effectiveDate:cardForm.elements.effective.value});
        }
        c.name=nome;c.color=color;
        if(limit!=='')c.limitCents=centavos(limit);
      }else{
        lista.push({id:'cartao-'+Date.now(),name:nome,closingDay:closing,dueDay:due,color:color,limitCents:limit===''?undefined:centavos(limit),purchases:[],history:[]});
      }
      marcarAlteracao();formulario='';cartaoAtual=null;render();return;
    }
    const buy=e.target.closest('[data-compra-cartao]');
    if(buy){
      e.preventDefault();
      const c=dados().find(function(x){return x.id===cartaoAtual;});
      if(!c)return;
      const amount=Number(buy.elements.amount.value),installments=Number(buy.elements.installments.value);
      if(!Number.isFinite(amount)||amount<=0||!Number.isInteger(installments)||installments<1||installments>36)return;
      if(window.MODO_DADOS_REAIS&&window.MotorSync&&typeof window.MotorSync.mutarLedger==='function'){
        window.MotorSync.mutarLedger(function(l){
          if(!Array.isArray(l.purchases))l.purchases=[];
          l.purchases.push({id:'compra-'+Date.now(),cardId:c.id,description:buy.elements.description.value.trim(),date:buy.elements.date.value,amountCents:centavos(amount),installments:installments,amountMode:buy.elements.mode.value==='per-installment'?'parcela':'total'});
        });
        formulario='';cartaoAtual=null;render();return;
      }
      c.purchases.push({id:'compra-'+Date.now(),description:buy.elements.description.value.trim(),date:buy.elements.date.value,amountCents:centavos(amount),installments:installments,installmentMode:buy.elements.mode.value});
      marcarAlteracao();
      formulario='';cartaoAtual=null;render();
    }
  }
  const abasCartao={};
  function click(e){
    const aba=e.target.closest('[data-cartao-aba]');if(aba){abasCartao[aba.dataset.cartaoAbaId]=aba.dataset.cartaoAba;render();return;}
    const t=e.target.closest('[data-cartao-novo]');if(t){e.preventDefault();clearTimeout(confirmarTimer);excluirId=null;formulario='novo';cartaoAtual=null;render();return;}
    const ed=e.target.closest('[data-cartao-editar]');if(ed){e.preventDefault();clearTimeout(confirmarTimer);excluirId=null;formulario='editar';cartaoAtual=ed.dataset.cartaoEditar;render();return;}
    const pu=e.target.closest('[data-cartao-compra]');if(pu){e.preventDefault();clearTimeout(confirmarTimer);excluirId=null;formulario='compra';cartaoAtual=pu.dataset.cartaoCompra;render();return;}
    const dc=e.target.closest('[data-compra-excluir]');if(dc){const pid=dc.dataset.compraExcluir,cid=dc.dataset.compraCartaoId,chave='compra:'+pid;if(excluirId===chave){clearTimeout(confirmarTimer);excluirId=null;if(window.MODO_DADOS_REAIS&&window.MotorSync&&typeof window.MotorSync.mutarLedger==='function'){window.MotorSync.mutarLedger(function(l){l.purchases=(l.purchases||[]).filter(function(p){return p.id!==pid;});});}else{const card=dados().find(function(x){return x.id===cid;});if(card)card.purchases=(card.purchases||[]).filter(function(p){return p.id!==pid;});marcarAlteracao();}render();return;}clearTimeout(confirmarTimer);excluirId=chave;render();confirmarTimer=setTimeout(function(){excluirId=null;if(window.TelaInterna&&window.TelaInterna.estaAtiva('cartoes'))render();},4500);return;}
    const de=e.target.closest('[data-cartao-excluir]');if(de){const id=de.dataset.cartaoExcluir;if(excluirId===id){clearTimeout(confirmarTimer);if(window.MODO_DADOS_REAIS&&window.MotorSync&&typeof window.MotorSync.mutarLedger==='function'){window.MotorSync.mutarLedger(function(l){l.cards=(l.cards||[]).filter(function(x){return x.id!==id;});l.purchases=(l.purchases||[]).filter(function(p){return p.cardId!==id;});});}else{const a=dados(),i=a.findIndex(function(x){return x.id===id;});if(i>=0)a.splice(i,1);marcarAlteracao();}formulario='';cartaoAtual=null;excluirId=null;render();return;}clearTimeout(confirmarTimer);excluirId=id;render();confirmarTimer=setTimeout(function(){excluirId=null;if(window.TelaInterna&&window.TelaInterna.estaAtiva('cartoes'))render();},4500);return;}
    if(e.target.closest('[data-cartao-cancelar]')){clearTimeout(confirmarTimer);formulario='';excluirId=null;render();return;}
  }
  function abrir(){clearTimeout(confirmarTimer);confirmarTimer=null;excluirId=null;tela=window.TelaInterna.abrir('Cartões','cartoes');if(!tela)return;tela.el.addEventListener('click',click);tela.el.addEventListener('submit',submit);formulario='';cartaoAtual=null;excluirId=null;render();}
  document.addEventListener('tela-interna-saiu',function(){clearTimeout(confirmarTimer);confirmarTimer=null;excluirId=null;});
  document.addEventListener('periodo-alterado',function(){if(window.TelaInterna&&window.TelaInterna.estaAtiva('cartoes'))render();});
  window.SubtelaCartoes={abrir:abrir};
})();
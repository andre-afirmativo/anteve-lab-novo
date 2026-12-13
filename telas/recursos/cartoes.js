/* SUBTELA: CARTÕES — demonstração do módulo V2 em memória. */
(function () {
  let tela = null;
  let formulario = '';
  let cartaoAtual = null;
  let excluirId = null;
  const moeda = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  const cores = ['grafite','cinza','prata','claro'];
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function hoje(){return window.PeriodoApp?window.PeriodoApp.dataISO():(window.MeuMes&&window.MeuMes.dataSelecionada?window.MeuMes.dataSelecionada():window.CampoData.dataISO(new Date()));}
  function mesRef(){return String(hoje()).slice(0,7);}
  function centavos(v){return Math.round((Number(v)||0)*100);}
  function dataBR(iso){return window.CampoData.dataBR(iso);}
  function dados(){
    const raiz=window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={});
    raiz.recursos=raiz.recursos||{};
    if(!Array.isArray(raiz.recursos.cartoes))raiz.recursos.cartoes=[];
    raiz.recursos.cartoes=raiz.recursos.cartoes.map(function(c){
      if(c.limitCents===undefined&&c.limite!==undefined)c.limitCents=centavos(c.limite);
      if(c.name===undefined)c.name=c.nome||'Cartão';
      if(c.closingDay===undefined)c.closingDay=20;
      if(c.dueDay===undefined)c.dueDay=Number(String(c.vencimento||'').slice(8,10))||5;
      if(!Array.isArray(c.purchases))c.purchases=[];
      if(c.fatura&&c.purchases.length===0)c.purchases.push({id:c.id+'-legado',description:'Fatura anterior',date:mesRef()+'-10',amountCents:centavos(c.fatura),installments:1});
      return c;
    });
    if(!raiz.recursos.cartoes.length)raiz.recursos.cartoes=[
      {id:'cartao-01',name:'Cartão principal',closingDay:20,dueDay:10,limitCents:800000,color:'grafite',tone:0,purchases:[{id:'compra-01',description:'Compras do mês',date:'2026-12-10',amountCents:124050,installments:1}]},
      {id:'cartao-02',name:'Cartão digital',closingDay:25,dueDay:15,limitCents:350000,color:'prata',tone:0,purchases:[{id:'compra-02',description:'Compras digitais',date:'2026-12-08',amountCents:68520,installments:1}]}
    ];
    return raiz.recursos.cartoes;
  }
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
    const usada=compras.reduce(function(s,p){return s+valorCompra(p);},0);
    const fatura=compras.reduce(function(s,p){return s+valorCompra(p);},0);
    const limite=Number(c.limitCents)||0;
    return {compras:compras,usada:usada,fatura:fatura,disponivel:c.limitCents===undefined?null:limite-usada,percentual:limite>0?Math.min(100,usada/limite*100):0};
  }
  function formCartao(c) {
    const data=c&&c.history&&c.history.length?c.history[c.history.length-1].effectiveDate:hoje();
    const opts=cores.map(function(k){return '<option value="'+k+'" '+((c&&c.color||'grafite')===k?'selected':'')+'>'+({grafite:'Grafite',cinza:'Cinza',prata:'Prata',claro:'Claro'}[k])+'</option>';}).join('');
    return '<form class="rf__form" data-cartao-form>'
      +'<label>Nome do cartão<input type="text" name="name" maxlength="80" required value="'+esc(c&&c.name||'')+'" placeholder="Ex.: Cartão principal"></label>'
      +'<div class="rf__campos"><label>Fechamento<input type="number" inputmode="numeric" name="closing" min="1" max="31" step="1" required value="'+(c?config(c,hoje()).closingDay:20)+'"></label>'
      +'<label>Vencimento<input type="number" inputmode="numeric" name="due" min="1" max="31" step="1" required value="'+(c?config(c,hoje()).dueDay:5)+'"></label></div>'
      +(c?window.CampoData.html('effective','Vigência dos novos dias',data):'')
      +'<label>Cor do cartão<select name="color">'+opts+'</select></label>'
      +'<label>Tonalidade<input type="range" name="tone" min="-30" max="30" step="1" value="'+(c&&c.tone||0)+'"></label>'
      +'<label>Limite (R$)<input type="number" inputmode="decimal" name="limit" min="0" step="0.01" placeholder="Opcional" value="'+(c&&c.limitCents!==undefined?(c.limitCents/100).toFixed(2):'')+'"></label>'
      +'<div class="rf__acoes-form"><button type="button" class="rf__botao rf__botao--secundario" data-cartao-cancelar>Cancelar</button><button type="submit" class="rf__botao">'+(c?'Salvar cartão':'Cadastrar cartão')+'</button></div></form>';
  }
  function formCompra(c) {
    return '<form class="rf__form" data-compra-cartao>'
      +'<label>Descrição<input type="text" name="description" maxlength="90" required placeholder="Ex.: Compra no supermercado"></label>'
      +'<label>Valor (R$)<input type="number" inputmode="decimal" name="amount" min="0.01" step="0.01" required placeholder="0,00"></label>'
      +'<div class="rf__campos">'+window.CampoData.html('date','Data',hoje())+'<label>Parcelas<input type="number" inputmode="numeric" name="installments" min="1" max="36" step="1" value="1" required></label></div>'
      +'<label>Modo do valor<select name="mode"><option value="total">Valor total</option><option value="per-installment">Valor por parcela</option></select></label>'
      +'<button class="rf__botao" type="submit">Registrar compra</button></form>';
  }
  function render() {
    if(!tela)return;
    const lista=dados();
    const cards=lista.map(function(c){
      const r=resumoCartao(c),cfg=config(c,hoje()),tone=esc(c.color||'grafite');
      const available=r.disponivel===null?'<strong>—</strong>':moeda.format(Math.max(0,r.disponivel)/100);
      const compras=r.compras.slice().sort(function(a,b){return b.date.localeCompare(a.date);});
      const due=mesRef()+'-'+String(cfg.dueDay).padStart(2,'0');
      const faturas='<details class="rf__manage"><summary>Faturas do mês · 1</summary><div class="rf__manage-body"><div class="rf__metric-row"><span>Vencimento</span><strong>'+dataBR(due)+'</strong></div><div class="rf__metric-row"><span>Valor da fatura</span><strong>'+moeda.format(r.fatura/100)+'</strong></div></div></details>';
      const purchaseRows=compras.map(function(p){return '<li class="lm__item">'+window.LinhaMovimentacao.render({id:p.id,nome:p.description,data:p.date,tipo:'saida',tipoLancamento:'cartao',valor:-valorCompra(p)/100},{clicavel:false})+'</li>';}).join('');
      const purchaseList='<details class="rf__manage"><summary>Compras realizadas no mês · '+compras.length+'</summary><div class="rf__manage-body"><ul class="lm__lista">'+(purchaseRows||'<li class="rf__vazio">Nenhuma compra registrada neste mês.</li>')+'</ul></div></details>';
      const upcoming=[];
      c.purchases.forEach(function(p){
        const count=Math.max(1,Number(p.installments)||1);
        for(let i=1;i<count;i++){
          const date=avancarMes(p.date,i);
          if(date.slice(0,7)>mesRef())upcoming.push({id:p.id+'-parcela-'+(i+1),description:p.description+' · '+(i+1)+'/'+count,date:date,amountCents:valorCompra(p)});
        }
      });
      upcoming.sort(function(a,b){return a.date.localeCompare(b.date);});
      const futureList='<details class="rf__manage"><summary>Próximas faturas · '+upcoming.length+'</summary><div class="rf__manage-body"><ul class="lm__lista">'+(upcoming.map(function(p){return '<li class="lm__item">'+window.LinhaMovimentacao.render({id:p.id,nome:p.description,data:p.date,tipo:'saida',tipoLancamento:'cartao',valor:-p.amountCents/100},{clicavel:false})+'</li>';}).join('')||'<li class="rf__vazio">Nenhuma fatura futura registrada.</li>')+'</ul></div></details>';
      return '<article class="rf__cartao rf__cartao--'+tone+'"><div class="rf__cartao-topo"><strong>'+esc(c.name)+'</strong>'+window.ICONES.cartao+'</div>'
        +'<div class="rf__cartao-dias"><div><small>Fechamento</small><strong>Dia '+cfg.closingDay+'</strong></div><div><small>Vencimento</small><strong>Dia '+cfg.dueDay+'</strong></div></div>'
        +'<div class="rf__cartao-metricas"><div><small>Fatura do mês</small><strong>'+moeda.format(r.fatura/100)+'</strong></div><div><small>Limite disponível</small><strong>'+available+'</strong></div></div>'
        +(c.limitCents===undefined?'<p class="rf__nota">Limite não informado.</p>':'<div class="rf__progresso"><div class="rf__trilho"><span style="width:'+r.percentual.toFixed(1)+'%"></span></div><div class="rf__cartao-limites"><span>Total: '+moeda.format(c.limitCents/100)+'</span><span>Utilizado: '+moeda.format(r.usada/100)+'</span></div></div>')
        +'<details class="rf__manage"><summary>Gerenciar cartão</summary><div class="rf__manage-body"><button type="button" class="rf__texto-botao" data-cartao-compra="'+c.id+'">Registrar compra</button><button type="button" class="rf__texto-botao" data-cartao-editar="'+c.id+'">Editar cartão</button><button type="button" class="rf__texto-botao" data-cartao-excluir="'+c.id+'">Excluir cartão</button></div></details>'
        +faturas+purchaseList+futureList+'</article>';
    }).join('');
    tela.corpo.innerHTML='<section class="rf"><button class="rf__botao" type="button" data-cartao-novo>Cadastrar cartão</button><h3 class="rf__titulo-secao">Meus cartões</h3>'
      +(cards||'<p class="rf__vazio">Nenhum cartão ativo cadastrado.</p>')
      +(formulario==='novo'?formCartao(null):formulario==='editar'?formCartao(lista.find(function(c){return c.id===cartaoAtual;})):formulario==='compra'?formCompra(lista.find(function(c){return c.id===cartaoAtual;})):'')
      +(excluirId?'<div class="rf__confirmar"><p>Confirma a exclusão deste cartão?</p><button type="button" class="rf__botao rf__botao--secundario" data-cartao-cancelar>Cancelar</button><button type="button" class="rf__texto-botao" data-cartao-confirmar>Excluir cartão</button></div>':'')
      +'</section>';
    window.CampoData.iniciar(tela.corpo);
  }
  function submit(e) {
    const cardForm=e.target.closest('[data-cartao-form]');
    if(cardForm){
      e.preventDefault();
      const nome=cardForm.elements.name.value.trim(),closing=Number(cardForm.elements.closing.value),due=Number(cardForm.elements.due.value);
      const color=cardForm.elements.color.value,limit=cardForm.elements.limit.value;
      if(!nome||closing<1||closing>31||due<1||due>31)return;
      const lista=dados(),c=lista.find(function(x){return x.id===cartaoAtual;});
      if(c){
        if(closing!==config(c,hoje()).closingDay||due!==config(c,hoje()).dueDay){
          c.history=c.history||[];c.history.push({closingDay:closing,dueDay:due,effectiveDate:cardForm.elements.effective.value});
        }
        c.name=nome;c.color=color;c.tone=Number(cardForm.elements.tone.value)||0;
        if(limit!=='')c.limitCents=centavos(limit);
      }else{
        lista.push({id:'cartao-'+Date.now(),name:nome,closingDay:closing,dueDay:due,color:color,tone:Number(cardForm.elements.tone.value)||0,limitCents:limit===''?undefined:centavos(limit),purchases:[],history:[]});
      }
      formulario='';cartaoAtual=null;render();return;
    }
    const buy=e.target.closest('[data-compra-cartao]');
    if(buy){
      e.preventDefault();
      const c=dados().find(function(x){return x.id===cartaoAtual;});
      if(!c)return;
      const amount=Number(buy.elements.amount.value),installments=Number(buy.elements.installments.value);
      if(!Number.isFinite(amount)||amount<=0||!Number.isInteger(installments)||installments<1||installments>36)return;
      c.purchases.push({id:'compra-'+Date.now(),description:buy.elements.description.value.trim(),date:buy.elements.date.value,amountCents:centavos(amount),installments:installments,installmentMode:buy.elements.mode.value});
      formulario='';cartaoAtual=null;render();
    }
  }
  function click(e){
    const t=e.target.closest('[data-cartao-novo]');if(t){e.preventDefault();formulario='novo';cartaoAtual=null;render();return;}
    const ed=e.target.closest('[data-cartao-editar]');if(ed){formulario='editar';cartaoAtual=ed.dataset.cartaoEditar;render();return;}
    const pu=e.target.closest('[data-cartao-compra]');if(pu){formulario='compra';cartaoAtual=pu.dataset.cartaoCompra;render();return;}
    const de=e.target.closest('[data-cartao-excluir]');if(de){excluirId=de.dataset.cartaoExcluir;render();return;}
    if(e.target.closest('[data-cartao-cancelar]')){formulario='';excluirId=null;render();return;}
    if(e.target.closest('[data-cartao-confirmar]')){const a=dados(),i=a.findIndex(function(x){return x.id===excluirId;});if(i>=0)a.splice(i,1);formulario='';excluirId=null;render();}
  }
  function abrir(){tela=window.TelaInterna.abrir('Cartões','cartoes');if(!tela)return;tela.el.addEventListener('click',click);tela.el.addEventListener('submit',submit);formulario='';cartaoAtual=null;excluirId=null;render();}
  document.addEventListener('periodo-alterado',function(){if(window.TelaInterna&&window.TelaInterna.estaAtiva('cartoes'))render();});
  window.SubtelaCartoes={abrir:abrir};
})();
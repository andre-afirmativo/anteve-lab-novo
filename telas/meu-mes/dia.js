/* TELA DO DIA — resumo e movimentações baseados exclusivamente nos dados fictícios. */
(function(){
  const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  let tela=null,dataAtual='';
  function parseISO(value){
    const partes=String(value||'').split('-').map(Number);
    if(partes.length!==3||!partes.every(Number.isFinite)||partes[0]<1||partes[1]<1||partes[1]>12||partes[2]<1||partes[2]>31)return null;
    const data=new Date(partes[0],partes[1]-1,partes[2]);
    return data.getFullYear()===partes[0]&&data.getMonth()===partes[1]-1&&data.getDate()===partes[2]?data:null;
  }
  function iso(data){return [data.getFullYear(),String(data.getMonth()+1).padStart(2,'0'),String(data.getDate()).padStart(2,'0')].join('-');}
  function escapar(value){return String(value==null?'':value).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function mesDoDia(value){const p=value.split('-').map(Number),meses=window.DADOS_FICTICIOS&&window.DADOS_FICTICIOS.meses||[];return meses.find(function(item){return item.ano===p[0]&&item.mes===p[1];})||null;}
  function saldoDoDia(mes,value,rows){
    const pontos=(mes.serieSaldo||[]).filter(function(item){return item.data<=value;}).sort(function(a,b){return a.data.localeCompare(b.data);});
    const ponto=pontos.length?pontos[pontos.length-1]:null;let saldo=ponto?Number(ponto.saldo)||0:Number(mes.resumo&&mes.resumo.inicial)||0;
    rows.forEach(function(item){if((!ponto||item.data>ponto.data)&&item.data<=value)saldo+=Number(item.valor)||0;});return saldo;
  }
  function obterDados(value){
    const mes=mesDoDia(value),todos=mes&&mes.movimentacoes||[];
    const rows=todos.filter(function(item){return item.data===value;}).slice().sort(function(a,b){return String(a.id).localeCompare(String(b.id));});
    const entradas=rows.reduce(function(sum,item){return sum+(Number(item.valor)>0?Number(item.valor):0);},0);
    const resultado=rows.reduce(function(sum,item){return sum+(Number(item.valor)||0);},0);
    return {rows:rows,entradas:entradas,resultado:resultado,saldo:mes?saldoDoDia(mes,value,todos):0};
  }
  function render(){
    if(!tela||!dataAtual)return;const d=parseISO(dataAtual);if(!d)return;
    const dataLabel=d.toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long',year:'numeric'}),info=obterDados(dataAtual);
    const holiday=window.FeriadosBR?window.FeriadosBR.doDia(dataAtual):(dataAtual.endsWith('-12-25')?'Natal':null);
    const movimentos=info.rows.length?'<ul class="lm__lista">'+info.rows.map(function(item){return '<li class="lm__item">'+window.LinhaMovimentacao.render(item,{clicavel:true})+'</li>';}).join('')+'</ul>':'<p class="md__vazio">Sem movimentações neste dia.</p>';
    const cartoes=(window.DADOS_FICTICIOS&&window.DADOS_FICTICIOS.recursos&&Array.isArray(window.DADOS_FICTICIOS.recursos.cartoes))?window.DADOS_FICTICIOS.recursos.cartoes:[];
    const comprasDia=[];
    cartoes.forEach(function(c){
      (c.purchases||[]).forEach(function(p){
        if(p.date===dataAtual)comprasDia.push({id:p.id,nome:p.description+' · '+c.name+(p.installments>1?' ('+p.installments+'x)':''),data:p.date,tipo:'saida',tipoLancamento:'cartao',valor:-(Number(p.amountCents)||0)/100});
      });
    });
    const blocoCompras=comprasDia.length?'<div class="md__movimentos-topo"><h2>Compras no cartão</h2><small>'+comprasDia.length+'</small></div><ul class="lm__lista">'+comprasDia.map(function(c){return '<li class="lm__item">'+window.LinhaMovimentacao.render(c,{clicavel:false})+'</li>';}).join('')+'</ul>':'';
    const faixa=function(v){const c=Math.round((Number(v)||0)*100);return c<-50000?'vermelho-intenso':c<0?'vermelho-claro':c===0?'amarelo-muito-claro':c<100000?'amarelo-forte':c<200000?'verde-claro':'verde-escuro';};
    const resCls=info.resultado>0?'val--pos':info.resultado<0?'val--neg':'';
    const fmt=function(v,sinalPos){const n=Number(v)||0;return (n<0?'− ':(sinalPos&&n>0?'+ ':''))+MOEDA.format(Math.abs(n));};
    tela.corpo.innerHTML='<section class="md" aria-label="Resumo do dia"><p class="md__data">'+escapar(dataLabel)+'</p>'
      +(holiday?'<p class="md__feriado">Feriado: '+escapar(holiday)+'</p>':'')
      +'<div class="md__resumo" aria-label="Resumo financeiro do dia"><article><span>Entradas do dia</span><strong class="val--pos">'+moeda.format(info.entradas)+'</strong></article>'
      +'<article><span>Saldo do dia</span><strong class="band-txt--'+faixa(info.saldo)+'">'+fmt(info.saldo,false)+'</strong></article><article><span>Resultado do dia</span><strong class="'+resCls+'">'+fmt(info.resultado,true)+'</strong></article></div>'
      +'<div class="md__acoes"><button type="button" class="md__acao-principal" data-dia-novo>+ Novo neste dia</button><button type="button" class="md__acao-secundaria" data-dia-atividades>Atividades</button></div>'
      +'<div class="md__movimentos-topo"><h2>Movimentações</h2><small>'+info.rows.length+' '+(info.rows.length===1?'lançamento':'lançamentos')+'</small></div>'
      +movimentos+blocoCompras+'</section>';
  }
  function clicar(evento){
    const item=evento.target.closest('[data-lm-movimento]');
    if(item){if(window.DetalhesLancamento)window.DetalhesLancamento.abrir(item.getAttribute('data-lm-movimento'));return;}
    if(evento.target.closest('[data-dia-novo]')){if(window.FolhaLancamentos)window.FolhaLancamentos.abrir();return;}
    if(evento.target.closest('[data-dia-atividades]')&&window.SubtelaAtividades)window.SubtelaAtividades.abrir();
  }
  function abrir(value){
    const data=parseISO(value);if(!data)return false;dataAtual=iso(data);
    if(window.MeuMes&&window.MeuMes.atualizar)window.MeuMes.atualizar(dataAtual);
    if(window.CabecalhoApp)window.CabecalhoApp.definirPeriodo(dataAtual,'dia');
    tela=window.TelaInterna.abrir('Resumo do dia','dia',{voltarTexto:'Meu Mês',aoVoltar:function(){if(window.MapaApp)window.MapaApp.trocarTela('meu-mes');}});
    if(!tela)return false;tela.el.addEventListener('click',clicar);render();return true;
  }
  document.addEventListener('periodo-alterado',function(evento){
    if(!window.TelaInterna||!window.TelaInterna.estaAtiva('dia'))return;
    const detail=evento.detail||{};
    if(detail.modo&&detail.modo!=='dia'){if(window.MapaApp)window.MapaApp.trocarTela('meu-mes');return;}
    const novo=detail.data instanceof Date?iso(detail.data):String(detail.data||'');if(parseISO(novo)){dataAtual=novo;render();}
  });
  document.addEventListener('movimentacoes-atualizadas',function(){if(window.TelaInterna&&window.TelaInterna.estaAtiva('dia'))render();});
  window.TelaDia={abrir:abrir};
})();

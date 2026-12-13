/* SUBTELA: DIÁRIOS — resumo e gastos fictícios do dia. */
(function(){
  let tela=null;
  const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  const escapar=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function dados(){
    const raiz=window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={});raiz.recursos=raiz.recursos||{};
    if(!raiz.recursos.diarios)raiz.recursos.diarios={limite:180,gastoHoje:74.80,gastos:[
      {nome:'Café da manhã',categoria:'Alimentação',valor:18.50},
      {nome:'Almoço',categoria:'Alimentação',valor:32.00},
      {nome:'Transporte',categoria:'Deslocamento',valor:12.30},
      {nome:'Lanche',categoria:'Alimentação',valor:12.00}
    ]};
    return raiz.recursos.diarios;
  }
  function movimentacoesDiarias(){
    const raiz=window.DADOS_FICTICIOS||{},iso=window.MeuMes&&window.MeuMes.dataSelecionada?window.MeuMes.dataSelecionada():'2026-12-12';
    const p=String(iso).split('-').map(Number),mes=(raiz.meses||[]).find(m=>m.ano===p[0]&&m.mes===p[1]);
    return (mes&&mes.movimentacoes||[]).filter(m=>window.LinhaMovimentacao.tipo(m)==='diarios');
  }
  function render(){
    const d=dados(),percentual=d.limite>0?Math.min(100,Math.max(0,d.gastoHoje/d.limite*100)):0;
    const restantes=Math.max(0,d.limite-d.gastoHoje);
    tela.corpo.innerHTML='<section class="rf"><div class="rf__resumo"><div><span>Limite diário</span><strong>'+moeda.format(d.limite)+'</strong></div>'
      +'<div><span>Gasto de hoje</span><strong>'+moeda.format(d.gastoHoje)+'</strong></div><div><span>Disponível hoje</span><strong>'+moeda.format(restantes)+'</strong></div></div>'
      +'<div class="rf__progresso"><div class="rf__progresso-topo"><span>Uso do limite</span><strong>'+Math.round(percentual)+'%</strong></div><div class="rf__trilho"><span style="width:'+percentual.toFixed(1)+'%"></span></div></div>'
      +'<h3 class="rf__titulo-secao">Gastos diários</h3><ul class="lm__lista">'+(movimentacoesDiarias().length?movimentacoesDiarias().map(g=>'<li class="lm__item">'+window.LinhaMovimentacao.render(g,{clicavel:false})+'</li>').join(''):'<li class="rf__vazio">Nenhum gasto diário neste mês.</li>')+'</ul></section>';
  }
  function abrir(){if(!tela)tela=window.TelaCheia.criar('recurso-diarios','Diários');render();tela.abrir();}
  window.SubtelaDiarios={abrir:abrir};
})();
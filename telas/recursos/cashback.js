/* SUBTELA: CASHBACK — saldo e créditos fictícios. */
(function(){
  let tela=null;
  const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  const escapar=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function dados(){
    const raiz=window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={});raiz.recursos=raiz.recursos||{};
    if(!raiz.recursos.cashback)raiz.recursos.cashback={saldo:184.90,entradas:[
      {id:'cash-01',nome:'Compra no mercado',data:'10/12/2026',valor:12.50},
      {id:'cash-02',nome:'Compra em loja parceira',data:'06/12/2026',valor:28.40},
      {id:'cash-03',nome:'Compra de combustível',data:'02/12/2026',valor:8.00}
    ]};
    return raiz.recursos.cashback;
  }
  function abrir(){
    if(!tela)tela=window.TelaCheia.criar('recurso-cashback','Cashback');
    const d=dados();
    tela.corpo.innerHTML='<section class="rf"><div class="rf__destaque"><span>Cashback acumulado</span><strong>'+moeda.format(d.saldo)+'</strong></div>'
      +'<h3 class="rf__titulo-secao">Entradas recentes</h3><ul class="rf__lista">'+d.entradas.map(i=>'<li><span><strong>'+escapar(i.nome)+'</strong><small>'+escapar(i.data)+'</small></span><b>+'+moeda.format(i.valor)+'</b></li>').join('')+'</ul></section>';
    tela.abrir();
  }
  window.SubtelaCashback={abrir:abrir};
})();
/* ÍCONES CENTRAIS — desenhos de traço único e reutilizáveis. */
(function () {
  const base='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  const fim='</svg>';
  window.ICONES=Object.freeze({
    entrada:base+'<path d="M17 7L7 17M7 9v8h8"/>'+fim,
    saida:base+'<path d="M7 17L17 7M9 7h8v8"/>'+fim,
    diarios:base+'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01"/>'+fim,
    cartao:base+'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>'+fim,
    calendario:base+'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'+fim,
    economia:base+'<path d="M12 3v18M17 7.5c0-1.4-1.9-2.5-5-2.5S7 6.1 7 7.5s2.2 2.2 5 2.5 5 1.1 5 2.5-1.9 2.5-5 2.5-5-1.1-5-2.5"/>'+fim,
    alvo:base+'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'+fim,
    desafio:base+'<path d="M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'+fim,
    cashback:base+'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 9a7 7 0 0111.8-2L20 12M4 12l2.7 5a7 7 0 0011.8-2"/>'+fim,
    carteira:base+'<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 9h18M16 14h2M6 6V4h11"/>'+fim,
    calculadora:base+'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 16h.01M12 16h.01M16 16h.01"/>'+fim,
    porcentagem:base+'<circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/><path d="M19 5L5 19"/>'+fim,
    juros:base+'<path d="M4 18l5-5 4 3 7-9"/><path d="M14 7h6v6"/>'+fim,
    parcelas:base+'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 13h3M8 16h3M15 13h1M15 16h1"/>'+fim,
    metas:base+'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'+fim,
    resumo:base+'<path d="M4 19V5M4 19h16"/><rect x="7" y="12" width="3" height="5"/><rect x="12" y="8" width="3" height="9"/><rect x="17" y="5" width="3" height="12"/>'+fim,
    atividades:base+'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'+fim,
    exportar:base+'<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 14v6h14v-6"/>'+fim,
    notas:base+'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/>'+fim,
    compras:base+'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9l2 2 4-4M8 15h8"/>'+fim,
    lixeira:base+'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/>'+fim,
    mais:base+'<path d="M12 5v14M5 12h14"/>'+fim,
    check:base+'<path d="M5 12l4 4L19 6"/>'+fim,
    dinheiro:base+'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9h.01M18 15h.01"/>'+fim,
    seta:base+'<path d="M5 12h14M13 6l6 6-6 6"/>'+fim,
    calendarioCheck:base+'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15l2 2 5-5"/>'+fim,
    bolsa:base+'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M3 12h18"/>'+fim
  });
  function escapar(valor){return String(valor==null?'':valor).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  const rotulos={entrada:'Entrada',saida:'Saída',diarios:'Diários',cartao:'Cartão',economia:'Economia'};
  function tipo(item){
    const declarado=String(item&&(item.tipoLancamento||'')).toLowerCase();
    if(rotulos[declarado])return declarado;
    const cat=String(item&&item.categoria||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    if(cat.indexOf('diar')>=0)return'diarios';
    if(cat.indexOf('cartao')>=0)return'cartao';
    if(cat.indexOf('economia')>=0||cat.indexOf('reserva')>=0)return'economia';
    return item&&item.tipo==='entrada'?'entrada':'saida';
  }
  function dataCurta(valor){const texto=String(valor||'').trim(),iso=texto.match(/^(\d{4})-(\d{2})-(\d{2})/),br=texto.match(/^(\d{2})\/(\d{2})\/(\d{4})/);if(iso)return iso[3]+'/'+iso[2]+'/'+iso[1];if(br)return br[1]+'/'+br[2]+'/'+br[3];return texto||'—';}
  function valor(item){const n=Number(item&&item.valor)||0;return(n<0?'− ':n>0?'+ ':'')+moeda.format(Math.abs(n));}
  function render(item,opcoes){
    const c=opcoes||{},k=tipo(item),nome=escapar(item&&item.nome||'Movimentação'),id=escapar(item&&item.id||'');
    const texto='<span class="lm__icone" aria-hidden="true">'+window.ICONES[k]+'</span><span class="lm__texto"><strong>'+nome+'</strong><small>'+rotulos[k]+' · '+dataCurta(item&&item.data)+'</small></span><strong class="lm__valor">'+escapar(valor(item))+'</strong>';
    return c.clicavel?'<button type="button" class="lm__linha lm__linha--clicavel" data-lm-tipo="'+k+'" data-lm-movimento="'+id+'">'+texto+'</button>':'<div class="lm__linha" data-lm-tipo="'+k+'">'+texto+'</div>';
  }
  window.LinhaMovimentacao=Object.freeze({tipo:tipo,rotulo:function(item){return rotulos[tipo(item)];},dataCurta:dataCurta,valor:valor,render:render});
})();
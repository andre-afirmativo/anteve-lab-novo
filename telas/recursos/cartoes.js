/* SUBTELA: CARTÕES — dados de demonstração em memória. */
(function(){
  let tela=null,formVisivel=false;
  const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  const escapar=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function dados(){
    const raiz=window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={});
    raiz.recursos=raiz.recursos||{};
    if(!Array.isArray(raiz.recursos.cartoes))raiz.recursos.cartoes=[
      {id:'cartao-01',nome:'Cartão principal',limite:8000,fatura:1240.50,vencimento:'2027-01-10'},
      {id:'cartao-02',nome:'Cartão digital',limite:3500,fatura:685.20,vencimento:'2027-01-15'}
    ];
    return raiz.recursos.cartoes;
  }
  function dataBR(iso){const p=String(iso).split('-').map(Number);return p.length===3?new Date(p[0],p[1]-1,p[2]).toLocaleDateString('pt-BR'):escapar(iso);}
  function render(){
    const lista=dados();
    const itens=lista.map(c=>'<article class="rf__card"><div class="rf__card-topo"><span class="rf__icone">'+window.ICONES.cartao+'</span><strong>'+escapar(c.nome)+'</strong></div><dl class="rf__dados">'
      +'<div><dt>Limite</dt><dd>'+moeda.format(c.limite)+'</dd></div><div><dt>Fatura atual</dt><dd>'+moeda.format(c.fatura)+'</dd></div>'
      +'<div><dt>Vencimento</dt><dd>'+dataBR(c.vencimento)+'</dd></div></dl></article>').join('');
    tela.corpo.innerHTML='<section class="rf">'
      +'<p class="rf__apoio">Acompanhe seus cartões e os valores de cada fatura.</p>'
      +(itens||'<p class="rf__vazio">Nenhum cartão cadastrado.</p>')
      +'<button class="rf__botao" type="button" data-cartoes-novo>'+window.ICONES.mais+' Novo cartão</button>'
      +(formVisivel?'<form class="rf__form" data-cartoes-form><label>Nome do cartão<input name="nome" type="text" maxlength="60" required placeholder="Ex.: Cartão viagens"></label>'
        +'<label>Limite<input name="limite" type="number" min="0.01" step="0.01" required placeholder="0,00"></label>'
        +'<label>Vencimento<input name="vencimento" type="date" required></label><button class="rf__botao" type="submit">Salvar cartão</button></form>':'')
      +'</section>';
  }
  function obterTela(){
    if(!tela){tela=window.TelaCheia.criar('recurso-cartoes','Cartões');tela.corpo.addEventListener('click',e=>{if(e.target.closest('[data-cartoes-novo]')){formVisivel=!formVisivel;render();}});
      tela.corpo.addEventListener('submit',e=>{const f=e.target.closest('[data-cartoes-form]');if(!f)return;e.preventDefault();const nome=f.elements.nome.value.trim(),limite=Number(f.elements.limite.value),vencimento=f.elements.vencimento.value;
        if(!nome||!Number.isFinite(limite)||limite<=0||!vencimento)return;
        dados().push({id:'cartao-'+Date.now(),nome:nome,limite:limite,fatura:0,vencimento:vencimento});formVisivel=false;render();});}
    return tela;
  }
  function abrir(){formVisivel=false;obterTela();render();tela.abrir();}
  window.SubtelaCartoes={abrir:abrir};
})();
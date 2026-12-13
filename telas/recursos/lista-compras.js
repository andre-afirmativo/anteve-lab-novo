/* SUBTELA: LISTA DE COMPRAS — checklist fictício em memória. */
(function(){
  let tela=null,formulario=false;
  function dados(){
    const raiz=window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={});raiz.recursos=raiz.recursos||{};
    if(!Array.isArray(raiz.recursos.listaCompras))raiz.recursos.listaCompras=[
      {id:'compra-01',nome:'Leite',concluido:false},{id:'compra-02',nome:'Frutas',concluido:false},
      {id:'compra-03',nome:'Café',concluido:true},{id:'compra-04',nome:'Material de limpeza',concluido:false}
    ];
    return raiz.recursos.listaCompras;
  }
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function render(){
    const lista=dados(),feitos=lista.filter(function(i){return i.concluido;}).length;
    const itens=lista.map(function(i){return '<li class="rf__compra-item"><label><input type="checkbox" data-compra-marcar="'+esc(i.id)+'" '+(i.concluido?'checked':'')+'><span class="'+(i.concluido?'rf__compra-concluida':'')+'">'+esc(i.nome)+'</span></label><button type="button" class="rf__texto-botao" data-compra-excluir="'+esc(i.id)+'">Remover</button></li>';}).join('');
    tela.corpo.innerHTML='<section class="rf"><p class="rf__apoio">Organize os itens que faltam comprar.</p>'
      +'<div class="rf__compra-resumo"><span>'+feitos+' de '+lista.length+' concluídos</span><button type="button" class="rf__texto-botao" data-compra-limpar '+(feitos?'':'disabled')+'>Limpar concluídos</button></div>'
      +'<ul class="rf__compras">'+(itens||'<li class="rf__vazio">Sua lista está vazia.</li>')+'</ul>'
      +'<button type="button" class="rf__botao" data-compra-novo>Adicionar item</button>'
      +(formulario?'<form class="rf__form" data-compra-form><label>Nome do item<input name="nome" maxlength="70" required placeholder="Ex.: Arroz"></label><button type="submit" class="rf__botao">Adicionar</button></form>':'')
      +'</section>';
  }
  function clicar(e){
    if(e.target.closest('[data-compra-novo]')){formulario=!formulario;render();return;}
    if(e.target.closest('[data-compra-limpar]')){const a=dados();for(let i=a.length-1;i>=0;i-=1)if(a[i].concluido)a.splice(i,1);render();return;}
    const b=e.target.closest('[data-compra-excluir]');if(b){const a=dados(),i=a.findIndex(function(x){return x.id===b.getAttribute('data-compra-excluir');});if(i>=0)a.splice(i,1);render();}
  }
  function mudar(e){
    const b=e.target.closest('[data-compra-marcar]');if(!b)return;
    const item=dados().find(function(x){return x.id===b.getAttribute('data-compra-marcar');});if(item)item.concluido=b.checked;render();
  }
  function enviar(e){
    const f=e.target.closest('[data-compra-form]');if(!f)return;e.preventDefault();const nome=f.elements.nome.value.trim();if(!nome)return;
    dados().push({id:'compra-'+Date.now(),nome:nome,concluido:false});formulario=false;render();
  }
  function abrir(){
    if(!tela){tela=window.TelaCheia.criar('recurso-lista-compras','Lista de Compras');tela.corpo.addEventListener('click',clicar);tela.corpo.addEventListener('change',mudar);tela.corpo.addEventListener('submit',enviar);}
    formulario=false;render();tela.abrir();
  }
  window.SubtelaListaCompras={abrir:abrir};
})();
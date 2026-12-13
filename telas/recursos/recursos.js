(function(){
 const SECOES=[
  {titulo:'Organização',itens:[{id:'cartoes',nome:'Cartões',descricao:'Acompanhe cartões e limites.'},{id:'categorias',nome:'Categorias',descricao:'Organize seus lançamentos.'},{id:'metas',nome:'Metas',descricao:'Planeje seus objetivos.'}]},
  {titulo:'Ferramentas',itens:[{id:'recorrencias',nome:'Recorrências',descricao:'Organize lançamentos recorrentes.'},{id:'relatorios',nome:'Relatórios',descricao:'Consulte resumos e análises.'}]}
 ];
 function escapar(valor){return String(valor).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
 function render(container){
  if(!container)return false;
  container.innerHTML='<section class="recursos" aria-label="Recursos"><header class="rec__cabecalho"><h1>Recursos</h1><p>Ferramentas para organizar sua vida financeira.</p></header>'
   +SECOES.map(function(secao){return '<section class="rec__secao"><h2>'+escapar(secao.titulo)+'</h2><div class="rec__itens">'+secao.itens.map(function(item){
    return '<button type="button" class="rec__item" data-recurso="'+item.id+'"><span class="rec__item-texto"><strong>'+escapar(item.nome)+'</strong><small>'+escapar(item.descricao)+'</small></span><span class="rec__seta" aria-hidden="true">›</span></button>';
   }).join('')+'</div></section>';}).join('')+'<p class="rec__aviso" role="status" aria-live="polite"></p></section>';
  if(!container._recursosDelegado){
   container.addEventListener('click',function(evento){
    const item=evento.target.closest('[data-recurso]');if(!item||!container.contains(item))return;
    const aviso=container.querySelector('.rec__aviso');
    if(aviso){aviso.textContent=item.querySelector('strong').textContent+' — Em breve';aviso.classList.add('rec__aviso--visivel');}
   });
   container._recursosDelegado=true;
  }
  return true;
 }
 window.Recursos={render:render};
})();

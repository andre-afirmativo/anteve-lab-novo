/* SUBTELA: NOTAS — notas fictícias em memória. */
(function(){
  let tela=null,formulario=false;
  function dados(){
    const raiz=window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={});raiz.recursos=raiz.recursos||{};
    if(!Array.isArray(raiz.recursos.notas))raiz.recursos.notas=[
      {id:'nota-01',titulo:'Planejar despesas do mês',texto:'Revisar contas fixas e organizar os pagamentos.',data:'12/12/2026'},
      {id:'nota-02',titulo:'Pesquisar viagem',texto:'Comparar hospedagem e transporte para as próximas férias.',data:'10/12/2026'}
    ];
    return raiz.recursos.notas;
  }
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function render(){
    const itens=dados().map(function(n){return '<article class="rf__card rf__nota-card"><div class="rf__nota-topo"><strong>'+esc(n.titulo)+'</strong><small>'+esc(n.data||'')+'</small></div><p>'+esc(n.texto)+'</p><button type="button" class="rf__texto-botao" data-nota-excluir="'+esc(n.id)+'">Excluir</button></article>';}).join('');
    tela.corpo.innerHTML='<section class="rf"><p class="rf__apoio">Suas anotações de demonstração.</p><button type="button" class="rf__botao" data-nota-nova>Nova nota</button>'
      +(formulario?'<form class="rf__form" data-nota-form><label>Título<input name="titulo" maxlength="70" required placeholder="Título da nota"></label><label>Anotação<input name="texto" maxlength="300" required placeholder="Escreva sua nota"></label><button type="submit" class="rf__botao">Salvar nota</button></form>':'')
      +(itens||'<p class="rf__vazio">Nenhuma nota cadastrada.</p>')+'</section>';
  }
  function clicar(e){
    if(e.target.closest('[data-nota-nova]')){formulario=!formulario;render();return;}
    const b=e.target.closest('[data-nota-excluir]');if(b){const a=dados(),i=a.findIndex(function(n){return n.id===b.getAttribute('data-nota-excluir');});if(i>=0)a.splice(i,1);render();}
  }
  function enviar(e){
    const f=e.target.closest('[data-nota-form]');if(!f)return;e.preventDefault();
    const titulo=f.elements.titulo.value.trim(),texto=f.elements.texto.value.trim();if(!titulo||!texto)return;
    dados().unshift({id:'nota-'+Date.now(),titulo:titulo,texto:texto,data:new Date().toLocaleDateString('pt-BR')});formulario=false;render();
  }
  function abrir(){if(!tela){tela=window.TelaCheia.criar('recurso-notas','Notas');tela.corpo.addEventListener('click',clicar);tela.corpo.addEventListener('submit',enviar);}formulario=false;render();tela.abrir();}
  window.SubtelaNotas={abrir:abrir};
})();
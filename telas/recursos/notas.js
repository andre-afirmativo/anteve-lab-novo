/* SUBTELA: NOTAS — organização local em memória, sem sincronização externa. */
(function () {
  let tela=null,aba='ativas',busca='',formulario=false,editando=null;
  function escapar(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function id(){return 'nota-'+(window.crypto&&crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(16).slice(2));}
  function dados(){
    const raiz=window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={});
    raiz.recursos=raiz.recursos||{};
    if(!Array.isArray(raiz.recursos.notas))raiz.recursos.notas=[
      {id:'note-demo-01',title:'Planejamento do mês',content:'Revisar despesas fixas e organizar os próximos pagamentos.',deleted:false,updatedAt:Date.now()},
      {id:'note-demo-02',title:'Ideias para economizar',content:'Comparar serviços e reservar um valor para imprevistos.',deleted:false,updatedAt:Date.now()-86400000}
    ];
    return raiz.recursos.notas;
  }
  function dataBR(value){if(!value)return'';const date=new Date(value);return Number.isNaN(date.getTime())?'':date.toLocaleDateString('pt-BR');}
  function formHTML(item){
    return '<form class="rf__form" data-nota-form><label>Título<input type="text" name="titulo" maxlength="120" value="'+escapar(item?item.title:'')+'" placeholder="Título da nota"></label>'
      +'<label>Anotação<textarea name="conteudo" rows="5" maxlength="12000" placeholder="Escreva sua anotação">'+escapar(item?item.content:'')+'</textarea></label>'
      +'<div class="rf__acoes-form"><button type="button" class="rf__botao rf__botao--secundario" data-nota-cancelar>Cancelar</button><button type="submit" class="rf__botao">'+(item?'Salvar alterações':'Salvar nota')+'</button></div></form>';
  }
  function render(){
    if(!tela)return;
    const todos=dados(),ativos=todos.filter(function(n){return !n.deleted;}),excluidos=todos.filter(function(n){return n.deleted;});
    const needle=busca.toLocaleLowerCase('pt-BR');
    const lista=(aba==='ativas'?ativos:excluidos).filter(function(n){return !needle||(n.title+' '+n.content).toLocaleLowerCase('pt-BR').includes(needle);});
    const selected=editando?todos.find(function(n){return n.id===editando&&!n.deleted;}):null;
    const cards=lista.map(function(n){
      return '<article class="rf__card rf__nota-card"><div class="rf__nota-topo"><strong>'+escapar(n.title||'Sem título')+'</strong><small>'+dataBR(n.updatedAt)+'</small></div>'
        +'<p>'+escapar(n.content)+'</p><div class="rf__item-actions">'
        +(aba==='ativas'?'<button type="button" class="rf__texto-botao" data-nota-editar="'+escapar(n.id)+'">Editar</button><button type="button" class="rf__texto-botao" data-nota-excluir="'+escapar(n.id)+'">Mover para lixeira</button>':
          '<button type="button" class="rf__texto-botao" data-nota-restaurar="'+escapar(n.id)+'">Restaurar</button><button type="button" class="rf__texto-botao" data-nota-apagar="'+escapar(n.id)+'">Apagar definitivamente</button>')
        +'</div></article>';
    }).join('');
    tela.corpo.innerHTML='<section class="rf"><p class="rf__apoio">Anotações locais de demonstração. O conteúdo fica apenas na memória desta sessão do Lab.</p>'
      +'<nav class="rf__filtros" role="tablist" aria-label="Notas"><button type="button" data-nota-aba="ativas" aria-pressed="'+(aba==='ativas')+'" class="'+(aba==='ativas'?'rf__filtro--ativo':'')+'">Notas ('+ativos.length+')</button><button type="button" data-nota-aba="lixeira" aria-pressed="'+(aba==='lixeira')+'" class="'+(aba==='lixeira'?'rf__filtro--ativo':'')+'">Lixeira ('+excluidos.length+')</button></nav>'
      +'<label class="rf__busca">Pesquisar notas<input type="text" data-nota-busca value="'+escapar(busca)+'" placeholder="Pesquisar título ou conteúdo"></label>'
      +(aba==='ativas'?'<button type="button" class="rf__botao" data-nota-nova>Nova nota</button>':'')
      +(formulario&&aba==='ativas'?formHTML(selected):'')
      +(cards||'<p class="rf__vazio">'+(busca?'Nenhuma nota encontrada.':aba==='ativas'?'Nenhuma nota cadastrada.':'A lixeira de notas está vazia.')+'</p>')+'</section>';
  }
  function clicar(evento){
    const tab=evento.target.closest('[data-nota-aba]');if(tab){aba=tab.getAttribute('data-nota-aba');formulario=false;editando=null;render();return;}
    if(evento.target.closest('[data-nota-nova]')){formulario=true;editando=null;render();return;}
    if(evento.target.closest('[data-nota-cancelar]')){formulario=false;editando=null;render();return;}
    const edit=evento.target.closest('[data-nota-editar]');if(edit){editando=edit.getAttribute('data-nota-editar');formulario=true;render();return;}
    const remove=evento.target.closest('[data-nota-excluir]');if(remove){const note=dados().find(function(n){return n.id===remove.getAttribute('data-nota-excluir');});if(note){note.deleted=true;note.deletedAt=Date.now();note.updatedAt=Date.now();}formulario=false;editando=null;render();return;}
    const restore=evento.target.closest('[data-nota-restaurar]');if(restore){const note=dados().find(function(n){return n.id===restore.getAttribute('data-nota-restaurar');});if(note){note.deleted=false;delete note.deletedAt;note.updatedAt=Date.now();}render();return;}
    const purge=evento.target.closest('[data-nota-apagar]');if(purge){const list=dados(),index=list.findIndex(function(n){return n.id===purge.getAttribute('data-nota-apagar');});if(index>=0)list.splice(index,1);render();}
  }
  function alterar(evento){
    if(!evento.target.matches('[data-nota-busca]'))return;
    busca=evento.target.value;const cursor=busca.length;render();
    const input=tela.corpo.querySelector('[data-nota-busca]');if(input){input.focus();input.setSelectionRange(cursor,cursor);}
  }
  function enviar(evento){
    const form=evento.target.closest('[data-nota-form]');if(!form)return;evento.preventDefault();
    const titulo=form.elements.titulo.value.trim(),conteudo=form.elements.conteudo.value;
    if(!titulo&&!conteudo.trim())return;
    if(titulo.length>120||conteudo.length>12000)return;
    const list=dados(),stamp=Date.now();
    if(editando){const note=list.find(function(n){return n.id===editando&&!n.deleted;});if(note){note.title=titulo;note.content=conteudo;note.updatedAt=stamp;}}
    else list.unshift({id:id(),title:titulo,content:conteudo,deleted:false,updatedAt:stamp});
    formulario=false;editando=null;render();
  }
  function abrir(){
    if(!tela){tela=window.TelaCheia.criar('recurso-notas','Notas');tela.corpo.addEventListener('click',clicar);tela.corpo.addEventListener('input',alterar);tela.corpo.addEventListener('submit',enviar);}
    aba='ativas';busca='';formulario=false;editando=null;render();tela.abrir();
  }
  window.SubtelaNotas={abrir:abrir};
})();
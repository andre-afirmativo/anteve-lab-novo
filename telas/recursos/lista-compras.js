/* SUBTELA: LISTA DE COMPRAS — categorias, quantidades e checklist em memória. */
(function () {
  let tela=null,busca='',mostrarMais=false,editando=null,editarCategoria=null,gerenciar=false;
  const unidades=['un.','kg','g','L','ml','pacote','caixa','dúzia'];
  function escapar(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function uid(){return 'item-'+(window.crypto&&crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(16).slice(2));}
  function normalizar(v){return String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');}
  function dados(){
    const raiz=window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={});raiz.recursos=raiz.recursos||{};
    let list=raiz.recursos.listaCompras;
    if(Array.isArray(list)){
      list={id:'main',categories:[{id:'cat-horti',name:'Hortifruti',updatedAt:Date.now()},{id:'cat-mercearia',name:'Mercearia',updatedAt:Date.now()},{id:'cat-limpeza',name:'Limpeza',updatedAt:Date.now()}],
        entries:list.map(function(row){return{id:row.id||uid(),name:row.nome||row.name||'',quantity:null,unit:null,categoryId:null,checked:!!row.concluido,updatedAt:Date.now()};})};
      raiz.recursos.listaCompras=list;
    }
    if(!list||!Array.isArray(list.entries)||!Array.isArray(list.categories)){
      list={id:'main',categories:[
        {id:'cat-horti',name:'Hortifruti',updatedAt:Date.now()},{id:'cat-mercearia',name:'Mercearia',updatedAt:Date.now()},
        {id:'cat-laticinios',name:'Laticínios',updatedAt:Date.now()},{id:'cat-limpeza',name:'Limpeza',updatedAt:Date.now()}
      ],entries:[
        {id:'demo-shop-01',name:'Banana',quantity:1,unit:'dúzia',categoryId:'cat-horti',checked:false,updatedAt:Date.now()},
        {id:'demo-shop-02',name:'Arroz',quantity:2,unit:'kg',categoryId:'cat-mercearia',checked:false,updatedAt:Date.now()},
        {id:'demo-shop-03',name:'Leite',quantity:2,unit:'L',categoryId:'cat-laticinios',checked:false,updatedAt:Date.now()},
        {id:'demo-shop-04',name:'Detergente',quantity:1,unit:'un.',categoryId:'cat-limpeza',checked:true,updatedAt:Date.now()}
      ]};
      raiz.recursos.listaCompras=list;
    }
    return list;
  }
  function categoriaAutomatica(name,list){
    const text=normalizar(name);
    const rules={
      'Hortifruti':['banana','maca','tomate','alface','batata','cenoura','laranja','cebola','fruta','verdura'],
      'Mercearia':['arroz','feijao','macarrao','farinha','acucar','sal','aveia','cafe'],
      'Laticínios':['leite','queijo','iogurte','manteiga','requeijao'],
      'Limpeza':['detergente','desinfetante','amaciante','esponja','sabao'],
      'Padaria':['pao','baguete','croissant']
    };
    const matches=list.categories.filter(function(c){const key=Object.keys(rules).find(function(k){return normalizar(k)===normalizar(c.name);});return key&&(rules[key].some(function(word){return text.includes(word);}));});
    return matches.length===1?matches[0].id:'';
  }
  function parseQuick(raw){
    const text=raw.trim(),match=text.match(/^(\d+(?:[,.]\d+)?)\s*(kg|g|l|ml|un\.?|pacote|caixa|dúzia)\s+(?:de\s+)?(.+)$/i);
    if(!match)return{name:text,quantity:null,unit:null};
    return{name:match[3].trim(),quantity:Number(match[1].replace(',','.')),unit:match[2].toLowerCase()==='un'?'un.':match[2]};
  }
  function detalhe(row){return [row.quantity!==null&&row.quantity!==undefined?String(row.quantity).replace('.',','):'',row.unit||''].filter(Boolean).join(' ');}
  function formEdicao(row,list){
    return '<form class="rf__form" data-shop-edit><label>Item<input type="text" name="nome" maxlength="120" value="'+escapar(row.name)+'" required></label>'
      +'<div class="rf__campos"><label>Qtde.<input type="text" name="quantidade" inputmode="decimal" value="'+(row.quantity==null?'':escapar(row.quantity))+'" placeholder="Ex.: 2"></label>'
      +'<label>Unidade<select name="unidade">'+['<option value="">Nenhuma</option>'].concat(unidades.map(function(u){return '<option value="'+u+'" '+(row.unit===u?'selected':'')+'>'+u+'</option>';})).join('')+'</select></label>'
      +'<label>Categoria<select name="categoria"><option value="">Sem categoria</option>'+list.categories.map(function(c){return '<option value="'+escapar(c.id)+'" '+(row.categoryId===c.id?'selected':'')+'>'+escapar(c.name)+'</option>';}).join('')+'</select></label></div>'
      +'<div class="rf__acoes-form"><button type="button" class="rf__botao rf__botao--secundario" data-shop-cancelar>Cancelar</button><button type="submit" class="rf__botao">Salvar item</button></div></form>';
  }
  function renderItem(row,list){
    const editing=editando===row.id;
    return '<li class="rf__compra-item"><label class="rf__compra-check"><input type="checkbox" data-shop-check="'+escapar(row.id)+'" '+(row.checked?'checked':'')+'><span class="'+(row.checked?'rf__compra-concluida':'')+'"><strong>'+escapar(row.name)+'</strong>'+(detalhe(row)?'<small>'+escapar(detalhe(row))+'</small>':'')+'</span></label>'
      +'<div class="rf__item-actions"><button type="button" class="rf__texto-botao" data-shop-editar="'+escapar(row.id)+'">Editar</button><button type="button" class="rf__texto-botao" data-shop-remover="'+escapar(row.id)+'">Remover</button></div>'
      +(editing?'<div class="rf__edit-wrap">'+formEdicao(row,list)+'</div>':'')+'</li>';
  }
  function render(){
    if(!tela)return;
    const list=dados(),needle=normalizar(busca);
    const visible=list.entries.filter(function(row){return !needle||normalizar(row.name).includes(needle);});
    const pending=visible.filter(function(row){return !row.checked;}),bought=visible.filter(function(row){return row.checked;});
    const categories=list.categories.map(function(category){return{category:category,items:pending.filter(function(item){return item.categoryId===category.id;})};}).filter(function(group){return group.items.length;});
    const uncategorized=pending.filter(function(item){return !item.categoryId||!list.categories.some(function(c){return c.id===item.categoryId;});});
    const checkedCount=list.entries.filter(function(row){return row.checked;}).length;
    const quickForm='<form class="rf__form rf__shopping-quick" data-shop-add><div class="rf__shopping-add-row"><input type="text" name="nome" maxlength="120" placeholder="Ex.: 2 kg de arroz" aria-label="Adicionar item" required><button type="submit" class="rf__botao rf__shopping-add">Adicionar</button></div>'
      +'<button type="button" class="rf__texto-botao" data-shop-mais>'+ (mostrarMais?'Ocultar opções':'Mais opções do item')+'</button>'
      +(mostrarMais?'<div class="rf__campos"><label>Qtde.<input type="text" name="quantidade" inputmode="decimal" placeholder="Ex.: 2"></label><label>Unidade<select name="unidade"><option value="">Automática</option>'+unidades.map(function(u){return '<option value="'+u+'">'+u+'</option>';}).join('')+'</select></label><label>Categoria<select name="categoria"><option value="">Automática</option>'+list.categories.map(function(c){return '<option value="'+escapar(c.id)+'">'+escapar(c.name)+'</option>';}).join('')+'</select></label></div>':'')+'</form>';
    tela.corpo.innerHTML='<section class="rf"><p class="rf__apoio">Organize o que falta comprar, agrupe por categoria e marque os itens concluídos.</p>'+quickForm
      +(list.entries.length>4?'<label class="rf__busca">Buscar na lista<input type="text" data-shop-busca value="'+escapar(busca)+'" placeholder="Buscar item na lista"></label>':'')
      +'<div class="rf__compra-resumo"><span>'+checkedCount+' de '+list.entries.length+' concluídos</span><button type="button" class="rf__texto-botao" data-shop-limpar '+(checkedCount?'':'disabled')+'>Limpar comprados</button></div>'
      +(editing?'': '')+(categories.map(function(group){return '<details class="rf__manage" open><summary>'+escapar(group.category.name)+' · '+group.items.length+'</summary><div class="rf__manage-body"><ul class="rf__compras">'+group.items.map(function(item){return renderItem(item,list);}).join('')+'</ul></div></details>';}).join(''))
      +(uncategorized.length?'<details class="rf__manage" open><summary>Sem categoria · '+uncategorized.length+'</summary><div class="rf__manage-body"><ul class="rf__compras">'+uncategorized.map(function(item){return renderItem(item,list);}).join('')+'</ul></div></details>':'')
      +(bought.length?'<details class="rf__manage"><summary>Comprados · '+bought.length+'</summary><div class="rf__manage-body"><ul class="rf__compras">'+bought.map(function(item){return renderItem(item,list);}).join('')+'</ul><button type="button" class="rf__texto-botao" data-shop-limpar>Limpar comprados</button></div></details>':'')
      +(!visible.length?'<p class="rf__vazio">'+(needle?'Nenhum item encontrado.':'Sua lista está vazia — adicione o primeiro item acima.')+'</p>':'')
      +'<div class="rf__shopping-actions"><button type="button" class="rf__botao rf__botao--secundario" data-shop-exportar '+(!list.entries.length?'disabled':'')+'>Compartilhar lista de compras (PDF)</button><button type="button" class="rf__botao rf__botao--secundario" data-shop-categorias>'+ (gerenciar?'Fechar categorias':'Gerenciar categorias')+'</button></div>'
      +(gerenciar?renderCategorias(list):'')+'</section>';
  }
  function renderCategorias(list){
    const form=editarCategoria?list.categories.find(function(c){return c.id===editarCategoria;}):null;
    return '<section class="rf__card"><h3 class="rf__titulo-secao">Categorias</h3><ul class="rf__lista">'+list.categories.map(function(c){return '<li><span><strong>'+escapar(c.name)+'</strong></span><span class="rf__item-actions"><button type="button" class="rf__texto-botao" data-shop-cat-editar="'+escapar(c.id)+'">Editar</button><button type="button" class="rf__texto-botao" data-shop-cat-remover="'+escapar(c.id)+'">Excluir</button></span></li>';}).join('')+'</ul>'
      +'<form class="rf__form" data-shop-cat-form><label>Nome da categoria<input type="text" name="nome" maxlength="60" value="'+escapar(form?form.name:'')+'" placeholder="Ex.: Padaria" required></label>'
      +'<div class="rf__acoes-form">'+(form?'<button type="button" class="rf__botao rf__botao--secundario" data-shop-cat-cancelar>Cancelar</button>':'')+'<button type="submit" class="rf__botao">'+(form?'Salvar categoria':'Adicionar categoria')+'</button></div></form></section>';
  }
  function pdfAscii(value){return String(value||'').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\x20-\x7e]/g,' ').replace(/([()\\])/g,'\\$1');}
  function exportPdf(){
    const list=dados(),lines=['ANTEVE LAB - LISTA DE COMPRAS',new Date().toLocaleDateString('pt-BR'),''];
    list.categories.forEach(function(cat){const items=list.entries.filter(function(row){return row.categoryId===cat.id;});if(!items.length)return;lines.push(cat.name);items.forEach(function(row){lines.push((row.checked?'[x] ':'[ ] ')+row.name+(detalhe(row)?' - '+detalhe(row):''));});lines.push('');});
    const other=list.entries.filter(function(row){return !row.categoryId;});if(other.length){lines.push('Sem categoria');other.forEach(function(row){lines.push((row.checked?'[x] ':'[ ] ')+row.name);});}
    const pages=[];for(let i=0;i<lines.length;i+=44)pages.push(lines.slice(i,i+44));if(!pages.length)pages.push(['Lista vazia.']);
    const objects=['1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj','2 0 obj << /Type /Pages /Kids __KIDS__ /Count '+pages.length+' >> endobj','3 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Courier >> endobj'],kids=[];let next=4;
    pages.forEach(function(page){const contentId=next++,pageId=next++,stream=['BT /F1 10 Tf 42 800 Td 15 TL',...page.map(function(line,i){return(i?'T* ':'')+'('+pdfAscii(line)+') Tj';}),'ET'].join('\n');objects.push(contentId+' 0 obj << /Length '+stream.length+' >> stream\n'+stream+'\nendstream endobj');objects.push(pageId+' 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents '+contentId+' 0 R >> endobj');kids.push(pageId+' 0 R');});
    objects[1]=objects[1].replace('__KIDS__','['+kids.join(' ')+']');
    let body='%PDF-1.4\n';const offsets=[0];objects.forEach(function(object){offsets.push(body.length);body+=object+'\n';});
    const xref=body.length;body+='xref\n0 '+(objects.length+1)+'\n0000000000 65535 f \n';for(let i=1;i<offsets.length;i++)body+=String(offsets[i]).padStart(10,'0')+' 00000 n \n';body+='trailer << /Size '+(objects.length+1)+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF';
    const url=URL.createObjectURL(new Blob([body],{type:'application/pdf'})),a=document.createElement('a');a.href=url;a.download='ANTEVE_Lista_de_Compras.pdf';document.body.appendChild(a);a.click();a.remove();window.setTimeout(function(){URL.revokeObjectURL(url);},1500);
  }
  function submit(evento){
    const add=evento.target.closest('[data-shop-add]');if(add){evento.preventDefault();const values=new FormData(add),list=dados(),parsed=parseQuick(values.get('nome')),quantity=String(values.get('quantidade')||'').trim();let q=quantity?Number(quantity.replace(',','.')):parsed.quantity;if(q!==null&&(!Number.isFinite(q)||q<=0)){return;}
      const name=parsed.name||String(values.get('nome')||'').trim();if(!name)return;
      list.entries.push({id:uid(),name:name,quantity:q,unit:String(values.get('unidade')||'')||parsed.unit,categoryId:String(values.get('categoria')||'')||categoriaAutomatica(name,list)||null,checked:false,updatedAt:Date.now()});
      busca='';render();return;}
    const edit=evento.target.closest('[data-shop-edit]');if(edit){evento.preventDefault();const list=dados(),row=list.entries.find(function(x){return x.id===editando;});if(!row)return;
      const q=String(edit.elements.quantidade.value||'').trim(),amount=q?Number(q.replace(',','.')):null;if(q&&(!Number.isFinite(amount)||amount<=0))return;
      row.name=edit.elements.nome.value.trim();row.quantity=amount;row.unit=edit.elements.unidade.value||null;row.categoryId=edit.elements.categoria.value||null;row.updatedAt=Date.now();editando=null;render();return;}
    const cat=evento.target.closest('[data-shop-cat-form]');if(cat){evento.preventDefault();const name=cat.elements.nome.value.trim(),list=dados();if(!name)return;if(list.categories.some(function(c){return c.id!==editarCategoria&&normalizar(c.name)===normalizar(name);})){return;}
      if(editarCategoria){const row=list.categories.find(function(c){return c.id===editarCategoria;});if(row){row.name=name;row.updatedAt=Date.now();}}
      else list.categories.push({id:uid(),name:name,updatedAt:Date.now()});editarCategoria=null;render();}
  }
  function clicar(evento){
    if(evento.target.closest('[data-shop-mais]')){mostrarMais=!mostrarMais;render();return;}
    if(evento.target.closest('[data-shop-cancelar]')){editando=null;render();return;}
    if(evento.target.closest('[data-shop-categorias]')){gerenciar=!gerenciar;editarCategoria=null;render();return;}
    if(evento.target.closest('[data-shop-limpar]')){const list=dados();list.entries=list.entries.filter(function(row){return !row.checked;});render();return;}
    if(evento.target.closest('[data-shop-exportar]')){exportPdf();return;}
    const edit=evento.target.closest('[data-shop-editar]');if(edit){editando=edit.getAttribute('data-shop-editar');render();return;}
    const remove=evento.target.closest('[data-shop-remover]');if(remove){const list=dados();list.entries=list.entries.filter(function(row){return row.id!==remove.getAttribute('data-shop-remover');});if(editando===remove.getAttribute('data-shop-remover'))editando=null;render();return;}
    const catEdit=evento.target.closest('[data-shop-cat-editar]');if(catEdit){editarCategoria=catEdit.getAttribute('data-shop-cat-editar');render();return;}
    if(evento.target.closest('[data-shop-cat-cancelar]')){editarCategoria=null;render();return;}
    const catRemove=evento.target.closest('[data-shop-cat-remover]');if(catRemove){const list=dados(),id=catRemove.getAttribute('data-shop-cat-remover');list.categories=list.categories.filter(function(c){return c.id!==id;});list.entries.forEach(function(row){if(row.categoryId===id)row.categoryId=null;});render();}
  }
  function alterar(evento){const checkbox=evento.target.closest('[data-shop-check]');if(checkbox){const row=dados().entries.find(function(x){return x.id===checkbox.getAttribute('data-shop-check');});if(row){row.checked=checkbox.checked;row.updatedAt=Date.now();}render();return;}
    const search=evento.target.closest('[data-shop-busca]');if(search){busca=search.value;const pos=busca.length;render();const input=tela.corpo.querySelector('[data-shop-busca]');if(input){input.focus();input.setSelectionRange(pos,pos);}}}
  function abrir(){if(!tela){tela=window.TelaCheia.criar('recurso-lista-compras','Lista de Compras');tela.corpo.addEventListener('submit',submit);tela.corpo.addEventListener('click',clicar);tela.corpo.addEventListener('change',alterar);tela.corpo.addEventListener('input',alterar);}
    busca='';mostrarMais=false;editando=null;editarCategoria=null;gerenciar=false;render();tela.abrir();}
  window.SubtelaListaCompras={abrir:abrir};
})();
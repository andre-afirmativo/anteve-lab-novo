/* PEÇA: FORMULÁRIO DE LANÇAMENTO — dados fictícios em memória. */
(function () {
  const TIPOS = {
    entrada: { titulo:'Nova Entrada', tipo:'entrada', categoria:'Renda' },
    saida: { titulo:'Nova Saída', tipo:'saida', categoria:'Outros' },
    diarios: { titulo:'Novo Diário', tipo:'saida', categoria:'Diários' },
    cartao: { titulo:'Novo Cartão', tipo:'saida', categoria:'Cartão' },
    economia: { titulo:'Nova Economia', tipo:'saida', categoria:'Economia' }
  };
  let tela=null, tipoAtual='entrada', idEdicao=null;
  function escapar(valor){return String(valor==null?'':valor).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function hojeISO(){const d=new Date();return[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
  function obterTela(){if(!tela)tela=window.TelaCheia.criar('formulario-lancamento','Nova Entrada');return tela;}
  function abrir(tipo,item){
    tipoAtual=TIPOS[tipo]?tipo:'saida';idEdicao=item&&item.id?item.id:null;
    const view=obterTela(),atual=item||{},titulo=idEdicao?'Editar lançamento':TIPOS[tipoAtual].titulo;
    view.el.setAttribute('aria-label',titulo);view.el.querySelector('.tc__titulo').textContent=titulo;
    const data=atual.data||(window.MeuMes&&window.MeuMes.dataSelecionada?window.MeuMes.dataSelecionada():hojeISO());
    const valor=atual.valor==null?'':Math.abs(Number(atual.valor));
    view.corpo.innerHTML='<form class="flf__form" novalidate>'
      +'<label class="flf__campo"><span>Descrição</span><input name="descricao" type="text" maxlength="90" required value="'+escapar(atual.nome||'')+'" autocomplete="off"></label>'
      +'<label class="flf__campo"><span>Valor</span><input name="valor" type="number" inputmode="decimal" min="0.01" step="0.01" required value="'+escapar(valor)+'"></label>'
      +'<div class="flf__campo"><span>Data</span>'+window.CampoData.html('data','Data',data)+'</div>'
      +'<label class="flf__campo"><span>Categoria</span><input name="categoria" type="text" maxlength="50" required value="'+escapar(atual.categoria||TIPOS[tipoAtual].categoria)+'" autocomplete="off"></label>'
      +(tipoAtual==='cartao'?'<label class="flf__campo"><span>Parcelas</span><input name="parcelas" type="number" inputmode="numeric" min="1" max="36" step="1" required value="'+escapar(atual.parcelas||1)+'"></label>':'')
      +'<p class="flf__erro" data-flf-erro role="alert"></p><button class="flf__salvar" type="submit">Salvar</button></form>';
    window.CampoData.iniciar(view.corpo);
    view.corpo.querySelector('form').addEventListener('submit',salvar);view.abrir();
  }
  function localizarMes(dados,iso,criar){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)||Number.isNaN(new Date(iso+'T00:00:00').getTime()))return null;
    const p=iso.split('-').map(Number),ano=p[0],mesN=p[1];let mes=(dados.meses||[]).find(function(m){return m.ano===ano&&m.mes===mesN;});
    if(!mes&&criar){dados.meses=Array.isArray(dados.meses)?dados.meses:[];mes={ano:ano,mes:mesN,resumo:{inicial:0,saldo:0,previsto:0},serieSaldo:[],movimentacoes:[]};dados.meses.push(mes);}
    if(mes&&!Array.isArray(mes.movimentacoes))mes.movimentacoes=[];
    return mes||null;
  }
  function localizarItem(dados,id){for(const mes of(dados.meses||[])){const indice=(mes.movimentacoes||[]).findIndex(function(m){return m.id===id;});if(indice>=0)return{mes:mes,indice:indice,item:mes.movimentacoes[indice]};}return null;}
  function novoId(dados){let id;do{id='mov-'+Date.now()+'-'+Math.floor(Math.random()*100000);}while(localizarItem(dados,id));return id;}
  function salvar(evento){
    evento.preventDefault();const form=evento.currentTarget,dados=window.DADOS_FICTICIOS;if(!dados)return;
    const descricao=form.elements.descricao.value.trim(),valor=Number(form.elements.valor.value),data=form.elements.data.value,categoria=form.elements.categoria.value.trim();
    const parcelas=tipoAtual==='cartao'?Number(form.elements.parcelas.value):null,erro=form.querySelector('[data-flf-erro]');
    const dataOk=/^\d{4}-\d{2}-\d{2}$/.test(data)&&!Number.isNaN(new Date(data+'T00:00:00').getTime());
    if(!descricao||!categoria||!dataOk||!Number.isFinite(valor)||valor<=0||(tipoAtual==='cartao'&&(!Number.isInteger(parcelas)||parcelas<1||parcelas>36))){erro.textContent='Confira a descrição, o valor, a data e a categoria.';return;}
    const definicao=TIPOS[tipoAtual],registro={id:idEdicao||novoId(dados),data:data,nome:descricao,categoria:categoria,tipo:definicao.tipo,tipoLancamento:tipoAtual,valor:definicao.tipo==='entrada'?valor:-valor};
    if(tipoAtual==='cartao')registro.parcelas=parcelas;
    const antigo=idEdicao?localizarItem(dados,idEdicao):null,mesDestino=localizarMes(dados,data,true);
    if(!mesDestino){erro.textContent='A data informada não é válida.';return;}
    if(antigo){if(antigo.mes===mesDestino){Object.assign(antigo.item,registro);if(tipoAtual!=='cartao')delete antigo.item.parcelas;}else{antigo.mes.movimentacoes.splice(antigo.indice,1);mesDestino.movimentacoes.push(registro);}}
    else mesDestino.movimentacoes.push(registro);
    obterTela().fechar();if(window.MeuMes&&typeof window.MeuMes.atualizar==='function')window.MeuMes.atualizar(data);
    document.dispatchEvent(new CustomEvent('movimentacoes-atualizadas',{detail:{data:data}}));
  }
  document.addEventListener('lancamento-escolhido',function(evento){const tipo=evento.detail&&evento.detail.tipo;if(tipo&&TIPOS[tipo])abrir(tipo,null);});
  window.FormularioLancamento={abrir:abrir};
})();

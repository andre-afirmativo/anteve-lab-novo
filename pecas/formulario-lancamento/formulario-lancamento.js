/* PEÇA: FORMULÁRIO DE LANÇAMENTO — dados fictícios em memória. */
(function () {
  const TIPOS = {
    entrada: { nome:'Entrada', titulo:'Nova Entrada', texto:'Salário, PIX ou ganho extra', tipo:'entrada', categoria:'Renda' },
    saida: { nome:'Saída', titulo:'Nova Saída', texto:'Contas, boletos e despesas fixas', tipo:'saida', categoria:'Outros' },
    diarios: { nome:'Diários', titulo:'Novo Diário', texto:'Gastos do dia e acompanhamento do limite', tipo:'saida', categoria:'Diários' },
    cartao: { nome:'Cartão', titulo:'Novo Cartão', texto:'Compra à vista ou parcelada na fatura', tipo:'saida', categoria:'Cartão' },
    economia: { nome:'Economia', titulo:'Nova Economia', texto:'Reserva, poupança ou dinheiro guardado', tipo:'saida', categoria:'Economia' }
  };
  let tela=null, tipoAtual='entrada', idEdicao=null, tipoAberto=false;
  function escapar(valor){return String(valor==null?'':valor).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function hojeISO(){const d=new Date();return[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
  function obterTela(){
    if(!tela){
      tela=window.TelaCheia.criar('formulario-lancamento','Novo lançamento');
      tela.corpo.addEventListener('click',clicarTipo);
      tela.corpo.addEventListener('submit',salvar);
    }
    return tela;
  }
  function capturarFormulario(view){
    const form=view&&view.corpo.querySelector('.flf__form');if(!form)return {};
    return {nome:form.elements.descricao?form.elements.descricao.value:'',valor:form.elements.valor?form.elements.valor.value:'',data:form.elements.data?form.elements.data.value:(window.MeuMes&&window.MeuMes.dataSelecionada?window.MeuMes.dataSelecionada():hojeISO()),categoria:form.elements.categoria?form.elements.categoria.value:TIPOS[tipoAtual].categoria,parcelas:form.elements.parcelas?form.elements.parcelas.value:'1'};
  }
  function iconeTipo(id){return window.ICONES&&window.ICONES[id]||'';}
  function renderizar(view,atual){
    atual=atual||{};const config=TIPOS[tipoAtual],titulo=idEdicao?'Editar lançamento':config.titulo;
    const data=atual.data||(window.MeuMes&&window.MeuMes.dataSelecionada?window.MeuMes.dataSelecionada():hojeISO()),valor=atual.valor==null?'':Math.abs(Number(atual.valor));
    view.el.setAttribute('aria-label',titulo);view.el.querySelector('.tc__titulo').textContent=titulo;
    const opcoes=Object.keys(TIPOS).map(function(id){const item=TIPOS[id];return '<button type="button" class="flf__tipo-opcao" data-flf-tipo-opcao="'+id+'" aria-pressed="'+(id===tipoAtual)+'"><span class="flf__tipo-icone">'+iconeTipo(id)+'</span><span class="flf__tipo-copia"><strong>'+item.nome+'</strong><small>'+item.texto+'</small></span>'+(id===tipoAtual?'<span class="flf__tipo-selecionado" aria-hidden="true">✓</span>':'<span class="flf__tipo-seta" aria-hidden="true">›</span>')+'</button>';}).join('');
    view.corpo.innerHTML='<form class="flf__form" novalidate>'
      +'<div class="flf__tipo-wrap"><button type="button" class="flf__tipo-atual" data-flf-tipo-toggle aria-expanded="'+tipoAberto+'"><span class="flf__tipo-label">Tipo</span><span class="flf__tipo-valor"><span class="flf__tipo-icone">'+iconeTipo(tipoAtual)+'</span><strong>'+config.nome+'</strong></span><span class="flf__tipo-chevron" aria-hidden="true">⌄</span></button>'
      +'<div class="flf__tipo-opcoes" data-flf-tipo-opcoes '+(tipoAberto?'':'hidden')+' role="group" aria-label="Escolher tipo de lançamento">'+opcoes+'</div></div>'
      +'<label class="flf__campo"><span>Descrição</span><input name="descricao" type="text" maxlength="90" required value="'+escapar(atual.nome||'')+'" autocomplete="off"></label>'
      +'<label class="flf__campo"><span>Valor (R$)</span><input name="valor" type="number" inputmode="decimal" min="0.01" step="0.01" required value="'+escapar(valor)+'"></label>'
      +'<div class="flf__campo"><span>Data</span>'+window.CampoData.html('data','Data',data)+'</div>'
      +'<label class="flf__campo"><span>Categoria</span><input name="categoria" type="text" maxlength="50" required value="'+escapar(atual.categoria||config.categoria)+'" autocomplete="off"></label>'
      +(tipoAtual==='cartao'?'<label class="flf__campo"><span>Parcelas</span><input name="parcelas" type="number" inputmode="numeric" min="1" max="36" step="1" required value="'+escapar(atual.parcelas||1)+'"></label>':'')
      +'<p class="flf__erro" data-flf-erro role="alert"></p><button class="flf__salvar" type="submit">Salvar</button></form>';
    window.CampoData.iniciar(view.corpo);
  }
  function clicarTipo(evento){
    const abrir=evento.target.closest('[data-flf-tipo-toggle]');
    if(abrir){evento.preventDefault();const atual=capturarFormulario(tela);tipoAberto=!tipoAberto;renderizar(tela,atual);return;}
    const opcao=evento.target.closest('[data-flf-tipo-opcao]');if(!opcao)return;evento.preventDefault();
    const atual=capturarFormulario(tela),categoriaAnterior=TIPOS[tipoAtual].categoria,novoTipo=opcao.getAttribute('data-flf-tipo-opcao');
    if(!TIPOS[novoTipo])return;if(!atual.categoria||atual.categoria===categoriaAnterior)atual.categoria=TIPOS[novoTipo].categoria;
    tipoAtual=novoTipo;tipoAberto=false;renderizar(tela,atual);
  }
  function abrir(tipo,item){tipoAtual=TIPOS[tipo]?tipo:'saida';idEdicao=item&&item.id?item.id:null;tipoAberto=false;const view=obterTela();renderizar(view,item||{});view.abrir();}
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
    const form=evento.target.closest('.flf__form');if(!form)return;evento.preventDefault();const dados=window.DADOS_FICTICIOS;if(!dados)return;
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

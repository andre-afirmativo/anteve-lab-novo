/* PEÇA: FORMULÁRIO DE LANÇAMENTO — dados fictícios em memória. */
(function () {
  const TIPOS = {
    entrada: { nome:'Entrada', titulo:'Nova Entrada', texto:'Salário, PIX ou ganho extra', tipo:'entrada', categoria:'Renda' },
    saida: { nome:'Saída', titulo:'Nova Saída', texto:'Contas, boletos e despesas fixas', tipo:'saida', categoria:'Outros' },
    diarios: { nome:'Diários', titulo:'Novo Diário', texto:'Gastos do dia e acompanhamento do limite', tipo:'saida', categoria:'Diários' },
    cartao: { nome:'Cartão', titulo:'Novo Cartão', texto:'Compra à vista ou parcelada na fatura', tipo:'saida', categoria:'Cartão' },
    economia: { nome:'Economia', titulo:'Nova Economia', texto:'Reserva, poupança ou dinheiro guardado', tipo:'saida', categoria:'Economia' }
  };
  let tela=null, tipoAtual='entrada', idEdicao=null, tipoAberto=false, simboloAtual='';
  const FREQUENCIAS=[['unico','Único'],['diaria','Diário'],['semanal','Semanal'],['mensal','Mensal'],['parcelado','Parcelado']];
  const CARTOES=[['cartao-principal','Cartão principal'],['cartao-digital','Cartão digital']];
  const CONTAS_ECONOMIA=[['reserva-principal','Reserva principal'],['objetivo-viagem','Objetivo viagem']];
  const ORCAMENTOS=[['orcamento-diario','Orçamento diário'],['alimentacao','Alimentação']];
  function escapar(valor){return String(valor==null?'':valor).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function hojeISO(){const d=new Date();return[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
  function obterTela(){
    if(!tela){
      tela=window.TelaCheia.criar('formulario-lancamento','Novo lançamento');
      tela.corpo.addEventListener('click',clicarTipo);
      tela.corpo.addEventListener('change',alterar);
      tela.corpo.addEventListener('submit',salvar);
    }
    return tela;
  }
  function capturarFormulario(view){
    const form=view&&view.corpo.querySelector('.flf__form');
    if(!form)return {};
    const valor=function(nome,padrao){const campo=form.elements[nome];return campo?campo.value:padrao;};
    const checkbox=form.elements.terminoAtivo;
    return {
      nome:valor('descricao',''),valor:valor('valor',''),
      data:valor('data',window.MeuMes&&window.MeuMes.dataSelecionada?window.MeuMes.dataSelecionada():hojeISO()),
      categoria:valor('categoria',TIPOS[tipoAtual].categoria),
      parcelas:valor('parcelas','1'),frequencia:valor('frequencia','unico'),
      modoValor:valor('modoValor','parcela'),cartao:valor('cartao','cartao-principal'),
      contaEconomia:valor('contaEconomia','reserva-principal'),orcamento:valor('orcamento','orcamento-diario'),
      termino:valor('termino',''),terminoAtivo:checkbox?checkbox.checked:false,
      simbolo:simboloAtual
    };
  }
  function iconeTipo(id){return window.ICONES&&window.ICONES[id]||'';}
  function opcoesSelect(nome,opcoes,selecionado){
    return '<select name="'+nome+'">'+opcoes.map(function(opcao){
      return '<option value="'+escapar(opcao[0])+'" '+(opcao[0]===selecionado?'selected':'')+'>'+escapar(opcao[1])+'</option>';
    }).join('')+'</select>';
  }
  function renderizar(view,atual){
    atual=atual||{};
    const config=TIPOS[tipoAtual],titulo=idEdicao?'Editar lançamento':config.titulo;
    const data=atual.data||(window.MeuMes&&window.MeuMes.dataSelecionada?window.MeuMes.dataSelecionada():hojeISO());
    const numeroValor=Number(atual.valor);const valor=atual.valor==null?'':(Number.isFinite(numeroValor)?Math.abs(numeroValor).toFixed(2):'');
    const frequencia=atual.frequencia||'unico';
    const exigeParcelas=tipoAtual==='cartao'||frequencia==='parcelado';
    const permiteTermino=['diaria','semanal','mensal'].indexOf(frequencia)>=0;
    const opcoes=Object.keys(TIPOS).map(function(id){
      const item=TIPOS[id],selecionado=id===tipoAtual;
      return '<button type="button" class="flf__tipo-opcao" data-flf-tipo-opcao="'+id+'" aria-pressed="'+selecionado+'">'+
        '<span class="flf__tipo-icone">'+iconeTipo(id)+'</span>'+
        '<span class="flf__tipo-copia"><strong>'+item.nome+'</strong><small>'+item.texto+'</small></span>'+
        '<span class="flf__tipo-selecionado" aria-hidden="true">'+(selecionado?'✓':'')+'</span></button>';
    }).join('');
    const recorrencia=opcoesSelect('frequencia',FREQUENCIAS,frequencia);
    const termo=permiteTermino?
      '<label class="flf__termino-check"><input type="checkbox" name="terminoAtivo" '+(atual.terminoAtivo?'checked':'')+'><span>Definir término opcional</span></label>'+
      (atual.terminoAtivo?'<div class="flf__campo">'+window.CampoData.html('termino','Término',atual.termino||data)+'</div>':''):'';
    const cartoesReais=(window.DADOS_FICTICIOS&&window.DADOS_FICTICIOS.recursos&&Array.isArray(window.DADOS_FICTICIOS.recursos.cartoes)?window.DADOS_FICTICIOS.recursos.cartoes:[]).map(function(c){return [c.id,c.name||'Cartão'];});
    const listaCartoes=cartoesReais.length?cartoesReais:CARTOES;
    const cartao=tipoAtual==='cartao'?
      '<label class="flf__campo"><span>Cartão</span>'+opcoesSelect('cartao',listaCartoes,atual.cartao||listaCartoes[0][0])+'</label>':'';
    const contasAtivas=window.MotorContas&&typeof window.MotorContas.ativas==='function'?window.MotorContas.ativas():[];
    let conta='';
    if(tipoAtual==='economia'&&contasAtivas.length>=2){
      const opcoesContas=[['','Selecione a conta']].concat(contasAtivas.map(function(c){return[c.id,c.nome];}));
      const selConta=atual.contaEconomia&&contasAtivas.some(function(c){return c.id===atual.contaEconomia;})?atual.contaEconomia:'';
      conta='<label class="flf__campo"><span>Conta de destino</span>'+opcoesSelect('contaEconomia',opcoesContas,selConta)+'</label>';
    }else if(tipoAtual==='economia'&&contasAtivas.length===1){
      conta='<input type="hidden" name="contaEconomia" value="'+escapar(contasAtivas[0].id)+'">';
    }
    const ymData=String(data||'').slice(0,7);
    const budgetsTodos=(window.DADOS_FICTICIOS&&window.DADOS_FICTICIOS.recursos&&window.DADOS_FICTICIOS.recursos.diarios&&Array.isArray(window.DADOS_FICTICIOS.recursos.diarios.budgets))?window.DADOS_FICTICIOS.recursos.diarios.budgets:[];
    const budgetsMes=budgetsTodos.filter(function(b){return b&&b.period===ymData;}).map(function(b){return [b.id,b.description||b.name||'Orçamento'];});
    let orcamento='';
    if(tipoAtual==='diarios'&&budgetsMes.length){
      const opcoesOrc=budgetsMes.length===1?budgetsMes:[['','Selecione um orçamento']].concat(budgetsMes);
      const selOrc=atual.orcamento&&budgetsMes.some(function(o){return o[0]===atual.orcamento;})?atual.orcamento:(budgetsMes.length===1?budgetsMes[0][0]:'');
      orcamento='<label class="flf__campo"><span>Orçamento</span>'+opcoesSelect('orcamento',opcoesOrc,selOrc)+'</label>';
    }
    const parcelas=exigeParcelas?
      '<div class="flf__campos-duplos"><label class="flf__campo"><span>Parcelas</span><input name="parcelas" type="number" inputmode="numeric" min="1" max="600" step="1" required value="'+escapar(atual.parcelas||1)+'"></label>'+
      '<label class="flf__campo"><span>Modalidade</span>'+opcoesSelect('modoValor',[['parcela','Valor da parcela'],['total','Valor total']],atual.modoValor||'parcela')+'</label></div>':'';
    const alcance=(idEdicao&&frequencia!=='unico')?
      '<label class="flf__campo"><span>Aplicar alteração em</span>'+opcoesSelect('alcance',[['one','Somente este lançamento'],['future','Este e os próximos'],['all','Todos da série']],atual.alcance||'one')+'</label>':'';
    const chevronSvg='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
    view.el.setAttribute('aria-label',titulo);
    const tituloInterno=view.el.querySelector('.tc__titulo');if(tituloInterno)tituloInterno.textContent=titulo;
    view.corpo.innerHTML='<form class="flf__form" novalidate>'+
      '<div class="flf__tipo-wrap"><button type="button" class="flf__tipo-atual" data-tipo="'+tipoAtual+'" data-flf-tipo-toggle aria-expanded="'+tipoAberto+'">'+
      '<span class="flf__tipo-label">Tipo</span><span class="flf__tipo-valor"><span class="flf__tipo-icone">'+iconeTipo(tipoAtual)+'</span><strong>'+config.nome+'</strong></span>'+
      '<span class="flf__tipo-chevron" aria-hidden="true">'+chevronSvg+'</span></button>'+
      '<div class="flf__tipo-opcoes" data-flf-tipo-opcoes '+(tipoAberto?'':'hidden')+' role="group" aria-label="Escolher tipo de lançamento">'+opcoes+'</div></div>'+
      '<label class="flf__campo"><span>Descrição</span><div class="flf__descricao-linha"><input name="descricao" type="text" maxlength="90" required value="'+escapar(atual.nome||'')+'" autocomplete="off">'+
      '<button type="button" class="flf__simbolo-botao" data-flf-simbolo-toggle aria-expanded="false" aria-label="Escolher emoji" title="Escolher emoji">'+(simboloAtual||'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01"/><path d="M8.5 14.5a4 4 0 007 0"/></svg>')+'</button></div></label>'+
      '<label class="flf__campo"><span>Valor (R$)</span><input name="valor" type="number" inputmode="decimal" min="0.01" step="0.01" required value="'+escapar(valor)+'" placeholder="0,00"></label>'+
      window.CampoData.html('data','Data',data)+
      '<label class="flf__campo"><span>Frequência</span>'+recorrencia+'</label>'+
      alcance+termo+
      cartao+conta+orcamento+parcelas+
      '<p class="flf__erro" data-flf-erro role="alert"></p><button class="flf__salvar" type="submit">Salvar</button></form>';
    window.CampoData.iniciar(view.corpo);
    if(window.CampoSelecao)window.CampoSelecao.vincular(view.corpo);
  }
  function clicarTipo(evento){
    const abrir=evento.target.closest('[data-flf-tipo-toggle]');
    if(abrir){evento.preventDefault();const atual=capturarFormulario(tela);tipoAberto=!tipoAberto;renderizar(tela,atual);return;}
    const simbolo=evento.target.closest('[data-flf-simbolo-toggle]');
    if(simbolo){
      evento.preventDefault();
      const atual=capturarFormulario(tela);
      if(window.SeletorEmoji)window.SeletorEmoji.abrir({valor:simboloAtual,onSelecionar:function(valor){simboloAtual=valor;renderizar(tela,atual);}});
      return;
    }
    const opcao=evento.target.closest('[data-flf-tipo-opcao]');if(!opcao)return;evento.preventDefault();
    const atual=capturarFormulario(tela),categoriaAnterior=TIPOS[tipoAtual].categoria,novoTipo=opcao.getAttribute('data-flf-tipo-opcao');
    if(!TIPOS[novoTipo])return;
    if(!atual.categoria||atual.categoria===categoriaAnterior)atual.categoria=TIPOS[novoTipo].categoria;
    tipoAtual=novoTipo;tipoAberto=false;renderizar(tela,atual);
  }
  function alterar(evento){
    const form=evento.target.closest('.flf__form');if(!form)return;
    if(evento.target.name==='frequencia'||evento.target.name==='terminoAtivo'){
      const atual=capturarFormulario(tela);renderizar(tela,atual);
    }
  }
  function abrir(tipo,item){
    const tipoNormalizado=TIPOS[tipo]?tipo:((item&&item.tipoLancamento==='normal')?(item.tipo==='entrada'?'entrada':'saida'):((item&&item.tipo==='entrada')?'entrada':'saida'));
    tipoAtual=tipoNormalizado;idEdicao=item&&item.id?item.id:null;
    tipoAberto=false;simboloAtual=item&&item.simbolo?item.simbolo:'';
    const view=obterTela();renderizar(view,item||{});view.abrir();
  }
  function localizarMes(dados,iso,criar){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)||Number.isNaN(new Date(iso+'T00:00:00').getTime()))return null;
    if(window.MotorPrincipal)return window.MotorPrincipal.obterMes(iso,!!criar);
    const p=iso.split('-').map(Number),ano=p[0],mesN=p[1];let mes=(dados.meses||[]).find(function(m){return m.ano===ano&&m.mes===mesN;});
    if(!mes&&criar){dados.meses=Array.isArray(dados.meses)?dados.meses:[];mes={ano:ano,mes:mesN,resumo:{inicial:0,saldo:0,previsto:0},serieSaldo:[],movimentacoes:[]};dados.meses.push(mes);}
    if(mes&&!Array.isArray(mes.movimentacoes))mes.movimentacoes=[];
    return mes||null;
  }
  function localizarItem(dados,id){for(const mes of(dados.meses||[])){const indice=(mes.movimentacoes||[]).findIndex(function(m){return m.id===id;});if(indice>=0)return{mes:mes,indice:indice,item:mes.movimentacoes[indice]};}return null;}
  function novoId(dados){let id;do{id='mov-'+Date.now()+'-'+Math.floor(Math.random()*100000);}while(localizarItem(dados,id));return id;}
  function salvar(evento){
    const form=evento.target.closest('.flf__form');if(!form)return;
    evento.preventDefault();
    const dados=window.DADOS_FICTICIOS;if(!dados)return;
    const descricao=form.elements.descricao.value.trim(),valor=Number(form.elements.valor.value);
    const data=form.elements.data.value,categoria=TIPOS[tipoAtual].categoria;
    const frequencia=form.elements.frequencia.value;
    const exigeParcelas=tipoAtual==='cartao'||frequencia==='parcelado';
    const parcelas=exigeParcelas?Number(form.elements.parcelas.value):null;
    const fimAtivo=form.elements.terminoAtivo?form.elements.terminoAtivo.checked:false;
    const termino=fimAtivo&&form.elements.termino?form.elements.termino.value:'';
    const dataOk=function(iso){return /^\d{4}-\d{2}-\d{2}$/.test(iso)&&!Number.isNaN(new Date(iso+'T00:00:00').getTime());};
    const erro=form.querySelector('[data-flf-erro]');
    if(!descricao||!dataOk(data)||!Number.isFinite(valor)||valor<=0){erro.textContent='Preencha todos os campos obrigatórios (descrição, valor e data).';return;}
    if(tipoAtual==='economia'&&form.elements.contaEconomia&&!form.elements.contaEconomia.value){erro.textContent='Selecione a conta de destino para sua Economia.';return;}
    if(tipoAtual==='diarios'&&form.elements.orcamento&&!form.elements.orcamento.value){erro.textContent='Selecione um orçamento de Diários antes de salvar.';return;}
    if(tipoAtual==='cartao'&&(!form.elements.cartao||!form.elements.cartao.value)){erro.textContent='Selecione um cartão antes de salvar.';return;}
    if(exigeParcelas&&(!Number.isInteger(parcelas)||parcelas<1||parcelas>600)){erro.textContent='Informe uma quantidade de parcelas entre 1 e 600.';return;}
    if(fimAtivo&&(!dataOk(termino)||termino<data)){erro.textContent='Confira a data de término.';return;}
    const definicao=TIPOS[tipoAtual];
    const registro={
      id:idEdicao||novoId(dados),data:data,nome:descricao,categoria:categoria,
      tipo:definicao.tipo,tipoLancamento:tipoAtual,valor:definicao.tipo==='entrada'?valor:-valor,
      frequencia:frequencia,termino:fimAtivo?termino:'',simbolo:simboloAtual
    };
    if(tipoAtual==='cartao'){
      registro.cartao=form.elements.cartao.value;
      registro.parcelas=parcelas;
      registro.modalidade=form.elements.modoValor.value;
    }else if(frequencia==='parcelado'){
      registro.parcelas=parcelas;
      registro.modalidade=form.elements.modoValor.value;
    }
    if(tipoAtual==='economia'&&form.elements.contaEconomia)registro.contaEconomia=form.elements.contaEconomia.value;
    if(tipoAtual==='diarios'&&form.elements.orcamento&&form.elements.orcamento.value)registro.orcamento=form.elements.orcamento.value;
    const antigo=idEdicao?localizarItem(dados,idEdicao):null,mesDestino=localizarMes(dados,data,true);
    if(!mesDestino){erro.textContent='A data informada não é válida.';return;}
    if(window.MotorPrincipal){
      if(antigo){const atualizado=window.MotorPrincipal.atualizarMovimentacao(idEdicao,registro);if(!atualizado){erro.textContent='Não foi possível localizar e atualizar o lançamento original. Nenhuma alteração foi confirmada.';return;}}
      else{
        const criado=window.MotorPrincipal.adicionarMovimentacao(registro);
        if(!criado){erro.textContent='Não foi possível salvar o lançamento. Tente novamente.';return;}
        if(tipoAtual==='economia'&&window.MotorContas&&typeof window.MotorContas.registrarEconomia==='function'){
          window.MotorContas.registrarEconomia(registro.contaEconomia||null,Math.round(valor*100),descricao,data,criado.id||registro.id);
        }
      }
    }else if(antigo){
      if(antigo.mes===mesDestino){
        ['parcelas','modalidade','cartao','contaEconomia','orcamento'].forEach(function(chave){delete antigo.item[chave];});
        Object.assign(antigo.item,registro);
      }else{
        antigo.mes.movimentacoes.splice(antigo.indice,1);
        mesDestino.movimentacoes.push(registro);
      }
    }else mesDestino.movimentacoes.push(registro);
    obterTela().fechar();
    if(window.MeuMes&&typeof window.MeuMes.atualizar==='function')window.MeuMes.atualizar(data);
    document.dispatchEvent(new CustomEvent('movimentacoes-atualizadas',{detail:{data:data}}));
  }
  document.addEventListener('lancamento-escolhido',function(evento){const tipo=evento.detail&&evento.detail.tipo;if(tipo&&TIPOS[tipo])abrir(tipo,null);});
  window.FormularioLancamento={abrir:abrir};
})();

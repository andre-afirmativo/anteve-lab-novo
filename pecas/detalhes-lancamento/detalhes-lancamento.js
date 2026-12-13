/* PEÇA: DETALHES DO LANÇAMENTO — ações sobre dados fictícios. */
(function(){
  const NOMES={entrada:'Entrada',saida:'Saída',diarios:'Diário',cartao:'Cartão',economia:'Economia'};
  const ICONES={
    duplicar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>',
    editar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>',
    excluir:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/></svg>'
  };
  let tela=null,idAtual=null,contador=0,confirmandoDuplicacao=false,confirmandoExclusao=false;const MOEDA=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  function escapar(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function localizar(id){const dados=window.DADOS_FICTICIOS||{};for(const mes of(dados.meses||[])){const i=(mes.movimentacoes||[]).findIndex(function(m){return m.id===id;});if(i>=0)return{mes:mes,indice:i,item:mes.movimentacoes[i]};}return null;}
  function tipo(item){const k=item.tipoLancamento||(item.tipo==='entrada'?'entrada':'saida');return NOMES[k]||(item.tipo==='entrada'?'Entrada':'Saída');}
  function dataBR(iso){const p=String(iso).split('-').map(Number);if(p.length!==3)return String(iso);return new Date(p[0],p[1]-1,p[2]).toLocaleDateString('pt-BR');}
  function desenhar(item,mensagem){
    const valor=Number(item.valor)||0;
    const resumoFolha='<div class="dl__folha-resumo"><strong>'+escapar(item.nome)+'</strong><span>'+escapar(tipo(item))+' · '+escapar(dataBR(item.data))+'</span><b>'+(valor<0?'− ':'+ ')+MOEDA.format(Math.abs(valor))+'</b></div>';
    const folha=confirmandoDuplicacao
      ?'<div class="dl__folha-overlay"><section class="dl__folha" role="dialog" aria-modal="true" aria-labelledby="dl-confirmar-titulo"><div class="dl__folha-alca"></div><h3 id="dl-confirmar-titulo">Confirmar duplicação</h3><p>Será criado um novo lançamento com os mesmos dados:</p>'+resumoFolha+'<div class="dl__folha-acoes"><button type="button" data-dl-cancelar>Cancelar</button><button type="button" data-dl-confirmar>Confirmar</button></div></section></div>'
      :confirmandoExclusao
      ?'<div class="dl__folha-overlay"><section class="dl__folha" role="dialog" aria-modal="true" aria-labelledby="dl-excluir-titulo"><div class="dl__folha-alca"></div><h3 id="dl-excluir-titulo">Confirmar exclusão</h3><p>Este lançamento será enviado para a Lixeira:</p>'+resumoFolha+'<div class="dl__folha-acoes"><button type="button" data-dl-cancelar>Cancelar</button><button type="button" class="dl__btn-perigo" data-dl-confirmar-exclusao>Excluir</button></div></section></div>'
      :'';
    tela.corpo.innerHTML='<div class="dl__dados">'
      +'<div class="dl__linha"><span>Tipo</span><strong>'+escapar(tipo(item))+'</strong></div>'
      +'<div class="dl__linha"><span>Descrição</span><strong>'+escapar(item.nome)+'</strong></div>'
      +'<div class="dl__linha"><span>Valor</span><strong>'+(valor<0?'− ':'+ ')+MOEDA.format(Math.abs(valor))+'</strong></div>'
      +'<div class="dl__linha"><span>Data</span><strong>'+escapar(dataBR(item.data))+'</strong></div></div>'
      +'<p class="dl__aviso" role="status">'+escapar(mensagem||'')+'</p><div class="dl__acoes">'
      +'<button type="button" data-dl="duplicar">'+ICONES.duplicar+'<span>Duplicar lançamento</span></button>'
      +'<button type="button" data-dl="editar">'+ICONES.editar+'<span>Editar lançamento</span></button>'
      +'<button type="button" data-dl="excluir">'+ICONES.excluir+'<span>Excluir lançamento</span></button></div>'+folha;
  }
  function obterTela(){if(!tela){tela=window.TelaCheia.criar('detalhes-lancamento','Detalhes do lançamento');tela.corpo.addEventListener('click',acao);}return tela;}
  function abrir(id){const a=localizar(id);if(!a)return false;idAtual=id;confirmandoDuplicacao=false;confirmandoExclusao=false;const view=obterTela();desenhar(a.item,'');view.abrir();return true;}
  function atualizar(data){
    if(window.MeuMes&&typeof window.MeuMes.atualizar==='function')window.MeuMes.atualizar(data);
    document.dispatchEvent(new CustomEvent('movimentacoes-atualizadas',{detail:{data:data}}));
  }
  function acao(evento){
    const cancelar=evento.target.closest('[data-dl-cancelar]');
    if(cancelar){const atual=localizar(idAtual);confirmandoDuplicacao=false;confirmandoExclusao=false;if(atual)desenhar(atual.item,'');return;}
    const confirmar=evento.target.closest('[data-dl-confirmar]');
    if(confirmar){const atual=localizar(idAtual);if(!atual)return;confirmandoDuplicacao=false;contador+=1;const copia=Object.assign({},atual.item,{id:'mov-'+Date.now()+'-copia-'+contador,duplicadoDe:atual.item.id});let criada=null;if(window.MODO_DADOS_REAIS&&window.MotorPrincipal&&typeof window.MotorPrincipal.adicionarMovimentacao==='function')criada=window.MotorPrincipal.adicionarMovimentacao(copia);else{atual.mes.movimentacoes.push(copia);criada=copia;}if(!criada){desenhar(atual.item,'Não foi possível duplicar o lançamento. Nenhum novo registro foi confirmado.');return;}atualizar(copia.data);desenhar(atual.item,'Lançamento duplicado com sucesso.');return;}
    const confirmarExclusao=evento.target.closest('[data-dl-confirmar-exclusao]');
    if(confirmarExclusao){
      const atual=localizar(idAtual);if(!atual)return;confirmandoExclusao=false;
      if(window.MODO_DADOS_REAIS&&window.MotorPrincipal&&typeof window.MotorPrincipal.excluirMovimentacao==='function'){const ok=window.MotorPrincipal.excluirMovimentacao(idAtual);if(!ok){desenhar(atual.item,'Não foi possível enviar esta movimentação para a Lixeira. Verifique a sincronização e tente novamente.');return;}obterTela().fechar();document.dispatchEvent(new CustomEvent('lixeira-atualizada'));atualizar(atual.item.data);return;}
      const raiz=window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={});raiz.lixeira=Array.isArray(raiz.lixeira)?raiz.lixeira:[];raiz.lixeira.unshift(Object.assign({},atual.item,{excluidoEm:new Date().toISOString(),mesOrigem:{ano:atual.mes.ano,mes:atual.mes.mes}}));atual.mes.movimentacoes.splice(atual.indice,1);obterTela().fechar();document.dispatchEvent(new CustomEvent('lixeira-atualizada'));atualizar(atual.item.data);return;
    }
    const botao=evento.target.closest('[data-dl]');if(!botao)return;const atual=localizar(idAtual);if(!atual)return;
    if(botao.dataset.dl==='duplicar'){confirmandoDuplicacao=true;confirmandoExclusao=false;desenhar(atual.item,'');return;}
    if(botao.dataset.dl==='editar'){const tipoAtual=(atual.item.tipoLancamento&&atual.item.tipoLancamento!=='normal')?atual.item.tipoLancamento:(atual.item.tipo==='entrada'?'entrada':'saida');obterTela().fechar();if(window.FormularioLancamento)window.FormularioLancamento.abrir(tipoAtual,atual.item);return;}
    if(botao.dataset.dl==='excluir'){confirmandoExclusao=true;confirmandoDuplicacao=false;desenhar(atual.item,'');return;}
  }

  window.DetalhesLancamento={abrir:abrir};
})();

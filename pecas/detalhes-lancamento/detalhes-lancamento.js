/* PEÇA: DETALHES DO LANÇAMENTO — ações sobre dados fictícios. */
(function(){
  const NOMES={entrada:'Entrada',saida:'Saída',diarios:'Diário',cartao:'Cartão',economia:'Economia'};
  const ICONES={
    duplicar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>',
    editar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>',
    excluir:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/></svg>'
  };
  let tela=null,idAtual=null,contador=0;const MOEDA=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  function escapar(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function localizar(id){const dados=window.DADOS_FICTICIOS||{};for(const mes of(dados.meses||[])){const i=(mes.movimentacoes||[]).findIndex(function(m){return m.id===id;});if(i>=0)return{mes:mes,indice:i,item:mes.movimentacoes[i]};}return null;}
  function tipo(item){const k=item.tipoLancamento||(item.tipo==='entrada'?'entrada':'saida');return NOMES[k]||(item.tipo==='entrada'?'Entrada':'Saída');}
  function dataBR(iso){const p=String(iso).split('-').map(Number);if(p.length!==3)return String(iso);return new Date(p[0],p[1]-1,p[2]).toLocaleDateString('pt-BR');}
  function desenhar(item,mensagem){
    const valor=Number(item.valor)||0;
    tela.corpo.innerHTML='<div class="dl__dados">'
      +'<div class="dl__linha"><span>Tipo</span><strong>'+escapar(tipo(item))+'</strong></div>'
      +'<div class="dl__linha"><span>Descrição</span><strong>'+escapar(item.nome)+'</strong></div>'
      +'<div class="dl__linha"><span>Valor</span><strong>'+(valor<0?'− ':'+ ')+MOEDA.format(Math.abs(valor))+'</strong></div>'
      +'<div class="dl__linha"><span>Data</span><strong>'+escapar(dataBR(item.data))+'</strong></div></div>'
      +'<p class="dl__aviso" role="status">'+escapar(mensagem||'')+'</p><div class="dl__acoes">'
      +'<button type="button" data-dl="duplicar">'+ICONES.duplicar+'<span>Duplicar lançamento</span></button>'
      +'<button type="button" data-dl="editar">'+ICONES.editar+'<span>Editar lançamento</span></button>'
      +'<button type="button" data-dl="excluir">'+ICONES.excluir+'<span>Excluir lançamento</span></button></div>';
  }
  function obterTela(){if(!tela){tela=window.TelaCheia.criar('detalhes-lancamento','Detalhes do lançamento');tela.corpo.addEventListener('click',acao);}return tela;}
  function abrir(id){const a=localizar(id);if(!a)return false;idAtual=id;const view=obterTela();desenhar(a.item,'');view.abrir();return true;}
  function atualizar(data){
    if(window.MeuMes&&typeof window.MeuMes.atualizar==='function')window.MeuMes.atualizar(data);
    document.dispatchEvent(new CustomEvent('movimentacoes-atualizadas',{detail:{data:data}}));
  }
  function acao(evento){
    const b=evento.target.closest('[data-dl]');if(!b)return;const a=localizar(idAtual);if(!a)return;
    if(b.dataset.dl==='duplicar'){contador+=1;const copia=Object.assign({},a.item,{id:'mov-'+Date.now()+'-copia-'+contador,duplicadoDe:a.item.id});a.mes.movimentacoes.push(copia);atualizar(copia.data);desenhar(a.item,'Lançamento duplicado.');return;}
    if(b.dataset.dl==='editar'){const t=a.item.tipoLancamento||(a.item.tipo==='entrada'?'entrada':'saida');obterTela().fechar();if(window.FormularioLancamento)window.FormularioLancamento.abrir(t,a.item);return;}
    if(b.dataset.dl==='excluir'){
      if(window.MODO_DADOS_REAIS&&window.MotorPrincipal&&typeof window.MotorPrincipal.excluirMovimentacao==='function'){
        const ok=window.MotorPrincipal.excluirMovimentacao(idAtual);
        if(!ok){desenhar(a.item,'Não foi possível enviar esta movimentação para a Lixeira.');return;}
        obterTela().fechar();
        document.dispatchEvent(new CustomEvent('lixeira-atualizada'));
        atualizar(a.item.data);return;
      }
      const raiz=window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={});
      raiz.lixeira=Array.isArray(raiz.lixeira)?raiz.lixeira:[];
      raiz.lixeira.unshift(Object.assign({},a.item,{excluidoEm:new Date().toISOString(),mesOrigem:{ano:a.mes.ano,mes:a.mes.mes}}));
      a.mes.movimentacoes.splice(a.indice,1);
      obterTela().fechar();
      document.dispatchEvent(new CustomEvent('lixeira-atualizada'));
      atualizar(a.item.data);
    }
  }
  window.DetalhesLancamento={abrir:abrir};
})();

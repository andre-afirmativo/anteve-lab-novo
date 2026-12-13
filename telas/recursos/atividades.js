/* SUBTELA: ATIVIDADES — filtros, histórico e detalhes do lançamento. */
(function () {
  let tela=null, filtro='Todos', busca='', aba='movimentacoes', limite=10, limiteHistorico=10;
  const filtros=[['Todos','Todos'],['Entrada','entrada'],['Saída','saida'],['Diários','diarios'],['Economias','economia'],['Cartão','cartao']];
  const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  function escapar(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function dataVisivel(valor){
    const texto=String(valor==null?'':valor).trim();
    let partes=texto.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if(partes)return partes[3]+'/'+partes[2]+'/'+partes[1];
    partes=texto.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
    if(partes)return partes[1]+'/'+partes[2]+'/'+partes[3];
    const data=new Date(texto);
    return texto&&Number.isFinite(data.getTime())?data.toLocaleDateString('pt-BR'):texto;
  }
  function tipo(item){return window.LinhaMovimentacao?window.LinhaMovimentacao.tipo(item):(item.tipo==='entrada'?'entrada':'saida');}
  function labelTipo(key){const found=filtros.find(function(x){return x[1]===key;});return found?found[0]:'Saída';}
  function periodo(){
    const iso=window.PeriodoApp?window.PeriodoApp.dataISO():(window.MeuMes&&window.MeuMes.dataSelecionada?window.MeuMes.dataSelecionada():new Date().toISOString().slice(0,10));
    const p=String(iso).split('-').map(Number),meses=window.MotorPrincipal?window.MotorPrincipal.obterMeses():((window.DADOS_FICTICIOS&&window.DADOS_FICTICIOS.meses)||[]);
    const mes=meses.find(function(m){return m.ano===p[0]&&m.mes===p[1];});
    return {mes:mes||null,rotulo:new Date(p[0],p[1]-1,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'})};
  }
  function movimentos(){
    const d=periodo(),rows=(d.mes&&d.mes.movimentacoes||[]).slice().sort(function(a,b){return a.data!==b.data?b.data.localeCompare(a.data):String(b.id).localeCompare(String(a.id));});
    const needle=busca.trim().toLocaleLowerCase('pt-BR');
    return rows.filter(function(item){
      return (filtro==='Todos'||tipo(item)===filtro)&&(!needle||(String(item.nome||'')+' '+String(item.categoria||'')).toLocaleLowerCase('pt-BR').includes(needle));
    });
  }
  function agrupar(rows){
    const map=new Map();
    rows.forEach(function(row){const key=row.data||'sem-data';if(!map.has(key))map.set(key,[]);map.get(key).push(row);});
    return Array.from(map.entries());
  }
  function render(){
    if(!tela)return;
    const d=periodo(),rows=movimentos(),entradas=rows.filter(function(r){return Number(r.valor)>0;}).reduce(function(s,r){return s+Number(r.valor);},0);
    const saidas=rows.filter(function(r){return Number(r.valor)<0;}).reduce(function(s,r){return s+Math.abs(Number(r.valor));},0);
    const total=rows.reduce(function(s,r){return s+Number(r.valor||0);},0);
    const raiz=window.MotorPrincipal?window.MotorPrincipal.obterDados():(window.DADOS_FICTICIOS||{}),lixeira=raiz.historicoAtividades||[];
    const history=lixeira.slice().sort(function(a,b){return String(b.data||b.at||'').localeCompare(String(a.data||a.at||''));});
    const body=rows.slice(0,limite);
    const countLabel=rows.length+' '+(rows.length===1?'movimentação':'movimentações');
    const agrupados=agrupar(body);
    const historyHTML=history.length?'<ul class="rf__historico">'+history.slice(0,limiteHistorico).map(function(row){
      return '<li><strong>'+escapar(row.acao||row.action||'Alteração registrada')+'</strong><small>'+escapar(row.descricao||row.subject||'Registro fictício')+' · '+escapar(dataVisivel(row.data||row.at||''))+'</small></li>';
    }).join('')+'</ul>':'<p class="rf__vazio">Nenhuma alteração registrada até o momento.</p>';
    tela.corpo.innerHTML='<section class="rf"><p class="rf__apoio">Movimentações de '+escapar(d.rotulo)+'.</p>'
      +'<nav class="rf__filtros" role="tablist" aria-label="Central de atividades"><button type="button" data-atividade-aba="movimentacoes" aria-pressed="'+(aba==='movimentacoes')+'" class="'+(aba==='movimentacoes'?'rf__filtro--ativo':'')+'">Movimentações</button><button type="button" data-atividade-aba="historico" aria-pressed="'+(aba==='historico')+'" class="'+(aba==='historico'?'rf__filtro--ativo':'')+'">Histórico</button></nav>'
      +(aba==='historico'?historyHTML:
        '<label class="rf__busca">Pesquisar lançamentos<input type="text" data-atividade-busca value="'+escapar(busca)+'" placeholder="Pesquisar lançamentos"></label>'
        +'<nav class="rf__filtros" aria-label="Filtrar tipo">'+filtros.map(function(f){return '<button type="button" data-atividade-filtro="'+f[0]+'" aria-pressed="'+(filtro===f[1])+'" class="'+(filtro===f[1]?'rf__filtro--ativo':'')+'">'+f[0]+'</button>';}).join('')+'</nav>'
        +(rows.length?'<div class="rf__resumo rf__resumo--consultas"><div><span>Entradas</span><strong>'+moeda.format(entradas)+'</strong></div><div><span>Saídas</span><strong>'+moeda.format(saidas)+'</strong></div><div><span>Resultado</span><strong>'+moeda.format(total)+'</strong></div></div>':'')
        +'<div class="rf__contador"><span>'+countLabel+'</span>'+(rows.length>limite?'<small>Exibindo '+limite+' de '+rows.length+'</small>':'')+'</div>'
        +(rows.length?agrupados.map(function(group){const dia=group[0]==='sem-data'?'Sem data':dataVisivel(group[0]);return '<section class="rf__dia"><h3>'+escapar(dia)+'</h3><ul class="lm__lista">'+group[1].map(function(item){return '<li class="lm__item">'+window.LinhaMovimentacao.render(item,{clicavel:true})+'</li>';}).join('')+'</ul></section>';}).join(''):'<p class="rf__vazio">Nenhum lançamento encontrado neste período.</p>')
        +(rows.length>limite||limite>10?'<div class="rf__paginacao">'+(rows.length>limite?'<button type="button" class="rf__botao rf__botao--secundario" data-atividade-mais>Exibir mais '+Math.min(10,rows.length-limite)+'</button>':'')+(limite>10?'<button type="button" class="rf__texto-botao" data-atividade-recolher>Recolher</button>':'')+'</div>':'')
      )+'</section>';
  }
  function clicar(evento){
    const tab=evento.target.closest('[data-atividade-aba]');if(tab){aba=tab.getAttribute('data-atividade-aba');render();return;}
    const f=evento.target.closest('[data-atividade-filtro]');if(f){filtro=filtros.find(function(x){return x[0]===f.getAttribute('data-atividade-filtro');})[1];limite=10;render();return;}
    const mais=evento.target.closest('[data-atividade-mais]');if(mais){limite+=10;render();return;}
    const recolher=evento.target.closest('[data-atividade-recolher]');if(recolher){limite=10;render();return;}
    const linha=evento.target.closest('[data-lm-movimento]');if(linha&&window.DetalhesLancamento){window.DetalhesLancamento.abrir(linha.getAttribute('data-lm-movimento'));}
  }
  function alterar(evento){
    if(!evento.target.matches('[data-atividade-busca]'))return;
    busca=evento.target.value;
    const cursor=busca.length;render();
    const campo=tela.corpo.querySelector('[data-atividade-busca]');if(campo){campo.focus();campo.setSelectionRange(cursor,cursor);}
  }
  function abrir(){tela=window.TelaInterna.abrir('Atividades','atividades');if(!tela)return;tela.el.addEventListener('click',clicar);tela.el.addEventListener('input',alterar);filtro='Todos';busca='';aba='movimentacoes';limite=10;limiteHistorico=10;render();}
  document.addEventListener('periodo-alterado',function(){if(window.TelaInterna&&window.TelaInterna.estaAtiva('atividades'))render();});
  document.addEventListener('movimentacoes-atualizadas',function(){if(window.TelaInterna&&window.TelaInterna.estaAtiva('atividades'))render();});
  document.addEventListener('lixeira-atualizada',function(){if(window.TelaInterna&&window.TelaInterna.estaAtiva('atividades'))render();});
  window.SubtelaAtividades={abrir:abrir};
})();
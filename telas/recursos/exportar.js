/* SUBTELA: EXPORTAR — cópia de resumo e CSV fictício. */
(function () {
  let tela = null;
  const MOEDA = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  function mesSelecionado() {
    const iso=window.MeuMes&&window.MeuMes.dataSelecionada?window.MeuMes.dataSelecionada():new Date().toISOString().slice(0,10);
    const p=String(iso).split('-').map(Number),root=window.DADOS_FICTICIOS||{};
    return (root.meses||[]).find(function(m){return m.ano===p[0]&&m.mes===p[1];})||null;
  }
  function pacote() {
    const mes=mesSelecionado(),itens=(mes&&mes.movimentacoes||[]).slice().sort(function(a,b){return a.data.localeCompare(b.data);});
    const r=mes&&mes.resumo||{},d=mes?new Date(mes.ano,mes.mes-1,1):new Date();
    return {mes:mes,itens:itens,resumo:r,periodo:d.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})};
  }
  function aviso(t){const el=tela&&tela.corpo.querySelector('[data-exportar-aviso]');if(el)el.textContent=t;}
  function texto(d) {
    const e=d.itens.filter(function(i){return i.valor>0;}).reduce(function(s,i){return s+i.valor;},0);
    const x=d.itens.filter(function(i){return i.valor<0;}).reduce(function(s,i){return s+Math.abs(i.valor);},0);
    return 'Resumo fictício — '+d.periodo+'\nEntradas: '+MOEDA.format(e)+'\nSaídas: '+MOEDA.format(x)+'\nSaldo final: '+MOEDA.format(Number(d.resumo.saldo)||0)+'\nMovimentações: '+d.itens.length;
  }
  function csv(d) {
    const linhas=[['Data','Nome','Tipo','Categoria','Valor']];
    d.itens.forEach(function(i){linhas.push([window.LinhaMovimentacao.dataCurta(i.data),i.nome,window.LinhaMovimentacao.rotulo(i),i.categoria||'',Number(i.valor||0).toFixed(2).replace('.',',')]);});
    const conteudo='\uFEFF'+linhas.map(function(l){return l.map(function(v){return '"'+String(v).replace(/"/g,'""')+'"';}).join(';');}).join('\r\n');
    const blob=new Blob([conteudo],{type:'text/csv;charset=utf-8;'}),url=URL.createObjectURL(blob);
    const a=document.createElement('a'),mes=d.mes?String(d.mes.mes).padStart(2,'0'):'00',ano=d.mes?d.mes.ano:new Date().getFullYear();
    a.href=url;a.download='anteve-lab-movimentacoes-'+ano+'-'+mes+'.csv';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
    aviso('Arquivo CSV fictício preparado.');
  }
  function clicar(evento) {
    const b=evento.target.closest('[data-exportar]');if(!b)return;
    const d=pacote();
    if(b.getAttribute('data-exportar')==='copiar'){
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(texto(d)).then(function(){aviso('Resumo copiado.');}).catch(function(){aviso('Não foi possível copiar neste navegador.');});
      else aviso('A cópia não está disponível neste navegador.');
    }
    if(b.getAttribute('data-exportar')==='csv')csv(d);
  }
  function abrir() {
    if(!tela){tela=window.TelaCheia.criar('recurso-exportar','Exportar informações');tela.corpo.addEventListener('click',clicar);}
    const d=pacote();
    tela.corpo.innerHTML='<section class="rf"><p class="rf__apoio">Prepare uma cópia de demonstração dos dados de '+d.periodo+'.</p>'
      +'<article class="rf__card"><h3 class="rf__titulo-secao">Resumo do mês</h3><p class="rf__nota">Texto simples com entradas, saídas, saldo final e quantidade de movimentações.</p><button type="button" class="rf__botao" data-exportar="copiar">Copiar resumo</button></article>'
      +'<article class="rf__card"><h3 class="rf__titulo-secao">Movimentações em CSV</h3><p class="rf__nota">Arquivo fictício com data, descrição, tipo, categoria e valor.</p><button type="button" class="rf__botao rf__botao--secundario" data-exportar="csv">Baixar CSV do mês</button></article>'
      +'<p class="rf__nota" data-exportar-aviso role="status"></p></section>';
    tela.abrir();
  }
  window.SubtelaExportar={abrir:abrir};
})();
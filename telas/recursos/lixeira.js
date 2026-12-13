/* SUBTELA: LIXEIRA — seleção, restauração e exclusão definitiva. */
(function () {
  let tela=null,filtro='Todos',busca='',selecionados=[],acao=null;
  const tipos=[['Todos','Todos'],['Entrada','entrada'],['Saída','saida'],['Diários','diarios'],['Economias','economia'],['Cartão','cartao']];
  function escapar(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function dados(){const root=window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={});if(!Array.isArray(root.lixeira))root.lixeira=[];return root.lixeira;}
  function tipo(row){return window.LinhaMovimentacao?window.LinhaMovimentacao.tipo(row):(row.tipo==='entrada'?'entrada':'saida');}
  function label(key){const found=tipos.find(function(t){return t[1]===key;});return found?found[0]:'Saída';}
  function expiracao(row){
    if(!row.excluidoEm)return null;
    const stamp=Date.parse(row.excluidoEm);if(!Number.isFinite(stamp))return null;
    const end=stamp+30*86400000,remain=Math.ceil((end-Date.now())/86400000);
    return {end:end,remain:remain,expired:remain<=0};
  }
  function podeRestaurar(row){const exp=expiracao(row);return !exp||!exp.expired;}
  function restaurar(row){
    const root=window.DADOS_FICTICIOS,parts=String(row.data||'').split('-').map(Number);
    if(parts.length!==3||!parts[0]||!parts[1]||!parts[2])return false;
    const origin=row.mesOrigem||{ano:parts[0],mes:parts[1]};
    root.meses=Array.isArray(root.meses)?root.meses:[];
    let mes=root.meses.find(function(m){return m.ano===Number(origin.ano)&&m.mes===Number(origin.mes);});
    if(!mes){mes={ano:Number(origin.ano)||parts[0],mes:Number(origin.mes)||parts[1],resumo:{inicial:0,saldo:0,previsto:0},serieSaldo:[],movimentacoes:[]};root.meses.push(mes);}
    mes.movimentacoes=Array.isArray(mes.movimentacoes)?mes.movimentacoes:[];
    const copy=Object.assign({},row);delete copy.excluidoEm;delete copy.mesOrigem;
    if(!mes.movimentacoes.some(function(item){return item.id===copy.id;}))mes.movimentacoes.push(copy);
    return true;
  }
  function render(){
    if(!tela)return;
    const rows=dados().slice().sort(function(a,b){return String(b.excluidoEm||'').localeCompare(String(a.excluidoEm||''));});
    const needle=busca.trim().toLocaleLowerCase('pt-BR');
    const filtered=rows.filter(function(row){
      return (filtro==='Todos'||tipo(row)===filtro)
        && (String(row.nome||'')+' '+String(row.categoria||'')).toLocaleLowerCase('pt-BR').includes(needle);
    });
    const ids=filtered.filter(function(row){return selecionados.includes(row.id);}).map(function(row){return row.id;});
    const all=filtered.length>0&&ids.length===filtered.length;
    const expired=filtered.some(function(row){return ids.includes(row.id)&&!podeRestaurar(row);});
    const confirm=acao?'<section class="rf__confirmar"><p>'+ (acao.kind==='restore'?'Restaurar os itens selecionados?':'Apagar definitivamente os itens selecionados?')+'</p>'
      +'<button type="button" class="rf__botao rf__botao--secundario" data-lixeira-cancelar>Cancelar</button>'
      +'<button type="button" class="rf__botao" data-lixeira-confirmar '+(acao.kind==='restore'&&expired?'disabled':'')+'>'+(acao.kind==='restore'?'Restaurar':'Apagar')+'</button>'
      +(acao.kind==='restore'&&expired?'<small class="rf__nota">Há itens expirados na seleção. Remova-os para restaurar os demais.</small>':'')+'</section>':'';
    tela.corpo.innerHTML='<section class="rf"><p class="rf__apoio">Movimentações excluídas ficam disponíveis por até 30 dias. Você pode restaurar ou apagar definitivamente.</p>'
      +'<div class="rf__busca-lixeira"><label class="rf__busca">Buscar na lixeira<input type="text" data-lixeira-busca value="'+escapar(busca)+'" placeholder="Buscar por nome ou categoria"></label>'
      +'<button type="button" class="rf__texto-botao" data-lixeira-esvaziar '+(!rows.length?'disabled':'')+'>Esvaziar</button></div>'
      +'<nav class="rf__filtros" aria-label="Filtrar por tipo">'+tipos.map(function(t){return '<button type="button" data-lixeira-filtro="'+t[1]+'" aria-pressed="'+(filtro===t[1])+'" class="'+(filtro===t[1]?'rf__filtro--ativo':'')+'">'+t[0]+'</button>';}).join('')+'</nav>'
      +'<div class="rf__contador"><span>'+filtered.length+' '+(filtered.length===1?'item':'itens')+'</span>'+(filtered.length?'<button type="button" class="rf__texto-botao" data-lixeira-todos>'+(all?'Limpar seleção':'Selecionar todos')+'</button>':'')+'</div>'
      +(ids.length?'<div class="rf__lixeira-sticky"><span>'+ids.length+' selecionado(s)</span><div class="rf__acoes-form"><button type="button" class="rf__botao rf__botao--secundario" data-lixeira-restaurar '+(expired?'disabled':'')+'>Restaurar</button><button type="button" class="rf__botao" data-lixeira-apagar>Apagar</button></div></div>':'')
      +(filtered.length?'<ul class="lm__lista rf__lixeira-lista">'+filtered.map(function(row){
        const checked=selecionados.includes(row.id),exp=expiracao(row),date=exp?(exp.expired?'prazo de restauração encerrado':(exp.remain===1?'expira em 1 dia':'expira em '+exp.remain+' dias')):'';
        return '<li class="lm__item rf__lixeira-item"><label class="rf__lixeira-check"><input type="checkbox" data-lixeira-selecionar="'+escapar(row.id)+'" '+(checked?'checked':'')+'><span>Selecionar</span></label>'
          +window.LinhaMovimentacao.render(row,{clicavel:false})
          +'<small class="rf__excluido">'+escapar(date||'Excluído')+(row.excluidoEm?' · '+escapar(new Date(row.excluidoEm).toLocaleDateString('pt-BR')):'')+'</small></li>';
      }).join('')+'</ul>':'<p class="rf__vazio">'+(rows.length?'Nenhum item encontrado neste filtro.':'A Lixeira está vazia.')+'</p>')
      +confirm+'</section>';
  }
  function aplicar(){
    if(!acao)return;
    const ids=new Set(acao.ids);
    if(acao.kind==='restore'){
      if(acao.ids.some(function(id){const row=dados().find(function(item){return item.id===id;});return row&&!podeRestaurar(row);}))return;
      const rows=dados(),restaurados=[];
      for(let i=rows.length-1;i>=0;i--){if(ids.has(rows[i].id)){const row=rows[i];if(restaurar(row)){restaurados.push(row.data);rows.splice(i,1);}}}
      document.dispatchEvent(new CustomEvent('lixeira-atualizada'));
      document.dispatchEvent(new CustomEvent('movimentacoes-atualizadas'));
      if(window.MeuMes&&typeof window.MeuMes.atualizar==='function'&&restaurados.length)window.MeuMes.atualizar(restaurados[0]);
    }else{
      const rows=dados();for(let i=rows.length-1;i>=0;i--)if(ids.has(rows[i].id))rows.splice(i,1);
      document.dispatchEvent(new CustomEvent('lixeira-atualizada'));
    }
    if(window.MODO_DADOS_REAIS&&window.MotorSync&&typeof window.MotorSync.mutarLedger==='function'){
      window.MotorSync.mutarLedger(function(l){
        l.trash=(l.trash||[]).filter(function(item){return !ids.has(item.id);});
      });
    }
    selecionados=[];acao=null;render();
  }
  function clicar(evento){
    const filtroBtn=evento.target.closest('[data-lixeira-filtro]');if(filtroBtn){filtro=filtroBtn.getAttribute('data-lixeira-filtro');selecionados=[];render();return;}
    if(evento.target.closest('[data-lixeira-todos]')){const rows=dados().filter(function(row){return filtro==='Todos'||tipo(row)===filtro;}).filter(function(row){const needle=busca.trim().toLocaleLowerCase('pt-BR');return(String(row.nome||'')+' '+String(row.categoria||'')).toLocaleLowerCase('pt-BR').includes(needle);});const all=rows.length>0&&rows.every(function(row){return selecionados.includes(row.id);});selecionados=all?[]:rows.map(function(row){return row.id;});render();return;}
    if(evento.target.closest('[data-lixeira-esvaziar]')){const ids=dados().map(function(row){return row.id;});if(ids.length){acao={kind:'purge',ids:ids};render();}return;}
    if(evento.target.closest('[data-lixeira-restaurar]')){const ids=selecionados.slice();if(ids.length){acao={kind:'restore',ids:ids};render();}return;}
    if(evento.target.closest('[data-lixeira-apagar]')){const ids=selecionados.slice();if(ids.length){acao={kind:'purge',ids:ids};render();}return;}
    if(evento.target.closest('[data-lixeira-cancelar]')){acao=null;render();return;}
    if(evento.target.closest('[data-lixeira-confirmar]')){aplicar();}
  }
  function alterar(evento){
    const checkbox=evento.target.closest('[data-lixeira-selecionar]');
    if(checkbox){const id=checkbox.getAttribute('data-lixeira-selecionar');selecionados=checkbox.checked?selecionados.concat(id):selecionados.filter(function(x){return x!==id;});render();return;}
    const search=evento.target.closest('[data-lixeira-busca]');
    if(search){busca=search.value;const pos=busca.length;render();const input=tela.corpo.querySelector('[data-lixeira-busca]');if(input){input.focus();input.setSelectionRange(pos,pos);}}
  }
  function abrir(){
    tela=window.TelaInterna.abrir('Lixeira','lixeira');if(!tela)return;
    tela.corpo.addEventListener('click',clicar);tela.corpo.addEventListener('change',alterar);tela.corpo.addEventListener('input',alterar);
    filtro='Todos';busca='';selecionados=[];acao=null;render();
  }
  document.addEventListener('lixeira-atualizada',function(){if(tela&&window.TelaInterna&&window.TelaInterna.estaAtiva('lixeira'))render();});
  window.SubtelaLixeira={abrir:abrir};
})();
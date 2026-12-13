/* SUBTELA: LIXEIRA — restauração e exclusão permanente de movimentações. */
(function(){
  let tela=null;
  function dados(){const raiz=window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={});if(!Array.isArray(raiz.lixeira))raiz.lixeira=[];return raiz.lixeira;}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function quando(item){if(!item.excluidoEm)return'Excluído';const d=new Date(item.excluidoEm);return Number.isNaN(d.getTime())?'Excluído':'Excluído em '+d.toLocaleDateString('pt-BR');}
  function render(){
    if(!tela)return;
    const itens=dados().slice().sort(function(a,b){return String(b.excluidoEm||'').localeCompare(String(a.excluidoEm||''));});
    const linhas=itens.map(function(i){return '<li class="lm__item lm__item--lixeira"><div class="lm__linha-wrap">'+window.LinhaMovimentacao.render(i,{clicavel:false})
      +'<small class="lm__excluido">'+esc(quando(i))+'</small><div class="lm__acoes"><button type="button" class="rf__botao rf__botao--secundario" data-lixeira-restaurar="'+esc(i.id)+'">Restaurar</button>'
      +'<button type="button" class="rf__texto-botao" data-lixeira-apagar="'+esc(i.id)+'">Apagar</button></div></div></li>';}).join('');
    tela.corpo.innerHTML='<section class="rf"><p class="rf__apoio">Movimentações excluídas ficam aqui até serem restauradas ou apagadas.</p><ul class="lm__lista">'
      +(linhas||'<li class="rf__vazio">A Lixeira está vazia.</li>')+'</ul></section>';
  }
  function destino(item){
    const p=String(item.data||'').split('-').map(Number);if(p.length!==3||!p[0]||!p[1])return null;
    const raiz=window.DADOS_FICTICIOS;raiz.meses=Array.isArray(raiz.meses)?raiz.meses:[];
    let m=raiz.meses.find(function(x){return x.ano===p[0]&&x.mes===p[1];});
    if(!m){m={ano:p[0],mes:p[1],resumo:{inicial:0,saldo:0,previsto:0},serieSaldo:[],movimentacoes:[]};raiz.meses.push(m);}
    if(!Array.isArray(m.movimentacoes))m.movimentacoes=[];return m;
  }
  function clicar(e){
    const restaurar=e.target.closest('[data-lixeira-restaurar]');
    if(restaurar){
      const a=dados(),i=a.findIndex(function(x){return x.id===restaurar.getAttribute('data-lixeira-restaurar');});if(i<0)return;
      const item=Object.assign({},a[i]),mes=destino(item);if(!mes)return;delete item.excluidoEm;delete item.mesOrigem;
      if(!mes.movimentacoes.some(function(x){return x.id===item.id;}))mes.movimentacoes.push(item);
      a.splice(i,1);render();document.dispatchEvent(new CustomEvent('lixeira-atualizada'));
      document.dispatchEvent(new CustomEvent('movimentacoes-atualizadas',{detail:{data:item.data}}));
      if(window.MeuMes&&typeof window.MeuMes.atualizar==='function')window.MeuMes.atualizar(item.data);return;
    }
    const apagar=e.target.closest('[data-lixeira-apagar]');
    if(apagar){const a=dados(),i=a.findIndex(function(x){return x.id===apagar.getAttribute('data-lixeira-apagar');});if(i>=0)a.splice(i,1);render();document.dispatchEvent(new CustomEvent('lixeira-atualizada'));}
  }
  function abrir(){if(!tela){tela=window.TelaCheia.criar('recurso-lixeira','Lixeira');tela.corpo.addEventListener('click',clicar);}render();tela.abrir();}
  document.addEventListener('lixeira-atualizada',function(){if(tela)render();});
  window.SubtelaLixeira={abrir:abrir};
})();
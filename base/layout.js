window.ANTEVE_LAB={appName:'Antevê Lab',version:'v0.23',previousVersion:'v0.22',updatedAt:'12/12/2026',sectors:[{id:'meu-mes',label:'Meu Mês',href:'index.html',status:'Ativo'}]};

(function(){
  function dataISO(value){const d=value instanceof Date?value:new Date(value);if(!Number.isFinite(d.getTime()))return '';return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
  const periodo={data:new Date(),modo:'mes',dataISO:function(){return dataISO(this.data);}};
  document.addEventListener('periodo-alterado',function(evento){const detalhe=evento.detail||{};if(detalhe.data){const data=new Date(detalhe.data);if(Number.isFinite(data.getTime()))periodo.data=data;}if(detalhe.modo)periodo.modo=detalhe.modo;});
  window.PeriodoApp=periodo;
  let telaAtiva=null,corpoAtivo=null;
  function encerrar(){if(!telaAtiva)return;const id=telaAtiva;telaAtiva=null;corpoAtivo=null;document.dispatchEvent(new CustomEvent('tela-interna-saiu',{detail:{id:id}}));}
  function escapar(value){return String(value).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function abrir(titulo,id,opcoes){
    const cfg=opcoes||{},textoVoltar=cfg.voltarTexto||'Recursos';
    const principal=document.getElementById('app-main');if(!principal)return null;encerrar();
    const chave=String(id||'tela').replace(/[^a-z0-9-]/gi,'-');
    const idsRecursos=['contas','cartoes','diarios','economia','cashback','ferramentas','resumo','atividades','exportar'];
    const recurso=idsRecursos.indexOf(String(id))>=0;
    const semTopo=cfg.semTopo===true||recurso;
    const topo=semTopo?'':'<div class="tela-interna__topo"><button type="button" class="tela-interna__voltar" data-tela-interna-voltar aria-label="Voltar para '+escapar(textoVoltar)+'"><span aria-hidden="true">‹</span> '+escapar(textoVoltar)+'</button><h1 class="tela-interna__titulo">'+escapar(titulo)+'</h1></div>';
    principal.innerHTML='<section class="tela-interna'+(recurso?' tela-interna--recurso':'')+(cfg.semTopo===true?' tela-interna--sem-topo':'')+'" data-tela-interna="'+escapar(chave)+'">'+topo+'<div class="tela-interna__corpo"></div></section>';
    const elemento=principal.querySelector('.tela-interna'),corpo=elemento.querySelector('.tela-interna__corpo');
    const voltar=elemento.querySelector('[data-tela-interna-voltar]');
    if(voltar)voltar.addEventListener('click',function(){if(typeof cfg.aoVoltar==='function'){cfg.aoVoltar();return;}if(window.MapaApp&&typeof window.MapaApp.trocarTela==='function')window.MapaApp.trocarTela('recursos');else if(window.Recursos)window.Recursos.render(principal);});
    telaAtiva=chave;corpoAtivo=corpo;return {el:elemento,corpo:corpo};
  }
  window.TelaInterna={abrir:abrir,encerrar:encerrar,estaAtiva:function(id){return telaAtiva===id&&!!corpoAtivo&&document.contains(corpoAtivo);}};
})();

function renderAppShell(activeId){
 const appName=window.ANTEVE_LAB.appName;
 if(window.MenuLateral&&typeof window.MenuLateral.iniciar==='function')window.MenuLateral.iniciar();
 if(window.MenuInferior&&typeof window.MenuInferior.iniciar==='function')window.MenuInferior.iniciar('meu-mes');
 if(window.MapaApp&&typeof window.MapaApp.iniciar==='function')window.MapaApp.iniciar();
 if(window.AlertasFinanceiros)window.AlertasFinanceiros.iniciar();
 if(window.AnteveInteligente)window.AnteveInteligente.iniciar();
 if(typeof window.renderCabecalho==='function')window.renderCabecalho(activeId||'meu-mes');
 const footer=document.getElementById('app-footer');
 if(footer)footer.innerHTML='<footer class="app-footer">'+appName+' — Ambiente isolado com dados fictícios (sem conexão com banco de dados).</footer>';
}

(function(){let done=false;function remove(){const s=document.getElementById('anteve-splash');if(s&&s.parentNode)s.parentNode.removeChild(s)}function liberar(){if(done)return;done=true;const s=document.getElementById('anteve-splash');if(!s)return;if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches){remove();return}s.setAttribute('data-finished','');s.addEventListener('transitionend',remove,{once:true});window.setTimeout(remove,260)}window.AnteveSplash=Object.freeze({liberar:liberar})})();
window.ANTEVE_LAB={appName:'Antevê',version:'v0.91',previousVersion:'v0.81',updatedAt:'13/12/2026',sectors:[{id:'meu-mes',label:'Meu Mês',href:'index.html',status:'Ativo'}]};

(function(){
  function dataISO(value){const d=value instanceof Date?value:new Date(value);if(!Number.isFinite(d.getTime()))return '';return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
  const periodo={data:new Date(),modo:'mes',dataISO:function(){return dataISO(this.data);}};
  document.addEventListener('periodo-alterado',function(evento){const detalhe=evento.detail||{};if(detalhe.data){const data=new Date(detalhe.data);if(Number.isFinite(data.getTime()))periodo.data=data;}if(detalhe.modo)periodo.modo=detalhe.modo;});
  window.PeriodoApp=periodo;
  let telaAtiva=null,corpoAtivo=null;
  function encerrar(){if(!telaAtiva)return;const id=telaAtiva;telaAtiva=null;corpoAtivo=null;document.body.classList.remove('tela-interna-aberta');document.dispatchEvent(new CustomEvent('tela-interna-saiu',{detail:{id:id}}));}
  function escapar(value){return String(value).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function abrir(titulo,id){
    const principal=document.getElementById('app-main');if(!principal)return null;encerrar();
    const telasComCalendario=['dia','perspectiva-mes','cartoes','diarios','economia','cashback','resumo','atividades','exportar'];
    if(window.CabecalhoApp&&typeof window.CabecalhoApp.definirCentro==='function'){
      if(telasComCalendario.indexOf(String(id))>=0)window.CabecalhoApp.definirCentro('calendario');
      else window.CabecalhoApp.definirCentro('titulo',titulo);
    }
    if(window.FolhaLancamentos&&typeof window.FolhaLancamentos.fechar==='function')window.FolhaLancamentos.fechar();
    const chave=String(id||'tela').replace(/[^a-z0-9-]/gi,'-');
    principal.innerHTML='<section class="tela-interna tela-interna--sem-topo" data-tela-interna="'+escapar(chave)+'"><div class="tela-interna__corpo"></div></section>';
    const elemento=principal.querySelector('.tela-interna'),corpo=elemento.querySelector('.tela-interna__corpo');
    telaAtiva=chave;corpoAtivo=corpo;document.body.classList.add('tela-interna-aberta');principal.scrollTop=0;window.scrollTo(0,0);return {el:elemento,corpo:corpo};
  }
  window.TelaInterna={abrir:abrir,encerrar:encerrar,estaAtiva:function(id){return telaAtiva===id&&!!corpoAtivo&&document.contains(corpoAtivo);}};
})();

function renderAppShell(activeId){
 if(window.MenuLateral&&typeof window.MenuLateral.iniciar==='function')window.MenuLateral.iniciar();
 if(window.MenuInferior&&typeof window.MenuInferior.iniciar==='function')window.MenuInferior.iniciar('meu-mes');
 if(window.MapaApp&&typeof window.MapaApp.iniciar==='function')window.MapaApp.iniciar();
 if(window.AlertasFinanceiros)window.AlertasFinanceiros.iniciar();
 if(window.AnteveInteligente)window.AnteveInteligente.iniciar();
 if(typeof window.renderCabecalho==='function')window.renderCabecalho(activeId||'meu-mes');
}

/* Auto-ocultar global (3,5s) para mensagens de status/aviso no app */
(function(){
  if(typeof MutationObserver!=='function')return;
  const timers=new WeakMap();
  function agendar(el){
    if(!el||!el.textContent||!el.textContent.trim())return;
    if(el.id==='anteve-splash'||el.classList.contains('anteve-birthday-overlay'))return;
    clearTimeout(timers.get(el));
    timers.set(el,setTimeout(function(){if(el.isConnected){el.textContent='';el.classList.remove('rec__aviso--visivel');}},3500));
  }
  function boot(){
    if(!document.body)return;
    new MutationObserver(function(recs){
      recs.forEach(function(r){
        const el=r.target&&r.target.nodeType===3?r.target.parentElement:r.target;
        if(el&&el.closest){
          const st=el.closest('[role="status"],.ml__note,.rec__aviso,.mm__atividades-aviso');
          if(st)agendar(st);
        }
      });
    }).observe(document.body,{subtree:true,childList:true,characterData:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

window.ANTEVE_LAB={appName:'Antevê Lab',version:'v0.11',previousVersion:'v0.10',updatedAt:'12/12/2026',sectors:[{id:'meu-mes',label:'Meu Mês',href:'index.html',status:'Ativo'}]};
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

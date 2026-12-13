(function(){
 const ABAS=[
  {id:'meu-mes',label:'Meu Mês',icone:'mes',padrao:true},
  {id:'perspectiva',label:'Perspectiva',icone:'perspectiva'},
  {id:'dashboard',label:'Dashboard',icone:'dashboard'},
  {id:'recursos',label:'Recursos',icone:'recursos'}
 ].map(function(aba){return Object.freeze(aba);});
 Object.freeze(ABAS);
 const TELAS={'meu-mes':'MeuMes',perspectiva:'Perspectiva',dashboard:'Dashboard',recursos:'Recursos'};
 let abaAtiva='meu-mes',iniciado=false;
 function atualizarMenuInferior(id){
  const menu=document.querySelector('.mi');if(!menu)return;
  menu.querySelectorAll('.mi__item').forEach(function(botao){
   const ativo=botao.getAttribute('data-mi')===id;
   botao.classList.toggle('mi__item--ativo',ativo);
   if(ativo)botao.setAttribute('aria-current','page');else botao.removeAttribute('aria-current');
  });
 }
 function trocarTela(id){
  const aba=ABAS.find(function(item){return item.id===id;});
  const principal=document.getElementById('app-main');
  if(!aba||!principal||!principal.classList.contains('app-main'))return false;
  const tela=window[TELAS[aba.id]];
  if(!tela||typeof tela.render!=='function'){principal.textContent='Esta tela não foi carregada corretamente.';return false;}
  abaAtiva=aba.id;if(window.TelaInterna&&typeof window.TelaInterna.encerrar==='function')window.TelaInterna.encerrar();if(window.CabecalhoApp&&window.CabecalhoApp.obterModo&&window.CabecalhoApp.obterModo()==='dia')window.CabecalhoApp.definirPeriodo(window.CabecalhoApp.obterData(),'mes');tela.render(principal);atualizarMenuInferior(abaAtiva);return true;
 }
 function iniciar(){
  if(iniciado)return true;
  const principal=document.getElementById('app-main');
  if(!principal||!principal.classList.contains('app-main'))return false;
  document.addEventListener('menu-inferior-selecionado',function(evento){
   if(evento.detail&&evento.detail.id)trocarTela(evento.detail.id);
  });
  iniciado=true;return trocarTela('meu-mes');
 }
 window.MapaApp={abas:ABAS,iniciar:iniciar,trocarTela:trocarTela,get abaAtiva(){return abaAtiva;}};
})();

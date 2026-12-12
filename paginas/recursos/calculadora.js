/* Calculadora básica e científica, independente e local. */
export function montar({container}){
 const UI=window.AnteveUI;let current='0',stored=null,operator=null,reset=false,scientific=false,deg=true;
 const fmt=n=>Number.isFinite(n)?Number(n.toPrecision(12)).toLocaleString('pt-BR',{maximumFractionDigits:10}):'Erro';
 function calculate(a,b,op){if(op==='+')return a+b;if(op==='−')return a-b;if(op==='×')return a*b;if(op==='÷')return b===0?NaN:a/b;return b;}
 function press(key){
  if(/^\d$/.test(key)){current=reset||current==='0'?'':current;current+=key;reset=false;}
  else if(key===','){if(reset){current='0';reset=false;}if(!current.includes(','))current+=',';}
  else if(key==='AC'){current='0';stored=null;operator=null;reset=false;}
  else if(key==='⌫'){current=current.length>1?current.slice(0,-1):'0';}
  else if(['+','−','×','÷'].includes(key)){const n=Number(current.replace(',','.'));if(stored!==null&&operator&&!reset){current=fmt(calculate(stored,n,operator));}stored=Number(current.replace(',','.'));operator=key;reset=true;}
  else if(key==='='){if(stored!==null&&operator){current=fmt(calculate(stored,Number(current.replace(',','.')),operator));stored=null;operator=null;reset=true;}}
  else if(['√','x²','sin','cos','tan','1/x'].includes(key)){const n=Number(current.replace(',','.'));let result=key==='√'?Math.sqrt(n):key==='x²'?n*n:key==='1/x'?1/n:key==='sin'?Math.sin(deg?n*Math.PI/180:n):key==='cos'?Math.cos(deg?n*Math.PI/180:n):Math.tan(deg?n*Math.PI/180:n);current=fmt(result);reset=true;}
  render();
 }
 function render(){const basic=['7','8','9','÷','4','5','6','×','1','2','3','−','AC','0',',','+','⌫','='];const sci=['√','x²','1/x','sin','cos','tan'];container.innerHTML='<section class="ui-page ui-page--calculadora"><header class="ui-page__head"><h1>Calculadora</h1><button class="ui-button ui-button--ghost" data-action="mode">'+(scientific?'Científica':'Básica')+'</button></header><div class="ui-calculator"><p class="ui-muted">'+(stored!==null?fmt(stored)+' '+operator:'')+'</p><output aria-live="polite">'+current+'</output><div class="ui-calc-grid">'+(scientific?sci.map(k=>'<button data-key="'+k+'">'+k+'</button>').join(''):'')+basic.map(k=>'<button data-key="'+k+'" class="'+(['+','−','×','÷','='].includes(k)?'is-operator':'')+'">'+k+'</button>').join('')+'</div>'+(scientific?'<button class="ui-button ui-button--ghost" data-action="angle">'+(deg?'Graus':'Radianos')+'</button>':'')+'</div></section>';}
 function click(e){const b=e.target.closest('[data-key],[data-action]');if(!b)return;if(b.dataset.key)press(b.dataset.key);if(b.dataset.action==='mode'){scientific=!scientific;render();}if(b.dataset.action==='angle'){deg=!deg;render();}}
 container.addEventListener('click',click);render();return()=>container.removeEventListener('click',click);
}
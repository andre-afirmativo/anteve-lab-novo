/* Calculadora básica e científica, com a mesma família de operações da V2. */
export function montar({container}){
 const UI=window.AnteveUI;
 const basic=['AC','⌫','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','ƒx','0',',','='];
 const scientific=['2nd','deg','sin','cos','tan','xʸ','lg','ln','(',')','√x','AC','⌫','%','÷','x!','7','8','9','×','1/x','4','5','6','−','π','1','2','3','+','123','e','±','0',',','='];
 const labels={'AC':'Limpar tudo','⌫':'Apagar último dígito','%':'Porcentagem','÷':'Dividir','×':'Multiplicar','−':'Subtrair','+':'Somar','±':'Trocar sinal',',':'Vírgula decimal','=':'Calcular','ƒx':'Abrir calculadora científica','123':'Voltar à calculadora básica','√x':'Raiz quadrada','xʸ':'Elevar à potência','x!':'Fatorial','1/x':'Inverso','π':'Pi','sin':'Seno','cos':'Cosseno','tan':'Tangente','lg':'Logaritmo decimal','ln':'Logaritmo natural'};
 const operations=['+','−','×','÷','^'];
 let state={tokens:[],entry:'',answer:null,error:'',scientificMode:false,second:false,degrees:true};
 const numberFormat=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:10});
 const formatted=n=>numberFormat.format(Number(n)||0);
 function calculate(list){
  let index=0;
  const primary=()=>{const token=list[index++];if(token==='('){const value=add();if(list[index++]!==')')throw Error('Feche os parênteses.');return value;}if(token==='−')return-primary();if(token==='+')return primary();if(typeof token!=='number')throw Error('Expressão incompleta.');return token;};
  const power=()=>{let left=primary();if(list[index]==='^'){index++;left=Math.pow(left,power());}return left;};
  const multiply=()=>{let left=power();while(list[index]==='×'||list[index]==='÷'){const op=list[index++],right=power();if(op==='÷'&&right===0)throw Error('Não é possível dividir por zero.');left=op==='×'?left*right:left/right;}return left;};
  const add=()=>{let left=multiply();while(list[index]==='+'||list[index]==='−'){const op=list[index++],right=multiply();left=op==='+'?left+right:left-right;}return left;};
  const result=add();if(index!==list.length)throw Error('Confira a expressão.');if(!Number.isFinite(result))throw Error('Resultado fora do limite.');return Number(result.toPrecision(12));
 }
 function press(key){
  let {tokens,entry,answer,error,scientificMode,second,degrees}=state;tokens=[...tokens];
  const snapshot=()=>{state={tokens,entry,answer,error,scientificMode,second,degrees};render();};
  function applyFunction(name){
   const current=entry!==''?Number(entry):(answer??0),angle=degrees?Math.PI/180:1,inverse=second;let result=current;
   if(name==='sin')result=inverse?Math.asin(current)*(degrees?180/Math.PI:1):Math.sin(current*angle);
   else if(name==='cos')result=inverse?Math.acos(current)*(degrees?180/Math.PI:1):Math.cos(current*angle);
   else if(name==='tan')result=inverse?Math.atan(current)*(degrees?180/Math.PI:1):Math.tan(current*angle);
   else if(name==='√x'){if(current<0)throw Error('Raiz de número negativo.');result=Math.sqrt(current);}
   else if(name==='lg'||name==='ln'){if(current<=0)throw Error('Informe um número positivo.');result=name==='lg'?Math.log10(current):Math.log(current);}
   else if(name==='1/x'){if(current===0)throw Error('Não é possível dividir por zero.');result=1/current;}
   else if(name==='x!'){if(!Number.isInteger(current)||current<0||current>170)throw Error('Fatorial requer inteiro entre 0 e 170.');result=1;for(let i=2;i<=current;i++)result*=i;}
   if(!Number.isFinite(result))throw Error('Resultado fora do limite.');answer=Number(result.toPrecision(12));entry='';tokens=[];second=false;
  }
  if(key==='ƒx'||key==='123'){scientificMode=!scientificMode;snapshot();return;}
  if(key==='2nd'){second=!second;snapshot();return;}
  if(key==='deg'){degrees=!degrees;snapshot();return;}
  if(key==='xʸ')key='^';
  if(key==='AC'){tokens=[];entry='';answer=null;error='';}
  else if(/^\d$/.test(key)||key===','){
   if(error||answer!==null){tokens=[];entry='';answer=null;error='';}
   if(key===','&&!entry.includes('.')&&!entry.includes('e'))entry=(entry||'0')+'.';
   else if(key!==','&&!entry.includes('e')&&entry.replace(/\D/g,'').length<14)entry=entry==='0'?key:entry+key;
  }else if(!error){
   if(key==='⌫'&&entry)entry=entry.slice(0,-1).replace(/^-$|e[+-]?$/,'');
   if((key==='±'||key==='%')&&(entry||answer!==null)){const current=entry?Number(entry):answer,modified=key==='±'?-current:current/100;if(answer!==null)answer=modified;else entry=String(modified);}
   if(key==='π'||key==='e'){entry=String(key==='π'?Math.PI:Math.E);answer=null;}
   if(['sin','cos','tan','√x','lg','ln','1/x','x!'].includes(key)){try{applyFunction(key);}catch(failure){error=failure.message;}}
   if(key==='('){if(entry){tokens.push(Number(entry));entry='';}tokens.push('(');}
   if(key===')'){if(entry){tokens.push(Number(entry));entry='';}tokens.push(')');}
   if(operations.includes(key)){if(entry||answer!==null){tokens.push(entry?Number(entry):answer,key);entry='';answer=null;}else if(tokens.at(-1)===')')tokens.push(key);else if(operations.includes(tokens.at(-1)))tokens[tokens.length-1]=key;}
   if(key==='='&&(entry||tokens.length)){if(entry)tokens.push(Number(entry));try{answer=calculate(tokens);tokens=[];}catch(failure){error=failure.message;}entry='';}
  }
  snapshot();
 }
 function render(){
  const keys=state.scientificMode?scientific:basic;
  container.innerHTML='<section class="ui-page ui-page--calculadora"><header class="ui-page__head"><h1>Calculadora</h1><span class="ui-muted">'+(state.scientificMode?'Científica':'Básica')+'</span></header><div class="ui-calculator"><p class="ui-calc-expression">'+state.tokens.map(item=>typeof item==='number'?formatted(item):item).join(' ')+'</p><output class="ui-calc-output" aria-label="Resultado da calculadora" aria-live="polite">'+(state.error||formatted(state.entry?Number(state.entry):state.answer??0))+'</output><div class="ui-calc-grid '+(state.scientificMode?'scientific':'')+'">'+keys.map(key=>UI.button(key,{variant:['÷','×','−','+','=','^','xʸ'].includes(key)?'secondary':'ghost',action:'key:'+key,ariaLabel:labels[key]||key,className:(['÷','×','−','+','='].includes(key)?'ui-calc-operator ':'')+(key==='AC'?'ui-calc-clear':'')})).join('')+'</div>'+(state.scientificMode?'<p class="ui-muted">Modo angular: '+(state.degrees?'graus':'radianos')+(state.second?' · funções inversas':'')+'</p>':'')+'</div></section>';
 }
 function click(e){const b=e.target.closest('[data-action]');if(!b)return;const action=b.dataset.action;if(action.startsWith('key:'))press(action.slice(4));}
 function keydown(e){if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.target?.closest?.('input,textarea,select,[contenteditable]'))return;const key=({'Enter':'=','Escape':'AC','Backspace':'⌫','.':',','*':'×','/':'÷','-':'−'})[e.key]??e.key;if(!(basic.includes(key)||scientific.includes(key)))return;e.preventDefault();press(key);}
 container.addEventListener('click',click);document.addEventListener('keydown',keydown);render();
 return()=>{container.removeEventListener('click',click);document.removeEventListener('keydown',keydown);};
}
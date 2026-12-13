/* SUBTELA: CALCULADORA — modos básico e científico, com teclado físico. */
(function () {
  const basic = ['AC','⌫','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','ƒx','0',',','='];
  const scientific = ['2nd','deg','sin','cos','tan','xʸ','lg','ln','(',')','√x','AC','⌫','%','÷','x!','7','8','9','×','1/x','4','5','6','−','π','1','2','3','+','123','e','±','0',',','='];
  const fmt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 10 });
  const operations = ['+','−','×','÷','^'];
  let tela = null;
  let state = { tokens: [], entry: '', answer: null, error: '', scientificMode: false, second: false, degrees: true };

  function shown(value) { return fmt.format(Number(value) || 0); }
  function evaluate(list) {
    let index = 0;
    function primary() {
      const token = list[index++];
      if (token === '(') {
        const value = add();
        if (list[index++] !== ')') throw Error('Feche os parênteses.');
        return value;
      }
      if (token === '−') return -primary();
      if (token === '+') return primary();
      if (typeof token !== 'number') throw Error('Expressão incompleta.');
      return token;
    }
    function power() {
      const left = primary();
      if (list[index] === '^') { index += 1; return Math.pow(left, power()); }
      return left;
    }
    function multiply() {
      let left = power();
      while (list[index] === '×' || list[index] === '÷') {
        const op = list[index++], right = power();
        if (op === '÷' && right === 0) throw Error('Não é possível dividir por zero.');
        left = op === '×' ? left * right : left / right;
      }
      return left;
    }
    function add() {
      let left = multiply();
      while (list[index] === '+' || list[index] === '−') {
        const op = list[index++], right = multiply();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }
    const result = add();
    if (index !== list.length) throw Error('Confira a expressão.');
    if (!Number.isFinite(result)) throw Error('Resultado fora do limite.');
    return Number(result.toPrecision(12));
  }
  function snapshot() { return Object.assign({}, state, { tokens: state.tokens.slice() }); }
  function current() { return state.entry !== '' ? Number(state.entry) : (state.answer === null ? 0 : state.answer); }
  function applyFunction(key) {
    const value = current(), angle = state.degrees ? Math.PI / 180 : 1;
    let result = value;
    if (key === 'sin') result = state.second ? Math.asin(value) / angle : Math.sin(value * angle);
    else if (key === 'cos') result = state.second ? Math.acos(value) / angle : Math.cos(value * angle);
    else if (key === 'tan') result = state.second ? Math.atan(value) / angle : Math.tan(value * angle);
    else if (key === '√x') { if (value < 0) throw Error('Raiz de número negativo.'); result = Math.sqrt(value); }
    else if (key === 'lg') { if (value <= 0) throw Error('Informe um número positivo.'); result = Math.log10(value); }
    else if (key === 'ln') { if (value <= 0) throw Error('Informe um número positivo.'); result = Math.log(value); }
    else if (key === '1/x') { if (value === 0) throw Error('Não é possível dividir por zero.'); result = 1 / value; }
    else if (key === 'x!') {
      if (!Number.isInteger(value) || value < 0 || value > 170) throw Error('Fatorial requer inteiro entre 0 e 170.');
      result = 1; for (let i = 2; i <= value; i += 1) result *= i;
    } else return false;
    if (!Number.isFinite(result)) throw Error('Resultado fora do limite.');
    state.answer = Number(result.toPrecision(12));
    state.entry = ''; state.tokens = []; state.second = false; state.error = '';
    return true;
  }
  function press(key) {
    if (key === 'ƒx' || key === '123') { state.scientificMode = key === 'ƒx'; return; }
    if (key === '2nd') { state.second = !state.second; return; }
    if (key === 'deg') { state.degrees = !state.degrees; return; }
    if (key === 'xʸ') key = '^';
    if (key === 'AC') {
      state.tokens = []; state.entry = ''; state.answer = null; state.error = ''; state.second = false; return;
    }
    if (/^\d$/.test(key) || key === ',') {
      if (state.error || state.answer !== null) { state.tokens = []; state.entry = ''; state.answer = null; state.error = ''; }
      if (key === ',' && !state.entry.includes('.')) state.entry = (state.entry || '0') + '.';
      else if (key !== ',' && state.entry.replace(/\D/g, '').length < 14) state.entry = state.entry === '0' ? key : state.entry + key;
      return;
    }
    if (state.error) return;
    if (key === '⌫' && state.entry) { state.entry = state.entry.slice(0, -1); return; }
    if ((key === '±' || key === '%') && (state.entry || state.answer !== null)) {
      const value = current(), changed = key === '±' ? -value : value / 100;
      if (state.answer !== null) state.answer = changed; else state.entry = String(changed);
      return;
    }
    if (key === 'π' || key === 'e') {
      state.entry = String(key === 'π' ? Math.PI : Math.E); state.answer = null; return;
    }
    if (['sin','cos','tan','√x','lg','ln','1/x','x!'].includes(key)) {
      try { applyFunction(key); } catch (error) { state.error = error.message; }
      return;
    }
    if (key === '(' || key === ')') {
      if (state.entry) { state.tokens.push(Number(state.entry)); state.entry = ''; }
      else if (state.answer !== null) { state.tokens.push(state.answer); state.answer = null; }
      state.tokens.push(key); return;
    }
    if (operations.includes(key)) {
      if (state.entry || state.answer !== null) {
        state.tokens.push(state.entry ? Number(state.entry) : state.answer, key);
        state.entry = ''; state.answer = null;
      } else if (state.tokens[state.tokens.length - 1] === ')') state.tokens.push(key);
      else if (operations.includes(state.tokens[state.tokens.length - 1])) state.tokens[state.tokens.length - 1] = key;
      return;
    }
    if (key === '=' && (state.entry || state.tokens.length)) {
      const tokens = state.tokens.slice();
      if (state.entry) tokens.push(Number(state.entry));
      try { state.answer = evaluate(tokens); state.error = ''; state.tokens = []; }
      catch (error) { state.error = error.message; }
      state.entry = '';
    }
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (c) { return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; });
  }
  function render() {
    const keys = state.scientificMode ? scientific : basic;
    const expression = state.tokens.map(function (item) { return typeof item === 'number' ? shown(item) : item; }).join(' ');
    const output = state.error || (state.entry ? shown(Number(state.entry)) : state.answer === null ? '0' : shown(state.answer));
    tela.corpo.innerHTML = '<section class="rf"><p class="rf__apoio">Calculadora básica e científica. Use os botões ou o teclado do aparelho.</p>'
      + '<div class="rf__calculadora"><p class="rf__calc-expressao">' + escapeHtml(expression || ' ') + '</p>'
      + '<div class="rf__calc-visor"><output aria-live="polite" aria-atomic="true">' + escapeHtml(output) + '</output></div>'
      + '<div class="rf__calc-grade' + (state.scientificMode ? ' rf__calc-grade--cientifica' : '') + '">' + keys.map(function (key) {
        const special = ['AC','⌫','ƒx','123','2nd','deg'].includes(key);
        const operator = operations.includes(key) || ['%','√x','x!','1/x','sin','cos','tan','lg','ln','xʸ','π','e','(',')','±'].includes(key);
        const label = key === 'deg' && !state.degrees ? 'rad' : key;
        const descriptions = {'AC':'Limpar tudo','⌫':'Apagar último dígito','%':'Porcentagem','÷':'Dividir','×':'Multiplicar','−':'Subtrair','+':'Somar','±':'Trocar sinal','ƒx':'Abrir calculadora científica','123':'Voltar à calculadora básica','√x':'Raiz quadrada','xʸ':'Elevar à potência','x!':'Fatorial','1/x':'Inverso','π':'Pi','sin':'Seno','cos':'Cosseno','tan':'Tangente','lg':'Logaritmo decimal','ln':'Logaritmo natural',',':'Vírgula decimal','=':'Calcular','2nd':'Alternar segunda função','deg':'Alternar graus e radianos'};
        return '<button type="button" class="rf__calc-tecla' + (special ? ' rf__calc-tecla--acao' : operator ? ' rf__calc-tecla--operador' : '') + '" data-calc="' + escapeHtml(key) + '" aria-label="' + escapeHtml(descriptions[key] || key) + '" aria-pressed="' + (key === '2nd' ? state.second : key === 'deg' ? !state.degrees : key === 'ƒx' ? state.scientificMode : false) + '">' + escapeHtml(label) + '</button>';
      }).join('') + '</div></div></section>';
  }
  function ligar(container){if(container._calculadoraDelegada)return;container.addEventListener('click',function(event){const button=event.target.closest('[data-calc]');if(!button)return;press(button.getAttribute('data-calc'));render();});container._calculadoraDelegada=true;}
  function montar(container){if(!container)return;state={tokens:[],entry:'',answer:null,error:'',scientificMode:false,second:false,degrees:true};tela={el:container,corpo:container};ligar(container);render();}
  function getTela(){if(!tela||!tela.el||!tela.el.classList.contains('tc')){tela=window.TelaCheia.criar('recurso-calculadora','Calculadora');ligar(tela.corpo);}return tela;}
  function onKeyboard(event) {
    const visivel=!!(tela&&tela.corpo&&document.contains(tela.corpo)&&!tela.corpo.closest('[hidden]')&&(tela.el===tela.corpo||tela.el.classList.contains('tc--aberta')));if(!visivel||event.ctrlKey||event.altKey||event.metaKey)return;
    if (event.target && event.target.closest && event.target.closest('input,textarea,select,[contenteditable]')) return;
    const key = ({ '.': ',', '*': '×', '/': '÷', '-': '−', Enter: '=', Escape: 'AC', Backspace: '⌫' })[event.key] || event.key;
    if (!(basic.includes(key) || scientific.includes(key) || /^\d$/.test(key))) return;
    event.preventDefault(); press(key); render();
  }
  function abrir() {
    state = { tokens: [], entry: '', answer: null, error: '', scientificMode: false, second: false, degrees: true };
    getTela(); render(); tela.abrir();
  }
  document.addEventListener('keydown', onKeyboard);
  window.SubtelaCalculadora = { abrir: abrir, montar: montar };
})();
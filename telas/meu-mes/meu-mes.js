/* ==========================================================================
   TELA: MEU MÊS
   Miolo isolado: resumos, gráfico, seleção semanal/mensal e movimentações.
   ========================================================================== */
(function () {
  const DADOS = window.MotorPrincipal ? window.MotorPrincipal.obterDados() : (window.DADOS_FICTICIOS || { meses: [] });
  const MOEDA = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const CABECALHO_MES = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
  function pascoa(ano) {
    const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(ano, mes - 1, dia);
  }
  function feriadosDoAno(ano) {
    const map = {};
    const add = function (d, nome) {
      const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      map[iso] = nome;
    };
    const p = pascoa(ano);
    [[0,1,'Confraternização Universal'],[3,21,'Tiradentes'],[4,1,'Dia do Trabalho'],[8,7,'Independência do Brasil'],[9,12,'Nossa Senhora Aparecida'],[10,2,'Finados'],[10,15,'Proclamação da República'],[10,20,'Dia da Consciência Negra'],[11,25,'Natal']].forEach(function (x) { add(new Date(ano, x[0], x[1]), x[2]); });
    add(new Date(ano, p.getMonth(), p.getDate() - 47), 'Carnaval');
    add(new Date(ano, p.getMonth(), p.getDate() - 2), 'Paixão de Cristo');
    add(new Date(ano, p.getMonth(), p.getDate() + 60), 'Corpus Christi');
    return map;
  }
  window.FeriadosBR = { doAno: feriadosDoAno, doDia: function (iso) { return feriadosDoAno(Number(String(iso).slice(0, 4)) || new Date().getFullYear())[iso] || null; } };
  function visaoPadrao() {
    try {
      const s = JSON.parse(localStorage.getItem('anteve-lab-demo-appearance-v1') || '{}').summary;
      return s === 'week' ? 'semana' : s === 'month' ? 'mes' : 'dia';
    } catch (_) { return 'dia'; }
  }
  const estado = { data: new Date(), visao: visaoPadrao(), modoCabecalho: 'mes', container: null, limiteMovimentacoes: 10 };
  let observadorGrafico=null;

  function escapar(valor) {
    return String(valor).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function dataLocal(iso) {
    const p = String(iso).split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }
  function dataISO(data) {
    return [data.getFullYear(), String(data.getMonth() + 1).padStart(2, '0'), String(data.getDate()).padStart(2, '0')].join('-');
  }
  function inicioDaSemana(data) {
    const d = new Date(data.getFullYear(), data.getMonth(), data.getDate());
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d;
  }
  function mesFicticio(data) {
    return (DADOS.meses || []).find(function (m) { return m.ano === data.getFullYear() && m.mes === data.getMonth() + 1; }) || null;
  }
  function formatarData(data, opcoes) {
    return data.toLocaleDateString('pt-BR', opcoes || { day: '2-digit', month: 'short' }).replace('.', '');
  }
  function formatarValor(valor) {
    const n = Number(valor) || 0;
    return n < 0 ? '− ' + MOEDA.format(Math.abs(n)) : n > 0 ? '+ ' + MOEDA.format(n) : MOEDA.format(0);
  }
  function rotuloPeriodo() {
    if (estado.visao === 'dia') return formatarData(estado.data, { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
    if (estado.visao === 'semana') {
      const inicio = inicioDaSemana(estado.data), fim = new Date(inicio);
      fim.setDate(fim.getDate() + 6);
      return formatarData(inicio) + ' a ' + formatarData(fim) + ' de ' + fim.getFullYear();
    }
    return estado.data.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  }
  function movimentacoesDoPeriodo() {
    const mes = mesFicticio(estado.data);
    if (!mes) return [];
    const todas = mes.movimentacoes || [];
    if (estado.visao === 'dia') {
      const selecionada = dataISO(estado.data);
      return todas.filter(function (item) { return item.data === selecionada; });
    }
    if (estado.visao === 'semana') {
      const inicio = inicioDaSemana(estado.data), fim = new Date(inicio);
      fim.setDate(fim.getDate() + 6);
      const a = dataISO(inicio), b = dataISO(fim);
      return todas.filter(function (item) { return item.data >= a && item.data <= b; });
    }
    return todas.slice();
  }
  function resumoMensal() {
    const mes = mesFicticio(estado.data);
    return mes ? mes.resumo : { inicial: 0, saldo: 0, previsto: 0 };
  }
  function saldoNoDia(data) {
    const iso=dataISO(data),chave=iso.slice(0,7),mes=mesFicticio(data);
    function ultimoSaldo(registro,limite){
      const pontos=(registro.serieSaldo||[]).filter(function(p){return p.data<=limite;}).slice().sort(function(a,b){return a.data.localeCompare(b.data);});
      return pontos.length?Number(pontos[pontos.length-1].saldo)||0:Number(registro.resumo&&registro.resumo.saldo)||0;
    }
    if(mes){
      const pontos=(mes.serieSaldo||[]).filter(function(p){return p.data<=iso;}).slice().sort(function(a,b){return a.data.localeCompare(b.data);});
      return pontos.length?Number(pontos[pontos.length-1].saldo)||0:Number(mes.resumo&&mes.resumo.inicial)||0;
    }
    const meses=(DADOS.meses||[]).slice().sort(function(a,b){return(a.ano*100+a.mes)-(b.ano*100+b.mes);});
    const chaveNumero=Number(chave.replace('-',''));
    const anteriores=meses.filter(function(m){return(m.ano*100+m.mes)<=chaveNumero;});
    if(anteriores.length)return ultimoSaldo(anteriores[anteriores.length-1],iso);
    const seguintes=meses.filter(function(m){return(m.ano*100+m.mes)>chaveNumero;});
    return seguintes.length?Number(seguintes[0].resumo&&seguintes[0].resumo.inicial)||0:0;
  }
  const CORES_FAIXA = {
    'vermelho-intenso': '#c62828',
    'vermelho-claro': '#f05252',
    'amarelo-muito-claro': '#f59e0b',
    'amarelo-forte': '#e5cf46',
    'verde-claro': '#72c96b',
    'verde-escuro': '#16a34a'
  };
  function corDaFaixa(v) { return CORES_FAIXA[faixaSaldo(v)] || '#e5cf46'; }
  function escalarPontosGrafico(itens) {
    const valores = itens.map(function (p) { return Number(p.saldo) || 0; });
    const minimo = Math.min.apply(null, valores), maximo = Math.max.apply(null, valores), amplitude = maximo - minimo;
    function y(valor) { return amplitude > 0 ? (24 + (maximo - valor) / amplitude * 52) : 50; }
    itens.forEach(function (p) { p.y = y(Number(p.saldo) || 0); });
    return { inicialY: itens.length ? itens[0].y : 50, previstoY: itens.length ? itens[itens.length - 1].y : 50 };
  }
  function dadosDaSemana(){
    const inicio=inicioDaSemana(estado.data),itens=[];
    for(let i=0;i<7;i++){
      const data=new Date(inicio);data.setDate(inicio.getDate()+i);
      itens.push({data:dataISO(data),saldo:saldoNoDia(data)});
    }
    const escala=escalarPontosGrafico(itens);
    return { pontos:itens, inicialY:escala.inicialY, previstoY:escala.previstoY };
  }
  function desenharGrafico(){
    const serie=dadosDaSemana(),pontos=serie.pontos,selIso=dataISO(estado.data);
    let tooltipHtml='';
    const marcadores=pontos.map(function(p,i){
      const cor=corDaFaixa(p.saldo),ativo=p.data===selIso;
      if(estado.tooltipDia&&p.data===estado.tooltipDia){
        const ddmm=p.data.slice(8,10)+'/'+p.data.slice(5,7);
        const valStr=(p.saldo<0?'− ':'')+MOEDA.format(Math.abs(p.saldo));
        tooltipHtml='<div class="mm__grafico-tooltip" data-mm-graf-tooltip style="left:'+((i+.5)/7*100)+'%;top:'+p.y+'%"><span>'+ddmm+'</span> · <strong style="color:'+cor+'">'+valStr+'</strong></div>';
      }
      return '<button type="button" class="mm__grafico-ponto'+(ativo?' mm__grafico-ponto--ativo':'')+'" data-mm-graf-dia="'+p.data+'" data-mm-graf-col="'+i+'" data-mm-graf-y="'+p.y.toFixed(2)+'" data-mm-graf-cor="'+cor+'" aria-pressed="'+ativo+'" aria-label="'+formatarData(dataLocal(p.data))+' · Saldo '+MOEDA.format(p.saldo)+'" style="left:'+((i+.5)/7*100)+'%;top:'+p.y+'%;--ponto-cor:'+cor+'"></button>';
    }).join('');
    return '<div class="mm__grafico" data-mm-graf-inicial-y="'+serie.inicialY.toFixed(2)+'" data-mm-graf-previsto-y="'+serie.previstoY.toFixed(2)+'" aria-label="Evolução semanal do saldo"><svg class="mm__grafico-svg" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Gráfico semanal com sete dias"><path data-mm-graf-area d=""></path><path data-mm-graf-linha d=""></path></svg>'+marcadores+tooltipHtml+'</div>';
  }
  function desenharSemana() {
    const inicio = inicioDaSemana(estado.data), dias = [];
    for (let i = 0; i < 7; i += 1) {
      const dia = new Date(inicio);
      dia.setDate(inicio.getDate() + i);
      const iso = dataISO(dia), ativo = iso === dataISO(estado.data);
      dias.push('<button type="button" class="mm__dia' + (ativo ? ' mm__dia--ativo' : '') + '" data-mm-dia="' + iso + '" aria-pressed="' + ativo + '">'
        + '<span class="mm__dia-nome">' + DIAS[dia.getDay()] + '</span><span class="mm__dia-numero">' + String(dia.getDate()).padStart(2, '0') + '</span></button>');
    }
    return '<div class="mm__semana"><button type="button" class="mm__semana-nav" data-mm-deslocamento="-7" aria-label="Semana anterior">‹</button>'
      + '<div class="mm__dias">' + dias.join('') + '</div><button type="button" class="mm__semana-nav" data-mm-deslocamento="7" aria-label="Próxima semana">›</button></div>';
  }
  function faixaSaldo(v) {
    const c = Math.round((Number(v) || 0) * 100);
    return c < -50000 ? 'vermelho-intenso' : c < 0 ? 'vermelho-claro' : c === 0 ? 'amarelo-muito-claro' : c < 100000 ? 'amarelo-forte' : c < 200000 ? 'verde-claro' : 'verde-escuro';
  }
  function desenharCalendarioMensal() {
    const ano = estado.data.getFullYear(), mes = estado.data.getMonth();
    const primeiro = new Date(ano, mes, 1), total = new Date(ano, mes + 1, 0).getDate();
    const deslocamento = (primeiro.getDay() + 6) % 7;
    const celulas = [];
    CABECALHO_MES.forEach(function (dia) { celulas.push('<span class="mm__cal-semana-dia" aria-hidden="true">' + dia + '</span>'); });
    for (let i = 0; i < deslocamento; i += 1) celulas.push('<span class="mm__cal-vazio" aria-hidden="true"></span>');
    const feriadosAno = feriadosDoAno(ano), ym = ano + '-' + String(mes + 1).padStart(2, '0');
    const feriadosMes = [];
    for (let dia = 1; dia <= total; dia += 1) {
      const data = new Date(ano, mes, dia), iso = dataISO(data), ativo = iso === dataISO(estado.data);
      const band = faixaSaldo(saldoNoDia(data));
      const fds = data.getDay() === 0 || data.getDay() === 6;
      const nomeFer = feriadosAno[iso] || null;
      if (nomeFer) feriadosMes.push({ dia: dia, nome: nomeFer });
      const cls = 'mm__cal-dia band-bg--' + band + (ativo ? ' mm__cal-dia--ativo' : '') + (fds ? ' mm__cal-dia--fds' : '') + (nomeFer ? ' mm__cal-dia--feriado' : '');
      celulas.push('<button type="button" class="' + cls + '" data-mm-cal-dia="' + iso + '" aria-pressed="' + ativo + '" aria-label="' + dia + ' de ' + data.toLocaleDateString('pt-BR', { month: 'long' }) + '">' + dia + '</button>');
    }
    const notaFeriado = feriadosMes.length ? '<div class="mm__feriados">' + feriadosMes.map(function (f) { return '<span class="mm__feriado-chip"><b>' + String(f.dia).padStart(2, '0') + '/' + String(mes + 1).padStart(2, '0') + '</b> ' + escapar(f.nome) + '</span>'; }).join('') + '</div>' : '';
    return '<section class="mm__calendario" aria-label="Calendário mensal"><div class="mm__cal-grade">' + celulas.join('') + '</div>' + notaFeriado + '</section>';
  }
  function dadosDasSemanasDoMes() {
    const ano=estado.data.getFullYear(),mes=estado.data.getMonth(),total=new Date(ano,mes+1,0).getDate();
    const quantidade=Math.ceil(total/7),selecionada=Math.min(Math.floor((estado.data.getDate()-1)/7),quantidade-1),itens=[];
    for(let i=0;i<quantidade;i++){const inicio=i*7+1,fim=Math.min(inicio+6,total),dataFim=new Date(ano,mes,fim);itens.push({indice:i,inicio:inicio,fim:fim,data:dataISO(dataFim),saldo:saldoNoDia(dataFim),selecionada:i===selecionada});}
    const escala=escalarPontosGrafico(itens);
    itens.inicialY=escala.inicialY;itens.previstoY=escala.previstoY;
    return itens;
  }
  function desenharGraficoSemanasMes() {
    const semanas=dadosDasSemanasDoMes();
    const marcadores=semanas.map(function(p){const ativo=p.selecionada,faixa=String(p.inicio).padStart(2,'0')+'–'+String(p.fim).padStart(2,'0');return '<button type="button" class="mm__grafico-ponto'+(ativo?' mm__grafico-ponto--ativo':'')+'" data-mm-graf-semana="'+p.data+'" data-mm-graf-col="'+p.indice+'" data-mm-graf-y="'+p.y.toFixed(2)+'" aria-pressed="'+ativo+'" aria-label="Sem '+(p.indice+1)+' · '+faixa+' · Saldo '+MOEDA.format(p.saldo)+'" style="left:0;top:'+p.y+'%"></button>';}).join('');
    return '<div class="mm__grafico" data-mm-graf-inicial-y="'+semanas.inicialY.toFixed(2)+'" data-mm-graf-previsto-y="'+semanas.previstoY.toFixed(2)+'" aria-label="Evolução do saldo por semana do mês"><svg class="mm__grafico-svg" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Curva de saldo ao final de cada semana"><path data-mm-graf-area d=""></path><path data-mm-graf-linha d=""></path></svg>'+marcadores+'</div>';
  }
  function desenharFaixaSemanasMes() {
    const semanas=dadosDasSemanasDoMes();
    const botoes=semanas.map(function(p){const ativo=p.selecionada,faixa=String(p.inicio).padStart(2,'0')+'–'+String(p.fim).padStart(2,'0');return '<button type="button" class="mm__semana-mes'+(ativo?' mm__semana-mes--ativa':'')+'" data-mm-semana-mes="'+p.data+'" aria-pressed="'+ativo+'"><span>Sem '+(p.indice+1)+'</span><strong>'+faixa+'</strong></button>';}).join('');
    return '<div class="mm__semanas-mes" style="grid-template-columns:repeat('+semanas.length+',minmax(0,1fr))">'+botoes+'</div>';
  }
  function aplicarGradienteGrafico(svg, area, stroke, pontos, xs) {
    if (!svg) return;
    const stopsLinha = [], stopsArea = [];
    if (Array.isArray(pontos) && pontos.length && Array.isArray(xs) && xs.length === pontos.length) {
      const primeiraCor = pontos[0].dataset.mmGrafCor || corDaFaixa(resumoMensal().inicial);
      const ultimaCor = pontos[pontos.length - 1].dataset.mmGrafCor || corDaFaixa(resumoMensal().previsto);
      stopsLinha.push('<stop offset="0%" stop-color="' + primeiraCor + '"/>');
      stopsArea.push('<stop offset="0%" stop-color="' + primeiraCor + '" stop-opacity="0.34"/>');
      pontos.forEach(function (p, i) {
        const c = p.dataset.mmGrafCor || primeiraCor;
        const pct = Math.max(0, Math.min(100, Number(xs[i]) || 0)).toFixed(1);
        stopsLinha.push('<stop offset="' + pct + '%" stop-color="' + c + '"/>');
        stopsArea.push('<stop offset="' + pct + '%" stop-color="' + c + '" stop-opacity="0.34"/>');
      });
      stopsLinha.push('<stop offset="100%" stop-color="' + ultimaCor + '"/>');
      stopsArea.push('<stop offset="100%" stop-color="' + ultimaCor + '" stop-opacity="0.34"/>');
    } else {
      const res = resumoMensal();
      const cIni = corDaFaixa(res.inicial), cMeio = corDaFaixa(res.saldo !== null ? res.saldo : res.inicial), cFim = corDaFaixa(res.previsto);
      stopsLinha.push('<stop offset="0%" stop-color="' + cIni + '"/><stop offset="52%" stop-color="' + cMeio + '"/><stop offset="100%" stop-color="' + cFim + '"/>');
      stopsArea.push('<stop offset="0%" stop-color="' + cIni + '" stop-opacity="0.34"/><stop offset="52%" stop-color="' + cMeio + '" stop-opacity="0.30"/><stop offset="100%" stop-color="' + cFim + '" stop-opacity="0.34"/>');
    }
    let defs = svg.querySelector('defs[data-mm-defs]');
    if (!defs) { defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs'); defs.setAttribute('data-mm-defs', '1'); svg.insertBefore(defs, svg.firstChild); }
    defs.innerHTML = '<linearGradient id="mm-grad-linha" x1="0%" y1="0%" x2="100%" y2="0%">' + stopsLinha.join('') + '</linearGradient>'
      + '<linearGradient id="mm-grad-area" x1="0%" y1="0%" x2="100%" y2="0%">' + stopsArea.join('') + '</linearGradient>'
      + '<linearGradient id="mm-fade-v" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#fff" stop-opacity="1"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></linearGradient>'
      + '<mask id="mm-mask-area"><rect x="0" y="0" width="100" height="100" fill="url(#mm-fade-v)"/></mask>';
    if (area) { area.style.fill = 'url(#mm-grad-area)'; area.setAttribute('mask', 'url(#mm-mask-area)'); }
    if (stroke) stroke.style.stroke = 'url(#mm-grad-linha)';
  }
  function alinharGraficoSemanasMes(wrapper,grafico) {
    const faixa=wrapper&&wrapper.querySelector('.mm__semanas-mes'),pontos=grafico&&Array.from(grafico.querySelectorAll('[data-mm-graf-semana]')),semanas=faixa&&Array.from(faixa.querySelectorAll('[data-mm-semana-mes]'));
    if(!wrapper||!grafico||!faixa||!pontos||!semanas||!pontos.length||pontos.length!==semanas.length)return;
    const rw=wrapper.getBoundingClientRect(),rg=grafico.getBoundingClientRect();if(!rg.width||!faixa.getBoundingClientRect().width)return;
    const xs=semanas.map(function(s){const r=s.getBoundingClientRect();return((r.left+r.width/2-rg.left)*100)/rg.width;}),ys=pontos.map(function(p){return Number(p.dataset.mmGrafY)||50;});
    pontos.forEach(function(p,i){p.style.left=xs[i]+'%';p.style.top=ys[i]+'%';});
    const yInicial=Number(grafico.dataset.mmGrafInicialY),yPrevisto=Number(grafico.dataset.mmGrafPrevistoY);
    const inicioY=Number.isFinite(yInicial)?yInicial:ys[0],fimY=Number.isFinite(yPrevisto)?yPrevisto:ys[ys.length-1];
    const meioInicio=xs[0]/2,meioFim=(xs[xs.length-1]+100)/2;
    let comandos=' C '+meioInicio+' '+inicioY+', '+meioInicio+' '+ys[0]+', '+xs[0]+' '+ys[0];
    for(let i=1;i<xs.length;i++){const m=(xs[i]+xs[i-1])/2;comandos+=' C '+m+' '+ys[i-1]+', '+m+' '+ys[i]+', '+xs[i]+' '+ys[i];}
    comandos+=' C '+meioFim+' '+ys[xs.length-1]+', '+meioFim+' '+fimY+', 100 '+fimY;
    const linha='M 0 '+inicioY+comandos,area='M 0 100 L 0 '+inicioY+comandos+' L 100 100 Z';
    const preenchimento=grafico.querySelector('[data-mm-graf-area]'),stroke=grafico.querySelector('[data-mm-graf-linha]');
    if(preenchimento)preenchimento.setAttribute('d',area);if(stroke)stroke.setAttribute('d',linha);
    aplicarGradienteGrafico(grafico.querySelector('svg'),preenchimento,stroke);
    const indice=pontos.findIndex(function(p){return p.classList.contains('mm__grafico-ponto--ativo');}),conector=wrapper.querySelector('[data-mm-graf-conector]');
    if(indice>=0&&conector){const rs=semanas[indice].getBoundingClientRect(),xc=(rs.left+rs.width/2)-rw.left,yi=rg.top-rw.top+ys[indice]/100*rg.height,yf=rs.top-rw.top;conector.style.left=xc+'px';conector.style.transform='translateX(-50%)';conector.style.top=yi+'px';conector.style.height=Math.max(0,yf-yi)+'px';}
  }
  function alinharGrafico(container){
    if(estado.simplificado){const w=container&&container.querySelector('.mm__grafico-semana'),g=w&&w.querySelector('.mm__grafico');alinharGraficoSemanasMes(w,g);return;}
    const wrapper=container&&container.querySelector('.mm__grafico-semana');
    const grafico=wrapper&&wrapper.querySelector('.mm__grafico');
    const dias=wrapper&&wrapper.querySelector('.mm__dias');
    const pontos=grafico&&Array.from(grafico.querySelectorAll('[data-mm-graf-dia]'));
    if(!wrapper||!grafico||!dias||!pontos||pontos.length!==7)return;
    const retGrafico=grafico.getBoundingClientRect(),retDias=dias.getBoundingClientRect();
    if(!retGrafico.width||!retDias.width)return;
    const gap=parseFloat(window.getComputedStyle(dias).columnGap)||0;
    const coluna=(retDias.width-gap*6)/7;
    const xs=pontos.map(function(_,i){return((retDias.left-retGrafico.left+coluna/2+i*(coluna+gap))*100)/retGrafico.width;});
    const ys=pontos.map(function(p){return Number(p.dataset.mmGrafY)||50;});
    const yInicial=Number(grafico.dataset.mmGrafInicialY),yPrevisto=Number(grafico.dataset.mmGrafPrevistoY);
    const inicioY=Number.isFinite(yInicial)?yInicial:ys[0],fimY=Number.isFinite(yPrevisto)?yPrevisto:ys[ys.length-1];
    pontos.forEach(function(p,i){p.style.left=xs[i]+'%';p.style.top=ys[i]+'%';});
    const meioInicio=xs[0]/2,meioFim=(xs[6]+100)/2;
    let linha='M 0 '+inicioY+' C '+meioInicio+' '+inicioY+', '+meioInicio+' '+ys[0]+', '+xs[0]+' '+ys[0];
    for(let i=1;i<7;i++){
      const meio=(xs[i]+xs[i-1])/2;
      linha+=' C '+meio+' '+ys[i-1]+', '+meio+' '+ys[i]+', '+xs[i]+' '+ys[i];
    }
    linha+=' C '+meioFim+' '+ys[6]+', '+meioFim+' '+fimY+', 100 '+fimY;
    const area=grafico.querySelector('[data-mm-graf-area]'),stroke=grafico.querySelector('[data-mm-graf-linha]');
    if(area)area.setAttribute('d','M 0 100 L 0 '+inicioY+linha.slice(('M 0 '+inicioY).length)+' L 100 100 Z');
    if(stroke)stroke.setAttribute('d',linha);
    aplicarGradienteGrafico(grafico.querySelector('svg'),area,stroke,pontos,xs);
    const selecionado=pontos.find(function(p){return p.dataset.mmGrafDia===dataISO(estado.data);});
    const diaSelecionado=wrapper.querySelector('[data-mm-dia="'+dataISO(estado.data)+'"]');
    const conector=wrapper.querySelector('[data-mm-graf-conector]');
    if(selecionado&&diaSelecionado&&conector){
      const retWrapper=wrapper.getBoundingClientRect(),retDia=diaSelecionado.getBoundingClientRect();
      const xCentro=(retDia.left+retDia.width/2)-retWrapper.left;
      const yTopo=(retGrafico.top-retWrapper.top)+(Number(selecionado.dataset.mmGrafY)||50)/100*retGrafico.height;
      const yBase=retDia.top-retWrapper.top;
      conector.style.left=xCentro+'px';
      conector.style.transform='translateX(-50%)';
      conector.style.top=yTopo+'px';
      conector.style.height=Math.max(0,yBase-yTopo)+'px';
      const corAtiva=selecionado.dataset.mmGrafCor||'';
      if(corAtiva)conector.style.borderLeftColor=corAtiva;
      const tip=grafico.querySelector('[data-mm-graf-tooltip]');
      if(tip){
        const idxSel=pontos.indexOf(selecionado);
        const xPct=idxSel>=0?Math.max(18,Math.min(82,xs[idxSel])):50;
        tip.style.left=xPct+'%';
        tip.style.top=(Number(selecionado.dataset.mmGrafY)||50)+'%';
      }
    }
  }
  function desenharMovimentacoes() {
    const itens = movimentacoesDoPeriodo().slice().sort(function (a, b) {
      return a.data !== b.data ? b.data.localeCompare(a.data) : String(b.id).localeCompare(String(a.id));
    });
    if (!itens.length) return '<li class="mm__vazio">Nenhuma movimentação neste período.</li>';
    const visiveis = itens.slice(0, estado.limiteMovimentacoes);
    const linhas = visiveis.map(function (item) {
      return '<li class="lm__item mm__movimento">' + window.LinhaMovimentacao.render(item, { clicavel: true }) + '</li>';
    }).join('');
    const mais = itens.length > estado.limiteMovimentacoes
      ? '<li class="mm__mais-linha"><button type="button" class="mm__mostrar-mais" data-mm-mais>Mostrar mais movimentações</button></li>'
      : '';
    return linhas + mais;
  }
  function somarPeriodo() {
    const pref=(()=>{try{return JSON.parse(localStorage.getItem('anteve-lab-demo-appearance-v1')||'{}').summary||'day';}catch(_){return 'day';}})();
    const inicio=new Date(estado.data.getFullYear(),estado.data.getMonth(),estado.data.getDate());
    const fim=new Date(inicio);
    if(pref==='week'){inicio.setDate(inicio.getDate()-((inicio.getDay()+6)%7));fim.setTime(inicio.getTime());fim.setDate(fim.getDate()+6);}
    else if(pref==='month'){inicio.setDate(1);fim.setMonth(fim.getMonth()+1,0);}
    const a=dataISO(inicio),b=dataISO(fim);
    const itens=(mesFicticio(estado.data)?.movimentacoes||[]).filter(item=>item.data>=a&&item.data<=b);
    return itens.reduce(function (total, item) {
      total.entradas += item.valor > 0 ? item.valor : 0;
      total.resultado += item.valor;
      return total;
    }, { entradas: 0, resultado: 0 });
  }
  function rotuloResumoConfigurado(){
    let pref='day';try{pref=JSON.parse(localStorage.getItem('anteve-lab-demo-appearance-v1')||'{}').summary||'day';}catch(_){}
    if(pref==='week'){const inicio=inicioDaSemana(estado.data),fim=new Date(inicio);fim.setDate(fim.getDate()+6);return 'Semana · '+formatarData(inicio)+' a '+formatarData(fim);}
    if(pref==='month')return 'Mês · '+estado.data.toLocaleDateString('pt-BR',{month:'long',year:'numeric'});
    return 'Dia · '+formatarData(estado.data,{day:'2-digit',month:'short',year:'numeric'});
  }
  function desenhar() {
    const resumo = resumoMensal(), totais = somarPeriodo();
    const corFaixa = function (v) { return v === null || v === undefined ? '' : 'band-txt--' + faixaSaldo(v); };
    const corSaldo = function (v) { return v === null || v === undefined ? '' : Number(v) < 0 ? 'val--neg' : Number(v) > 0 ? 'val--pos' : ''; };
    return '<section class="meu-mes" aria-label="Meu Mês">'
      + '<div class="mm__resumo" aria-label="Resumo de saldos">'
      + '<article class="mm__saldo"><span>Inicial</span><strong class="' + corFaixa(resumo.inicial) + '">' + MOEDA.format(resumo.inicial) + '</strong></article>'
      + '<article class="mm__saldo"><span>Saldo</span><strong class="' + corFaixa(resumo.saldo) + '">' + MOEDA.format(resumo.saldo) + '</strong></article>'
      + '<article class="mm__saldo"><span>Previsto</span><strong class="' + corFaixa(resumo.previsto) + '">' + MOEDA.format(resumo.previsto) + '</strong></article></div>'
      + '<div class="mm__grafico-semana" aria-label="Gráfico e faixa semanal">' + (estado.simplificado?desenharGraficoSemanasMes():desenharGrafico()) + '<section class="mm__calendario" aria-label="' + (estado.simplificado?'Semanas do mês':'Dias da semana') + '">' + (estado.simplificado?desenharFaixaSemanasMes():desenharSemana()) + '</section><span class="mm__grafico-conector" data-mm-graf-conector aria-hidden="true"></span></div>'
      + (estado.simplificado ? '' : '<nav class="mm__visoes" aria-label="Visão das movimentações">'
      + '<button type="button" data-mm-visao="dia" class="' + (estado.visao === 'dia' ? 'mm__visao--ativa' : '') + '">Dia</button>'
      + '<button type="button" data-mm-visao="semana" class="' + (estado.visao === 'semana' ? 'mm__visao--ativa' : '') + '">Semana</button>'
      + '<button type="button" data-mm-visao="mes" class="' + (estado.visao === 'mes' ? 'mm__visao--ativa' : '') + '">Mês</button></nav>')
      + '<section class="mm__periodo" aria-label="Resumo do período"><div class="mm__periodo-titulo">Resumo do período <span>' + escapar(rotuloResumoConfigurado()) + '</span></div>'
      + '<div class="mm__metricas"><article class="mm__metrica"><span>Entradas</span><strong class="val--pos">' + MOEDA.format(totais.entradas) + '</strong></article>'
      + '<article class="mm__metrica"><span>Resultado</span><strong class="' + corSaldo(totais.resultado) + '">' + formatarValor(totais.resultado) + '</strong></article></div></section>'
      + (estado.simplificado ? '' : desenharCalendarioMensal())
      + '<section class="mm__movimentacoes" aria-label="Movimentações do período">'
      + '<div class="mm__movimentacoes-cabecalho"><h2>Movimentações diárias do mês</h2><button type="button" class="mm__atividades" data-mm-atividades>Atividades</button></div>'
      + '<p class="mm__atividades-aviso" data-mm-atividades-aviso role="status" aria-live="polite"></p>'
      + '<ul class="mm__lista">' + desenharMovimentacoes() + '</ul></section></section>';
  }
function animarTracadoGrafico(container){
 const linhas=container&&container.querySelectorAll('[data-mm-graf-linha]');if(!linhas||!linhas.length)return;
 const reduzir=document.documentElement.getAttribute('data-animacoes')==='off'||(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 linhas.forEach(function(linha){
  linha.setAttribute('pathLength','1');
  if(reduzir){linha.style.strokeDasharray='none';linha.style.strokeDashoffset='0';return;}
  linha.style.transition='none';
  linha.style.strokeDasharray='1';
  linha.style.strokeDashoffset='1';
  void linha.getBoundingClientRect();
  requestAnimationFrame(function(){
   linha.style.transition='stroke-dashoffset 380ms ease-out';
   linha.style.strokeDashoffset='0';
   setTimeout(function(){linha.style.strokeDasharray='none';linha.style.strokeDashoffset='0';},410);
  });
 });
}
  function renderizar(container, opcoes) {
    if (!container) return false;
    if (opcoes && typeof opcoes === 'object') {
      estado.simplificado = !!opcoes.simplificado;
      if (opcoes.data) estado.data = opcoes.data instanceof Date ? new Date(opcoes.data) : dataLocal(opcoes.data);
      if (estado.simplificado) { estado.visao = 'mes'; estado.limiteMovimentacoes = 10; }
    } else if (container.id === 'app-main') {
      estado.simplificado = false;
    }
    if(observadorGrafico){observadorGrafico.disconnect();observadorGrafico=null;}
    if (estado.container !== container) { estado.container = container; container.addEventListener('click', aoClicar); }
    container.innerHTML = desenhar();
    alinharGrafico(container);
    animarTracadoGrafico(container);
    const grafico=container.querySelector('.mm__grafico'),faixa=container.querySelector(estado.simplificado?'.mm__semanas-mes':'.mm__dias');
    if(window.ResizeObserver&&grafico&&faixa){observadorGrafico=new ResizeObserver(function(){alinharGrafico(container);});observadorGrafico.observe(grafico);observadorGrafico.observe(faixa);}
    return true;
  }
  function aoClicar(evento) {
    const movimento = evento.target.closest('[data-lm-movimento]');
    if (movimento && estado.container.contains(movimento)) {
      if (window.DetalhesLancamento) window.DetalhesLancamento.abrir(movimento.getAttribute('data-lm-movimento'));
      return;
    }
    const mostrarMais = evento.target.closest('[data-mm-mais]');
    if (mostrarMais && estado.container.contains(mostrarMais)) {
      estado.limiteMovimentacoes += 10;
      renderizar(estado.container);
      return;
    }
    const atividades = evento.target.closest('[data-mm-atividades]');
    if (atividades && estado.container.contains(atividades)) {
      if (window.SubtelaAtividades && typeof window.SubtelaAtividades.abrir === 'function') window.SubtelaAtividades.abrir();
      return;
    }
    const botaoVisao = evento.target.closest('[data-mm-visao]');
    if (botaoVisao && estado.container.contains(botaoVisao)) { estado.visao = botaoVisao.dataset.mmVisao; estado.limiteMovimentacoes = 10; renderizar(estado.container); return; }
    const botaoCalendario = evento.target.closest('[data-mm-cal-dia]');
    if (botaoCalendario && estado.container.contains(botaoCalendario)) {
      const dataSelecionada=botaoCalendario.dataset.mmCalDia;
      estado.data=dataLocal(dataSelecionada);estado.visao='dia';estado.limiteMovimentacoes=10;
      if(window.TelaDia&&typeof window.TelaDia.abrir==='function'){window.TelaDia.abrir(dataSelecionada);return;}
      renderizar(estado.container);return;
    }
    const pontoSemanaMes=evento.target.closest('[data-mm-graf-semana]');
    if(estado.simplificado&&pontoSemanaMes&&estado.container.contains(pontoSemanaMes)){estado.data=dataLocal(pontoSemanaMes.dataset.mmGrafSemana);estado.limiteMovimentacoes=10;renderizar(estado.container);return;}
    const semanaMes=evento.target.closest('[data-mm-semana-mes]');
    if(estado.simplificado&&semanaMes&&estado.container.contains(semanaMes)){estado.data=dataLocal(semanaMes.dataset.mmSemanaMes);estado.limiteMovimentacoes=10;renderizar(estado.container);return;}
    const pontoGrafico=evento.target.closest('[data-mm-graf-dia]');
    if(pontoGrafico&&estado.container.contains(pontoGrafico)){
      const isoDia=pontoGrafico.dataset.mmGrafDia;
      estado.data=dataLocal(isoDia);estado.tooltipDia=isoDia;estado.limiteMovimentacoes=10;
      clearTimeout(estado._tipTimer);
      estado._tipTimer=setTimeout(function(){estado.tooltipDia=null;if(estado.container){const t=estado.container.querySelector('[data-mm-graf-tooltip]');if(t)t.remove();}},4000);
      renderizar(estado.container);return;
    }
    const botaoDia = evento.target.closest('[data-mm-dia]');
    if (botaoDia && estado.container.contains(botaoDia)) { estado.tooltipDia = null; estado.data = dataLocal(botaoDia.dataset.mmDia); estado.limiteMovimentacoes = 10; renderizar(estado.container); return; }
    const deslocamento = evento.target.closest('[data-mm-deslocamento]');
    if (deslocamento && estado.container.contains(deslocamento)) {
      const novaData = new Date(estado.data);
      novaData.setDate(novaData.getDate() + Number(deslocamento.dataset.mmDeslocamento));
      estado.data = novaData; estado.limiteMovimentacoes = 10; renderizar(estado.container);
    }
  }
  document.addEventListener('periodo-alterado', function (evento) {
    if (!evento.detail || !evento.detail.data) return;
    const novaData = evento.detail.data instanceof Date ? new Date(evento.detail.data) : dataLocal(evento.detail.data);
    if (Number.isNaN(novaData.getTime())) return;
    estado.data = novaData;
    estado.limiteMovimentacoes = 10;
    estado.modoCabecalho = evento.detail.modo || 'mes';
    if (estado.modoCabecalho === 'dia') estado.visao = 'dia';
    else estado.visao = visaoPadrao();
    if (estado.container && estado.container.querySelector('.meu-mes')) renderizar(estado.container);
  });
  document.addEventListener('anteve-aparencia-alterada', function () {
    estado.visao = visaoPadrao();
    if (estado.container && estado.container.querySelector('.meu-mes')) renderizar(estado.container);
  });
  function verificarAniversario() {
    try {
      const hoje = new Date();
      const ddmm = String(hoje.getDate()).padStart(2, '0') + '/' + String(hoje.getMonth() + 1).padStart(2, '0');
      const chaveSessao = 'anteve-birthday-shown-' + hoje.getFullYear() + '-' + ddmm;
      if (sessionStorage.getItem(chaveSessao) === '1') return;
      const perfil = JSON.parse(localStorage.getItem('anteve-lab-demo-profile-v1') || '{}') || {};
      if (String(perfil.birthday || '').trim() !== ddmm) return;
      sessionStorage.setItem(chaveSessao, '1');
      const sessao = window.MotorSync && window.MotorSync.obterSessao ? window.MotorSync.obterSessao() : null;
      const nome = (sessao && sessao.firstName) || perfil.firstName || '';
      const saudacao = nome && nome !== 'Usuário' ? 'Feliz aniversário, ' + nome + '!' : 'Feliz aniversário!';
      const overlay = document.createElement('div');
      overlay.className = 'anteve-birthday-overlay';
      overlay.setAttribute('role', 'status');
      overlay.setAttribute('aria-live', 'polite');
      const icones = ['🎈', '🎉', '🎈', '✨', '🎈', '🎊', '🎈', '✨'];
      const baloes = icones.map(function (ic, i) {
        return '<span class="anteve-birthday-balloon" style="left:' + (8 + i * 11.5) + '%;animation-delay:' + (i * 0.25) + 's">' + ic + '</span>';
      }).join('');
      overlay.innerHTML = '<div class="anteve-birthday-banner">' + escapar(saudacao) + '</div><div class="anteve-birthday-balloons" aria-hidden="true">' + baloes + '</div>';
      document.body.appendChild(overlay);
      setTimeout(function () { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }, 5800);
    } catch (_) {}
  }
  window.MeuMes = {
    render: renderizar,
    atualizar: function (data) {
      if (data) estado.data = dataLocal(data);
      estado.visao = 'mes';
      estado.limiteMovimentacoes = 10;
      if (estado.container) renderizar(estado.container);
      return true;
    },
    dataSelecionada: function () { return dataISO(estado.data); }
  };
  document.addEventListener('motor-sync-dados-carregados', verificarAniversario);
  setTimeout(verificarAniversario, 900);
})();

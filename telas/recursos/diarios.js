/* SUBTELA: DIÁRIOS — limite diário, movimentos do dia e registro fictício. */
(function(){
  let tela=null,formulario=false;
  const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  function hoje(){return window.PeriodoApp?window.PeriodoApp.dataISO():(window.MeuMes&&window.MeuMes.dataSelecionada?window.MeuMes.dataSelecionada():window.CampoData.dataISO(new Date()));}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function raiz(){const d=window.MotorPrincipal?window.MotorPrincipal.obterDados():(window.DADOS_FICTICIOS||(window.DADOS_FICTICIOS={}));d.recursos=d.recursos||{};if(!d.recursos.diarios)d.recursos.diarios=window.MotorPrincipal?window.MotorPrincipal.diarios():{limite:180};return d;}
  function mensal(data){
    const p=String(data).split('-').map(Number),d=raiz();
    d.meses=Array.isArray(d.meses)?d.meses:[];
    let mes=d.meses.find(function(m){return m.ano===p[0]&&m.mes===p[1];});
    if(!mes){mes={ano:p[0],mes:p[1],resumo:{inicial:0,saldo:0,previsto:0},serieSaldo:[],movimentacoes:[]};d.meses.push(mes);}
    if(!Array.isArray(mes.movimentacoes))mes.movimentacoes=[];
    return mes;
  }
  function linhas(data){return mensal(data).movimentacoes.filter(function(m){return m.data===data&&window.LinhaMovimentacao.tipo(m)==='diarios';}).sort(function(a,b){return String(a.id).localeCompare(String(b.id));});}
  function gasto(data){return linhas(data).reduce(function(s,m){return s+Math.abs(Number(m.valor)||0);},0);}
  function render(data){
    if(!tela)return;
    const d=raiz().recursos.diarios,iso=data||hoje(),total=gasto(iso),limite=Number(d.limite)||(window.MODO_DADOS_REAIS?0:180),restante=Math.max(0,limite-total),pct=limite>0?Math.min(100,total/limite*100):0;
    const rows=linhas(iso).map(function(m){return '<li class="lm__item">'+window.LinhaMovimentacao.render(m,{clicavel:true})+'</li>';}).join('');
    tela.corpo.innerHTML='<section class="rf"><p class="rf__apoio">Acompanhe o orçamento e os gastos registrados para cada dia.</p>'
      +'<div class="rf__filtro-data">'+window.CampoData.html('diaSelecionado','Dia analisado',iso)+'</div>'
      +'<div class="rf__resumo"><div><span>Limite diário</span><strong>'+moeda.format(limite)+'</strong></div><div><span>Gasto do dia</span><strong>'+moeda.format(total)+'</strong></div><div><span>Disponível hoje</span><strong>'+moeda.format(restante)+'</strong></div></div>'
      +'<div class="rf__progresso"><div class="rf__progresso-topo"><span>Uso do limite</span><strong>'+pct.toLocaleString('pt-BR',{maximumFractionDigits:1})+'%</strong></div><div class="rf__trilho"><span style="width:'+pct.toFixed(1)+'%"></span></div></div>'
      +'<button class="rf__botao" type="button" data-diario-novo>+ Registrar gasto diário</button>'
      +(formulario?'<form class="rf__form" data-diario-form><label>Descrição<input type="text" name="nome" maxlength="80" required placeholder="Ex.: Almoço"></label><label>Categoria<input type="text" name="categoria" maxlength="50" required placeholder="Ex.: Alimentação"></label><label>Valor (R$)<input type="number" inputmode="decimal" name="valor" min="0.01" step="0.01" required></label>'+window.CampoData.html('data','Data do gasto',iso)+'<div class="rf__acoes-form"><button type="button" class="rf__botao rf__botao--secundario" data-diario-cancelar>Cancelar</button><button type="submit" class="rf__botao">Salvar gasto</button></div></form>':'')
      +'<h3 class="rf__titulo-secao">Gastos do dia · '+window.CampoData.dataBR(iso)+'</h3><ul class="lm__lista">'+(rows||'<li class="rf__vazio">Nenhum gasto diário nesta data.</li>')+'</ul></section>';
    window.CampoData.iniciar(tela.corpo);
  }
  function submit(e){
    const f=e.target.closest('[data-diario-form]');if(!f)return;
    e.preventDefault();
    const nome=f.elements.nome.value.trim(),categoria=f.elements.categoria.value.trim(),valor=Number(f.elements.valor.value),data=f.elements.data.value;
    if(!nome||!categoria||!Number.isFinite(valor)||valor<=0||!/^\d{4}-\d{2}-\d{2}$/.test(data))return;
    const p=data.split('-').map(Number);
    const registro={id:'diario-'+Date.now(),data:data,nome:nome,categoria:categoria,tipo:'saida',tipoLancamento:'diarios',valor:-valor};
    if(window.MotorPrincipal)window.MotorPrincipal.adicionarMovimentacao(registro);else mensal(data).movimentacoes.push(registro);
    formulario=false;render(data);
    document.dispatchEvent(new CustomEvent('movimentacoes-atualizadas',{detail:{data:data}}));
  }
  function clicar(e){
    const b=e.target.closest('[data-diario-novo]');if(b){formulario=!formulario;render();return;}
    if(e.target.closest('[data-diario-cancelar]')){formulario=false;render();return;}
    const m=e.target.closest('[data-lm-movimento]');if(m&&window.DetalhesLancamento)window.DetalhesLancamento.abrir(m.getAttribute('data-lm-movimento'));
  }
  function mudar(e){if(e.target&&e.target.name==='diaSelecionado')render(e.target.value);}
  function abrir(){tela=window.TelaInterna.abrir('Diários','diarios');if(!tela)return;tela.el.addEventListener('click',clicar);tela.el.addEventListener('submit',submit);tela.el.addEventListener('change',mudar);formulario=false;render(hoje());}
  document.addEventListener('periodo-alterado',function(){if(window.TelaInterna&&window.TelaInterna.estaAtiva('diarios'))render(hoje());});
  window.SubtelaDiarios={abrir:abrir};
})();
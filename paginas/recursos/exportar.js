/* Exportar informações — filtros, prévia e arquivos locais demonstrativos. */
export function montar({container}){
 const UI=window.AnteveUI,esc=UI.escape;
 let format='csv',periodMode='current',month='2026-12',year='2026',types=['Entrada','Saída','Diários','Economias','Cartão'],preview=null,notice='';
 const sample=[
  {date:'2026-12-12',description:'Salário',type:'Entrada',amount:4200},
  {date:'2026-12-11',description:'Supermercado',type:'Saída',amount:-320},
  {date:'2026-12-10',description:'Alimentação',type:'Diários',amount:-75},
  {date:'2026-12-09',description:'Compra no cartão',type:'Cartão',amount:-180},
  {date:'2026-12-08',description:'Reserva mensal',type:'Economias',amount:-300}
 ];
 function periodLabel(){return periodMode==='year'?year:periodMode==='month'?month:'2026-12';}
 function render(){
  container.innerHTML='<section class="ui-page ui-page--exportar"><header class="ui-page__head"><h1>Exportar informações</h1></header><p class="ui-muted">Configure o formato, o período e os tipos financeiros para gerar um arquivo demonstrativo.</p><form class="ui-form" data-form><label class="ui-field"><span>Formato</span><select name="format" data-format><option value="csv" '+(format==='csv'?'selected':'')+'>Dados para importação (.csv)</option><option value="json" '+(format==='json'?'selected':'')+'>Cópia completa (.json)</option><option value="print" '+(format==='print'?'selected':'')+'>Imprimir ou salvar em PDF</option></select></label>'+(format==='json'?'':'<label class="ui-field"><span>Período</span><select name="periodMode" data-period><option value="current" '+(periodMode==='current'?'selected':'')+'>Mês atual (12/2026)</option><option value="month" '+(periodMode==='month'?'selected':'')+'>Outro mês</option><option value="year" '+(periodMode==='year'?'selected':'')+'>Ano inteiro</option></select></label>'+(periodMode==='month'?UI.field('Mês','month',{type:'month',value:month,required:true}):periodMode==='year'?UI.field('Ano','year',{type:'number',min:'2016',max:'9999',value:year,required:true}):'')+'<section class="ui-checks" aria-label="Tipos financeiros"><h2>Tipos financeiros</h2>'+['Entrada','Saída','Diários','Economias','Cartão'].map(type=>'<label><input type="checkbox" name="type" value="'+type+'" '+(types.includes(type)?'checked':'')+'> '+type+'</label>').join('')+'</section>')+'<button class="ui-button ui-button--primary" type="submit">'+UI.icon('download')+' Exportar agora</button></form>'+(notice?'<p class="ui-notice" role="status">'+esc(notice)+'</p>':'')+(preview?'<section class="ui-print-report"><h2>Relatório financeiro · '+esc(preview.period)+'</h2><p>'+preview.rows.length+' itens</p><table><thead><tr><th>Data</th><th>Descrição</th><th>Tipo</th><th>Valor</th></tr></thead><tbody>'+preview.rows.map(row=>'<tr><td>'+esc(row.date)+'</td><td>'+esc(row.description)+'</td><td>'+esc(row.type)+'</td><td>'+UI.money(row.amount)+'</td></tr>').join('')+'</tbody></table><button class="ui-button ui-button--secondary" data-action="print">Imprimir / Salvar em PDF</button></section>':'')+'</section>';
 }
 function download(content,mime,name){const blob=new Blob([content],{type:mime}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);}
 function submit(e){if(!e.target.matches('[data-form]'))return;e.preventDefault();const d=new FormData(e.target);format=String(d.get('format')||format);periodMode=String(d.get('periodMode')||periodMode);if(format==='json'){download(JSON.stringify({demonstracao:true,geradoEm:'12/12/2026',movimentacoes:sample},null,2),'application/json','ANTEVE_Backup_Demonstracao.json');notice='Cópia demonstrativa JSON gerada.';preview=null;render();return;}
  const period=periodMode==='year'?String(d.get('year')||year):periodMode==='month'?String(d.get('month')||month):'2026-12';
  if(periodMode==='year'&&!/^\d{4}$/.test(period)||periodMode==='month'&&!/^\d{4}-\d{2}$/.test(period)){notice='Informe um período válido.';render();return;}
  types=d.getAll('type').map(String);if(!types.length){notice='Selecione ao menos um tipo financeiro.';render();return;}
  const rows=sample.filter(row=>types.includes(row.type)&&(periodMode==='year'?row.date.startsWith(period):row.date.startsWith(period)));
  if(format==='print'){preview={period,rows};notice='Prévia pronta para impressão.';}
  else{const csv=['data,descricao,tipo,valor',...rows.map(row=>[row.date,'"'+row.description.replace(/"/g,'""')+'"',row.type,row.amount].join(','))].join('\n');download(csv,'text/csv;charset=utf-8','ANTEVE_Relatorio_'+period+'.csv');notice='Relatório CSV gerado ('+rows.length+' itens).';preview=null;}
  render();
 }
 function change(e){if(e.target.matches('[data-format]')){format=e.target.value;render();}if(e.target.matches('[data-period]')){periodMode=e.target.value;render();}}
 function click(e){const b=e.target.closest('[data-action="print"]');if(b)window.print();}
 container.addEventListener('submit',submit);container.addEventListener('change',change);container.addEventListener('click',click);render();
 return()=>{container.removeEventListener('submit',submit);container.removeEventListener('change',change);container.removeEventListener('click',click);};
}
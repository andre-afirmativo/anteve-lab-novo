/* SUBTELA: EXPORTAR — CSV, PDF e XLSX gerados localmente com os dados do modo ativo. */
(function () {
  let tela=null;
  const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  const tipos=['Entrada','Saída','Diários','Economias','Cartão'];
  function escapar(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function selecionado(){const iso=window.PeriodoApp?window.PeriodoApp.dataISO():(window.MeuMes&&window.MeuMes.dataSelecionada?window.MeuMes.dataSelecionada():new Date().toISOString().slice(0,10));return String(iso).slice(0,10);}
  function mesAtual(){return selecionado().slice(0,7);}
  function nomeTipo(item){const k=window.LinhaMovimentacao.tipo(item);return ({entrada:'Entrada',saida:'Saída',diarios:'Diários',cartao:'Cartão',economia:'Economias'})[k]||'Saída';}
  function montarPacote(periodMode,values,types){
    const root=window.MotorPrincipal?window.MotorPrincipal.obterDados():(window.DADOS_FICTICIOS||{}),all=window.MotorPrincipal?window.MotorPrincipal.obterMeses():(root.meses||[]);
    let months=[];
    if(periodMode==='current')months=[mesAtual()];
    else if(periodMode==='month'){
      const iso=values.periodo;
      if(!/^\d{4}-\d{2}-\d{2}$/.test(iso||''))throw Error('Escolha um mês válido no calendário.');
      months=[iso.slice(0,7)];
    }else{
      const year=String(values.ano||'');
      if(!/^\d{4}$/.test(year)||Number(year)<2016||Number(year)>9999)throw Error('Informe um ano válido.');
      months=Array.from({length:12},function(_,i){return year+'-'+String(i+1).padStart(2,'0');});
    }
    const rows=all.filter(function(m){return months.includes(String(m.ano)+'-'+String(m.mes).padStart(2,'0'));})
      .flatMap(function(m){return (m.movimentacoes||[]).map(function(item){return {
        date:item.data||'',type:nomeTipo(item),description:String(item.nome||''),category:String(item.categoria||''),
        amountCents:Math.round((Number(item.valor)||0)*100),frequency:''
      };});})
      .filter(function(row){return types.has(row.type);})
      .sort(function(a,b){return a.date.localeCompare(b.date)||a.description.localeCompare(b.description,'pt-BR');});
    const totals=Object.fromEntries(tipos.map(function(type){return [type,0];}));
    rows.forEach(function(row){totals[row.type]+=Math.abs(row.amountCents);});
    const monthStart=months[0],monthEnd=months[months.length-1];
    const target=all.find(function(m){return m.ano===Number(monthStart.slice(0,4))&&m.mes===Number(monthStart.slice(5,7));});
    const ending=all.find(function(m){return m.ano===Number(monthEnd.slice(0,4))&&m.mes===Number(monthEnd.slice(5,7));});
    const opening=target&&target.resumo?Math.round((Number(target.resumo.inicial)||0)*100):0;
    const closing=ending&&ending.resumo?Math.round((Number(ending.resumo.saldo)||0)*100):0;
    return {rows:rows,totals:totals,opening:opening,closing:closing,label:periodMode==='year'?monthStart.slice(0,4):monthStart,months:months};
  }
  function download(blob,name){
    const url=URL.createObjectURL(blob),anchor=document.createElement('a');
    anchor.href=url;anchor.download=name;document.body.appendChild(anchor);anchor.click();anchor.remove();
    window.setTimeout(function(){URL.revokeObjectURL(url);},1500);
  }
  function decimal(cents){const n=Number(cents)||0;return(n<0?'-':'')+Math.abs(n/100).toFixed(2).replace('.',',');}
  function csvCell(value){
    let text=String(value==null?'':value);
    if(typeof value==='string'&&/^[\t\r\n ]*[=+@-]/.test(text))text="'"+text;
    return '"'+text.replace(/"/g,'""')+'"';
  }
  function buildCsv(pkg){
    const lines=[['Data','Tipo','Descrição','Categoria','Valor (R$)'].map(csvCell).join(';')];
    pkg.rows.forEach(function(row){lines.push([
      csvCell(row.date.split('-').reverse().join('/')),csvCell(row.type),csvCell(row.description),
      csvCell(row.category),'"'+decimal(row.amountCents)+'"'
    ].join(';'));});
    return new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/csv;charset=utf-8;'});
  }
  function pdfAscii(value){return String(value==null?'':value).normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\x20-\x7e]/g,' ').replace(/([()\\])/g,'\\$1');}
  function buildPdf(pkg){
    const lines=[
      'ANTEVE LAB - RELATORIO FINANCEIRO ('+pkg.label+')',
      pkg.rows.length+' lancamento(s)',
      '------------------------------------------------------------',
      ...pkg.rows.map(function(row){return row.date.split('-').reverse().join('/')+' | '+row.type+' | '+row.description.slice(0,35)+' | '+moeda.format(row.amountCents/100);})
    ];
    const pages=[];for(let i=0;i<lines.length;i+=44)pages.push(lines.slice(i,i+44));
    if(!pages.length)pages.push(['Sem lancamentos no periodo.']);
    const objects=['1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj','2 0 obj << /Type /Pages /Kids __KIDS__ /Count '+pages.length+' >> endobj','3 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Courier >> endobj'];
    const kids=[];let id=4;
    pages.forEach(function(pageLines){
      const contentId=id++,pageId=id++;
      const stream=['BT /F1 9 Tf 36 800 Td 15 TL',...pageLines.map(function(line,index){return(index?'T* ':'')+'('+pdfAscii(line)+') Tj';}),'ET'].join('\n');
      objects.push(contentId+' 0 obj << /Length '+stream.length+' >> stream\n'+stream+'\nendstream endobj');
      objects.push(pageId+' 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents '+contentId+' 0 R >> endobj');
      kids.push(pageId+' 0 R');
    });
    objects[1]=objects[1].replace('__KIDS__','['+kids.join(' ')+']');
    let body='%PDF-1.4\n';const offsets=[0];
    objects.forEach(function(object){offsets.push(body.length);body+=object+'\n';});
    const xref=body.length;body+='xref\n0 '+(objects.length+1)+'\n0000000000 65535 f \n';
    for(let i=1;i<offsets.length;i++)body+=String(offsets[i]).padStart(10,'0')+' 00000 n \n';
    body+='trailer << /Size '+(objects.length+1)+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF';
    return new Blob([body],{type:'application/pdf'});
  }
  function xml(value){return String(value==null?'':value).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function columnName(index){let result='';let n=index+1;while(n){const r=(n-1)%26;result=String.fromCharCode(65+r)+result;n=Math.floor((n-1)/26);}return result;}
  function sheet(rows,widths){
    const body=rows.map(function(row,r){return '<row r="'+(r+1)+'">'+row.map(function(value,c){
      const ref=columnName(c)+(r+1);
      if(typeof value==='number'&&Number.isFinite(value))return '<c r="'+ref+'"><v>'+value+'</v></c>';
      return '<c r="'+ref+'" t="inlineStr"><is><t xml:space="preserve">'+xml(value)+'</t></is></c>';
    }).join('')+'</row>';}).join('');
    const cols=widths.map(function(w,i){return '<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>';}).join('');
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>'+cols+'</cols><sheetData>'+body+'</sheetData></worksheet>';
  }
  function zip(files){
    const encoder=new TextEncoder(),parts=[],directory=[];let offset=0;
    function pack(size,write){const bytes=new Uint8Array(size),view=new DataView(bytes.buffer);write(function(i,n){view.setUint16(i,n,true);},function(i,n){view.setUint32(i,n,true);});return bytes;}
    function crc32(bytes){let crc=0xffffffff;for(let i=0;i<bytes.length;i++){crc^=bytes[i];for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return(crc^0xffffffff)>>>0;}
    Object.keys(files).forEach(function(name){
      const nameBytes=encoder.encode(name),data=encoder.encode(files[name]),crc=crc32(data);
      const local=pack(30,function(u16,u32){u32(0,0x04034b50);u16(4,20);u16(6,0x0800);u16(8,0);u16(10,0);u16(12,0);u32(14,crc);u32(18,data.length);u32(22,data.length);u16(26,nameBytes.length);u16(28,0);});
      const central=pack(46,function(u16,u32){u32(0,0x02014b50);u16(4,20);u16(6,20);u16(8,0x0800);u16(10,0);u16(12,0);u16(14,0);u32(16,crc);u32(20,data.length);u32(24,data.length);u16(28,nameBytes.length);u16(30,0);u16(32,0);u16(34,0);u16(36,0);u32(38,0);u32(42,offset);});
      parts.push(local,nameBytes,data);directory.push(central,nameBytes);offset+=local.length+nameBytes.length+data.length;
    });
    const count=Object.keys(files).length,size=directory.reduce(function(sum,item){return sum+item.length;},0);
    const end=pack(22,function(u16,u32){u32(0,0x06054b50);u16(4,0);u16(6,0);u16(8,count);u16(10,count);u32(12,size);u32(16,offset);u16(20,0);});
    return new Blob(parts.concat(directory,[end]),{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  }
  function buildXlsx(pkg){
    const categories=tipos.map(function(type){return type;});
    const summary=[
      ['ANTEVÊ LAB · RESUMO FINANCEIRO', 'Valor (R$)'],
      ['Período',pkg.label],
      ['Saldo inicial',pkg.opening/100],
      ...categories.map(function(type){return[type,pkg.totals[type]/100];}),
      ['Saldo final',pkg.closing/100],
      ['Quantidade de movimentações',pkg.rows.length]
    ];
    const movements=[['Data','Tipo','Descrição','Categoria','Valor (R$)']];
    pkg.rows.forEach(function(row){movements.push([row.date.split('-').reverse().join('/'),row.type,row.description,row.category,row.amountCents/100]);});
    const files={
      '[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
      '_rels/.rels':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
      'xl/workbook.xml':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Resumo" sheetId="1" r:id="rId1"/><sheet name="Movimentações" sheetId="2" r:id="rId2"/></sheets></workbook>',
      'xl/_rels/workbook.xml.rels':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/></Relationships>',
      'xl/worksheets/sheet1.xml':sheet(summary,[34,20]),
      'xl/worksheets/sheet2.xml':sheet(movements,[15,16,42,24,18])
    };
    return zip(files);
  }
  function aviso(texto){const el=tela&&tela.corpo.querySelector('[data-exportar-aviso]');if(el)el.textContent=texto;}
  function render(){
    const date=selecionado();
    tela.corpo.innerHTML='<section class="rf"><p class="rf__apoio">Gere arquivos CSV, PDF ou XLSX com as movimentações do período selecionado.</p>'
      +'<form class="rf__form" data-exportar-form>'
      +'<label>Formato<select name="formato"><option value="xlsx">Planilha Excel (.xlsx)</option><option value="pdf">Relatório em PDF (.pdf)</option><option value="csv">Planilha simples (.csv)</option></select></label>'
      +'<label>Período<select name="modo" data-exportar-modo><option value="current">Mês selecionado ('+escapar(new Date(date+'T12:00:00').toLocaleDateString('pt-BR',{month:'long',year:'numeric'}))+')</option><option value="month">Outro mês</option><option value="year">Ano inteiro</option></select></label>'
      +'<div data-exportar-periodo></div>'
      +'<fieldset class="rf__check-list"><legend>Tipos incluídos</legend>'+tipos.map(function(type){return '<label><span>'+type+'</span><input type="checkbox" name="tipo" value="'+type+'" checked></label>';}).join('')+'</fieldset>'
      +'<button type="submit" class="rf__botao">Exportar relatório</button></form>'
      +'<p class="rf__nota" data-exportar-aviso role="status"></p></section>';
    const form=tela.corpo.querySelector('[data-exportar-form]');
    const modo=form.querySelector('[name="modo"]').value;
    renderPeriodo(form,modo,date);
    window.CampoData.iniciar(form);
  }
  function renderPeriodo(form,modo,date){
    const box=form.querySelector('[data-exportar-periodo]');
    if(modo==='month'){
      box.innerHTML=window.CampoData.html('periodo','Escolha uma data do mês',date);
      window.CampoData.iniciar(form);
    }else if(modo==='year'){
      box.innerHTML='<label class="rf__campo-data-label">Ano<input type="text" name="ano" inputmode="numeric" maxlength="4" value="'+date.slice(0,4)+'" placeholder="AAAA"></label>';
    }else box.innerHTML='';
  }
  function enviar(evento){
    const form=evento.target.closest('[data-exportar-form]');if(!form)return;
    evento.preventDefault();
    try{
      if(document.documentElement.classList.contains('modo-discreto')||document.documentElement.getAttribute('data-privacidade')==='discreto'){
        throw Error('Desative o Modo Discreto em Privacidade antes de exportar valores financeiros.');
      }
      const modo=form.elements.modo.value,format=form.elements.formato.value;
      const tiposSelecionados=new Set(Array.from(form.querySelectorAll('input[name="tipo"]:checked')).map(function(input){return input.value;}));
      if(!tiposSelecionados.size)throw Error('Selecione ao menos um tipo financeiro.');
      const values={periodo:form.elements.periodo?form.elements.periodo.value:'',ano:form.elements.ano?form.elements.ano.value:''};
      const pkg=montarPacote(modo,values,tiposSelecionados);
      const extension=format==='xlsx'?'xlsx':format;
      const filename='ANTEVE_Lab_Relatorio_'+pkg.label+'.'+extension;
      const blob=format==='csv'?buildCsv(pkg):format==='pdf'?buildPdf(pkg):buildXlsx(pkg);
      download(blob,filename);
      const origem=window.MODO_DADOS_REAIS?'dados da sua conta':'dados fictícios de demonstração';
      aviso('Arquivo '+extension.toUpperCase()+' gerado com '+pkg.rows.length+' movimentação(ões) de '+origem+'.');
    }catch(error){aviso(error instanceof Error?error.message:'Não foi possível gerar o arquivo.');}
  }
  function mudar(evento){
    if(!evento.target.matches('[data-exportar-modo]'))return;
    const form=evento.target.closest('form');renderPeriodo(form,evento.target.value,selecionado());
    window.CampoData.iniciar(form);
  }
  function abrir(){tela=window.TelaInterna.abrir('Exportar informações','exportar');if(!tela)return;tela.el.addEventListener('submit',enviar);tela.el.addEventListener('change',mudar);render();}
  document.addEventListener('periodo-alterado',function(){if(window.TelaInterna&&window.TelaInterna.estaAtiva('exportar'))render();});
  window.SubtelaExportar={abrir:abrir};
})();
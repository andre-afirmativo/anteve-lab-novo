import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE_URL = (process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4173').replace(/\/+$/, '');
const PAGE_ROUTES = [
  'meu-mes','perspectiva','dashboard','entrada','saida','diarios','cartao','economia','aparencia',
  'recursos/contas','recursos/cartoes','recursos/diarios','recursos/economia','recursos/objetivos','recursos/desafios','recursos/cashback',
  'recursos/calculadora','recursos/porcentagem','recursos/juros-compostos','recursos/parcelas','recursos/metas',
  'recursos/resumo-mes','recursos/atividades','recursos/exportar','recursos/notas','recursos/lista-compras','recursos/lixeira'
];
const TITLES = {
  'recursos/contas':'Contas','recursos/cartoes':'Cartões','recursos/diarios':'Diários','recursos/economia':'Economia',
  'recursos/objetivos':'Objetivos','recursos/desafios':'Desafios','recursos/cashback':'Cashback',
  'recursos/calculadora':'Calculadora','recursos/porcentagem':'Porcentagem','recursos/juros-compostos':'Juros compostos',
  'recursos/parcelas':'Parcelas','recursos/metas':'Metas','recursos/resumo-mes':'Resumo do mês',
  'recursos/atividades':'Atividades','recursos/exportar':'Exportar informações','recursos/notas':'Notas',
  'recursos/lista-compras':'Lista de Compras','recursos/lixeira':'Lixeira'
};
let browser;
before(async()=>{browser=await chromium.launch({headless:true});});
after(async()=>{if(browser)await browser.close();});

async function abrirAplicativo(viewport={width:1365,height:900},hash='#/meu-mes'){
 const page=await browser.newPage({viewport}),runtimeErrors=[],expectedRoute=hash.replace(/^#\/?/,'')||'meu-mes';
 page.on('pageerror',error=>runtimeErrors.push(error.message));
 page.on('console',message=>{if(message.type()==='error'&&!message.text().toLowerCase().includes('favicon'))runtimeErrors.push('console: '+message.text());});
 await page.goto(BASE_URL+'/'+hash,{waitUntil:'domcontentloaded'});
 const debug=()=>page.evaluate(()=>({route:window.Navegacao?.paginaAtual(),hash:location.hash,registry:window.RegistroPaginas?.listar().map(r=>r.id),shell:!!document.querySelector('#app-header .cab'),menu:!!document.querySelector('body > .menu-raiz'),page:document.querySelector('#app-page')?.innerHTML?.slice(0,500)}));
 try{await page.waitForFunction(()=>Boolean(window.Navegacao&&window.RegistroPaginas),null,{timeout:5000});}
 catch{throw new Error('Scripts globais não inicializaram: '+JSON.stringify(await debug())+'; erros: '+runtimeErrors.join(' | '));}
 try{await page.waitForSelector('#app-header .cab',{timeout:5000});}
 catch{throw new Error('Cabeçalho global não montou: '+JSON.stringify(await debug())+'; erros: '+runtimeErrors.join(' | '));}
 try{await page.waitForSelector('#app-page h1',{timeout:5000});}
 catch{throw new Error('Página inicial não montou: '+JSON.stringify(await debug())+'; erros: '+runtimeErrors.join(' | '));}
 const initial=await page.evaluate(()=>({route:window.Navegacao?.paginaAtual(),hash:location.hash,title:document.querySelector('#app-page h1')?.textContent}));
 if(initial.route!==expectedRoute)throw new Error('Falha na rota inicial: '+JSON.stringify(initial)+'; esperado: '+expectedRoute+'; erros: '+runtimeErrors.join(' | '));
 await page.locator('body > .menu-raiz').waitFor({state:'attached'});
 await page.waitForSelector('#app-footer .app-footer');
 return{page,runtimeErrors};
}
async function aguardarRota(page,id){
 await page.waitForFunction(destino=>window.Navegacao?.paginaAtual()===destino,id,{timeout:15000});
}
async function verificarCssDaPagina(page,slug){
 const leaf=slug.startsWith('recursos/')?slug.split('/').pop():slug;
 const expected=slug.startsWith('recursos/')?'/paginas/recursos/'+leaf+'.css':'/paginas/'+leaf+'/'+leaf+'.css';
 await page.waitForFunction(path=>{
  const links=[...document.querySelectorAll('link[data-estilo-pagina="ativo"]')];
  return links.length===1&&Boolean(links[0].sheet)&&new URL(links[0].href).pathname.endsWith(path);
 },expected,{timeout:10000});
 assert.equal(await page.locator('link[data-estilo-pagina="ativo"]').count(),1);
}

test('Shell único, menu lateral e 18 telas independentes',async()=>{
 const {page,runtimeErrors}=await abrirAplicativo();
 try{
  const shell=await page.evaluate(()=>({
   header:document.querySelectorAll('#app-header .cab').length,
   page:document.querySelectorAll('#app-page').length,
   footer:document.querySelectorAll('#app-footer .app-footer').length,
   side:document.querySelectorAll('body > .menu-raiz').length,
   bottom:document.querySelectorAll('nav.mi').length,
   plus:document.querySelectorAll('.mi__mais').length
  }));
  assert.deepEqual(shell,{header:1,page:1,footer:1,side:1,bottom:0,plus:0});
  const shared=await page.evaluate(()=>['icon','button','money','progress','field','select','textarea','checkbox','range'].every(name=>typeof window.AnteveUI?.[name]==='function'));
  assert.equal(shared,true,'Biblioteca compartilhada de componentes incompleta');
  await page.locator('.cab [data-acao="menu"]').click();
  await page.locator('.menu-raiz--aberto').waitFor({state:'attached'});
  const groups=await page.locator('.menu__grupo').evaluateAll(items=>items.map(group=>({
   title:group.querySelector('.menu__grupo-titulo')?.textContent.trim(),
   items:[...group.querySelectorAll('.menu__item-texto')].map(item=>item.textContent.trim())
  })));
  assert.deepEqual(groups.slice(0,4),[
   {title:'Financeiro',items:['Contas','Cartões','Diários','Economia','Objetivos','Desafios','Cashback']},
   {title:'Ferramentas',items:['Calculadora','Porcentagem','Juros compostos','Parcelas','Metas']},
   {title:'Consultas',items:['Resumo do mês','Atividades','Exportar informações']},
   {title:'Organização',items:['Notas','Lista de Compras','Lixeira']}
  ]);
  assert.equal(await page.locator('.menu__item:has-text("ANTEVÊ Inteligente")').count(),0);
  await page.locator('.menu__item[data-menu-rota="recursos/cartoes"]').click();
  await aguardarRota(page,'recursos/cartoes');
  await verificarCssDaPagina(page,'recursos/cartoes');
  assert.equal((await page.locator('#app-page h1').textContent()).trim(),'Cartões');

  for(const slug of PAGE_ROUTES){
   await page.evaluate(destino=>window.Navegacao.navegar(destino),slug);
   await aguardarRota(page,slug);
   await page.locator('#app-page h1').waitFor({state:'visible'});
   await verificarCssDaPagina(page,slug);
   const structure=await page.evaluate(()=>({
    h1:document.querySelectorAll('#app-page h1').length,
    header:document.querySelectorAll('#app-header .cab').length,
    menu:document.querySelectorAll('body > .menu-raiz').length,
    bottom:document.querySelectorAll('nav.mi').length
   }));
   assert.deepEqual(structure,{h1:1,header:1,menu:1,bottom:0},'Estrutura incorreta em '+slug);
   if(TITLES[slug])assert.equal((await page.locator('#app-page h1').textContent()).trim(),TITLES[slug]);
   if(slug==='recursos/contas'){
    const contas=await page.locator('#app-page .ui-page--contas').evaluate(el=>({
     title:el.querySelector('h1')?.textContent.trim(),
     children:el.children.length,
     descendants:el.querySelectorAll('*').length
    }));
    assert.deepEqual(contas,{title:'Contas',children:1,descendants:1});
   }
  }
  assert.deepEqual(runtimeErrors,[]);
 }finally{await page.close();}
});

test('As 18 rotas de Recursos abrem diretamente e mantêm o módulo após atualização',async()=>{
 const resources=PAGE_ROUTES.filter(slug=>slug.startsWith('recursos/'));
 for(const slug of resources){
  const {page,runtimeErrors}=await abrirAplicativo({width:390,height:844},'#/'+slug);
  try{
   await verificarCssDaPagina(page,slug);
   assert.equal((await page.locator('#app-page h1').textContent()).trim(),TITLES[slug]);
   assert.deepEqual(runtimeErrors,[]);
   if(['recursos/cartoes','recursos/lixeira'].includes(slug)){
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(destino=>window.Navegacao?.paginaAtual()===destino,slug,{timeout:10000});
    await verificarCssDaPagina(page,slug);
    assert.equal((await page.locator('#app-page h1').textContent()).trim(),TITLES[slug]);
   }
  }finally{await page.close();}
 }
});

test('Controles principais das telas mantêm estados e cálculos locais',async()=>{
 const {page,runtimeErrors}=await abrirAplicativo();
 try{
  await page.evaluate(()=>window.Navegacao.navegar('recursos/cartoes'));await aguardarRota(page,'recursos/cartoes');
  await page.getByRole('button',{name:'Cadastrar cartão'}).click();
  await page.locator('.ui-sheet').click({position:{x:8,y:8}});
  await page.locator('[data-form="card"] input[name="name"]').fill('Cartão teste');
  await page.locator('[data-form="card"] input[name="issuer"]').fill('Banco teste');
  await page.locator('[data-form="card"] input[name="limit"]').fill('2500');
  await page.locator('[data-form="card"] input[name="closing"]').fill('10');
  await page.locator('[data-form="card"] input[name="due"]').fill('18');
  await page.locator('[data-form="card"] button[type="submit"]').click();
  await page.locator('.ui-card-account h2').filter({hasText:'Cartão teste'}).waitFor();
  const testCard=page.locator('.ui-card-account').filter({hasText:'Cartão teste'});
  await testCard.locator('details').filter({hasText:'Gerenciar cartão'}).locator('summary').click();
  await testCard.getByRole('button',{name:'Editar'}).click();
  await page.locator('[data-form="card"] input[name="issuer"]').fill('Banco teste editado');
  await page.locator('[data-form="card"] button[type="submit"]').click();
  await page.getByText('Banco teste editado',{exact:true}).waitFor();
  await testCard.locator('details').filter({hasText:'Gerenciar cartão'}).locator('summary').click();
  await testCard.getByRole('button',{name:'Registrar compra'}).click();
  await page.locator('.ui-sheet-backdrop').click({position:{x:4,y:4}});
  await page.locator('.ui-sheet-backdrop').waitFor({state:'detached'});
  await page.evaluate(()=>window.Navegacao.navegar('recursos/diarios'));await aguardarRota(page,'recursos/diarios');
  await page.getByRole('button',{name:'Adicionar Orçamento'}).click();
  await page.locator('[data-form="budget"] input[name="name"]').fill('Transporte');
  await page.locator('[data-form="budget"] input[name="amount"]').fill('350');
  await page.locator('[data-form="budget"] button[type="submit"]').click();
  await page.getByText('Transporte',{exact:true}).waitFor();
  const budget=page.locator('.ui-list li').filter({hasText:'Transporte'});
  await budget.getByRole('button',{name:'Editar orçamento'}).click();
  await page.locator('[data-form="budget"] input[name="amount"]').fill('400');
  await page.locator('[data-form="budget"] button[type="submit"]').click();
  await budget.getByText(/400,00/).waitFor();
  await page.evaluate(()=>window.Navegacao.navegar('recursos/calculadora'));await aguardarRota(page,'recursos/calculadora');
  for(const key of ['2','+','3','='])await page.locator('[data-key="'+key+'"]').click();
  assert.equal((await page.locator('.ui-calculator output').textContent()).trim(),'5');

  await page.evaluate(()=>window.Navegacao.navegar('recursos/porcentagem'));await aguardarRota(page,'recursos/porcentagem');
  await page.locator('[data-form] input[name="amount"]').fill('100');
  await page.locator('[data-form] input[name="rate"]').fill('15');
  await page.locator('[data-form] button[type="submit"]').click();
  await page.getByText(/R\$\s*15,00/).waitFor();

  await page.evaluate(()=>window.Navegacao.navegar('recursos/notas'));await aguardarRota(page,'recursos/notas');
  await page.getByRole('button',{name:'Nova nota'}).click();
  await page.locator('[data-form] input[name="title"]').fill('Nota de teste');
  await page.locator('[data-form] textarea[name="body"]').fill('Conteúdo local');
  await page.locator('[data-form] button[type="submit"]').click();
  await page.getByText('Nota de teste',{exact:true}).waitFor();
  const note=page.locator('.ui-note').filter({hasText:'Nota de teste'});
  await note.getByRole('button',{name:'Editar nota'}).click();
  await page.locator('[data-form] textarea[name="body"]').fill('Conteúdo atualizado');
  await page.locator('[data-form] button[type="submit"]').click();
  await note.getByText('Conteúdo atualizado',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Limpar todas as notas'}).click();
  await page.locator('[data-form="clear"] input[name="confirm"]').fill('LIMPAR');
  await page.locator('[data-form="clear"] button[type="submit"]').click();
  await page.getByText('Todas as notas foram excluídas da demonstração.').waitFor();
  await page.evaluate(()=>window.Navegacao.navegar('recursos/lista-compras'));await aguardarRota(page,'recursos/lista-compras');
  await page.locator('[data-form="item"] input[name="name"]').fill('Café');
  await page.locator('[data-form="item"] button[type="submit"]').click();
  await page.getByText('Café',{exact:true}).waitFor();
  const shoppingItem=page.locator('.ui-shopping-item').filter({hasText:'Café'});
  await shoppingItem.getByRole('button',{name:'Editar Café'}).click();
  await page.locator('[data-form="item"] input[name="name"]').fill('Café especial');
  await page.locator('[data-form="item"] button[type="submit"]').click();
  await page.getByText('Café especial',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Gerenciar lista'}).click();
  await page.locator('[data-manage-search]').fill('Arroz');
  await page.locator('[data-manage-search]').waitFor();
  await page.getByRole('button',{name:'Fechar'}).click();
  await page.getByRole('button',{name:'Gerenciar categorias'}).click();
  await page.locator('.ui-sheet').click({position:{x:8,y:8}});
  await page.locator('[data-form="category"] input[name="category"]').fill('Categoria teste');
  await page.locator('[data-form="category"] button[type="submit"]').click();
  await page.getByText('Categoria teste',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Editar Categoria teste'}).click();
  await page.locator('[data-form="category"] input[name="category"]').fill('Categoria atualizada');
  await page.locator('[data-form="category"] button[type="submit"]').click();
  await page.getByText('Categoria atualizada',{exact:true}).waitFor();
  assert.deepEqual(runtimeErrors,[]);
 }finally{await page.close();}
});

test('Fluxos locais de objetivos, desafios, economia, cashback, lixeira e exportação',async()=>{
 const {page,runtimeErrors}=await abrirAplicativo();
 try{
  await page.evaluate(()=>window.Navegacao.navegar('recursos/objetivos'));await aguardarRota(page,'recursos/objetivos');
  await page.getByRole('button',{name:'Criar objetivo'}).click();
  await page.locator('[data-form="objective"] input[name="name"]').fill('Objetivo teste');
  await page.locator('[data-form="objective"] input[name="start"]').fill('2026-12-12');
  await page.locator('[data-form="objective"] input[name="end"]').fill('2027-06-30');
  assert.equal(await page.locator('[data-form="objective"] input[name="name"]').inputValue(),'Objetivo teste');
  assert.equal(await page.locator('[data-form="objective"] input[name="start"]').inputValue(),'2026-12-12');
  assert.equal(await page.locator('[data-form="objective"] input[name="end"]').inputValue(),'2027-06-30');
  assert.equal(await page.locator('[data-form="objective"]').count(),1);
  await page.locator('[data-form="objective"] input[name="target"]').fill('1200');
  await page.locator('[data-form="objective"] button[type="submit"]').click();
  const objective=page.locator('.ui-entity').filter({hasText:'Objetivo teste'});
  await objective.getByRole('button',{name:'Avançar no objetivo'}).click();
  await page.locator('[data-form="advance"] input[name="amount"]').fill('100');
  await page.locator('[data-form="advance"] button[type="submit"]').click();
  await objective.getByText(/100,00/).waitFor();
  await objective.locator('details').filter({hasText:'Histórico de avanços'}).locator('summary').click();
  await objective.getByRole('button',{name:'Corrigir avanço'}).click();
  await page.locator('[data-form="correct"] input[name="amount"]').fill('120');
  await page.locator('[data-form="correct"] button[type="submit"]').click();
  await objective.getByText(/120,00/).waitFor();  await objective.locator('details').filter({hasText:'Minha jornada'}).locator('summary').click();
  await objective.getByRole('button',{name:'Adicionar etapa'}).click();
  await page.locator('[data-form="step"] input[name="label"]').fill('Etapa de teste');
  await page.locator('[data-form="step"] button[type="submit"]').click();
  await objective.getByText('Etapa de teste',{exact:true}).waitFor();
  await objective.locator('details').filter({hasText:'Gerenciar objetivo'}).locator('summary').click();
  await objective.getByRole('button',{name:'Editar objetivo'}).click();
  await page.locator('[data-form="objective"] input[name="name"]').fill('Objetivo teste atualizado');
  await page.locator('[data-form="objective"] button[type="submit"]').click();
  await page.getByText('Objetivo teste atualizado',{exact:true}).waitFor();
  await page.evaluate(()=>window.Navegacao.navegar('recursos/desafios'));await aguardarRota(page,'recursos/desafios');
  await page.getByRole('button',{name:'Criar desafio'}).click();
  await page.locator('[data-form="create"] input[name="name"]').fill('Desafio teste');
  await page.locator('[data-form="create"] input[name="target"]').fill('1200');
  await page.locator('[data-form="create"] input[name="start"]').fill('2026-12-12');
  await page.locator('[data-form="create"] input[name="end"]').fill('2027-01-12');
  await page.locator('[data-form="create"] input[name="count"]').fill('12');
  await page.locator('[data-form="create"] button[type="submit"]').click();
  const challenge=page.locator('.ui-entity').filter({hasText:'Desafio teste'});
  await challenge.locator('button[data-action^="slot:"]').first().click();
  await page.locator('[data-form="partial"] input[name="amount"]').fill('50');
  await page.locator('[data-form="partial"] button[type="submit"]').click();
  await challenge.getByText(/50,00/).waitFor();

  await page.evaluate(()=>window.Navegacao.navegar('recursos/economia'));await aguardarRota(page,'recursos/economia');
  await page.getByRole('button',{name:'Guardar'}).click();
  await page.locator('[data-form="deposit"] input[name="label"]').fill('Depósito teste');
  await page.locator('[data-form="deposit"] input[name="amount"]').fill('50');
  await page.locator('[data-form="deposit"] input[name="date"]').fill('2026-12-12');
  await page.locator('[data-form="deposit"] button[type="submit"]').click();
  await page.getByText(/Valor guardado na demonstração/).waitFor();
  await page.getByRole('button',{name:'Retirar'}).click();
  await page.locator('[data-form="withdraw"] input[name="label"]').fill('Retirada teste');
  await page.locator('[data-form="withdraw"] input[name="amount"]').fill('25');
  await page.locator('[data-form="withdraw"] input[name="date"]').fill('2026-12-12');
  await page.locator('[data-form="withdraw"] button[type="submit"]').click();
  await page.getByText(/Retirada registrada na demonstração/).waitFor();
  const withdrawals=page.locator('details').filter({hasText:'Retiradas de Economias'});
  await withdrawals.locator('summary').click();
  const testWithdrawal=withdrawals.locator('.ui-list li').filter({hasText:'Retirada teste'});
  await testWithdrawal.getByRole('button',{name:'Reverter retirada'}).click();
  await page.locator('.ui-sheet').getByText('Reverter retirada?').click();
  await page.getByRole('button',{name:'Reverter',exact:true}).click();
  await page.getByText(/Retirada revertida e removida do histórico/).waitFor();
  await page.evaluate(()=>window.Navegacao.navegar('recursos/cashback'));await aguardarRota(page,'recursos/cashback');
  await page.getByRole('button',{name:'Registrar'}).click();
  await page.locator('[data-form="register"] input[name="origin"]').fill('Loja teste');
  await page.locator('[data-form="register"] input[name="amount"]').fill('50');
  await page.locator('[data-form="register"] input[name="date"]').fill('2026-12-12');
  await page.locator('[data-form="register"] button[type="submit"]').click();
  await page.getByText('Loja teste',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Converter'}).click();
  await page.locator('[data-form="convert"] select[name="origin"]').selectOption({label:'Loja teste'});
  await page.locator('[data-form="convert"] input[name="amount"]').fill('5');
  await page.locator('[data-form="convert"] input[name="date"]').fill('2026-12-12');
  await page.locator('[data-form="convert"] button[type="submit"]').click();
  await page.getByRole('button',{name:'Confirmar conversão'}).click();
  await page.getByText(/Conversão registrada/).waitFor();
  const conversions=page.locator('details').filter({hasText:'Conversões em entrada'});
  await conversions.locator('summary').click();
  const testConversion=conversions.locator('.ui-list li').filter({hasText:'Loja teste'});
  await testConversion.getByRole('button',{name:'Reverter conversão'}).click();
  await page.locator('.ui-sheet').getByText('Reverter conversão?').click();
  await page.getByRole('button',{name:'Reverter',exact:true}).click();
  await testConversion.getByText(/Estornada/).waitFor();
  await page.evaluate(()=>window.Navegacao.navegar('recursos/lixeira'));await aguardarRota(page,'recursos/lixeira');
  await page.locator('[data-select="t1"]').check();
  await page.getByRole('button',{name:'Restaurar (1)'}).click();
  await page.locator('.ui-sheet').getByText(/Os itens selecionados sairão/).click();
  await page.getByRole('button',{name:'Restaurar',exact:true}).click();
  await page.getByText('Compra antiga',{exact:true}).waitFor({state:'detached'});

  await page.evaluate(()=>window.Navegacao.navegar('recursos/exportar'));await aguardarRota(page,'recursos/exportar');
  const downloadPromise=page.waitForEvent('download');
  await page.getByRole('button',{name:'Exportar agora'}).click();
  const download=await downloadPromise;
  assert.match(download.suggestedFilename(),/\.csv$/);
  assert.deepEqual(runtimeErrors,[]);
 }finally{await page.close();}
});

test('Telas permanecem responsivas e controles visíveis têm nome acessível',async()=>{
 const {page,runtimeErrors}=await abrirAplicativo({width:390,height:844});
 try{
  for(const width of [320,360,390,768]){
   await page.setViewportSize({width,height:844});
   for(const slug of PAGE_ROUTES){
    await page.evaluate(destino=>window.Navegacao.navegar(destino),slug);
    await aguardarRota(page,slug);
    const dimensions=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,document:document.documentElement.scrollWidth}));
    assert.ok(dimensions.document<=dimensions.viewport,'Rolagem horizontal em '+slug+' ('+width+'px)');
    const unnamed=await page.evaluate(()=>[...document.querySelectorAll('#app-page button,#app-page a,#app-page input,#app-page select,#app-page textarea')]
     .filter(el=>el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))
     .filter(el=>{
      const aria=el.getAttribute('aria-label')||el.getAttribute('aria-labelledby');
      const text=(el.textContent||el.value||el.getAttribute('title')||'').trim();
      const label=el.labels&&[...el.labels].some(item=>item.textContent.trim());
      return !aria&&!text&&!label;
     }).map(el=>el.tagName+' '+String(el.className||'')));
    assert.deepEqual(unnamed,[],'Controle sem nome acessível em '+slug);
   }
  }
  assert.deepEqual(runtimeErrors,[]);
 }finally{await page.close();}
});

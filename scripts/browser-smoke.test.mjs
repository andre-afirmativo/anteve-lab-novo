import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE_URL = (process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4173').replace(/\/+$/, '');
const PAGE_ROUTES = [
  ['meu-mes', 'Laboratório da Nova Ideia'],
  ['perspectiva', 'Perspectiva'],
  ['dashboard', 'Dashboard'],
  ['recursos', 'Recursos'],
  ['entrada', 'Entrada'],
  ['saida', 'Saída'],
  ['diarios', 'Diários'],
  ['cartao', 'Cartão'],
  ['economia', 'Economia']
];

let browser;

before(async () => {
  browser = await chromium.launch({ headless: true });
});

after(async () => {
  if (browser) await browser.close();
});

async function abrirAplicativo(viewport = { width: 1365, height: 900 }, hash = '#/meu-mes') {
  const page = await browser.newPage({ viewport });
  const runtimeErrors = [];
  page.on('pageerror', erro => runtimeErrors.push(erro.message));

  await page.goto(BASE_URL + '/' + hash, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(
    () => window.Navegacao?.paginaAtual() === 'meu-mes',
    null,
    { timeout: 15000 }
  );
  await page.waitForSelector('#app-header .cab');
  await page.waitForSelector('body > nav.mi');
  await page.locator('body > .menu-raiz').waitFor({ state: 'attached' });
  await page.waitForSelector('#app-footer .app-footer');

  return { page, runtimeErrors };
}

async function aguardarRota(page, id) {
  await page.waitForFunction(
    destino => window.Navegacao?.paginaAtual() === destino,
    id,
    { timeout: 15000 }
  );
}

async function verificarCssDaPagina(page, slug) {
  await page.waitForFunction(destino => {
    const links = [...document.querySelectorAll('link[data-estilo-pagina="ativo"]')];
    return links.length === 1
      && Boolean(links[0].sheet)
      && new URL(links[0].href).pathname.endsWith('/paginas/' + destino + '/' + destino + '.css');
  }, slug, { timeout: 10000 });

  const quantidade = await page.locator('link[data-estilo-pagina="ativo"]').count();
  assert.equal(quantidade, 1, 'Deve existir apenas um CSS ativo para ' + slug + '.');

  const href = await page.locator('link[data-estilo-pagina="ativo"]').evaluate(link => link.href);
  assert.ok(new URL(href).pathname.endsWith('/paginas/' + slug + '/' + slug + '.css'));
}

test('Shell permanece único e as nove páginas abrem com seus próprios módulos e CSS', async () => {
  const { page, runtimeErrors } = await abrirAplicativo();

  try {
    const centros = await page.evaluate(() => {
      const ids = ['meu-mes', 'perspectiva', 'mais', 'dashboard', 'recursos'];
      return ids.map(id => {
        const elemento = id === 'mais'
          ? document.querySelector('.mi__mais')
          : document.querySelector('.mi__item[data-mi="' + id + '"]');
        const caixa = elemento.getBoundingClientRect();
        return caixa.left + caixa.width / 2;
      });
    });
    assert.deepEqual([...centros].sort((a, b) => a - b), centros,
      'A ordem visual do menu deve ser Meu Mês, Perspectiva, +, Dashboard e Recursos.');

    await page.evaluate(() => {
      window.__shellOriginal = {
        header: document.querySelector('#app-header .cab'),
        page: document.querySelector('#app-page'),
        footer: document.querySelector('#app-footer .app-footer'),
        bottom: document.querySelector('body > nav.mi'),
        side: document.querySelector('body > .menu-raiz')
      };
    });

    for (const [slug, titulo] of PAGE_ROUTES) {
      await page.evaluate(destino => window.Navegacao.navegar(destino), slug);
      await aguardarRota(page, slug);
      await page.locator('#app-page h1').waitFor({ state: 'visible' });

      const tituloAtual = (await page.locator('#app-page h1').first().textContent()).trim();
      assert.equal(tituloAtual, titulo, 'Título incorreto na rota ' + slug + '.');
      await verificarCssDaPagina(page, slug);

      const shellPreservado = await page.evaluate(() => {
        const original = window.__shellOriginal;
        return original.header === document.querySelector('#app-header .cab')
          && original.page === document.querySelector('#app-page')
          && original.footer === document.querySelector('#app-footer .app-footer')
          && original.bottom === document.querySelector('body > nav.mi')
          && original.side === document.querySelector('body > .menu-raiz');
      });
      assert.equal(shellPreservado, true, 'O Shell foi recriado ao abrir ' + slug + '.');
    }

    assert.deepEqual(runtimeErrors, [], 'Não deve haver exceções JavaScript durante a navegação.');
  } finally {
    await page.close();
  }
});

test('Menu inferior, botão + e menu lateral executam as ações previstas', async () => {
  const { page, runtimeErrors } = await abrirAplicativo();

  try {
    await page.locator('.cab [data-acao="menu"]').click();
    await page.locator('.menu-raiz--aberto').waitFor({ state: 'attached' });
    await page.locator('.menu__fechar').click();
    await page.waitForFunction(() => !document.querySelector('.menu-raiz--aberto'));

    await page.locator('.mi__mais').click();
    await page.locator('.fl-raiz--aberta .fl[role="dialog"]').waitFor({ state: 'visible' });
    await page.waitForFunction(
      () => document.querySelector('.mi__mais')?.getAttribute('aria-expanded') === 'true'
    );

    const opcoes = await page.locator('.fl-raiz--aberta [data-fl-tipo]').evaluateAll(
      elementos => elementos.map(elemento => elemento.dataset.flTipo)
    );
    assert.deepEqual(opcoes, ['entrada', 'saida', 'diarios', 'cartao', 'economia']);

    await page.locator('.fl-raiz--aberta [data-fl-tipo="cartao"]').click();
    await aguardarRota(page, 'cartao');
    await page.locator('#app-page h1').waitFor({ state: 'visible' });
    assert.equal((await page.locator('#app-page h1').textContent()).trim(), 'Cartão');
    await page.waitForFunction(() => !document.querySelector('.fl-raiz--aberta'));
    await verificarCssDaPagina(page, 'cartao');

    assert.deepEqual(runtimeErrors, [], 'Menus e ações não devem gerar exceções JavaScript.');
  } finally {
    await page.close();
  }
});

test('Histórico voltar/avançar e rota inexistente têm comportamento controlado', async () => {
  const { page } = await abrirAplicativo();

  try {
    await page.locator('.mi__item[data-mi="perspectiva"]').click();
    await aguardarRota(page, 'perspectiva');

    await page.goBack();
    await aguardarRota(page, 'meu-mes');
    assert.equal((await page.locator('#app-page h1').textContent()).trim(), 'Laboratório da Nova Ideia');

    await page.goForward();
    await aguardarRota(page, 'perspectiva');
    assert.equal((await page.locator('#app-page h1').textContent()).trim(), 'Perspectiva');

    await page.goto(BASE_URL + '/#/rota-que-nao-existe', { waitUntil: 'domcontentloaded' });
    await page.locator('.pagina--erro h1').waitFor({ state: 'visible' });
    assert.match(await page.locator('.pagina--erro h1').textContent(), /Página não encontrada/);
    assert.equal(await page.locator('.mi__item--ativo').count(), 0);

    await page.locator('[data-navegacao-voltar]').click();
    await aguardarRota(page, 'meu-mes');
    assert.equal((await page.locator('#app-page h1').textContent()).trim(), 'Laboratório da Nova Ideia');
  } finally {
    await page.close();
  }
});

test('Registro de Recursos, desmontagem e navegação rápida não deixam página antiga sobrescrever a atual', async () => {
  const { page, runtimeErrors } = await abrirAplicativo();

  try {
    await page.evaluate(() => {
      const registrarPagina = window.RegistroPaginas['registrar'].bind(window.RegistroPaginas);
      window.__smokeCleanupCount = 0;
      registrarPagina({
        id: 'recursos/browser-smoke',
        titulo: 'Página temporária de teste',
        descricao: 'Registro usado somente pela validação automatizada.',
        css: null,
        carregar: async () => ({
          montar({ container }) {
            const secao = document.createElement('section');
            const titulo = document.createElement('h1');
            titulo.textContent = 'Página temporária de teste';
            secao.appendChild(titulo);
            container.replaceChildren(secao);
            return () => { window.__smokeCleanupCount += 1; };
          }
        })
      });
      window.Navegacao.navegar('recursos');
    });

    await aguardarRota(page, 'recursos');

    const recursosFixos = await page.locator('.recursos__secao').evaluateAll(secoes =>
      secoes.map(secao => ({
        titulo: secao.querySelector('.recursos__titulo-secao')?.textContent.trim(),
        links: [...secao.querySelectorAll('a.pagina__recurso-link')].map(link => ({
          href: link.getAttribute('href'),
          titulo: link.textContent.trim()
        }))
      }))
    );
    const financeiro = recursosFixos.find(secao => secao.titulo === 'Financeiro');
    assert.deepEqual(financeiro?.links.map(link => link.href), [
      '#/entrada', '#/saida', '#/diarios', '#/cartao', '#/economia'
    ], 'Os cinco módulos fixos devem aparecer em Financeiro com suas rotas reais.');
    assert.equal(await page.locator('.recursos__secao a.pagina__recurso-link').count(), 5,
      'Somente os módulos fixos existentes devem aparecer antes dos registros dinâmicos.');

    const linkRecurso = page.locator('a.pagina__recurso-link[href="#/recursos/browser-smoke"]');
    await linkRecurso.waitFor({ state: 'visible' });
    await linkRecurso.click();
    await aguardarRota(page, 'recursos/browser-smoke');
    assert.equal((await page.locator('#app-page h1').textContent()).trim(), 'Página temporária de teste');
    assert.equal(await page.locator('link[data-estilo-pagina="ativo"]').count(), 0,
      'Uma rota sem CSS próprio não deve manter o CSS da página anterior.');

    await page.evaluate(() => window.Navegacao.navegar('meu-mes'));
    await aguardarRota(page, 'meu-mes');
    await page.waitForFunction(() => window.__smokeCleanupCount === 1);
    await verificarCssDaPagina(page, 'meu-mes');

    await page.evaluate(() => {
      const registrarPagina = window.RegistroPaginas['registrar'].bind(window.RegistroPaginas);
      window.__slowRouteMounts = 0;
      registrarPagina({
        id: 'recursos/lenta-smoke',
        titulo: 'Rota lenta de teste',
        css: null,
        carregar: () => new Promise(resolve => {
          window.__slowRouteStarted = true;
          setTimeout(() => resolve({
            montar({ container }) {
              window.__slowRouteMounts += 1;
              container.innerHTML = '<section><h1>Rota lenta</h1></section>';
            }
          }), 450);
        })
      });
      registrarPagina({
        id: 'recursos/rapida-smoke',
        titulo: 'Rota rápida de teste',
        css: null,
        carregar: async () => ({
          montar({ container }) {
            container.innerHTML = '<section><h1>Rota rápida</h1></section>';
          }
        })
      });

      window.Navegacao.navegar('recursos/lenta-smoke');
      setTimeout(() => window.Navegacao.navegar('recursos/rapida-smoke'), 60);
    });

    await page.waitForFunction(() => window.__slowRouteStarted === true);
    await aguardarRota(page, 'recursos/rapida-smoke');
    await page.waitForTimeout(550);

    assert.equal((await page.locator('#app-page h1').textContent()).trim(), 'Rota rápida');
    assert.equal(await page.evaluate(() => window.__slowRouteMounts), 0,
      'Uma importação antiga não deve montar depois que outra rota mais recente venceu.');
    assert.deepEqual(runtimeErrors, [], 'Registros e trocas rápidas não devem gerar exceções JavaScript.');
  } finally {
    await page.close();
  }
});

test('Shell, calendário e páginas permanecem dentro da largura em vários viewports', async () => {
  const { page } = await abrirAplicativo({ width: 390, height: 844 });

  try {
    for (const largura of [320, 360, 390, 768]) {
      await page.setViewportSize({ width: largura, height: 844 });
      for (const [slug] of PAGE_ROUTES) {
        await page.evaluate(destino => window.Navegacao.navegar(destino), slug);
        await aguardarRota(page, slug);
        const dimensoes = await page.evaluate(() => ({
          larguraJanela: document.documentElement.clientWidth,
          larguraDocumento: document.documentElement.scrollWidth,
          menu: document.querySelector('.mi').getBoundingClientRect().width,
          cabecalhoDireita: document.querySelector('.cab').getBoundingClientRect().right
        }));
        assert.ok(dimensoes.larguraDocumento <= dimensoes.larguraJanela,
          'A rota ' + slug + ' criou rolagem horizontal em viewport de ' + largura + 'px.');
        assert.ok(dimensoes.menu <= dimensoes.larguraJanela + 1);
        assert.ok(dimensoes.cabecalhoDireita <= dimensoes.larguraJanela + 1);
      }

      await page.locator('.cab__mes-btn').click();
      await page.locator('.cab__seletor--aberto .cal').waitFor({ state: 'visible' });
      const calendario = await page.locator('.cal').evaluate(el => {
        const rect = el.getBoundingClientRect();
        return { left: rect.left, right: rect.right };
      });
      assert.ok(calendario.left >= -1 && calendario.right <= largura + 1,
        'O calendário excedeu a largura de ' + largura + 'px.');
      await page.locator('.cab__mes-btn').click();
      await page.waitForFunction(() => document.querySelector('.cab__mes-btn')?.getAttribute('aria-expanded') === 'false');
    }
  } finally {
    await page.close();
  }
});

test('Controles visíveis possuem nomes acessíveis e a página mantém landmarks principais', async () => {
  const { page } = await abrirAplicativo();

  try {
    for (const [slug] of PAGE_ROUTES) {
      await page.evaluate(destino => window.Navegacao.navegar(destino), slug);
      await aguardarRota(page, slug);

      const estrutura = await page.evaluate(() => {
        const controlesSemNome = [...document.querySelectorAll('button, a, input, select, textarea')]
          .filter(elemento => elemento.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }))
          .filter(elemento => {
            const aria = elemento.getAttribute('aria-label') || elemento.getAttribute('aria-labelledby');
            const texto = (elemento.textContent || elemento.value || elemento.getAttribute('title') || '').trim();
            return !aria && !texto;
          })
          .map(elemento => ({
            tag: elemento.tagName.toLowerCase(),
            classe: String(elemento.className || ''),
            tipo: elemento.getAttribute('type') || ''
          }));

        return {
          main: document.querySelectorAll('main#app-page').length,
          h1: document.querySelectorAll('#app-page h1').length,
          cabecalho: document.querySelectorAll('#app-header header.cab').length,
          navegacaoInferior: document.querySelectorAll('nav.mi[aria-label="Menu inferior"]').length,
          controlesSemNome
        };
      });

      assert.equal(estrutura.main, 1, 'Deve haver um único landmark main na rota ' + slug + '.');
      assert.equal(estrutura.h1, 1, 'Cada página deve ter exatamente um título principal: ' + slug + '.');
      assert.equal(estrutura.cabecalho, 1);
      assert.equal(estrutura.navegacaoInferior, 1);
      assert.deepEqual(estrutura.controlesSemNome, [],
        'Há controles visíveis sem nome acessível na rota ' + slug + '.');
    }
  } finally {
    await page.close();
  }
});


test('Calendário global alterna Dia, Mês e Ano e publica o período escolhido', async () => {
  const { page, runtimeErrors } = await abrirAplicativo();

  try {
    await page.evaluate(() => {
      window.__periodChanges = [];
      document.addEventListener('periodo-alterado', evento => {
        window.__periodChanges.push({
          data: evento.detail.data.toISOString(),
          modo: evento.detail.modo
        });
      });
    });

    const botaoPeriodo = page.locator('.cab__mes-btn');
    await botaoPeriodo.click();
    await page.locator('.cab__seletor--aberto .cal').waitFor({ state: 'visible' });
    assert.equal(await botaoPeriodo.getAttribute('aria-expanded'), 'true');

    await page.locator('.cal [data-modo="dia"]').click();
    await page.locator('.cal [data-modo="dia"].cal__modo--ativo').waitFor({ state: 'visible' });
    await page.locator('.cal [data-v="15"]').click();

    const diaSelecionado = await page.locator('.cab__mes-nome').textContent();
    assert.match(diaSelecionado, /^15 de /);
    assert.equal(await botaoPeriodo.getAttribute('aria-expanded'), 'false');

    let eventos = await page.evaluate(() => window.__periodChanges);
    assert.equal(eventos.at(-1).modo, 'dia');
    assert.equal(new Date(eventos.at(-1).data).getDate(), 15);

    await botaoPeriodo.click();
    await page.locator('.cab__seletor--aberto .cal').waitFor({ state: 'visible' });
    await page.locator('.cal [data-modo="mes"]').click();
    await page.locator('.cal [data-modo="mes"].cal__modo--ativo').waitFor({ state: 'visible' });
    await page.locator('.cal [data-v="2"]').click();

    assert.equal((await page.locator('.cab__mes-nome').textContent()).trim(), 'Março');
    eventos = await page.evaluate(() => window.__periodChanges);
    assert.equal(eventos.at(-1).modo, 'mes');
    assert.equal(new Date(eventos.at(-1).data).getMonth(), 2);
    assert.equal(new Date(eventos.at(-1).data).getDate(), 1);

    await botaoPeriodo.click();
    await page.locator('.cab__seletor--aberto .cal').waitFor({ state: 'visible' });
    await page.locator('.cal [data-modo="ano"]').click();
    await page.locator('.cal [data-modo="ano"].cal__modo--ativo').waitFor({ state: 'visible' });

    const anoAtual = await page.evaluate(() => new Date().getFullYear());
    await page.locator('.cal [data-v="' + (anoAtual + 1) + '"]').click();

    assert.equal((await page.locator('.cab__mes-nome').textContent()).trim(), String(anoAtual + 1));
    eventos = await page.evaluate(() => window.__periodChanges);
    assert.equal(eventos.at(-1).modo, 'ano');
    assert.equal(new Date(eventos.at(-1).data).getFullYear(), anoAtual + 1);
    assert.equal(new Date(eventos.at(-1).data).getMonth(), 0);

    assert.deepEqual(runtimeErrors, [], 'O calendário não deve gerar exceções JavaScript.');
  } finally {
    await page.close();
  }
});

test('Inicializar o Shell repetidamente não duplica componentes ou ouvintes visuais', async () => {
  const { page, runtimeErrors } = await abrirAplicativo();

  try {
    await page.evaluate(() => {
      window.renderAppShell();
      window.renderAppShell();
      window.Navegacao.iniciar();
      window.MenuInferior.iniciar();
      window.MenuLateral.iniciar();
    });

    const contagens = await page.evaluate(() => ({
      cabecalho: document.querySelectorAll('#app-header .cab').length,
      pagina: document.querySelectorAll('#app-page').length,
      rodape: document.querySelectorAll('#app-footer .app-footer').length,
      menuInferior: document.querySelectorAll('body > nav.mi').length,
      menuLateral: document.querySelectorAll('body > .menu-raiz').length,
      folhaLancamentos: document.querySelectorAll('body > .fl-raiz').length
    }));

    assert.deepEqual(contagens, {
      cabecalho: 1,
      pagina: 1,
      rodape: 1,
      menuInferior: 1,
      menuLateral: 1,
      folhaLancamentos: 0
    });

    await page.locator('.mi__mais').click();
    await page.locator('.fl-raiz--aberta').waitFor({ state: 'attached' });
    assert.equal(await page.locator('body > .fl-raiz').count(), 1,
      'Interações após inicialização repetida não devem criar folhas duplicadas.');

    assert.deepEqual(runtimeErrors, [], 'Inicializações idempotentes não devem gerar exceções.');
  } finally {
    await page.close();
  }
});

test('Escape fecha calendário, menu lateral e folha de lançamentos', async () => {
  const { page, runtimeErrors } = await abrirAplicativo();

  try {
    const calendario = page.locator('.cab__mes-btn');
    await calendario.click();
    await page.locator('.cab__seletor--aberto .cal').waitFor({ state: 'visible' });
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelector('.cab__mes-btn')?.getAttribute('aria-expanded') === 'false');
    assert.equal(await page.locator('.cab__seletor--aberto').count(), 0);

    await page.locator('.cab [data-acao="menu"]').click();
    await page.waitForFunction(() => document.querySelector('.menu-raiz')?.classList.contains('menu-raiz--aberto'));
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('.menu-raiz')?.classList.contains('menu-raiz--aberto'));

    await page.locator('.mi__mais').click();
    await page.locator('.fl-raiz--aberta').waitFor({ state: 'attached' });
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('.fl-raiz--aberta'));
    await page.waitForFunction(() => document.querySelector('.mi__mais')?.getAttribute('aria-expanded') === 'false');

    assert.deepEqual(runtimeErrors, [], 'O Escape não deve gerar exceções JavaScript.');
  } finally {
    await page.close();
  }
});


test('Recursos agrupa os módulos registrados, atualiza dinamicamente e desmonta seus listeners', async () => {
  const { page, runtimeErrors } = await abrirAplicativo();

  try {
    await page.evaluate(() => window.Navegacao.navegar('recursos'));
    await aguardarRota(page, 'recursos');

    const secoes = await page.locator('#app-page .recursos__titulo-secao').allTextContents();
    assert.deepEqual(secoes, ['Financeiro', 'Consultas', 'Ferramentas', 'Organização']);

    await page.evaluate(() => {
      const idContas = ['recursos', 'contas'].join('/');
      const idExtra = ['recursos', 'recurso-extra-smoke'].join('/');
      window.RegistroPaginas.registrar({
        id: idContas,
        titulo: 'Contas cadastradas',
        carregar: async () => ({ montar({ container }) {
          container.innerHTML = '<section><h1>Contas cadastradas</h1></section>';
        } })
      });
      window.RegistroPaginas.registrar({
        id: idExtra,
        titulo: 'Recurso extra de teste',
        carregar: async () => ({ montar({ container }) {
          container.innerHTML = '<section><h1>Recurso extra de teste</h1></section>';
        } })
      });
    });

    const financeiro = page.locator('#app-page .recursos__secao').filter({ hasText: 'Financeiro' });
    await financeiro.locator('a[data-recurso-id="recursos/contas"]').waitFor({ state: 'visible' });
    const outros = page.locator('#app-page .recursos__secao').filter({ hasText: 'Outros recursos' });
    await outros.locator('a[data-recurso-id="recursos/recurso-extra-smoke"]').waitFor({ state: 'visible' });

    await page.locator('a[data-recurso-id="recursos/contas"]').click();
    await aguardarRota(page, 'recursos/contas');
    assert.equal((await page.locator('#app-page h1').textContent()).trim(), 'Contas cadastradas');

    await page.evaluate(() => window.Navegacao.navegar('recursos'));
    await aguardarRota(page, 'recursos');
    await page.evaluate(() => {
      window.__listarChamadas = 0;
      window.__listarOriginal = window.RegistroPaginas.listarRecursos;
      window.RegistroPaginas.listarRecursos = () => {
        window.__listarChamadas += 1;
        return [
          { id: 'recursos/recurso-extra-smoke', titulo: 'Recurso extra de teste' },
          { id: 'recursos/recurso-extra-smoke', titulo: 'Duplicado' },
          { id: 'recursos/contas', titulo: 'Contas cadastradas' },
          { id: 'recursos/sem-titulo', titulo: ' ' },
          null,
          { id: 'rota-invalida', titulo: 'Rota inválida' }
        ];
      };
      document.dispatchEvent(new CustomEvent('registro-paginas-atualizado'));
    });

    await page.waitForFunction(() =>
      document.querySelectorAll('#app-page a[data-recurso-id="recursos/recurso-extra-smoke"]').length === 1
    );
    assert.equal(await page.locator('#app-page a[data-recurso-id="recursos/recurso-extra-smoke"]').count(), 1);
    assert.equal(await page.locator('#app-page a[data-recurso-id="rota-invalida"]').count(), 0);

    await page.evaluate(() => window.Navegacao.navegar('meu-mes'));
    await aguardarRota(page, 'meu-mes');
    const chamadasAposDesmontar = await page.evaluate(() => window.__listarChamadas);
    await page.evaluate(() => document.dispatchEvent(new CustomEvent('registro-paginas-atualizado')));
    assert.equal(await page.evaluate(() => window.__listarChamadas), chamadasAposDesmontar,
      'A tela desmontada não deve manter listener ativo.');

    await page.evaluate(() => window.Navegacao.navegar('recursos'));
    await aguardarRota(page, 'recursos');
    await page.evaluate(() => {
      window.RegistroPaginas.listarRecursos = () => [];
      document.dispatchEvent(new CustomEvent('registro-paginas-atualizado'));
    });
    assert.equal(await page.locator('#app-page .recursos__titulo-secao').count(), 4);
    assert.equal(await page.locator('#app-page .recursos__vazio').count(), 4);
    await page.evaluate(() => {
      window.RegistroPaginas.listarRecursos = window.__listarOriginal;
    });

    assert.deepEqual(runtimeErrors, [], 'A tela Recursos não deve gerar exceções JavaScript.');
  } finally {
    await page.close();
  }
});

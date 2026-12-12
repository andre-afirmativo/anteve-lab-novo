import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE_URL = (process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4173').replace(/\/+$/, '');
const PAGE_ROUTES = [
  'meu-mes', 'perspectiva', 'dashboard', 'recursos', 'entrada',
  'saida', 'diarios', 'cartao', 'economia', 'aparencia'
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
  const rotaInicial = String(hash || '#/meu-mes').replace(/^#\/?/, '').replace(/\/+$/, '') || 'meu-mes';
  await page.waitForFunction(
    destino => window.Navegacao?.paginaAtual() === destino,
    rotaInicial,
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

test('Shell permanece único e as dez páginas abrem com seus próprios módulos e CSS', async () => {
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

    for (const slug of PAGE_ROUTES) {
      await page.evaluate(destino => window.Navegacao.navegar(destino), slug);
      await aguardarRota(page, slug);
      await page.locator('#app-page h1').waitFor({ state: 'visible' });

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

    await page.goForward();
    await aguardarRota(page, 'perspectiva');

    await page.goto(BASE_URL + '/#/rota-que-nao-existe', { waitUntil: 'domcontentloaded' });
    await page.locator('.pagina--erro h1').waitFor({ state: 'visible' });
    assert.equal(await page.locator('.mi__item--ativo').count(), 0);

    await page.locator('[data-navegacao-voltar]').click();
    await aguardarRota(page, 'meu-mes');
    assert.equal((await page.locator('#app-page h1').textContent()).trim(), 'Meu Mês');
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
    });

    await page.evaluate(() => window.Navegacao.navegar('recursos/browser-smoke'));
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
      for (const slug of PAGE_ROUTES) {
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
    for (const slug of PAGE_ROUTES) {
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
      assert.equal(estrutura.h1, 1, 'Cada página deve ter exatamente um elemento de título principal: ' + slug + '.');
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


test('Recursos mantém somente a página e o título, sem conteúdo interno', async () => {
  const { page, runtimeErrors } = await abrirAplicativo();

  try {
    await page.evaluate(() => window.Navegacao.navegar('recursos'));
    await aguardarRota(page, 'recursos');

    const apiRegistro = await page.evaluate(() => ({
      listar: typeof window.RegistroPaginas.listar,
      listarRecursos: typeof window.RegistroPaginas.listarRecursos
    }));
    assert.equal(apiRegistro.listar, 'function', 'O registro geral de páginas deve permanecer extensível.');
    assert.equal(apiRegistro.listarRecursos, 'undefined', 'A listagem dinâmica antiga de Recursos continua removida.');

    const estrutura = await page.locator('#app-page .pagina--recursos').evaluate(pagina => ({
      children: [...pagina.children].map(elemento => elemento.className),
      title: pagina.querySelector('h1')?.textContent.trim(),
      text: pagina.textContent.trim(),
      descendants: pagina.querySelectorAll('*').length
    }));
    assert.deepEqual(estrutura, {
      children: ['pagina__cabecalho'],
      title: 'Recursos',
      text: 'Recursos',
      descendants: 2
    }, 'A página deve manter apenas o cabeçalho e o título.');

    assert.equal(
      await page.locator('#app-page .recursos__secao, #app-page .recursos__item, #app-page .pagina__lista-recursos').count(),
      0,
      'Nenhum grupo, item ou lista deve ser montado.'
    );

    await page.evaluate(() => document.dispatchEvent(new CustomEvent('registro-paginas-atualizado')));
    assert.equal(
      (await page.locator('#app-page .pagina--recursos').textContent()).trim(),
      'Recursos',
      'Atualizações do registro não devem inserir conteúdo na página vazia.'
    );

    assert.deepEqual(runtimeErrors, [], 'A tela Recursos não deve gerar exceções JavaScript.');
  } finally {
    await page.close();
  }
});;



test('Aparência abre pelo menu e aplica as preferências visuais localmente', async () => {
  const { page, runtimeErrors } = await abrirAplicativo();

  try {
    await page.locator('.cab [data-acao="menu"]').click();
    await page.locator('.menu-raiz--aberto').waitFor({ state: 'attached' });
    await page.locator('.menu__item[data-menu-item="aparencia"]').click();
    await aguardarRota(page, 'aparencia');

    assert.equal((await page.locator('#app-page h1').textContent()).trim(), 'Aparência');
    assert.equal(await page.locator('[data-theme-option]').count(), 4);
    await verificarCssDaPagina(page, 'aparencia');

    await page.locator('[data-theme-option="dark"]').click();
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
    assert.equal(await page.evaluate(() => localStorage.getItem('anteve-lab-theme')), 'dark');

    await page.reload({ waitUntil: 'domcontentloaded' });
    await aguardarRota(page, 'aparencia');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark',
      'A preferência de tema deve sobreviver ao recarregamento.');

    await page.locator('[data-theme-option="system"]').click();
    assert.equal(await page.evaluate(() => localStorage.getItem('anteve-lab-theme')), 'system');
    assert.ok(['light', 'dark'].includes(await page.evaluate(() => document.documentElement.dataset.theme)));

    await page.locator('[data-open-select="accent"]').click();
    await page.locator('[data-select-dialog="accent"]').waitFor({ state: 'visible' });
    await page.locator('[data-select-dialog="accent"] [data-select-option="purple"]').click();
    assert.equal(await page.evaluate(() => document.documentElement.dataset.accent), 'purple');

    await page.locator('[data-open-select="icons"]').click();
    await page.locator('[data-select-dialog="icons"] [data-select-option="bold"]').click();
    assert.equal(await page.evaluate(() => document.documentElement.dataset.v12Icons), 'bold');

    await page.locator('[data-open-select="indicators"]').click();
    await page.locator('[data-select-dialog="indicators"] [data-select-option="compact"]').click();
    assert.equal(await page.locator('.anteve-visual-preview-grid').getAttribute('data-preview-indicators'), 'compact');

    await page.locator('[data-open-select="customIcons"]').click();
    await page.locator('[data-select-dialog="customIcons"] [data-select-option="hide"]').click();
    assert.equal(await page.locator('[data-custom-symbol]').first().evaluate(el => getComputedStyle(el).display), 'none');

    const motion = page.locator('[data-motion-toggle]');
    assert.equal(await motion.isChecked(), true);
    await motion.uncheck();
    assert.equal(await page.evaluate(() => document.documentElement.dataset.motion), 'off');
    assert.equal(await page.evaluate(() => localStorage.getItem('anteve-lab-motion')), 'off');

    await page.locator('[data-restore-defaults]').click();
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'original');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.accent || null), null);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.motion || null), null);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.v12Icons || null), null);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.v12Indicators || null), null);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.v12Symbols || null), null);
    assert.equal(await motion.isChecked(), true);
    assert.equal((await page.locator('.anteve-status-notice').textContent()).trim(), 'Padrão visual restaurado.');

    assert.deepEqual(runtimeErrors, [], 'A tela Aparência não deve gerar exceções JavaScript.');
  } finally {
    await page.close();
  }
});

test('Menu lateral reproduz a hierarquia da V2 sem conectar páginas ainda inexistentes', async () => {
  const { page, runtimeErrors } = await abrirAplicativo();

  try {
    await page.locator('.cab [data-acao="menu"]').click();
    await page.locator('.menu-raiz--aberto').waitFor({ state: 'attached' });

    const estrutura = await page.locator('.menu__grupo').evaluateAll(grupos =>
      grupos.map(grupo => ({
        titulo: grupo.querySelector('.menu__grupo-titulo')?.textContent.trim(),
        itens: [...grupo.querySelectorAll('.menu__item')].map(item =>
          item.querySelector('.menu__item-texto')?.textContent.trim()
        )
      }))
    );

    assert.deepEqual(estrutura, [
      {
        titulo: 'Personalização',
        itens: ['Aparência', 'Período do resumo', 'Notificações']
      },
      {
        titulo: 'Organização',
        itens: ['Notas']
      },
      {
        titulo: 'Segurança',
        itens: ['Privacidade', 'Bloqueio', 'Meus aparelhos', 'Cópias de segurança']
      },
      {
        titulo: 'Suporte',
        itens: ['Versão', 'Ajuda', 'Enviar sugestões']
      }
    ]);

    const cabecalhoPerfil = await page.locator('.menu__perfil-info').evaluate(elemento => ({
      texto: elemento.textContent.replace(/\s+/g, ' ').trim(),
      avatar: Boolean(elemento.querySelector('.menu__avatar svg')),
      dia: elemento.querySelector('.menu__dia')?.textContent.trim(),
      data: elemento.querySelector('.menu__data')?.textContent.trim()
    }));

    assert.match(cabecalhoPerfil.texto, /^(Bom dia|Boa tarde|Boa noite), Usuário Lab!/);
    assert.equal(cabecalhoPerfil.avatar, true);
    assert.ok(cabecalhoPerfil.dia);
    assert.match(cabecalhoPerfil.data, /^\d{2}\/\d{2}\/\d{4}$/);

    const sair = await page.locator('.menu__sair').textContent();
    assert.match(sair, /Sair/);
    assert.match(sair, /usuario@anteve\.lab/);

    const rotaInicial = await page.evaluate(() => window.Navegacao.paginaAtual());

    await page.locator('.menu__perfil-info').click();
    await page.waitForFunction(() =>
      !document.querySelector('.menu-raiz')?.classList.contains('menu-raiz--aberto')
    );
    await page.waitForFunction(() =>
      document.querySelector('.cab__toast')?.classList.contains('cab__toast--visivel')
    );
    assert.match((await page.locator('.cab__toast').textContent()).trim(), /^Perfil — em breve$/);
    assert.equal(await page.evaluate(() => window.Navegacao.paginaAtual()), rotaInicial,
      'O cabeçalho de perfil deve permanecer como ação provisória até a tela ser reproduzida.');

    await page.locator('.cab [data-acao="menu"]').click();
    await page.locator('.menu-raiz--aberto').waitFor({ state: 'attached' });
    await page.locator('.menu__item[data-menu-item="periodo-resumo"]').click();
    await page.waitForFunction(() =>
      !document.querySelector('.menu-raiz')?.classList.contains('menu-raiz--aberto')
    );
    await page.waitForFunction(() =>
      document.querySelector('.cab__toast')?.classList.contains('cab__toast--visivel')
    );
    assert.equal(await page.evaluate(() => window.Navegacao.paginaAtual()), rotaInicial,
      'Os itens do menu não devem tentar abrir rotas que ainda não foram reproduzidas.');

    await page.locator('.cab [data-acao="menu"]').click();
    await page.locator('.menu-raiz--aberto').waitFor({ state: 'attached' });
    await page.locator('.menu__item[data-menu-item="notas"]').click();
    await aguardarRota(page, 'notas');
    assert.equal((await page.locator('#app-page h1').textContent()).trim(), 'Notas');
    await page.evaluate(destino => window.Navegacao.navegar(destino), rotaInicial);
    await aguardarRota(page, rotaInicial);

    await page.locator('.cab [data-acao="menu"]').click();
    await page.locator('.menu-raiz--aberto').waitFor({ state: 'attached' });
    await page.locator('.menu__sair').click();
    await page.waitForFunction(() =>
      !document.querySelector('.menu-raiz')?.classList.contains('menu-raiz--aberto')
    );
    assert.equal(await page.evaluate(() => window.Navegacao.paginaAtual()), rotaInicial,
      'Sair permanece uma ação fictícia e não encerra uma sessão inexistente.');

    assert.deepEqual(runtimeErrors, [], 'O menu lateral não deve gerar exceções JavaScript.');
  } finally {
    await page.close();
  }
});


async function criarNotaPeloFormulario(page, title, body) {
  await page.locator('[data-acao="nova"]').click();
  const dialogo = page.locator('[data-dialog-editor]');
  await dialogo.waitFor({ state: 'visible' });
  await dialogo.locator('[data-campo-titulo]').fill(title);
  await dialogo.locator('[data-campo-conteudo]').fill(body);
  await dialogo.locator('button[type="submit"]').click();
  await page.locator('.notas-item').filter({ hasText: title }).waitFor({ state: 'visible' });
}

test('Notas cria, pesquisa, ordena, edita e mantém os dados após recarregar', async () => {
  const { page, runtimeErrors } = await abrirAplicativo({ width: 1365, height: 900 }, '#/notas');
  try {
    assert.equal((await page.locator('#app-page h1').textContent()).trim(), 'Notas');
    await verificarCssDaPagina(page, 'notas');
    assert.match((await page.locator('.notas-explicacao').textContent()), /não sincroniza.*nuvem/i);

    await criarNotaPeloFormulario(page, 'Plano de viagem', 'Separar documentos e reservar hospedagem.');
    await criarNotaPeloFormulario(page, 'Agenda semanal', 'Revisar tarefas na segunda-feira.');

    await page.locator('[data-busca-notas]').fill('hospedagem');
    assert.equal(await page.locator('.notas-item').count(), 1);
    assert.match(await page.locator('.notas-item').first().textContent(), /Plano de viagem/);
    await page.locator('[data-busca-notas]').fill('');

    await page.locator('[data-ordem-notas]').selectOption('titulo');
    const ordem = await page.locator('.notas-item-titulo').allTextContents();
    assert.deepEqual(ordem, ['Agenda semanal', 'Plano de viagem']);

    const plano = page.locator('.notas-item').filter({ hasText: 'Plano de viagem' });
    await plano.locator('[data-acao="editar"]').click();
    const editor = page.locator('[data-dialog-editor]');
    await editor.waitFor({ state: 'visible' });
    await editor.locator('[data-campo-titulo]').fill('Plano de viagem revisto');
    await editor.locator('[data-campo-conteudo]').fill('Documentos, hospedagem e transporte.');
    await editor.locator('button[type="submit"]').click();
    await page.locator('.notas-item').filter({ hasText: 'Plano de viagem revisto' }).waitFor({ state: 'visible' });

    await page.reload({ waitUntil: 'domcontentloaded' });
    await aguardarRota(page, 'notas');
    await page.locator('.notas-item').filter({ hasText: 'Plano de viagem revisto' }).waitFor({ state: 'visible' });
    assert.match(await page.locator('.notas-item').filter({ hasText: 'Plano de viagem revisto' }).textContent(), /Documentos, hospedagem e transporte/);
    assert.deepEqual(runtimeErrors, [], 'Notas não deve gerar exceções JavaScript durante CRUD e recarga.');
  } finally {
    await page.close();
  }
});

test('Notas confirma exclusão e recupera a última nota como uma nova cópia persistente', async () => {
  const { page, runtimeErrors } = await abrirAplicativo({ width: 390, height: 844 }, '#/notas');
  try {
    await criarNotaPeloFormulario(page, 'Nota recuperável', 'Texto que deve permanecer disponível na recuperação.');
    const item = page.locator('.notas-item').filter({ hasText: 'Nota recuperável' });
    await item.locator('[data-acao="excluir"]').click();
    const confirmacao = page.locator('[data-dialog-excluir]');
    await confirmacao.waitFor({ state: 'visible' });
    await confirmacao.locator('[data-acao="confirmar-excluir"]').click();
    await page.locator('.notas-item').filter({ hasText: 'Nota recuperável' }).waitFor({ state: 'detached' });
    await page.locator('[data-acao="recuperar"]').click();
    await page.locator('.notas-item').filter({ hasText: 'Nota recuperável' }).waitFor({ state: 'visible' });
    assert.match(await page.locator('.notas-item').filter({ hasText: 'Nota recuperável' }).textContent(), /Texto que deve permanecer/);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await aguardarRota(page, 'notas');
    await page.locator('.notas-item').filter({ hasText: 'Nota recuperável' }).waitFor({ state: 'visible' });
    await page.locator('.notas-item').filter({ hasText: 'Nota recuperável' }).locator('[data-acao="excluir"]').click();
    await page.locator('[data-dialog-excluir] [data-acao="confirmar-excluir"]').click();
    await page.locator('.notas-item').filter({ hasText: 'Nota recuperável' }).waitFor({ state: 'detached' });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await aguardarRota(page, 'notas');
    await page.locator('[data-acao="recuperar"]').waitFor({ state: 'visible' });
    await page.locator('[data-acao="recuperar"]').click();
    await page.locator('.notas-item').filter({ hasText: 'Nota recuperável' }).waitFor({ state: 'visible' });
    assert.deepEqual(runtimeErrors, [], 'Excluir e recuperar notas não deve gerar exceções.');
  } finally {
    await page.close();
  }
});

test('Notas protege alterações não salvas e exige confirmação exata para limpar tudo', async () => {
  const { page, runtimeErrors } = await abrirAplicativo({ width: 390, height: 844 }, '#/notas');
  try {
    await page.locator('[data-acao="nova"]').click();
    const editor = page.locator('[data-dialog-editor]');
    await editor.waitFor({ state: 'visible' });
    await editor.locator('[data-campo-titulo]').fill('Rascunho não salvo');
    await editor.locator('[data-acao="cancelar-editor"]').click();
    const descartar = page.locator('[data-dialog-descartar]');
    await descartar.waitFor({ state: 'visible' });
    await descartar.locator('[data-acao="continuar-editando"]').click();
    assert.equal(await editor.isVisible(), true);
    await editor.locator('[data-acao="cancelar-editor"]').click();
    await descartar.locator('[data-acao="confirmar-descartar"]').click();
    assert.equal(await editor.isVisible(), false);
    assert.equal(await page.locator('.notas-item').count(), 0);

    await criarNotaPeloFormulario(page, 'Primeira nota', 'Conteúdo da primeira nota.');
    await criarNotaPeloFormulario(page, 'Segunda nota', 'Conteúdo da segunda nota.');
    await page.locator('[data-acao="limpar"]').click();
    const limpar = page.locator('[data-dialog-limpar]');
    await limpar.waitFor({ state: 'visible' });
    await limpar.locator('[name="confirmacao"]').fill('ERRADO');
    await limpar.locator('button[type="submit"]').click();
    await limpar.locator('[data-erro-limpar]').waitFor({ state: 'visible' });
    assert.match(await limpar.locator('[data-erro-limpar]').textContent(), /exatamente LIMPAR/);
    assert.equal(await page.locator('.notas-item').count(), 2);

    await limpar.locator('[name="confirmacao"]').fill('LIMPAR');
    await limpar.locator('button[type="submit"]').click();
    await limpar.waitFor({ state: 'hidden' });
    assert.equal(await page.locator('.notas-item').count(), 0);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await aguardarRota(page, 'notas');
    assert.equal(await page.locator('.notas-item').count(), 0);
    await page.locator('[data-acao="recuperar"]').waitFor({ state: 'visible' });
    await page.locator('[data-acao="recuperar"]').click();
    await page.locator('.notas-item').waitFor({ state: 'visible' });
    assert.deepEqual(runtimeErrors, [], 'Proteções de edição e limpeza não devem gerar exceções.');
  } finally {
    await page.close();
  }
});

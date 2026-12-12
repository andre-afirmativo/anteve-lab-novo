import { criarServicoNotas } from '../../aplicacao/notas/servico-notas.js';
import { criarRepositorioNotas } from '../../infraestrutura/notas/repositorio-indexeddb.js';

const texto = (valor, fallback = '') => String(valor ?? fallback);

function formatarData(valor) {
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return '';
  return data.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

function criarElemento(nome, classe, conteudo) {
  const elemento = document.createElement(nome);
  if (classe) elemento.className = classe;
  if (conteudo !== undefined) elemento.textContent = conteudo;
  return elemento;
}

export async function montar({ container }) {
  const repositorio = criarRepositorioNotas();
  const servico = criarServicoNotas({ repositorio });
  const pagina = document.createElement('section');
  pagina.className = 'pagina notas-screen';
  pagina.setAttribute('aria-labelledby', 'notas-titulo');
  pagina.innerHTML = `
    <header class="notas-cabecalho">
      <h1 class="pagina__titulo" id="notas-titulo">Notas</h1>
      <p class="notas-explicacao">Suas anotações ficam salvas neste navegador e neste aparelho. Esta versão não sincroniza notas com a nuvem.</p>
    </header>
    <div class="notas-acoes">
      <button type="button" class="notas-botao-principal" data-acao="nova">Nova nota</button>
      <button type="button" class="notas-botao-discreto" data-acao="recuperar" hidden>Recuperar última nota excluída como cópia</button>
    </div>
    <div class="notas-controles" data-notas-controles hidden>
      <label class="notas-busca"><span>Buscar notas</span><input type="search" data-busca-notas aria-label="Buscar notas" placeholder="Título ou conteúdo"></label>
      <label class="notas-ordenacao"><span>Ordenar por</span><select data-ordem-notas aria-label="Ordenar notas"><option value="recentes">Mais recentes</option><option value="titulo">Título</option></select></label>
    </div>
    <p class="notas-contagem" data-notas-contagem aria-live="polite"></p>
    <p class="notas-aviso" data-notas-aviso role="status" aria-live="polite" hidden></p>
    <p class="notas-erro" data-notas-erro role="alert" hidden></p>
    <div class="notas-lista" data-lista-notas aria-live="polite"><p class="notas-vazio">Carregando notas...</p></div>
    <button type="button" class="notas-limpar" data-acao="limpar" hidden>Limpar todas as notas</button>

    <dialog class="notas-dialog" data-dialog-editor aria-labelledby="notas-editor-titulo">
      <div class="notas-dialog-cabecalho"><h2 id="notas-editor-titulo" data-titulo-editor>Nova nota</h2><button type="button" class="notas-fechar" data-acao="fechar-editor" aria-label="Fechar formulário">×</button></div>
      <form data-formulario-nota>
        <label class="notas-campo"><span>Título</span><input name="title" type="text" maxlength="120" placeholder="Título da nota" autocomplete="off" data-campo-titulo><small>Até 120 caracteres.</small></label>
        <label class="notas-campo"><span>Conteúdo</span><textarea name="content" rows="8" maxlength="12000" placeholder="Escreva sua nota..." data-campo-conteudo></textarea><small>Até 12.000 caracteres.</small></label>
        <p class="notas-form-erro" data-erro-formulario role="alert" hidden></p>
        <div class="notas-dialog-acoes"><button type="button" class="notas-botao-discreto" data-acao="cancelar-editor">Cancelar</button><button type="submit" class="notas-botao-principal">Salvar nota</button></div>
      </form>
    </dialog>

    <dialog class="notas-dialog notas-dialog-confirmacao" data-dialog-excluir aria-labelledby="notas-excluir-titulo">
      <div class="notas-dialog-cabecalho"><h2 id="notas-excluir-titulo">Excluir nota?</h2><button type="button" class="notas-fechar" data-acao="fechar-excluir" aria-label="Fechar confirmação">×</button></div>
      <p>A nota será retirada da lista. Você poderá recuperá-la como uma nova cópia depois.</p>
      <div class="notas-dialog-acoes"><button type="button" class="notas-botao-discreto" data-acao="cancelar-excluir">Cancelar</button><button type="button" class="notas-botao-perigo" data-acao="confirmar-excluir">Excluir nota</button></div>
    </dialog>

    <dialog class="notas-dialog notas-dialog-confirmacao" data-dialog-descartar aria-labelledby="notas-descartar-titulo">
      <div class="notas-dialog-cabecalho"><h2 id="notas-descartar-titulo">Descartar alterações?</h2><button type="button" class="notas-fechar" data-acao="fechar-descartar" aria-label="Fechar confirmação">×</button></div>
      <p>As alterações que ainda não foram salvas serão perdidas.</p>
      <div class="notas-dialog-acoes"><button type="button" class="notas-botao-discreto" data-acao="continuar-editando">Continuar editando</button><button type="button" class="notas-botao-perigo" data-acao="confirmar-descartar">Descartar</button></div>
    </dialog>

    <dialog class="notas-dialog notas-dialog-confirmacao" data-dialog-limpar aria-labelledby="notas-limpar-titulo">
      <div class="notas-dialog-cabecalho"><h2 id="notas-limpar-titulo">Limpar todas as notas</h2><button type="button" class="notas-fechar" data-acao="fechar-limpar" aria-label="Fechar confirmação">×</button></div>
      <p>Esta ação remove todas as notas ativas da lista. Para confirmar, digite <strong>LIMPAR</strong>. As notas excluídas continuarão disponíveis para recuperação como cópia.</p>
      <form data-formulario-limpar>
        <label class="notas-campo"><span>Confirmação</span><input name="confirmacao" type="text" autocomplete="off" placeholder="Digite LIMPAR" aria-label="Digite LIMPAR para confirmar"></label>
        <p class="notas-form-erro" data-erro-limpar role="alert" hidden></p>
        <div class="notas-dialog-acoes"><button type="button" class="notas-botao-discreto" data-acao="cancelar-limpar">Cancelar</button><button type="submit" class="notas-botao-perigo">Excluir todas</button></div>
      </form>
    </dialog>
  `;
  container.replaceChildren(pagina);

  const elementos = {
    controles: pagina.querySelector('[data-notas-controles]'),
    busca: pagina.querySelector('[data-busca-notas]'),
    ordem: pagina.querySelector('[data-ordem-notas]'),
    contagem: pagina.querySelector('[data-notas-contagem]'),
    aviso: pagina.querySelector('[data-notas-aviso]'),
    erro: pagina.querySelector('[data-notas-erro]'),
    lista: pagina.querySelector('[data-lista-notas]'),
    recuperar: pagina.querySelector('[data-acao="recuperar"]'),
    limpar: pagina.querySelector('[data-acao="limpar"]'),
    editor: pagina.querySelector('[data-dialog-editor]'),
    formulario: pagina.querySelector('[data-formulario-nota]'),
    tituloEditor: pagina.querySelector('[data-titulo-editor]'),
    titulo: pagina.querySelector('[data-campo-titulo]'),
    conteudo: pagina.querySelector('[data-campo-conteudo]'),
    erroFormulario: pagina.querySelector('[data-erro-formulario]'),
    excluir: pagina.querySelector('[data-dialog-excluir]'),
    descartar: pagina.querySelector('[data-dialog-descartar]'),
    limparDialogo: pagina.querySelector('[data-dialog-limpar]'),
    limparFormulario: pagina.querySelector('[data-formulario-limpar]'),
    erroLimpar: pagina.querySelector('[data-erro-limpar]')
  };

  let notas = [];
  let notaEmEdicao = null;
  let notaParaExcluir = null;
  let originalEditor = null;
  let avisoTimer = null;
  let ocupada = false;
  let erroPersistente = false;

  function abrirDialogo(dialogo) {
    if (!dialogo.open) dialogo.showModal();
  }

  function fecharDialogo(dialogo) {
    if (dialogo.open) dialogo.close();
  }

  function mostrarAviso(mensagem) {
    window.clearTimeout(avisoTimer);
    elementos.aviso.textContent = mensagem;
    elementos.aviso.hidden = !mensagem;
    if (mensagem) {
      avisoTimer = window.setTimeout(() => {
        elementos.aviso.hidden = true;
        elementos.aviso.textContent = '';
      }, 5000);
    }
  }

  function mostrarErro(mensagem) {
    elementos.erro.textContent = mensagem;
    elementos.erro.hidden = !mensagem;
  }

  function mostrarErroFormulario(mensagem) {
    elementos.erroFormulario.textContent = mensagem;
    elementos.erroFormulario.hidden = !mensagem;
  }

  function formularioAlterado() {
    if (!originalEditor) return false;
    return elementos.titulo.value !== originalEditor.title ||
      elementos.conteudo.value !== originalEditor.content;
  }

  function atualizarAvisoSaida() {
    const sujo = elementos.editor.open && formularioAlterado();
    if (sujo) window.addEventListener('beforeunload', avisarAntesDeSair);
    else window.removeEventListener('beforeunload', avisarAntesDeSair);
  }

  function avisarAntesDeSair(evento) {
    evento.preventDefault();
    evento.returnValue = '';
  }

  function atualizarEstadoBotoes() {
    pagina.querySelectorAll('button').forEach(botao => {
      if (botao.dataset.acao === 'fechar-editor' ||
          botao.dataset.acao === 'cancelar-editor' ||
          botao.dataset.acao === 'continuar-editando' ||
          botao.dataset.acao === 'fechar-descartar') return;
      botao.disabled = ocupada || erroPersistente;
    });
    elementos.titulo.disabled = ocupada || erroPersistente;
    elementos.conteudo.disabled = ocupada || erroPersistente;
  }

  function criarNotaVisual(nota) {
    const artigo = criarElemento('article', 'notas-item');
    artigo.dataset.notaId = nota.id;
    const topo = criarElemento('div', 'notas-item-topo');
    const identidade = criarElemento('div', 'notas-item-identidade');
    const titulo = criarElemento('h2', 'notas-item-titulo', nota.title || 'Sem título');
    const data = criarElemento('time', 'notas-item-data', formatarData(nota.updatedAt));
    data.dateTime = new Date(nota.updatedAt).toISOString();
    identidade.append(titulo, data);
    const acoes = criarElemento('div', 'notas-item-acoes');
    const editar = criarElemento('button', 'notas-acao-item', 'Editar');
    editar.type = 'button';
    editar.dataset.acao = 'editar';
    editar.dataset.id = nota.id;
    editar.setAttribute('aria-label', 'Editar nota ' + (nota.title || 'Sem título'));
    const excluir = criarElemento('button', 'notas-acao-item notas-acao-excluir', 'Excluir');
    excluir.type = 'button';
    excluir.dataset.acao = 'excluir';
    excluir.dataset.id = nota.id;
    excluir.setAttribute('aria-label', 'Excluir nota ' + (nota.title || 'Sem título'));
    acoes.append(editar, excluir);
    topo.append(identidade, acoes);
    artigo.append(topo);
    if (nota.content) artigo.append(criarElemento('p', 'notas-item-conteudo', nota.content));
    return artigo;
  }

  function renderizarLista() {
    const ativas = notas.filter(nota => !nota.deleted);
    const termo = elementos.busca.value.trim().toLocaleLowerCase('pt-BR');
    const filtradas = ativas.filter(nota => !termo ||
      (nota.title + ' ' + nota.content).toLocaleLowerCase('pt-BR').includes(termo));
    filtradas.sort((a, b) => {
      if (elementos.ordem.value === 'titulo') {
        return a.title.localeCompare(b.title, 'pt-BR', { sensitivity: 'base' });
      }
      return b.updatedAt - a.updatedAt;
    });

    const excluidas = notas.filter(nota => nota.deleted)
      .sort((a, b) => b.updatedAt - a.updatedAt);
    elementos.controles.hidden = ativas.length === 0 && !termo;
    elementos.recuperar.hidden = excluidas.length === 0 || erroPersistente;
    elementos.limpar.hidden = ativas.length === 0 || erroPersistente;
    elementos.contagem.textContent = ativas.length
      ? ativas.length + (ativas.length === 1 ? ' nota salva neste aparelho' : ' notas salvas neste aparelho')
      : '';

    elementos.lista.replaceChildren();
    if (!filtradas.length) {
      const mensagem = termo
        ? 'Nenhuma nota encontrada para esta busca.'
        : ativas.length
          ? 'Nenhuma nota corresponde a este filtro.'
          : 'Nenhuma nota por enquanto.';
      elementos.lista.append(criarElemento('p', 'notas-vazio', mensagem));
      return;
    }

    const lista = criarElemento('div', 'notas-itens');
    filtradas.forEach(nota => lista.append(criarNotaVisual(nota)));
    elementos.lista.append(lista);
  }

  async function carregarNotas() {
    try {
      notas = await servico.listar();
      erroPersistente = false;
      mostrarErro('');
      renderizarLista();
      atualizarEstadoBotoes();
    } catch (erro) {
      erroPersistente = true;
      mostrarErro(texto(erro.message, 'Não foi possível carregar as notas deste aparelho.'));
      renderizarLista();
      atualizarEstadoBotoes();
    }
  }

  function abrirEditor(nota = null) {
    notaEmEdicao = nota;
    originalEditor = { title: nota?.title || '', content: nota?.content || '' };
    elementos.tituloEditor.textContent = nota ? 'Editar nota' : 'Nova nota';
    elementos.titulo.value = originalEditor.title;
    elementos.conteudo.value = originalEditor.content;
    mostrarErroFormulario('');
    abrirDialogo(elementos.editor);
    atualizarAvisoSaida();
    window.setTimeout(() => elementos.titulo.focus(), 0);
  }

  function finalizarEditor() {
    fecharDialogo(elementos.descartar);
    fecharDialogo(elementos.editor);
    notaEmEdicao = null;
    originalEditor = null;
    mostrarErroFormulario('');
    atualizarAvisoSaida();
  }

  function solicitarFechamentoEditor() {
    if (formularioAlterado()) {
      abrirDialogo(elementos.descartar);
      return;
    }
    finalizarEditor();
  }

  async function salvarFormulario(evento) {
    evento.preventDefault();
    if (ocupada || erroPersistente) return;
    ocupada = true;
    atualizarEstadoBotoes();
    mostrarErroFormulario('');
    const campos = { title: elementos.titulo.value, content: elementos.conteudo.value };
    try {
      if (notaEmEdicao) {
        await servico.atualizar(notaEmEdicao.id, notaEmEdicao.revision, campos);
        mostrarAviso('Nota atualizada e salva neste aparelho.');
      } else {
        await servico.criar(campos);
        mostrarAviso('Nota salva neste aparelho.');
      }
      finalizarEditor();
      await carregarNotas();
    } catch (erro) {
      mostrarErroFormulario(texto(erro.message, 'Não foi possível salvar a nota.'));
    } finally {
      ocupada = false;
      atualizarEstadoBotoes();
      atualizarAvisoSaida();
    }
  }

  async function confirmarExclusao() {
    if (!notaParaExcluir || ocupada || erroPersistente) return;
    ocupada = true;
    atualizarEstadoBotoes();
    try {
      await servico.excluir(notaParaExcluir.id, notaParaExcluir.revision);
      fecharDialogo(elementos.excluir);
      notaParaExcluir = null;
      await carregarNotas();
      mostrarAviso('Nota excluída. Ela pode ser recuperada como uma nova cópia.');
    } catch (erro) {
      fecharDialogo(elementos.excluir);
      mostrarErro(texto(erro.message, 'Não foi possível excluir a nota.'));
    } finally {
      ocupada = false;
      atualizarEstadoBotoes();
    }
  }

  async function recuperarUltima() {
    if (ocupada || erroPersistente) return;
    ocupada = true;
    atualizarEstadoBotoes();
    try {
      await servico.restaurarUltimaComoCopia();
      await carregarNotas();
      mostrarAviso('A última nota excluída foi recuperada como uma nova cópia.');
    } catch (erro) {
      mostrarErro(texto(erro.message, 'Não foi possível recuperar a nota.'));
    } finally {
      ocupada = false;
      atualizarEstadoBotoes();
    }
  }

  async function limparTodas(evento) {
    evento.preventDefault();
    if (ocupada || erroPersistente) return;
    ocupada = true;
    atualizarEstadoBotoes();
    elementos.erroLimpar.hidden = true;
    try {
      const dados = new FormData(elementos.limparFormulario);
      const quantidade = await servico.limparTodas(dados.get('confirmacao'));
      fecharDialogo(elementos.limparDialogo);
      elementos.limparFormulario.reset();
      await carregarNotas();
      mostrarAviso(quantidade
        ? quantidade + (quantidade === 1 ? ' nota foi excluída.' : ' notas foram excluídas.')
        : 'Não havia notas ativas para excluir.');
    } catch (erro) {
      elementos.erroLimpar.textContent = texto(erro.message, 'Não foi possível limpar as notas.');
      elementos.erroLimpar.hidden = false;
    } finally {
      ocupada = false;
      atualizarEstadoBotoes();
    }
  }

  pagina.addEventListener('input', evento => {
    if (evento.target === elementos.busca) renderizarLista();
    if (evento.target === elementos.titulo || evento.target === elementos.conteudo) {
      atualizarAvisoSaida();
    }
  });

  pagina.addEventListener('change', evento => {
    if (evento.target === elementos.ordem) renderizarLista();
  });

  pagina.addEventListener('click', evento => {
    const botao = evento.target.closest('button[data-acao]');
    if (!botao) return;
    const acao = botao.dataset.acao;

    if (acao === 'nova') abrirEditor();
    else if (acao === 'editar') {
      const nota = notas.find(item => item.id === botao.dataset.id && !item.deleted);
      if (nota) abrirEditor(nota);
    } else if (acao === 'excluir') {
      notaParaExcluir = notas.find(item => item.id === botao.dataset.id && !item.deleted) || null;
      if (notaParaExcluir) abrirDialogo(elementos.excluir);
    } else if (acao === 'recuperar') void recuperarUltima();
    else if (acao === 'limpar') abrirDialogo(elementos.limparDialogo);
    else if (acao === 'fechar-editor' || acao === 'cancelar-editor') solicitarFechamentoEditor();
    else if (acao === 'confirmar-descartar') finalizarEditor();
    else if (acao === 'continuar-editando' || acao === 'fechar-descartar') fecharDialogo(elementos.descartar);
    else if (acao === 'fechar-excluir' || acao === 'cancelar-excluir') {
      fecharDialogo(elementos.excluir);
      notaParaExcluir = null;
    } else if (acao === 'confirmar-excluir') void confirmarExclusao();
    else if (acao === 'fechar-limpar' || acao === 'cancelar-limpar') {
      fecharDialogo(elementos.limparDialogo);
      elementos.limparFormulario.reset();
      elementos.erroLimpar.hidden = true;
    }
  });

  elementos.formulario.addEventListener('submit', salvarFormulario);
  elementos.limparFormulario.addEventListener('submit', limparTodas);
  elementos.editor.addEventListener('cancel', evento => {
    evento.preventDefault();
    solicitarFechamentoEditor();
  });
  elementos.editor.addEventListener('close', atualizarAvisoSaida);

  await carregarNotas();

  return () => {
    window.clearTimeout(avisoTimer);
    window.removeEventListener('beforeunload', avisarAntesDeSair);
    [elementos.editor, elementos.excluir, elementos.descartar, elementos.limparDialogo]
      .forEach(fecharDialogo);
    repositorio.fechar();
  };
}

/* Recursos é o ponto de entrada para páginas futuras. Não duplica o Shell. */

export function montar({ container }) {
  // Fixture temporária da Fase 7: simula registro dinâmico de uma página futura.
  if (!window.RegistroPaginas.obter('recursos/validacao-fase7')) {
    window.RegistroPaginas.registrar({
      id: 'recursos/validacao-fase7',
      titulo: 'Validação Fase 7',
      descricao: 'Página temporária usada para validar o mapa arquitetural.',
      css: new URL('../validacao-fase7/validacao-fase7.css', import.meta.url).href,
      carregar: () => import('../validacao-fase7/validacao-fase7.js')
    });
  }

  const pagina = document.createElement('section');
  pagina.className = 'pagina pagina--recursos';

  const cabecalho = document.createElement('header');
  cabecalho.className = 'pagina__cabecalho';

  const rotulo = document.createElement('span');
  rotulo.className = 'pagina__rotulo';
  rotulo.textContent = 'Área de expansão';

  const titulo = document.createElement('h1');
  titulo.className = 'pagina__titulo';
  titulo.textContent = 'Recursos';

  const descricao = document.createElement('p');
  descricao.className = 'pagina__descricao';
  descricao.textContent = 'Esta área receberá as páginas e ferramentas futuras do ANTEVÊ.';

  const lista = document.createElement('div');
  lista.className = 'pagina__lista-recursos';

  const estado = document.createElement('p');
  estado.className = 'pagina__estado';

  cabecalho.append(rotulo, titulo, descricao);
  pagina.append(cabecalho, lista, estado);
  container.replaceChildren(pagina);

  function atualizarLista() {
    const recursos = window.RegistroPaginas.listarRecursos();
    lista.replaceChildren();

    if (!recursos.length) {
      estado.textContent = 'As páginas futuras aparecerão aqui quando forem adicionadas ao registro de Recursos.';
      return;
    }

    estado.textContent = '';
    recursos.forEach(recurso => {
      const link = document.createElement('a');
      link.className = 'pagina__recurso-link';
      link.href = `#/${recurso.id}`;

      const texto = document.createElement('span');
      texto.textContent = recurso.titulo;

      const seta = document.createElement('span');
      seta.setAttribute('aria-hidden', 'true');
      seta.textContent = '›';

      link.append(texto, seta);
      lista.appendChild(link);
    });
  }

  document.addEventListener('registro-paginas-atualizado', atualizarLista);
  atualizarLista();

  return () => document.removeEventListener('registro-paginas-atualizado', atualizarLista);
}

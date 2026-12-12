const NOME_BANCO = 'anteve-lab-notas-v1';
const VERSAO_BANCO = 1;
const NOME_COLECAO = 'notas';

export function criarRepositorioNotas(factory = globalThis.indexedDB) {
  if (!factory || typeof factory.open !== 'function') {
    throw new Error('Este navegador não oferece armazenamento local IndexedDB. As notas não podem ser salvas com segurança.');
  }

  let conexao = null;
  let promessaAbertura = null;

  function abrir() {
    if (conexao) return Promise.resolve(conexao);
    if (promessaAbertura) return promessaAbertura;

    promessaAbertura = new Promise((resolve, reject) => {
      let encerrada = false;
      let pedido;
      const falhar = erro => {
        if (encerrada) return;
        encerrada = true;
        reject(erro);
      };

      try {
        pedido = factory.open(NOME_BANCO, VERSAO_BANCO);
      } catch (erro) {
        falhar(erro);
        return;
      }

      pedido.onupgradeneeded = () => {
        const banco = pedido.result;
        const transacao = pedido.transaction;
        const colecao = banco.objectStoreNames.contains(NOME_COLECAO)
          ? transacao.objectStore(NOME_COLECAO)
          : banco.createObjectStore(NOME_COLECAO, { keyPath: 'id' });
        if (!colecao.indexNames.contains('updatedAt')) {
          colecao.createIndex('updatedAt', 'updatedAt', { unique: false });
        }
      };

      pedido.onerror = () => falhar(pedido.error || new Error('Não foi possível abrir o banco local de notas.'));
      pedido.onblocked = () => falhar(new Error('O banco de notas está ocupado por outra aba. Feche as outras abas do ANTEVÊ e tente novamente.'));
      pedido.onsuccess = () => {
        const banco = pedido.result;
        if (encerrada) {
          banco.close();
          return;
        }
        encerrada = true;
        conexao = banco;
        banco.onversionchange = () => {
          banco.close();
          conexao = null;
          promessaAbertura = null;
        };
        resolve(banco);
      };
    }).catch(erro => {
      promessaAbertura = null;
      throw erro;
    });

    return promessaAbertura;
  }

  async function transacionar(modo, executar) {
    const banco = await abrir();
    return new Promise((resolve, reject) => {
      let resultado;
      let falha;
      let transacao;

      try {
        transacao = banco.transaction(NOME_COLECAO, modo);
      } catch (erro) {
        reject(erro);
        return;
      }

      const abortar = erro => {
        falha = erro instanceof Error ? erro : new Error(String(erro));
        try { transacao.abort(); } catch { reject(falha); }
      };

      transacao.oncomplete = () => resolve(resultado);
      transacao.onerror = () => reject(falha || transacao.error || new Error('A operação local de notas falhou.'));
      transacao.onabort = () => reject(falha || transacao.error || new Error('A operação local de notas foi cancelada.'));

      try {
        executar(
          transacao.objectStore(NOME_COLECAO),
          valor => { resultado = valor; },
          abortar
        );
      } catch (erro) {
        abortar(erro);
      }
    });
  }

  function listar() {
    return transacionar('readonly', (colecao, definir, abortar) => {
      const pedido = colecao.getAll();
      pedido.onsuccess = () => definir(pedido.result || []);
      pedido.onerror = () => abortar(pedido.error || new Error('Não foi possível ler as notas.'));
    });
  }

  function obter(id) {
    return transacionar('readonly', (colecao, definir, abortar) => {
      const pedido = colecao.get(id);
      pedido.onsuccess = () => definir(pedido.result || null);
      pedido.onerror = () => abortar(pedido.error || new Error('Não foi possível localizar a nota.'));
    });
  }

  function salvar(nota, revisaoEsperada) {
    return transacionar('readwrite', (colecao, definir, abortar) => {
      const pedido = colecao.get(nota.id);
      pedido.onsuccess = () => {
        const atual = pedido.result || null;
        if (revisaoEsperada === null && atual) {
          abortar(new Error('Já existe uma nota com esta identificação. Atualize a lista e tente novamente.'));
          return;
        }
        if (Number.isSafeInteger(revisaoEsperada) &&
            (!atual || atual.revision !== revisaoEsperada)) {
          abortar(new Error('Esta nota foi alterada em outra aba. Atualize a lista antes de tentar novamente.'));
          return;
        }
        colecao.put(nota);
        definir(nota);
      };
      pedido.onerror = () => abortar(pedido.error || new Error('Não foi possível preparar a gravação da nota.'));
    });
  }

  function atualizarTodas(transformar) {
    return transacionar('readwrite', (colecao, definir, abortar) => {
      const pedido = colecao.getAll();
      pedido.onsuccess = () => {
        try {
          const resultado = transformar(pedido.result || []);
          if (!resultado || !Array.isArray(resultado.itens)) {
            throw new Error('A atualização em lote das notas retornou um resultado inválido.');
          }
          resultado.itens.forEach(nota => colecao.put(nota));
          definir(resultado.valor);
        } catch (erro) {
          abortar(erro);
        }
      };
      pedido.onerror = () => abortar(pedido.error || new Error('Não foi possível preparar a atualização das notas.'));
    });
  }

  function fechar() {
    if (conexao) conexao.close();
    conexao = null;
    promessaAbertura = null;
  }

  return { listar, obter, salvar, atualizarTodas, fechar };
}

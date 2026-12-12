# Inventário funcional — Notas

**Rota:** `#/notas`  
**Menu:** Organização → Notas  
**Estado deste registro:** módulo implementado na branch de trabalho; validação automatizada pendente até a conclusão dos workflows.

## Comportamentos da página

- Listagem de notas ativas, com título, conteúdo e data da última atualização.
- Criação e edição em formulário; título e conteúdo têm limites de 120 e 12.000 caracteres.
- Não permite salvar uma nota sem título e sem conteúdo.
- Pesquisa por título e conteúdo, sem distinção entre maiúsculas/minúsculas.
- Ordenação por atualização mais recente ou título.
- Exclusão lógica com confirmação; o conteúdo permanece no registro excluído para permitir recuperação após recarga.
- Recuperação da última nota excluída como uma nova cópia, com identificador próprio.
- Limpeza de todas as notas ativas mediante confirmação digitando exatamente `LIMPAR`.
- Proteção contra descarte acidental de alterações no formulário e aviso de saída quando há mudanças não salvas.
- Estados vazios, de carregamento, sucesso e erro.

## Arquitetura

| Camada | Arquivo | Responsabilidade |
|---|---|---|
| Apresentação | `paginas/notas/notas.js` | Interface, estados e interações da página |
| Estilo | `paginas/notas/notas.css` | Layout responsivo e uso dos tokens de tema |
| Aplicação | `aplicacao/notas/servico-notas.js` | Casos de uso e coordenação das operações |
| Domínio | `dominio/notas/nota.js` | Validação, limites, revisões e invariantes |
| Infraestrutura | `infraestrutura/notas/repositorio-indexeddb.js` | Persistência transacional local |

## Dados e limites

- Banco IndexedDB: `anteve-lab-notas-v1`.
- Coleção: `notas`.
- Identificadores: prefixo `note-` seguido de UUID.
- Revisão inteira incrementada a cada alteração.
- Exclusão é lógica; a nota original continua preservada no banco para recuperação.
- Conflitos locais entre abas são detectados por revisão esperada.
- Não há conta, backend, API, sincronização com nuvem ou compartilhamento entre dispositivos.
- Os dados ficam sujeitos ao perfil e à limpeza de armazenamento do navegador.

## Testes previstos

- Testes unitários de regras do domínio e casos de uso em `scripts/notas-domain.test.mjs`.
- Testes de navegador para criação, pesquisa, ordenação, edição, persistência após recarga, exclusão, recuperação, edição não salva, limpeza e responsividade em `scripts/browser-smoke.test.mjs`.

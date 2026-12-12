# CATÁLOGO DE COMPONENTES GLOBAIS — ANTEVÊ LAB NOVO

Relação inferida dos módulos em pecas/. A API é identificada pela exposição window.*. A coluna Carregado pelo Shell distingue componentes ativos de módulos legados que permanecem no repositório, mas não são montados.

| Componente | Exposição global | Tipo de API | Membros públicos detectados | Arquivo | Carregado pelo Shell | Descrição inicial |
| --- | --- | --- | --- | --- | --- | --- |
| alertas | AlertasFinanceiros | objeto | iniciar, abrir | pecas/alertas/alertas.js | Sim | Descrição funcional deve ser conferida. |
| anteve-inteligente | AnteveInteligente | objeto | iniciar, abrir | pecas/anteve-inteligente/anteve-inteligente.js | Sim | Descrição funcional deve ser conferida. |
| cabecalho | renderCabecalho | função | invocar() | pecas/cabecalho/cabecalho.js | Sim | Descrição funcional deve ser conferida. |
| calendario | Calendario | objeto | criar, MESES | pecas/calendario/calendario.js | Sim | Descrição funcional deve ser conferida. |
| folha-lancamentos | FolhaLancamentos | objeto | abrir, fechar, alternar | pecas/folha-lancamentos/folha-lancamentos.js | Não — legado/desativado | Descrição funcional deve ser conferida. |
| menu-inferior | MenuInferior | objeto | iniciar, ativar | pecas/menu-inferior/menu-inferior.js | Não — legado/desativado | Descrição funcional deve ser conferida. |
| menu-lateral | MenuLateral | objeto | iniciar, abrir, fechar | pecas/menu-lateral/menu-lateral.js | Sim | Descrição funcional deve ser conferida. |
| ui | AnteveUI | objeto | icon, button, money, progress, field, select, textarea, checkbox, range, escape | pecas/ui/ui.js | Sim | Descrição funcional deve ser conferida. |

A classificação definitiva e os contratos completos devem ser mantidos no registro de decisões e revisados quando novos consumidores forem adicionados.


<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->

Fingerprint do código: 6cc8d141d2f7b307eb6b.

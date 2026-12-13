/* ==========================================================================
   DADOS FICTÍCIOS DO ANTEVÊ LAB
   Fonte única de demonstração. Não utiliza banco de dados nem APIs.
   ========================================================================== */

(function () {
  window.DADOS_FICTICIOS = {
    alertasNaoLidos: 2,
    meses: [
      {
        ano: 2026,
        mes: 12,
        resumo: {
          inicial: 4250.00,
          saldo: 5860.35,
          previsto: 6420.00
        },
        serieSaldo: [
          { data: '2026-12-01', saldo: 4250.00 },
          { data: '2026-12-05', saldo: 4360.00 },
          { data: '2026-12-09', saldo: 4215.00 },
          { data: '2026-12-12', saldo: 5860.35 },
          { data: '2026-12-15', saldo: 5750.00 },
          { data: '2026-12-20', saldo: 5970.00 },
          { data: '2026-12-25', saldo: 6230.00 },
          { data: '2026-12-31', saldo: 6420.00 }
        ],
        movimentacoes: [
          { id: 'mov-01', data: '2026-12-02', nome: 'Compras da semana', categoria: 'Alimentação', tipo: 'saida', valor: -186.40 },
          { id: 'mov-02', data: '2026-12-03', nome: 'Assinatura de streaming', categoria: 'Serviços', tipo: 'saida', valor: -29.90 },
          { id: 'mov-03', data: '2026-12-05', nome: 'Salário', categoria: 'Renda', tipo: 'entrada', valor: 3500.00 },
          { id: 'mov-04', data: '2026-12-07', nome: 'Feira semanal', categoria: 'Alimentação', tipo: 'saida', valor: -145.80 },
          { id: 'mov-05', data: '2026-12-07', nome: 'Projeto extra', categoria: 'Serviços', tipo: 'entrada', valor: 420.00 },
          { id: 'mov-06', data: '2026-12-08', nome: 'Combustível', categoria: 'Transporte', tipo: 'saida', valor: -120.00 },
          { id: 'mov-07', data: '2026-12-10', nome: 'Reembolso', categoria: 'Outros', tipo: 'entrada', valor: 78.50 },
          { id: 'mov-08', data: '2026-12-10', nome: 'Farmácia', categoria: 'Saúde', tipo: 'saida', valor: -43.70 },
          { id: 'mov-09', data: '2026-12-11', nome: 'Restaurante', categoria: 'Alimentação', tipo: 'saida', valor: -64.90 },
          { id: 'mov-10', data: '2026-12-12', nome: 'Internet residencial', categoria: 'Moradia', tipo: 'saida', valor: -99.90 },
          { id: 'mov-11', data: '2026-12-12', nome: 'Venda de item usado', categoria: 'Outros', tipo: 'entrada', valor: 160.00 },
          { id: 'mov-12', data: '2026-12-13', nome: 'Conta de energia agendada', categoria: 'Moradia', tipo: 'saida', valor: -172.30 },
          { id: 'mov-13', data: '2026-12-15', nome: 'Academia', categoria: 'Saúde', tipo: 'saida', valor: -89.90 },
          { id: 'mov-14', data: '2026-12-18', nome: 'Trabalho extra previsto', categoria: 'Renda', tipo: 'entrada', valor: 250.00 },
          { id: 'mov-15', data: '2026-12-20', nome: 'Presente', categoria: 'Pessoal', tipo: 'saida', valor: -80.00 },
          { id: 'mov-16', data: '2026-12-24', nome: 'Planejamento de viagem', categoria: 'Lazer', tipo: 'saida', valor: -340.00 },
          { id: 'mov-17', data: '2026-12-28', nome: 'Rendimento previsto', categoria: 'Renda', tipo: 'entrada', valor: 35.20 }
        ]
      }
    ]
  };
})();

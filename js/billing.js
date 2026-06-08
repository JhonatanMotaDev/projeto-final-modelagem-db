/* ================================================================
   billing.js
   Lógica de cobrança: confirma pagamento, gera taxa, vincula à fatura.
   ================================================================ */

/**
 * Confirma o pagamento de uma inscrição.
 * - Cria registro em Pagamento
 * - Atualiza status da inscrição para CONFIRMADA
 * - Se campeonato for PAGO, gera TaxaPlataforma e vincula à fatura aberta
 */
function confirmarPagamento(inscricaoId, metodo) {
  const insc = DB.find('inscricoes', inscricaoId);
  if (!insc) return null;

  const cm = DB.find('campeonatoModalidades', insc.campeonato_modalidade_id);
  const camp = DB.find('campeonatos', cm.campeonato_id);
  const valor = camp.valor_inscricao_padrao || 0;

  // 1) cria pagamento
  const pag = DB.insert('pagamentos', {
    inscricao_id: inscricaoId,
    valor,
    metodo: metodo || 'SIMULADO',
    pago_em: new Date().toISOString().slice(0, 10)
  });

  // 2) confirma inscrição
  DB.update('inscricoes', inscricaoId, { status: 'CONFIRMADA' });

  // 3) gera taxa só se pago
  if (camp.tipo === 'PAGO' && valor > 0) {
    const plano = planoDe(camp.organizador_id);
    const percentual = plano ? plano.percentual_inscricao : 0;
    const taxa = +(valor * percentual / 100).toFixed(2);

    const fatura = faturaAbertaDoMes(camp.organizador_id);

    DB.insert('taxasPlataforma', {
      pagamento_id: pag.id,
      percentual_aplicado: percentual,
      valor: taxa,
      fatura_id: fatura.id,
      criado_em: new Date().toISOString().slice(0, 10)
    });

    DB.update('faturas', fatura.id, { valor_total: +(fatura.valor_total + taxa).toFixed(2) });
  }

  return pag;
}

/**
 * Retorna a fatura aberta do mês atual para o organizador, criando se necessário.
 */
function faturaAbertaDoMes(organizadorId) {
  const periodo = new Date().toISOString().slice(0, 7); // "YYYY-MM"
  let f = DB.where('faturas',
    x => x.organizador_id === organizadorId && x.periodo === periodo && x.status === 'ABERTA'
  )[0];
  if (f) return f;

  // se há plano com mensalidade, já entra com ela no total
  const plano = planoDe(organizadorId);
  const base = plano && plano.tipo === 'FREE_TIER_COM_TAXA' ? plano.valor_mensal : 0;

  return DB.insert('faturas', {
    organizador_id: organizadorId,
    periodo,
    valor_total: base,
    status: 'ABERTA',
    emitida_em: new Date().toISOString().slice(0, 10),
    vence_em: null
  });
}

/**
 * Resumo financeiro de um organizador.
 */
function resumoFinanceiro(organizadorId) {
  const camps = campeonatosDoOrganizador(organizadorId);
  let receitaBruta = 0;
  let totalTaxas = 0;

  camps.forEach(c => {
    const cms = DB.where('campeonatoModalidades', cm => cm.campeonato_id === c.id);
    cms.forEach(cm => {
      const inscs = DB.where('inscricoes', i => i.campeonato_modalidade_id === cm.id);
      inscs.forEach(i => {
        const pag = pagoDe(i.id);
        if (pag) {
          receitaBruta += pag.valor;
          const t = DB.where('taxasPlataforma', x => x.pagamento_id === pag.id)[0];
          if (t) totalTaxas += t.valor;
        }
      });
    });
  });

  return {
    receitaBruta,
    totalTaxas,
    receitaLiquida: receitaBruta - totalTaxas
  };
}

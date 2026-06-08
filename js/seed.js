/* ================================================================
   seed.js
   Popula o localStorage com dados iniciais (mesma estrutura do seed.sql).
   ================================================================ */

function seed(s) {
  const add = (tabela, registros) => {
    registros.forEach(r => {
      s._seq[tabela] = (s._seq[tabela] || 0) + 1;
      r.id = s._seq[tabela];
      s[tabela].push(r);
    });
  };

  // 1) Usuários (admin = id 1)
  add('usuarios', [
    { nome: 'Admin UniCopa', email: 'admin@unicopa.com', senha: 'admin123', tipo: 'ADMIN' },
    { nome: 'Ana Souza',     email: 'ana@uniA.edu',      senha: '123',      tipo: 'ORGANIZADOR' },
    { nome: 'Bruno Lima',    email: 'bruno@uniB.edu',    senha: '123',      tipo: 'ORGANIZADOR' },
    { nome: 'Carla Mendes',  email: 'carla@uniA.edu',    senha: '123',      tipo: 'LIDER' },
    { nome: 'Diego Rocha',   email: 'diego@uniB.edu',    senha: '123',      tipo: 'LIDER' },
    { nome: 'Eva Pires',     email: 'eva@uniA.edu',      senha: '123',      tipo: 'LIDER' },
    { nome: 'Felipe Nunes',  email: 'felipe@uniB.edu',   senha: '123',      tipo: 'LIDER' },
    { nome: 'Gabi Torres',   email: 'gabi@uniA.edu',     senha: '123',      tipo: 'ESPECTADOR' }
  ]);

  // Sem sessão inicial: usuário precisa fazer login pela tela.
  s.sessao.usuarioId = null;

  // 2) Universidades
  add('universidades', [
    { nome: 'Universidade Federal Alfa', natureza: 'PUBLICA', cidade: 'São Paulo',      estado: 'SP' },
    { nome: 'Universidade Beta',         natureza: 'PRIVADA', cidade: 'Rio de Janeiro', estado: 'RJ' }
  ]);

  // 3) Atléticas
  add('atleticas', [
    { universidade_id: 1, nome: 'Atlética Engenharia Alfa', sigla: 'AEA' },
    { universidade_id: 1, nome: 'Atlética Computação Alfa', sigla: 'ACA' },
    { universidade_id: 2, nome: 'Atlética Beta Direito',    sigla: 'ABD' },
    { universidade_id: 2, nome: 'Atlética Beta Medicina',   sigla: 'ABM' }
  ]);

  // 4) Organizadores (usuario_admin_id deslocado em +1 por causa do ADMIN)
  add('organizadores', [
    { usuario_admin_id: 2, atletica_id: 1, razao_social: 'Liga Universitária Alfa', cnpj: '11.111.111/0001-11' },
    { usuario_admin_id: 3, atletica_id: 3, razao_social: 'Atlética Beta Direito',   cnpj: '22.222.222/0001-22' }
  ]);

  // 5) Planos
  add('planos', [
    { nome: 'Free Tier',           tipo: 'FREE_TIER_COM_TAXA', valor_mensal: 99.00, percentual_inscricao: 0,    ativo: true },
    { nome: 'Pago por Inscrição',  tipo: 'POR_INSCRICAO',      valor_mensal: 0,     percentual_inscricao: 8.00, ativo: true }
  ]);

  // 6) Assinaturas
  add('assinaturas', [
    { organizador_id: 1, plano_id: 2, inicio: '2026-01-01', fim: null, status: 'ATIVA' },
    { organizador_id: 2, plano_id: 1, inicio: '2026-01-01', fim: null, status: 'ATIVA' }
  ]);

  // 7) Modalidades
  add('modalidades', [
    { nome: 'Futebol Society', descricao: 'Society 7×7' },
    { nome: 'Vôlei de Quadra', descricao: '6×6' },
    { nome: 'Basquete',        descricao: '5×5' },
    { nome: 'Futsal',          descricao: 'Futsal 5×5' }
  ]);

  // 8) Campeonatos (os 2 primeiros já aprovados, o 3º aguarda aprovação)
  add('campeonatos', [
    { organizador_id: 1, nome: 'Copa Alfa 2026',  ano: 2026, tipo: 'PAGO',
      valor_inscricao_padrao: 250.00, data_inicio: '2026-08-01', data_fim: '2026-09-30',
      status: 'INSCRICOES',
      aprovado_por_id: 1, aprovado_em: '2026-05-15', motivo_reprovacao: null },
    { organizador_id: 2, nome: 'Inter Beta 2026', ano: 2026, tipo: 'GRATUITO',
      valor_inscricao_padrao: 0, data_inicio: '2026-07-01', data_fim: '2026-08-30',
      status: 'INSCRICOES',
      aprovado_por_id: 1, aprovado_em: '2026-05-20', motivo_reprovacao: null },
    { organizador_id: 1, nome: 'Copa Alfa Verão 2026', ano: 2026, tipo: 'PAGO',
      valor_inscricao_padrao: 180.00, data_inicio: '2026-12-10', data_fim: '2026-12-20',
      status: 'PENDENTE_APROVACAO',
      aprovado_por_id: null, aprovado_em: null, motivo_reprovacao: null }
  ]);

  // 9) Campeonato x Modalidade
  add('campeonatoModalidades', [
    { campeonato_id: 1, modalidade_id: 1, formato: 'GRUPOS_MATA_MATA', vagas: 8, numero_grupos: 2,
      regulamento: 'Society 2 tempos de 25min' },
    { campeonato_id: 1, modalidade_id: 2, formato: 'GRUPOS_MATA_MATA', vagas: 8, numero_grupos: 2,
      regulamento: 'Melhor de 5 sets' },
    { campeonato_id: 2, modalidade_id: 3, formato: 'GRUPOS_MATA_MATA', vagas: 4, numero_grupos: 2,
      regulamento: '2 tempos de 20min' },
    { campeonato_id: 2, modalidade_id: 4, formato: 'MATA_MATA', vagas: 4, numero_grupos: 0,
      regulamento: 'Mata-mata direto' },
    // Modalidades para o evento pendente — caso o admin aprove
    { campeonato_id: 3, modalidade_id: 1, formato: 'MATA_MATA', vagas: 4, numero_grupos: 0,
      regulamento: 'Eliminatória direta (verão)' },
    { campeonato_id: 3, modalidade_id: 4, formato: 'GRUPOS_MATA_MATA', vagas: 8, numero_grupos: 2,
      regulamento: 'Futsal 2 tempos de 20min' }
  ]);

  // 10) Equipes (lider_id deslocado em +1)
  add('equipes', [
    { nome: 'Engenharia FC',     lider_id: 4, atletica_id: 1 },
    { nome: 'Computação United', lider_id: 4, atletica_id: 2 },
    { nome: 'Beta Direito FC',   lider_id: 5, atletica_id: 3 },
    { nome: 'Beta Medicina FC',  lider_id: 5, atletica_id: 4 },
    { nome: 'Engenharia Vôlei',  lider_id: 6, atletica_id: 1 },
    { nome: 'Direito Basquete',  lider_id: 7, atletica_id: 3 }
  ]);

  // 11) Jogadores
  add('jogadores', [
    { equipe_id: 1, nome: 'João',   matricula: 'M001', documento: '111', posicao: 'Atacante' },
    { equipe_id: 1, nome: 'Pedro',  matricula: 'M002', documento: '112', posicao: 'Goleiro' },
    { equipe_id: 1, nome: 'Lucas',  matricula: 'M003', documento: '113', posicao: 'Meia' },
    { equipe_id: 2, nome: 'Igor',   matricula: 'M004', documento: '114', posicao: 'Atacante' },
    { equipe_id: 3, nome: 'Tiago',  matricula: 'M005', documento: '115', posicao: 'Zagueiro' },
    { equipe_id: 4, nome: 'Vitor',  matricula: 'M006', documento: '116', posicao: 'Atacante' },
    { equipe_id: 5, nome: 'Marina', matricula: 'M007', documento: '117', posicao: 'Levantadora' },
    { equipe_id: 6, nome: 'Bia',    matricula: 'M008', documento: '118', posicao: 'Ala' }
  ]);

  // 12) Grupos (Copa Alfa - Futebol)
  add('grupos', [
    { campeonato_modalidade_id: 1, nome: 'Grupo A' },
    { campeonato_modalidade_id: 1, nome: 'Grupo B' }
  ]);

  // 13) Inscrições
  add('inscricoes', [
    { equipe_id: 1, campeonato_modalidade_id: 1, grupo_id: 1, status: 'CONFIRMADA', data_inscricao: '2026-06-01' },
    { equipe_id: 2, campeonato_modalidade_id: 1, grupo_id: 2, status: 'CONFIRMADA', data_inscricao: '2026-06-02' },
    { equipe_id: 3, campeonato_modalidade_id: 1, grupo_id: 1, status: 'CONFIRMADA', data_inscricao: '2026-06-03' },
    { equipe_id: 4, campeonato_modalidade_id: 1, grupo_id: 2, status: 'CONFIRMADA', data_inscricao: '2026-06-04' },
    { equipe_id: 5, campeonato_modalidade_id: 2, grupo_id: null, status: 'CONFIRMADA', data_inscricao: '2026-06-05' },
    { equipe_id: 6, campeonato_modalidade_id: 3, grupo_id: null, status: 'PENDENTE',   data_inscricao: '2026-06-06' }
  ]);

  // 14) Pagamentos (Copa Alfa = paga; Inter Beta = gratuita)
  add('pagamentos', [
    { inscricao_id: 1, valor: 250.00, metodo: 'PIX',    pago_em: '2026-06-01' },
    { inscricao_id: 2, valor: 250.00, metodo: 'PIX',    pago_em: '2026-06-02' },
    { inscricao_id: 3, valor: 250.00, metodo: 'CARTAO', pago_em: '2026-06-03' },
    { inscricao_id: 4, valor: 250.00, metodo: 'PIX',    pago_em: '2026-06-04' },
    { inscricao_id: 5, valor: 250.00, metodo: 'PIX',    pago_em: '2026-06-05' }
  ]);

  // 18) Fatura
  add('faturas', [
    { organizador_id: 1, periodo: '2026-06', valor_total: 100.00, status: 'ABERTA',
      emitida_em: '2026-06-30', vence_em: '2026-07-10' },
    { organizador_id: 2, periodo: '2026-06', valor_total: 99.00,  status: 'ABERTA',
      emitida_em: '2026-06-30', vence_em: '2026-07-10' }
  ]);

  // 15) Taxa Plataforma (8% sobre cada pagamento da Copa Alfa)
  add('taxasPlataforma', [
    { pagamento_id: 1, percentual_aplicado: 8.00, valor: 20.00, fatura_id: 1, criado_em: '2026-06-01' },
    { pagamento_id: 2, percentual_aplicado: 8.00, valor: 20.00, fatura_id: 1, criado_em: '2026-06-02' },
    { pagamento_id: 3, percentual_aplicado: 8.00, valor: 20.00, fatura_id: 1, criado_em: '2026-06-03' },
    { pagamento_id: 4, percentual_aplicado: 8.00, valor: 20.00, fatura_id: 1, criado_em: '2026-06-04' },
    { pagamento_id: 5, percentual_aplicado: 8.00, valor: 20.00, fatura_id: 1, criado_em: '2026-06-05' }
  ]);

  // 16) Partidas
  add('partidas', [
    { campeonato_modalidade_id: 1, fase: 'GRUPOS', mandante_id: 1, visitante_id: 3,
      placar_mandante: 2, placar_visitante: 1, vencedor_id: 1,
      data_partida: '2026-08-05', status: 'FINALIZADA' },
    { campeonato_modalidade_id: 1, fase: 'GRUPOS', mandante_id: 2, visitante_id: 4,
      placar_mandante: null, placar_visitante: null, vencedor_id: null,
      data_partida: '2026-08-06', status: 'AGENDADA' }
  ]);

  // 17) Eventos
  add('eventosPartida', [
    { partida_id: 1, equipe_id: 1, jogador_id: 1, tipo: 'GOL', minuto: 12 },
    { partida_id: 1, equipe_id: 1, jogador_id: 3, tipo: 'GOL', minuto: 47 },
    { partida_id: 1, equipe_id: 3, jogador_id: 5, tipo: 'GOL', minuto: 30 }
  ]);
}

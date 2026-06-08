-- =====================================================================
-- Dados de exemplo para o banco
-- Executar depois de schema.sql
-- =====================================================================
USE gestao_competicoes;

-- Usuários
INSERT INTO usuario (nome, email, senha, tipo) VALUES
  ('Admin UniCopa', 'admin@unicopa.com', 'admin123', 'ADMIN'),
  ('Ana Souza',     'ana@uniA.edu',      'senha123', 'ORGANIZADOR'),
  ('Bruno Lima',    'bruno@uniB.edu',    'senha123', 'ORGANIZADOR'),
  ('Carla Mendes',  'carla@uniA.edu',    'senha123', 'LIDER'),
  ('Diego Rocha',   'diego@uniB.edu',    'senha123', 'LIDER'),
  ('Eva Pires',     'eva@uniA.edu',      'senha123', 'LIDER'),
  ('Felipe Nunes',  'felipe@uniB.edu',   'senha123', 'LIDER'),
  ('Gabi Torres',   'gabi@uniA.edu',     'senha123', 'ESPECTADOR');

-- Universidades
INSERT INTO universidade (nome, natureza, cidade, estado) VALUES
  ('Universidade Federal Alfa',  'PUBLICA', 'São Paulo',     'SP'),
  ('Universidade Beta',          'PRIVADA', 'Rio de Janeiro','RJ');

-- Atléticas
INSERT INTO atletica (universidade_id, nome, sigla) VALUES
  (1, 'Atlética Engenharia Alfa', 'AEA'),
  (1, 'Atlética Computação Alfa', 'ACA'),
  (2, 'Atlética Beta Direito',    'ABD'),
  (2, 'Atlética Beta Medicina',   'ABM');

-- Organizadores (IDs de usuário deslocados em +1 por causa do ADMIN)
INSERT INTO organizador (usuario_admin_id, atletica_id, razao_social, cnpj) VALUES
  (2, 1, 'Liga Universitária Alfa', '11.111.111/0001-11'),
  (3, 3, 'Atlética Beta Direito',   '22.222.222/0001-22');

-- Planos
INSERT INTO plano_assinatura (nome, tipo, valor_mensal, percentual_inscricao) VALUES
  ('Free Tier',           'FREE_TIER_COM_TAXA', 99.00, 0.00),
  ('Pago por Inscrição',  'POR_INSCRICAO',       0.00, 8.00);

-- Assinaturas ativas
INSERT INTO assinatura_organizador (organizador_id, plano_id, inicio, status) VALUES
  (1, 2, '2026-01-01', 'ATIVA'),
  (2, 1, '2026-01-01', 'ATIVA');

-- Modalidades
INSERT INTO modalidade (nome, descricao) VALUES
  ('Futebol Society',  'Society, 7×7'),
  ('Vôlei de Quadra',  '6×6'),
  ('Basquete',         '5×5'),
  ('Futsal',           'Futsal 5×5');

-- Campeonatos
-- Os dois primeiros já foram aprovados pelo admin (usuario_id 1).
-- O terceiro está aguardando aprovação para demonstração.
INSERT INTO campeonato
  (organizador_id, nome, ano, tipo, valor_inscricao_padrao, data_inicio, data_fim,
   status, aprovado_por_id, aprovado_em)
VALUES
  (1, 'Copa Alfa 2026',  2026, 'PAGO',     250.00, '2026-08-01', '2026-09-30',
      'INSCRICOES', 1, '2026-05-15 10:00:00'),
  (2, 'Inter Beta 2026', 2026, 'GRATUITO',   0.00, '2026-07-01', '2026-08-30',
      'INSCRICOES', 1, '2026-05-20 14:00:00'),
  (1, 'Copa Alfa Verão 2026', 2026, 'PAGO', 180.00, '2026-12-10', '2026-12-20',
      'PENDENTE_APROVACAO', NULL, NULL);

-- Campeonato_Modalidade
INSERT INTO campeonato_modalidade
  (campeonato_id, modalidade_id, formato, vagas, numero_grupos, regulamento)
VALUES
  (1, 1, 'GRUPOS_MATA_MATA', 8, 2, 'Society 2 tempos de 25min'),
  (1, 2, 'GRUPOS_MATA_MATA', 8, 2, 'Melhor de 5 sets'),
  (2, 3, 'GRUPOS_MATA_MATA', 4, 2, '2 tempos de 20min'),
  (2, 4, 'MATA_MATA',         4, 0, 'Mata-mata direto');

-- Equipes (IDs de líder deslocados em +1)
INSERT INTO equipe (nome, lider_id, atletica_id) VALUES
  ('Engenharia FC',     4, 1),
  ('Computação United', 4, 2),
  ('Beta Direito FC',   5, 3),
  ('Beta Medicina FC',  5, 4),
  ('Engenharia Vôlei',  6, 1),
  ('Direito Basquete',  7, 3);

-- Jogadores (exemplo)
INSERT INTO jogador (equipe_id, nome, matricula, documento, posicao) VALUES
  (1, 'João',  'M001', '111', 'Atacante'),
  (1, 'Pedro', 'M002', '112', 'Goleiro'),
  (1, 'Lucas', 'M003', '113', 'Meia'),
  (2, 'Igor',  'M004', '114', 'Atacante'),
  (3, 'Tiago', 'M005', '115', 'Zagueiro'),
  (4, 'Vitor', 'M006', '116', 'Atacante'),
  (5, 'Marina','M007', '117', 'Levantadora'),
  (6, 'Bia',   'M008', '118', 'Ala');

-- Inscrições (já com pagamentos confirmados em algumas)
INSERT INTO inscricao (equipe_id, campeonato_modalidade_id, status) VALUES
  (1, 1, 'CONFIRMADA'),  -- Engenharia FC no Futebol da Copa Alfa
  (2, 1, 'CONFIRMADA'),  -- Computação United no Futebol da Copa Alfa
  (3, 1, 'CONFIRMADA'),  -- Beta Direito no Futebol da Copa Alfa
  (4, 1, 'CONFIRMADA'),  -- Beta Medicina no Futebol da Copa Alfa
  (5, 2, 'CONFIRMADA'),  -- Engenharia Vôlei
  (6, 3, 'CONFIRMADA');  -- Direito Basquete

-- Pagamentos (Copa Alfa é PAGA, então cobra; Inter Beta é GRATUITA)
INSERT INTO pagamento (inscricao_id, valor, metodo) VALUES
  (1, 250.00, 'PIX'),
  (2, 250.00, 'PIX'),
  (3, 250.00, 'CARTAO'),
  (4, 250.00, 'PIX'),
  (5, 250.00, 'PIX');

-- Fatura aberta do organizador 1 (Liga Alfa) para junho/2026
INSERT INTO fatura (organizador_id, periodo, valor_total, status, vence_em) VALUES
  (1, '2026-06', 100.00, 'ABERTA', '2026-07-10'),
  (2, '2026-06',  99.00, 'ABERTA', '2026-07-10');

-- Taxas da plataforma (8% sobre cada pagamento da Copa Alfa)
INSERT INTO taxa_plataforma (pagamento_id, percentual_aplicado, valor, fatura_id) VALUES
  (1, 8.00, 20.00, 1),
  (2, 8.00, 20.00, 1),
  (3, 8.00, 20.00, 1),
  (4, 8.00, 20.00, 1),
  (5, 8.00, 20.00, 1);

-- Grupos da Copa Alfa - Futebol
INSERT INTO grupo (campeonato_modalidade_id, nome) VALUES
  (1, 'Grupo A'),
  (1, 'Grupo B');

UPDATE inscricao SET grupo_id = 1 WHERE id IN (1, 3);
UPDATE inscricao SET grupo_id = 2 WHERE id IN (2, 4);

-- Algumas partidas
INSERT INTO partida
  (campeonato_modalidade_id, fase, mandante_id, visitante_id,
   placar_mandante, placar_visitante, vencedor_id, data_partida, status)
VALUES
  (1, 'GRUPOS', 1, 3, 2, 1, 1, '2026-08-05 19:00', 'FINALIZADA'),
  (1, 'GRUPOS', 2, 4, NULL, NULL, NULL, '2026-08-06 19:00', 'AGENDADA');

INSERT INTO evento_partida (partida_id, equipe_id, jogador_id, tipo, minuto) VALUES
  (1, 1, 1, 'GOL', 12),
  (1, 1, 3, 'GOL', 47),
  (1, 3, 5, 'GOL', 30);

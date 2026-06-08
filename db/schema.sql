-- =====================================================================
-- Plataforma de Gestão de Competições Universitárias
-- Script de criação do banco de dados
-- MySQL 8+ / MariaDB 10.5+
-- =====================================================================

DROP DATABASE IF EXISTS gestao_competicoes;
CREATE DATABASE gestao_competicoes
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE gestao_competicoes;

-- =====================================================================
-- 1. USUARIO
-- =====================================================================
CREATE TABLE usuario (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(120) NOT NULL,
  email       VARCHAR(160) NOT NULL UNIQUE,
  senha       VARCHAR(255) NOT NULL,
  tipo        ENUM('ADMIN','ORGANIZADOR','LIDER','ESPECTADOR') NOT NULL,
  criado_em   DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =====================================================================
-- 2. UNIVERSIDADE
-- =====================================================================
CREATE TABLE universidade (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(180) NOT NULL,
  natureza    ENUM('PUBLICA','PRIVADA') NOT NULL,
  cidade      VARCHAR(80),
  estado      CHAR(2)
) ENGINE=InnoDB;

-- =====================================================================
-- 3. ATLETICA
-- =====================================================================
CREATE TABLE atletica (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  universidade_id INT NOT NULL,
  nome            VARCHAR(120) NOT NULL,
  sigla           VARCHAR(20),
  FOREIGN KEY (universidade_id) REFERENCES universidade(id)
) ENGINE=InnoDB;

-- =====================================================================
-- 4. ORGANIZADOR
-- =====================================================================
CREATE TABLE organizador (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  usuario_admin_id  INT NOT NULL,
  atletica_id       INT,
  razao_social      VARCHAR(180) NOT NULL,
  cnpj              VARCHAR(20),
  FOREIGN KEY (usuario_admin_id) REFERENCES usuario(id),
  FOREIGN KEY (atletica_id) REFERENCES atletica(id)
) ENGINE=InnoDB;

-- =====================================================================
-- 5. PLANO_ASSINATURA
-- =====================================================================
CREATE TABLE plano_assinatura (
  id                    INT AUTO_INCREMENT PRIMARY KEY,
  nome                  VARCHAR(80) NOT NULL,
  tipo                  ENUM('FREE_TIER_COM_TAXA','POR_INSCRICAO') NOT NULL,
  valor_mensal          DECIMAL(10,2) DEFAULT 0,
  percentual_inscricao  DECIMAL(5,2) DEFAULT 0,
  ativo                 BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;

-- =====================================================================
-- 6. ASSINATURA_ORGANIZADOR
-- =====================================================================
CREATE TABLE assinatura_organizador (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  organizador_id  INT NOT NULL,
  plano_id        INT NOT NULL,
  inicio          DATE NOT NULL,
  fim             DATE,
  status          ENUM('ATIVA','CANCELADA','SUSPENSA') NOT NULL DEFAULT 'ATIVA',
  FOREIGN KEY (organizador_id) REFERENCES organizador(id),
  FOREIGN KEY (plano_id)       REFERENCES plano_assinatura(id)
) ENGINE=InnoDB;

-- =====================================================================
-- 7. MODALIDADE
-- =====================================================================
CREATE TABLE modalidade (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  nome      VARCHAR(80) NOT NULL UNIQUE,
  descricao VARCHAR(255)
) ENGINE=InnoDB;

-- =====================================================================
-- 8. CAMPEONATO
-- =====================================================================
CREATE TABLE campeonato (
  id                      INT AUTO_INCREMENT PRIMARY KEY,
  organizador_id          INT NOT NULL,
  nome                    VARCHAR(180) NOT NULL,
  ano                     INT NOT NULL,
  tipo                    ENUM('PAGO','GRATUITO') NOT NULL,
  valor_inscricao_padrao  DECIMAL(10,2) DEFAULT 0,
  data_inicio             DATE,
  data_fim                DATE,
  status                  ENUM('PENDENTE_APROVACAO','REPROVADO','INSCRICOES',
                                'EM_ANDAMENTO','FINALIZADO','RASCUNHO')
                            NOT NULL DEFAULT 'PENDENTE_APROVACAO',
  motivo_reprovacao       VARCHAR(255),
  aprovado_por_id         INT,
  aprovado_em             DATETIME,
  FOREIGN KEY (organizador_id)   REFERENCES organizador(id),
  FOREIGN KEY (aprovado_por_id)  REFERENCES usuario(id)
) ENGINE=InnoDB;

-- =====================================================================
-- 9. CAMPEONATO_MODALIDADE  (associativa Campeonato x Modalidade)
-- =====================================================================
CREATE TABLE campeonato_modalidade (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  campeonato_id   INT NOT NULL,
  modalidade_id   INT NOT NULL,
  formato         ENUM('GRUPOS_MATA_MATA','MATA_MATA','PONTOS_CORRIDOS') NOT NULL,
  vagas           INT NOT NULL,
  numero_grupos   INT DEFAULT 0,
  regulamento     TEXT,
  UNIQUE (campeonato_id, modalidade_id),
  FOREIGN KEY (campeonato_id) REFERENCES campeonato(id),
  FOREIGN KEY (modalidade_id) REFERENCES modalidade(id)
) ENGINE=InnoDB;

-- =====================================================================
-- 10. EQUIPE
-- =====================================================================
CREATE TABLE equipe (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(120) NOT NULL,
  lider_id    INT NOT NULL,
  atletica_id INT NOT NULL,
  FOREIGN KEY (lider_id)    REFERENCES usuario(id),
  FOREIGN KEY (atletica_id) REFERENCES atletica(id)
) ENGINE=InnoDB;

-- =====================================================================
-- 11. JOGADOR
-- =====================================================================
CREATE TABLE jogador (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  equipe_id   INT NOT NULL,
  nome        VARCHAR(120) NOT NULL,
  matricula   VARCHAR(40),
  documento   VARCHAR(30),
  posicao     VARCHAR(60),
  FOREIGN KEY (equipe_id) REFERENCES equipe(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================================================================
-- 12. GRUPO
-- =====================================================================
CREATE TABLE grupo (
  id                       INT AUTO_INCREMENT PRIMARY KEY,
  campeonato_modalidade_id INT NOT NULL,
  nome                     VARCHAR(20) NOT NULL,
  FOREIGN KEY (campeonato_modalidade_id)
    REFERENCES campeonato_modalidade(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================================================================
-- 13. INSCRICAO
-- =====================================================================
CREATE TABLE inscricao (
  id                       INT AUTO_INCREMENT PRIMARY KEY,
  equipe_id                INT NOT NULL,
  campeonato_modalidade_id INT NOT NULL,
  grupo_id                 INT NULL,
  status                   ENUM('PENDENTE','CONFIRMADA','RECUSADA','CANCELADA')
                             NOT NULL DEFAULT 'PENDENTE',
  data_inscricao           DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (equipe_id, campeonato_modalidade_id),
  FOREIGN KEY (equipe_id)                REFERENCES equipe(id),
  FOREIGN KEY (campeonato_modalidade_id) REFERENCES campeonato_modalidade(id),
  FOREIGN KEY (grupo_id)                 REFERENCES grupo(id)
) ENGINE=InnoDB;

-- =====================================================================
-- 14. PAGAMENTO
-- =====================================================================
CREATE TABLE pagamento (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  inscricao_id  INT NOT NULL UNIQUE,
  valor         DECIMAL(10,2) NOT NULL,
  metodo        ENUM('PIX','CARTAO','BOLETO','SIMULADO') NOT NULL,
  pago_em       DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (inscricao_id) REFERENCES inscricao(id)
) ENGINE=InnoDB;

-- =====================================================================
-- 18. FATURA  (criada antes da taxa por causa da FK)
-- =====================================================================
CREATE TABLE fatura (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  organizador_id  INT NOT NULL,
  periodo         CHAR(7) NOT NULL,            -- "AAAA-MM"
  valor_total     DECIMAL(10,2) NOT NULL,
  status          ENUM('ABERTA','PAGA','VENCIDA') NOT NULL DEFAULT 'ABERTA',
  emitida_em      DATETIME DEFAULT CURRENT_TIMESTAMP,
  vence_em        DATE,
  FOREIGN KEY (organizador_id) REFERENCES organizador(id)
) ENGINE=InnoDB;

-- =====================================================================
-- 15. TAXA_PLATAFORMA
-- =====================================================================
CREATE TABLE taxa_plataforma (
  id                    INT AUTO_INCREMENT PRIMARY KEY,
  pagamento_id          INT NOT NULL UNIQUE,
  percentual_aplicado   DECIMAL(5,2) NOT NULL,
  valor                 DECIMAL(10,2) NOT NULL,
  fatura_id             INT NULL,
  criado_em             DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (pagamento_id) REFERENCES pagamento(id),
  FOREIGN KEY (fatura_id)    REFERENCES fatura(id)
) ENGINE=InnoDB;

-- =====================================================================
-- 16. PARTIDA
-- =====================================================================
CREATE TABLE partida (
  id                        INT AUTO_INCREMENT PRIMARY KEY,
  campeonato_modalidade_id  INT NOT NULL,
  fase                      ENUM('GRUPOS','OITAVAS','QUARTAS','SEMI','FINAL','TERCEIRO')
                              NOT NULL,
  mandante_id               INT NOT NULL,
  visitante_id              INT NOT NULL,
  placar_mandante           INT,
  placar_visitante          INT,
  vencedor_id               INT NULL,
  data_partida              DATETIME,
  status                    ENUM('AGENDADA','FINALIZADA','CANCELADA')
                              NOT NULL DEFAULT 'AGENDADA',
  FOREIGN KEY (campeonato_modalidade_id) REFERENCES campeonato_modalidade(id),
  FOREIGN KEY (mandante_id)  REFERENCES equipe(id),
  FOREIGN KEY (visitante_id) REFERENCES equipe(id),
  FOREIGN KEY (vencedor_id)  REFERENCES equipe(id)
) ENGINE=InnoDB;

-- =====================================================================
-- 17. EVENTO_PARTIDA
-- =====================================================================
CREATE TABLE evento_partida (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  partida_id  INT NOT NULL,
  equipe_id   INT NOT NULL,
  jogador_id  INT,
  tipo        ENUM('GOL','PONTO','FALTA','CARTAO_AMARELO','CARTAO_VERMELHO') NOT NULL,
  minuto      INT,
  FOREIGN KEY (partida_id) REFERENCES partida(id) ON DELETE CASCADE,
  FOREIGN KEY (equipe_id)  REFERENCES equipe(id),
  FOREIGN KEY (jogador_id) REFERENCES jogador(id)
) ENGINE=InnoDB;

-- =====================================================================
-- ÍNDICES auxiliares
-- =====================================================================
CREATE INDEX idx_campeonato_organizador ON campeonato(organizador_id);
CREATE INDEX idx_inscricao_campmod      ON inscricao(campeonato_modalidade_id);
CREATE INDEX idx_partida_campmod        ON partida(campeonato_modalidade_id);
CREATE INDEX idx_taxa_fatura            ON taxa_plataforma(fatura_id);

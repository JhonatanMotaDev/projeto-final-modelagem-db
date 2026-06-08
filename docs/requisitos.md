# Requisitos do Produto e Regras de Negócio

## Visão Geral

Plataforma especializada em **inscrição e gestão de competições universitárias**, voltada para atléticas e organizadores de torneios em universidades públicas e privadas. Centraliza o que hoje é feito de forma manual (formulários, planilhas e grupos de WhatsApp) em um único ambiente digital.

### Modelo de Negócio
- **Eventos pagos** — a plataforma cobra uma **taxa por inscrição** (percentual sobre o valor pago pela equipe).
- **Eventos gratuitos (free tier)** — o organizador paga uma **taxa de uso mensal** para utilizar os recursos.

### Objetivo
Profissionalizar e centralizar a organização do esporte universitário de forma simples, acessível e escalável.

---

## 1. Requisitos Funcionais

### 1.1 Organizador (atlética, liga ou federação universitária)

| Código | Descrição |
|--------|-----------|
| RF01   | Contratar um plano (Free Tier com taxa de uso ou Pago por Inscrição) |
| RF02   | Criar campeonato (nome, modalidades, datas, regulamento, valor de inscrição, tipo pago/gratuito) |
| RF03   | Definir formato (fase única, grupos, mata-mata, grupos + mata-mata) |
| RF04   | Aprovar ou recusar inscrições de equipes |
| RF05   | Gerar tabelas de jogos automaticamente após fechamento das inscrições |
| RF06   | Registrar resultados das partidas; sistema atualiza classificação e chaveamento |
| RF07   | Acompanhar receita do campeonato e taxas devidas à plataforma |

### 1.2 Líder de Equipe

| Código | Descrição |
|--------|-----------|
| RF08   | Criar equipe vinculada a uma atlética |
| RF09   | Cadastrar jogadores (com documento, curso, matrícula) |
| RF10   | Inscrever a equipe em um campeonato e pagar a inscrição |
| RF11   | Acompanhar jogos e classificação da própria equipe |

### 1.3 Espectador / Público Externo

| Código | Descrição |
|--------|-----------|
| RF12   | Visualizar campeonatos públicos, tabela de jogos, classificação e resultados |

### 1.4 Plataforma (regras automáticas)

| Código | Descrição |
|--------|-----------|
| RF13   | Calcular automaticamente a taxa por inscrição quando o campeonato é pago |
| RF14   | Cobrar a assinatura mensal do organizador quando o campeonato é gratuito |
| RF15   | Emitir fatura mensal para o organizador |

---

## 2. Requisitos Não-Funcionais

- **RNF01 — Persistência:** todos os dados precisam ser persistidos em banco relacional (MySQL).
- **RNF02 — Acesso multi-perfil:** três perfis distintos (Organizador, Líder, Espectador) com permissões diferentes.
- **RNF03 — Histórico financeiro:** taxas e faturas devem ser armazenadas com snapshot do percentual aplicado na época.
- **RNF04 — Integridade referencial:** todas as relações entre entidades protegidas por FKs.
- **RNF05 — Unicidade:** uma equipe não pode se inscrever duas vezes na mesma modalidade do mesmo campeonato.

---

## 3. Regras de Negócio

| Código | Regra |
|--------|-------|
| RN01   | Cada campeonato pertence a um único organizador, mas pode ter várias modalidades |
| RN02   | Uma equipe só joga se a inscrição estiver com status `CONFIRMADA` |
| RN03   | Uma equipe não pode se inscrever duas vezes na mesma modalidade do mesmo campeonato |
| RN04   | Um jogador só pode estar em uma equipe por modalidade |
| RN05   | Em campeonatos pagos, ao confirmar pagamento, é gerada automaticamente uma `TaxaPlataforma` |
| RN06   | Em campeonatos gratuitos, sem assinatura ativa o organizador não pode criar novos campeonatos |
| RN07   | Classificação no grupo: (1) pontos, (2) saldo, (3) gols pró, (4) confronto direto |
| RN08   | Resultado de partida só pode ser lançado pelo organizador ou árbitro designado |
| RN09   | Faturas agregam todas as taxas e assinaturas do organizador no período mensal |
| RN10   | Universidade tem natureza PÚBLICA ou PRIVADA; cada atlética pertence a uma única universidade |

---

## 4. Atores e Permissões

| Ação                              | Organizador | Líder | Espectador |
|-----------------------------------|:-----------:|:-----:|:----------:|
| Criar campeonato                  | ✓           |       |            |
| Aprovar inscrições                | ✓           |       |            |
| Lançar placar                     | ✓           |       |            |
| Criar equipe                      |             | ✓     |            |
| Inscrever equipe                  |             | ✓     |            |
| Pagar inscrição                   |             | ✓     |            |
| Ver campeonatos públicos          | ✓           | ✓     | ✓          |
| Ver classificação                 | ✓           | ✓     | ✓          |

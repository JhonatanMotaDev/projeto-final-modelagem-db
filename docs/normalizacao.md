# Aplicação das Regras de Normalização

O modelo de banco está em **Terceira Forma Normal (3FN)**. Abaixo, a justificativa por forma normal.

---

## 1ª Forma Normal (1FN)

> **Regra:** todos os atributos devem ser atômicos e não pode haver grupos repetitivos.

### Aplicação no modelo

| Situação que poderia violar 1FN | Solução adotada |
|---|---|
| Uma equipe tem vários jogadores → tentação de salvar `jogadores: "João, Pedro, Lucas"` em `Equipe` | Criada a tabela `jogador` separada, com `equipe_id` como FK |
| Um campeonato tem várias modalidades → tentação de salvar `modalidades: "Futebol, Vôlei"` | Criada a tabela associativa `campeonato_modalidade` |
| Uma partida tem vários eventos (gols, cartões) | Criada a tabela `evento_partida` |
| Um grupo tem várias equipes | Modelado via `inscricao.grupo_id` (cada inscrição aponta para o grupo) |

Resultado: nenhuma coluna armazena listas, conjuntos ou estruturas complexas.

---

## 2ª Forma Normal (2FN)

> **Regra:** já está em 1FN **e** todo atributo não-chave depende da chave **inteira** (não apenas de parte dela).

### Aplicação no modelo

A 2FN é relevante quando há **chaves compostas**. No nosso modelo, todas as tabelas usam chave primária artificial (`id INT AUTO_INCREMENT`), o que evita a maior parte das anomalias de 2FN, mas a regra é respeitada nas **chaves naturais compostas** declaradas via `UNIQUE`:

| Tabela | Chave composta | Atributos dependentes |
|---|---|---|
| `inscricao` | `UNIQUE (equipe_id, campeonato_modalidade_id)` | `status`, `data_inscricao`, `grupo_id` — todos dependem da combinação completa |
| `campeonato_modalidade` | `UNIQUE (campeonato_id, modalidade_id)` | `formato`, `vagas`, `regulamento` — todos dependem da combinação completa |

Atributos que descreveriam apenas parte da chave foram movidos:
- Atributos do pagamento (`valor`, `metodo`, `pago_em`) **não** ficam em `inscricao` → foram para `pagamento`.
- Atributos do jogador (`matricula`, `documento`) **não** ficam em `equipe` → foram para `jogador`.

---

## 3ª Forma Normal (3FN)

> **Regra:** já está em 2FN **e** não há dependências transitivas (atributo não-chave dependendo de outro atributo não-chave).

### Aplicação no modelo

Identificamos e eliminamos as seguintes dependências transitivas potenciais:

| Dependência transitiva que poderia existir | Como foi eliminada |
|---|---|
| `equipe.universidade` dependeria de `equipe.atletica_id` | `universidade_id` mora em `atletica`; equipe só conhece `atletica_id` |
| `campeonato.nome_modalidade` dependeria de `campeonato.modalidade_id` | Modalidades estão em `campeonato_modalidade`, e o nome mora em `modalidade` |
| `inscricao.nome_torneio` dependeria de `inscricao.campeonato_id` | A inscrição referencia `campeonato_modalidade_id`; nome do campeonato vem por JOIN |
| `assinatura_organizador.valor_mensal` dependeria de `plano_id` | `valor_mensal` mora em `plano_assinatura`; a assinatura só armazena `plano_id` |
| `usuario.saldo` (caso fosse colocado direto) | Saldo seria de uma carteira, mas como o modelo final removeu apostas, o saldo não existe. Em modelos com carteira, a separação `Usuario` ↔ `Carteira` resolveria a dependência |

### Snapshots intencionais (decisão consciente, não viola 3FN)

Alguns campos guardam **valores históricos**, não atributos dependentes:

- `taxa_plataforma.percentual_aplicado` — congela o percentual no momento da cobrança. Se o plano for alterado depois (de 8% para 10%), a taxa antiga continua válida com 8%. Isso não é dependência transitiva; é um **fato histórico**.
- `taxa_plataforma.valor` — calculado a partir de `pagamento.valor × percentual_aplicado`, armazenado para auditoria e estabilidade.
- `fatura.valor_total` — soma das taxas e assinaturas do período. Armazenado para snapshot de cobrança.

Esses campos representam o estado financeiro no momento da transação e não dependem de relacionamentos vivos no banco.

---

## Resumo

| Forma Normal | Status | Justificativa |
|---|---|---|
| 1FN | ✓ | Todos os atributos atômicos; sem grupos repetitivos |
| 2FN | ✓ | Atributos descrevem a chave inteira (relevante em `inscricao` e `campeonato_modalidade`) |
| 3FN | ✓ | Sem dependências transitivas; snapshots financeiros são fatos históricos, não duplicação |

O modelo evita as três principais anomalias:
- **Inserção** — é possível cadastrar uma universidade sem nenhuma atlética, uma modalidade sem nenhum campeonato, etc.
- **Atualização** — alterar o nome de uma modalidade ou universidade exige UM UPDATE em UMA linha.
- **Exclusão** — remover um jogador não afeta a equipe; remover uma equipe não afeta a atlética.

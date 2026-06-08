# UniCopa — Gestão de Competições Universitárias

Trabalho de Banco de Dados. Plataforma para inscrição e gestão de competições universitárias, voltada para atléticas e organizadores de torneios em universidades públicas e privadas.

## Estrutura

```
cartolas/
├── index.html              # Landing page
├── pages/
│   ├── dashboard.html      # Painel do organizador
│   ├── campeonato-novo.html# Criação de campeonato
│   ├── campeonato.html     # Detalhe (Inscrições/Grupos/Chaveamento/Partidas)
│   ├── equipe-nova.html    # Criar equipe + jogadores
│   └── inscricao.html      # Inscrever equipe + pagamento
├── css/style.css
├── js/
│   ├── storage.js          # CRUD em localStorage
│   ├── seed.js             # Dados de exemplo
│   ├── chaveamento.js      # Sorteio de grupos + bracket
│   └── billing.js          # Taxa por inscrição + fatura
├── db/
│   ├── schema.sql          # DDL MySQL (18 tabelas)
│   └── seed.sql            # Dados de exemplo SQL
└── docs/
    ├── requisitos.md       # Requisitos e regras de negócio
    └── normalizacao.md     # 1FN, 2FN, 3FN explicadas
```

## Como rodar o protótipo

1. Abra `index.html` direto no navegador (duplo clique). Não precisa de servidor.
2. Crie uma conta em **Criar conta grátis** ou use uma conta de demonstração na tela de login:
   - 👑 `admin@unicopa.com` / `admin123` — admin (aprova eventos)
   - 🏟️ `ana@uniA.edu` / `123` — organizadora
   - ⚽ `carla@uniA.edu` / `123` — líder de equipe
   - 👀 `gabi@uniA.edu` / `123` — espectadora
3. Para resetar os dados, abra o DevTools (F12) → Console → `DB.reset(); location.reload()`.

## Fluxo de aprovação

1. **Organizador** cria um evento → vai para `PENDENTE_APROVACAO`.
2. **Admin** entra no painel `pages/admin.html` e aprova/recusa o evento.
3. Após aprovado, o evento fica público com `INSCRICOES` abertas.
4. **Líder** cria sua equipe e inscreve em uma modalidade → vai para `PENDENTE`.
5. **Organizador** do evento aprova a inscrição na aba "Inscrições" → vira `CONFIRMADA`.
6. Sorteio de grupos, lançamento de placares, mata-mata.

## Como rodar o banco

```bash
mysql -u root -p < db/schema.sql
mysql -u root -p < db/seed.sql
```

ou via cliente gráfico (DBeaver, MySQL Workbench): abrir e executar `schema.sql` e depois `seed.sql`.

### Queries de teste

```sql
USE gestao_competicoes;

-- Campeonatos por organizador
SELECT c.nome, o.razao_social, c.status, c.tipo
FROM campeonato c
JOIN organizador o ON o.id = c.organizador_id;

-- Receita do organizador 1 (taxas devidas à plataforma)
SELECT SUM(t.valor) AS total_taxa
FROM taxa_plataforma t
JOIN pagamento p     ON p.id = t.pagamento_id
JOIN inscricao i     ON i.id = p.inscricao_id
JOIN campeonato_modalidade cm ON cm.id = i.campeonato_modalidade_id
JOIN campeonato c    ON c.id = cm.campeonato_id
WHERE c.organizador_id = 1;

-- Classificação do Grupo A (Copa Alfa Futebol)
SELECT e.nome AS equipe,
       SUM(CASE WHEN (e.id = p.mandante_id  AND p.placar_mandante > p.placar_visitante)
                  OR (e.id = p.visitante_id AND p.placar_visitante > p.placar_mandante)
                THEN 3
                WHEN p.placar_mandante = p.placar_visitante THEN 1
                ELSE 0 END) AS pontos
FROM inscricao i
JOIN equipe e  ON e.id = i.equipe_id
LEFT JOIN partida p ON (p.mandante_id = e.id OR p.visitante_id = e.id)
                   AND p.fase = 'GRUPOS'
                   AND p.status = 'FINALIZADA'
WHERE i.grupo_id = 1
GROUP BY e.id, e.nome
ORDER BY pontos DESC;
```

## Entregáveis do trabalho

- [x] `docs/requisitos.md` — requisitos funcionais e regras de negócio
- [x] `docs/normalizacao.md` — aplicação de 1FN, 2FN, 3FN
- [x] `db/schema.sql` — DDL completo (18 tabelas, com FKs e índices)
- [x] `db/seed.sql` — dados de exemplo
- [x] Protótipo HTML/CSS/JS funcional
- [ ] Diagrama ER (desenhar no draw.io / dbdiagram.io a partir do schema)
- [ ] Diagrama de Classes UML (desenhar no draw.io a partir do `docs/normalizacao.md` + schema)

## Modelo de negócio

| Tipo de evento | Quem paga? | Como? |
|---|---|---|
| **Pago** | Equipes pagam a inscrição | Plataforma cobra **% sobre cada inscrição** (taxa de marketplace) |
| **Gratuito** | Equipes não pagam nada | Organizador paga **mensalidade fixa** (free tier com taxa de uso) |

Veja `docs/requisitos.md` para detalhes completos das regras.

# projeto-final-modelagem-db
Repositório utilizado para armazenar de forma remota os arquivos que compõe o projeto Squadra, que faz parte da matéria de modelagem conceitural de bancos de dados, advinda do curso de Engenharia de Computação

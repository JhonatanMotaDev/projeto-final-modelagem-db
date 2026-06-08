# Modelo Conceitual — Diagrama Entidade-Relacionamento (ER)

> Apenas **entidades e relacionamentos** (sem atributos). Para os atributos, ver o diagrama UML.

## Entidades (18)

1. **Usuario**
2. **Universidade**
3. **Atletica**
4. **Organizador**
5. **PlanoAssinatura**
6. **AssinaturaOrganizador**
7. **Modalidade**
8. **Campeonato**
9. **CampeonatoModalidade**
10. **Equipe**
11. **Jogador**
12. **Grupo**
13. **Inscricao**
14. **Pagamento**
15. **TaxaPlataforma**
16. **Partida**
17. **EventoPartida**
18. **Fatura**

---

## Relacionamentos e cardinalidades (notação min,max)

| Entidade A | Cardinalidade A | Relacionamento | Cardinalidade B | Entidade B |
|---|:---:|---|:---:|---|
| Universidade        | (1,1) | abriga                | (0,N) | Atletica |
| Atletica            | (1,1) | atua como             | (0,1) | Organizador |
| Usuario             | (1,1) | administra            | (0,N) | Organizador |
| Usuario *(ADMIN)*   | (1,1) | aprova                | (0,N) | Campeonato |
| Organizador         | (1,1) | contrata              | (0,N) | AssinaturaOrganizador |
| PlanoAssinatura     | (1,1) | é base de             | (0,N) | AssinaturaOrganizador |
| Organizador         | (1,1) | cria                  | (0,N) | Campeonato |
| Organizador         | (1,1) | recebe                | (0,N) | Fatura |
| Campeonato          | (1,1) | oferece               | (1,N) | CampeonatoModalidade |
| Modalidade          | (1,1) | aparece em            | (0,N) | CampeonatoModalidade |
| CampeonatoModalidade| (1,1) | organiza-se em        | (0,N) | Grupo |
| CampeonatoModalidade| (1,1) | recebe                | (0,N) | Inscricao |
| CampeonatoModalidade| (1,1) | disputa               | (0,N) | Partida |
| Usuario             | (1,1) | lidera                | (0,N) | Equipe |
| Atletica            | (1,1) | representa            | (0,N) | Equipe |
| Equipe              | (1,1) | contém                | (1,N) | Jogador |
| Equipe              | (1,1) | realiza               | (0,N) | Inscricao |
| Grupo               | (0,1) | agrupa                | (0,N) | Inscricao |
| Inscricao           | (1,1) | gera                  | (0,1) | Pagamento |
| Pagamento           | (1,1) | origina               | (0,1) | TaxaPlataforma |
| Fatura              | (0,1) | consolida             | (0,N) | TaxaPlataforma |
| Equipe              | (1,1) | joga como mandante    | (0,N) | Partida |
| Equipe              | (1,1) | joga como visitante   | (0,N) | Partida |
| Equipe              | (0,1) | vence                 | (0,N) | Partida |
| Partida             | (1,1) | possui                | (0,N) | EventoPartida |
| Equipe              | (1,1) | autora de             | (0,N) | EventoPartida |
| Jogador             | (0,1) | participa de          | (0,N) | EventoPartida |

> A `Partida` referencia `Equipe` **três vezes** (mandante, visitante, vencedor), por isso aparece três linhas distintas.
> A `Inscricao` é a entidade associativa que materializa o N:N entre `Equipe` e `CampeonatoModalidade`.

---

## ER em formato Mermaid

> Cole esse trecho em qualquer renderizador de Mermaid (VS Code, GitHub, Notion, etc.) para visualizar.

```mermaid
erDiagram
    UNIVERSIDADE              ||--o{ ATLETICA              : abriga
    ATLETICA                  ||--o| ORGANIZADOR           : "atua como"
    USUARIO                   ||--o{ ORGANIZADOR           : administra
    USUARIO                   ||--o{ CAMPEONATO            : aprova
    ORGANIZADOR               ||--o{ ASSINATURA_ORGANIZADOR: contrata
    PLANO_ASSINATURA          ||--o{ ASSINATURA_ORGANIZADOR: "base de"
    ORGANIZADOR               ||--o{ CAMPEONATO            : cria
    ORGANIZADOR               ||--o{ FATURA                : recebe
    CAMPEONATO                ||--|{ CAMPEONATO_MODALIDADE : oferece
    MODALIDADE                ||--o{ CAMPEONATO_MODALIDADE : "aparece em"
    CAMPEONATO_MODALIDADE     ||--o{ GRUPO                 : "organiza-se em"
    CAMPEONATO_MODALIDADE     ||--o{ INSCRICAO             : recebe
    CAMPEONATO_MODALIDADE     ||--o{ PARTIDA               : disputa
    USUARIO                   ||--o{ EQUIPE                : lidera
    ATLETICA                  ||--o{ EQUIPE                : representa
    EQUIPE                    ||--|{ JOGADOR               : contém
    EQUIPE                    ||--o{ INSCRICAO             : realiza
    GRUPO                     |o--o{ INSCRICAO             : agrupa
    INSCRICAO                 ||--o| PAGAMENTO             : gera
    PAGAMENTO                 ||--o| TAXA_PLATAFORMA       : origina
    FATURA                    |o--o{ TAXA_PLATAFORMA       : consolida
    EQUIPE                    ||--o{ PARTIDA               : "joga (mandante)"
    EQUIPE                    ||--o{ PARTIDA               : "joga (visitante)"
    EQUIPE                    |o--o{ PARTIDA               : vence
    PARTIDA                   ||--o{ EVENTO_PARTIDA        : possui
    EQUIPE                    ||--o{ EVENTO_PARTIDA        : "autora de"
    JOGADOR                   |o--o{ EVENTO_PARTIDA        : "participa de"
```

### Legenda da notação Crow's Foot (Mermaid)

| Símbolo | Significado |
|---|---|
| `||`   | Exatamente um (1,1) |
| `o|`   | Zero ou um (0,1) |
| `|{`   | Um ou muitos (1,N) |
| `o{`   | Zero ou muitos (0,N) |

---

## ER em diagrama textual (visão geral)

```
                        ┌──────────────┐
                        │ UNIVERSIDADE │
                        └──────┬───────┘
                          (1,1)│ abriga
                          (0,N)▼
                        ┌──────────────┐
                        │  ATLETICA    │
                        └──┬───────────┘
                           │ (1,1)
              "atua como"  │ (0,1)
                           ▼
         ┌─────────────┐ ┌──────────────┐ ┌─────────────────────┐
         │  USUARIO    │ │ ORGANIZADOR  │─│  ASSINATURA_ORG     │
         │ (ADMIN/ORG/ │─│              │ └──────────┬──────────┘
         │  LIDER/ESP) │ └──────┬───────┘            │
         └──┬──────────┘   cria │                    │ (N,1)
   "lidera" │ (1,1)             ▼ (0,N)              ▼
            ▼ (0,N)      ┌──────────────┐    ┌─────────────────┐
       ┌────────┐        │  CAMPEONATO  │    │ PLANO_ASSINATURA│
       │ EQUIPE │        └──────┬───────┘    └─────────────────┘
       └──┬─────┘               │ (1,N)
   (1,N)  │ contém              ▼
          ▼                ┌──────────────────────┐
       ┌────────┐          │ CAMPEONATO_MODALIDADE│◄──── MODALIDADE
       │JOGADOR │          └──┬────────┬──────┬───┘
       └────────┘             │        │      │
                       (0,N)  │  (0,N) │ (0,N)│ disputa
                              ▼        ▼      ▼
                       ┌───────────┐ ┌──────┐ ┌──────────┐
                       │ INSCRICAO │ │GRUPO │ │ PARTIDA  │
                       └─────┬─────┘ └──────┘ └─────┬────┘
                       (0,1) │                      │ (0,N)
                             ▼                      ▼
                       ┌───────────┐         ┌────────────────┐
                       │ PAGAMENTO │         │ EVENTO_PARTIDA │
                       └─────┬─────┘         └────────────────┘
                       (0,1) │
                             ▼
                       ┌─────────────────┐
                       │ TAXA_PLATAFORMA │──► FATURA
                       └─────────────────┘
```

---

## Restrições de integridade adicionais

- `UNIQUE(equipe_id, campeonato_modalidade_id)` em **Inscricao** → uma equipe só se inscreve uma vez por modalidade.
- `UNIQUE(campeonato_id, modalidade_id)` em **CampeonatoModalidade** → uma modalidade aparece uma única vez por campeonato.
- `UNIQUE(inscricao_id)` em **Pagamento** → uma inscrição tem no máximo um pagamento.
- `UNIQUE(pagamento_id)` em **TaxaPlataforma** → um pagamento gera no máximo uma taxa.
- `Carteira.usuario_id` *(modelo opcional, não está no banco final)* `UNIQUE` → 1:1.

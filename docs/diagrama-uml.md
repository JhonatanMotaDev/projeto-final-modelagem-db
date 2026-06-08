# Diagrama de Classes — UML

> Entidades com **atributos, métodos e cardinalidades**.

## 1. Listagem das classes

### 1.1 `Usuario`
```
+ id: int                       «PK»
+ nome: string
+ email: string                 «unique»
+ senha: string
+ tipo: enum {ADMIN, ORGANIZADOR, LIDER, ESPECTADOR}
+ criado_em: datetime
─────────────────────────────────
+ autenticar(email, senha): bool
+ alterarTipo(novo): void
```

### 1.2 `Universidade`
```
+ id: int                       «PK»
+ nome: string
+ natureza: enum {PUBLICA, PRIVADA}
+ cidade: string
+ estado: char(2)
```

### 1.3 `Atletica`
```
+ id: int                       «PK»
+ universidade_id: int          «FK → Universidade»
+ nome: string
+ sigla: string
```

### 1.4 `Organizador`
```
+ id: int                       «PK»
+ usuario_admin_id: int         «FK → Usuario»
+ atletica_id: int  [0..1]      «FK → Atletica»
+ razao_social: string
+ cnpj: string  [0..1]
─────────────────────────────────
+ criarCampeonato(): Campeonato
+ aprovarInscricao(insc): void
+ resumoFinanceiro(): Decimal
```

### 1.5 `PlanoAssinatura`
```
+ id: int                       «PK»
+ nome: string
+ tipo: enum {FREE_TIER_COM_TAXA, POR_INSCRICAO}
+ valor_mensal: decimal
+ percentual_inscricao: decimal
+ ativo: bool
```

### 1.6 `AssinaturaOrganizador`
```
+ id: int                       «PK»
+ organizador_id: int           «FK → Organizador»
+ plano_id: int                 «FK → PlanoAssinatura»
+ inicio: date
+ fim: date  [0..1]
+ status: enum {ATIVA, CANCELADA, SUSPENSA}
```

### 1.7 `Modalidade`
```
+ id: int                       «PK»
+ nome: string                  «unique»
+ descricao: string
```

### 1.8 `Campeonato`
```
+ id: int                       «PK»
+ organizador_id: int           «FK → Organizador»
+ nome: string
+ ano: int
+ tipo: enum {PAGO, GRATUITO}
+ valor_inscricao_padrao: decimal
+ data_inicio: date
+ data_fim: date
+ status: enum {PENDENTE_APROVACAO, REPROVADO, INSCRICOES,
                EM_ANDAMENTO, FINALIZADO, RASCUNHO}
+ aprovado_por_id: int  [0..1]  «FK → Usuario(ADMIN)»
+ aprovado_em: datetime [0..1]
+ motivo_reprovacao: string [0..1]
─────────────────────────────────
+ submeterAprovacao(): void
+ aprovar(adminId): void
+ reprovar(adminId, motivo): void
+ abrirInscricoes(): void
+ encerrar(): void
```

### 1.9 `CampeonatoModalidade`
```
+ id: int                       «PK»
+ campeonato_id: int            «FK → Campeonato»
+ modalidade_id: int            «FK → Modalidade»
+ formato: enum {GRUPOS_MATA_MATA, MATA_MATA, PONTOS_CORRIDOS}
+ vagas: int
+ numero_grupos: int
+ regulamento: text
─────────────────────────────────
+ sortearGrupos(): void
+ gerarPartidasGrupos(): void
+ gerarMataMata(): void
```

### 1.10 `Equipe`
```
+ id: int                       «PK»
+ nome: string
+ lider_id: int                 «FK → Usuario(LIDER)»
+ atletica_id: int              «FK → Atletica»
─────────────────────────────────
+ adicionarJogador(j): void
+ inscreverEm(cm): Inscricao
```

### 1.11 `Jogador`
```
+ id: int                       «PK»
+ equipe_id: int                «FK → Equipe»
+ nome: string
+ matricula: string
+ documento: string
+ posicao: string
```

### 1.12 `Grupo`
```
+ id: int                       «PK»
+ campeonato_modalidade_id: int «FK → CampeonatoModalidade»
+ nome: string                  «Ex.: "Grupo A"»
─────────────────────────────────
+ classificacao(): List<Equipe>
```

### 1.13 `Inscricao`
```
+ id: int                       «PK»
+ equipe_id: int                «FK → Equipe»
+ campeonato_modalidade_id: int «FK → CampeonatoModalidade»
+ grupo_id: int  [0..1]         «FK → Grupo»
+ status: enum {PENDENTE, CONFIRMADA, RECUSADA, CANCELADA}
+ data_inscricao: datetime
─────────────────────────────────
+ confirmar(): void
+ recusar(motivo): void
+ cancelar(): void
```

### 1.14 `Pagamento`
```
+ id: int                       «PK»
+ inscricao_id: int             «FK, unique → Inscricao»
+ valor: decimal
+ metodo: enum {PIX, CARTAO, BOLETO, SIMULADO}
+ pago_em: datetime
─────────────────────────────────
+ processar(): TaxaPlataforma
```

### 1.15 `TaxaPlataforma`
```
+ id: int                       «PK»
+ pagamento_id: int             «FK, unique → Pagamento»
+ percentual_aplicado: decimal
+ valor: decimal
+ fatura_id: int  [0..1]        «FK → Fatura»
+ criado_em: datetime
```

### 1.16 `Partida`
```
+ id: int                       «PK»
+ campeonato_modalidade_id: int «FK → CampeonatoModalidade»
+ fase: enum {GRUPOS, OITAVAS, QUARTAS, SEMI, FINAL, TERCEIRO}
+ mandante_id: int              «FK → Equipe»
+ visitante_id: int             «FK → Equipe»
+ placar_mandante: int  [0..1]
+ placar_visitante: int [0..1]
+ vencedor_id: int  [0..1]      «FK → Equipe»
+ data_partida: datetime
+ status: enum {AGENDADA, FINALIZADA, CANCELADA}
─────────────────────────────────
+ registrarPlacar(m, v): void
+ cancelar(): void
```

### 1.17 `EventoPartida`
```
+ id: int                       «PK»
+ partida_id: int               «FK → Partida»
+ equipe_id: int                «FK → Equipe»
+ jogador_id: int  [0..1]       «FK → Jogador»
+ tipo: enum {GOL, PONTO, FALTA, CARTAO_AMARELO, CARTAO_VERMELHO}
+ minuto: int
```

### 1.18 `Fatura`
```
+ id: int                       «PK»
+ organizador_id: int           «FK → Organizador»
+ periodo: char(7)              «Ex.: "2026-06"»
+ valor_total: decimal
+ status: enum {ABERTA, PAGA, VENCIDA}
+ emitida_em: datetime
+ vence_em: date
─────────────────────────────────
+ consolidar(): void
+ marcarPaga(): void
```

---

## 2. Associações com cardinalidade

| Origem                | Multiplicidade | Destino                 | Papel / Observação |
|---|:---:|---|---|
| Universidade `1`      | ←→ `0..*`      | Atletica                | abriga |
| Atletica `1`          | ←→ `0..1`      | Organizador             | atua como (atlética pode ser organizadora) |
| Usuario `1`           | ←→ `0..*`      | Organizador             | administra |
| Usuario(ADMIN) `1`    | ←→ `0..*`      | Campeonato              | aprova/reprova |
| Organizador `1`       | ←→ `0..*`      | AssinaturaOrganizador   | contrata |
| PlanoAssinatura `1`   | ←→ `0..*`      | AssinaturaOrganizador   | base do plano |
| Organizador `1`       | ←→ `0..*`      | Campeonato              | cria |
| Organizador `1`       | ←→ `0..*`      | Fatura                  | recebe |
| Campeonato `1`        | ←→ `1..*`      | CampeonatoModalidade    | oferece |
| Modalidade `1`        | ←→ `0..*`      | CampeonatoModalidade    | aparece em |
| CampeonatoModalidade `1` | ←→ `0..*`   | Grupo                   | organiza-se em |
| CampeonatoModalidade `1` | ←→ `0..*`   | Inscricao               | recebe inscrições |
| CampeonatoModalidade `1` | ←→ `0..*`   | Partida                 | disputa |
| Usuario(LIDER) `1`    | ←→ `0..*`      | Equipe                  | lidera |
| Atletica `1`          | ←→ `0..*`      | Equipe                  | representa |
| Equipe `1`            | ←→ `1..*`      | Jogador                 | contém |
| Equipe `1`            | ←→ `0..*`      | Inscricao               | realiza |
| Grupo `0..1`          | ←→ `0..*`      | Inscricao               | agrupa |
| Inscricao `1`         | ←→ `0..1`      | Pagamento               | gera |
| Pagamento `1`         | ←→ `0..1`      | TaxaPlataforma          | origina |
| Fatura `0..1`         | ←→ `0..*`      | TaxaPlataforma          | consolida |
| Equipe `1`            | ←→ `0..*`      | Partida (mandante)      | joga como mandante |
| Equipe `1`            | ←→ `0..*`      | Partida (visitante)     | joga como visitante |
| Equipe `0..1`         | ←→ `0..*`      | Partida (vencedor)      | vence |
| Partida `1`           | ←→ `0..*`      | EventoPartida           | possui |
| Equipe `1`            | ←→ `0..*`      | EventoPartida           | autora de |
| Jogador `0..1`        | ←→ `0..*`      | EventoPartida           | participa de |

---

## 3. Diagrama UML em Mermaid

> Renderize em VS Code (extensão Mermaid), GitHub, Notion, draw.io ou em mermaid.live.

```mermaid
classDiagram
    class Usuario {
        +int id
        +string nome
        +string email
        +string senha
        +TipoUsuario tipo
        +datetime criado_em
        +autenticar()
    }
    class Universidade {
        +int id
        +string nome
        +Natureza natureza
        +string cidade
        +char estado
    }
    class Atletica {
        +int id
        +string nome
        +string sigla
    }
    class Organizador {
        +int id
        +string razao_social
        +string cnpj
        +criarCampeonato()
        +aprovarInscricao()
    }
    class PlanoAssinatura {
        +int id
        +string nome
        +TipoPlano tipo
        +decimal valor_mensal
        +decimal percentual_inscricao
    }
    class AssinaturaOrganizador {
        +int id
        +date inicio
        +date fim
        +StatusAssinatura status
    }
    class Modalidade {
        +int id
        +string nome
        +string descricao
    }
    class Campeonato {
        +int id
        +string nome
        +int ano
        +TipoEvento tipo
        +decimal valor_inscricao_padrao
        +date data_inicio
        +date data_fim
        +StatusCampeonato status
        +string motivo_reprovacao
        +datetime aprovado_em
        +submeterAprovacao()
        +aprovar()
        +reprovar()
    }
    class CampeonatoModalidade {
        +int id
        +Formato formato
        +int vagas
        +int numero_grupos
        +text regulamento
        +sortearGrupos()
        +gerarMataMata()
    }
    class Equipe {
        +int id
        +string nome
        +adicionarJogador()
        +inscreverEm()
    }
    class Jogador {
        +int id
        +string nome
        +string matricula
        +string documento
        +string posicao
    }
    class Grupo {
        +int id
        +string nome
        +classificacao()
    }
    class Inscricao {
        +int id
        +StatusInscricao status
        +datetime data_inscricao
        +confirmar()
        +recusar()
    }
    class Pagamento {
        +int id
        +decimal valor
        +MetodoPagamento metodo
        +datetime pago_em
        +processar()
    }
    class TaxaPlataforma {
        +int id
        +decimal percentual_aplicado
        +decimal valor
        +datetime criado_em
    }
    class Partida {
        +int id
        +Fase fase
        +int placar_mandante
        +int placar_visitante
        +datetime data_partida
        +StatusPartida status
        +registrarPlacar()
    }
    class EventoPartida {
        +int id
        +TipoEvento tipo
        +int minuto
    }
    class Fatura {
        +int id
        +char periodo
        +decimal valor_total
        +StatusFatura status
        +date vence_em
        +consolidar()
    }

    Universidade "1" --> "0..*" Atletica : abriga
    Atletica "1" --> "0..1" Organizador : "atua como"
    Usuario "1" --> "0..*" Organizador : administra
    Usuario "1" --> "0..*" Campeonato : aprova
    Organizador "1" --> "0..*" AssinaturaOrganizador : contrata
    PlanoAssinatura "1" --> "0..*" AssinaturaOrganizador : "base de"
    Organizador "1" --> "0..*" Campeonato : cria
    Organizador "1" --> "0..*" Fatura : recebe
    Campeonato "1" --> "1..*" CampeonatoModalidade : oferece
    Modalidade "1" --> "0..*" CampeonatoModalidade : "aparece em"
    CampeonatoModalidade "1" --> "0..*" Grupo : "organiza-se em"
    CampeonatoModalidade "1" --> "0..*" Inscricao : recebe
    CampeonatoModalidade "1" --> "0..*" Partida : disputa
    Usuario "1" --> "0..*" Equipe : lidera
    Atletica "1" --> "0..*" Equipe : representa
    Equipe "1" --> "1..*" Jogador : contém
    Equipe "1" --> "0..*" Inscricao : realiza
    Grupo "0..1" --> "0..*" Inscricao : agrupa
    Inscricao "1" --> "0..1" Pagamento : gera
    Pagamento "1" --> "0..1" TaxaPlataforma : origina
    Fatura "0..1" --> "0..*" TaxaPlataforma : consolida
    Equipe "1" --> "0..*" Partida : "mandante"
    Equipe "1" --> "0..*" Partida : "visitante"
    Equipe "0..1" --> "0..*" Partida : "vencedor"
    Partida "1" --> "0..*" EventoPartida : possui
    Equipe "1" --> "0..*" EventoPartida : "autora de"
    Jogador "0..1" --> "0..*" EventoPartida : "participa de"
```

---

## 4. Como gerar o PNG/PDF para entregar

1. Acesse [mermaid.live](https://mermaid.live).
2. Cole o bloco do ER (`erDiagram`) → exporte como PNG.
3. Cole o bloco do UML (`classDiagram`) → exporte como PNG.
4. Alternativamente, no [draw.io](https://app.diagrams.net) → menu **Arrange → Insert → Advanced → Mermaid** → cole o código.

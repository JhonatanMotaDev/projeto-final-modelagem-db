/* ================================================================
   chaveamento.js
   Sorteio de grupos, classificação e geração do mata-mata.
   ================================================================ */

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Sorteia equipes confirmadas em grupos.
 * Cria registros em 'grupos' e atualiza inscricao.grupo_id.
 */
function sortearGrupos(campeonatoModalidadeId) {
  const cm = DB.find('campeonatoModalidades', campeonatoModalidadeId);
  if (!cm || !cm.numero_grupos) return false;

  // remove grupos antigos
  const s = DB.get();
  s.grupos = s.grupos.filter(g => g.campeonato_modalidade_id !== campeonatoModalidadeId);
  DB.save(s);

  // cria N grupos
  const grupos = [];
  for (let i = 0; i < cm.numero_grupos; i++) {
    const nome = 'Grupo ' + String.fromCharCode(65 + i); // A, B, C...
    grupos.push(DB.insert('grupos', { campeonato_modalidade_id: campeonatoModalidadeId, nome }));
  }

  // distribui equipes confirmadas
  const inscritas = DB.where('inscricoes',
    i => i.campeonato_modalidade_id === campeonatoModalidadeId && i.status === 'CONFIRMADA'
  );
  const embaralhadas = shuffle(inscritas);
  embaralhadas.forEach((insc, idx) => {
    const grupoId = grupos[idx % grupos.length].id;
    DB.update('inscricoes', insc.id, { grupo_id: grupoId });
  });

  return true;
}

/**
 * Calcula tabela de classificação de um grupo.
 * Critérios: pontos > saldo > gols pró.
 */
function classificacaoGrupo(grupoId) {
  const grupo = DB.find('grupos', grupoId);
  if (!grupo) return [];

  const inscricoesGrupo = DB.where('inscricoes', i => i.grupo_id === grupoId);
  const equipesIds = inscricoesGrupo.map(i => i.equipe_id);

  const partidas = DB.where('partidas',
    p => p.campeonato_modalidade_id === grupo.campeonato_modalidade_id
      && p.fase === 'GRUPOS'
      && p.status === 'FINALIZADA'
      && equipesIds.includes(p.mandante_id)
      && equipesIds.includes(p.visitante_id)
  );

  const tabela = {};
  equipesIds.forEach(eid => {
    tabela[eid] = { equipe_id: eid, pontos: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, saldo: 0 };
  });

  partidas.forEach(p => {
    const a = tabela[p.mandante_id], b = tabela[p.visitante_id];
    a.j++; b.j++;
    a.gp += p.placar_mandante;  a.gc += p.placar_visitante;
    b.gp += p.placar_visitante; b.gc += p.placar_mandante;
    if (p.placar_mandante > p.placar_visitante) { a.v++; b.d++; a.pontos += 3; }
    else if (p.placar_mandante < p.placar_visitante) { b.v++; a.d++; b.pontos += 3; }
    else { a.e++; b.e++; a.pontos++; b.pontos++; }
  });

  Object.values(tabela).forEach(t => t.saldo = t.gp - t.gc);

  return Object.values(tabela).sort((x, y) =>
    y.pontos - x.pontos || y.saldo - x.saldo || y.gp - x.gp
  );
}

/**
 * Gera mata-mata a partir dos classificados (1º e 2º de cada grupo).
 */
function gerarMataMata(campeonatoModalidadeId) {
  const cm = DB.find('campeonatoModalidades', campeonatoModalidadeId);
  if (!cm) return false;

  // limpa partidas de mata-mata existentes
  const s = DB.get();
  s.partidas = s.partidas.filter(p =>
    !(p.campeonato_modalidade_id === campeonatoModalidadeId && p.fase !== 'GRUPOS')
  );
  DB.save(s);

  const grupos = DB.where('grupos', g => g.campeonato_modalidade_id === campeonatoModalidadeId);
  const classificados = [];
  grupos.forEach(g => {
    const tabela = classificacaoGrupo(g.id);
    if (tabela[0]) classificados.push({ pos: 1, grupo: g.nome, equipe_id: tabela[0].equipe_id });
    if (tabela[1]) classificados.push({ pos: 2, grupo: g.nome, equipe_id: tabela[1].equipe_id });
  });

  // cruza 1A x 2B, 1B x 2A
  const primeiros = classificados.filter(c => c.pos === 1);
  const segundos  = classificados.filter(c => c.pos === 2);

  const fase = primeiros.length >= 4 ? 'QUARTAS'
              : primeiros.length === 2 ? 'SEMI'
              : 'FINAL';

  for (let i = 0; i < primeiros.length; i++) {
    const adv = segundos[(i + 1) % segundos.length];
    if (!adv) continue;
    DB.insert('partidas', {
      campeonato_modalidade_id: campeonatoModalidadeId,
      fase,
      mandante_id: primeiros[i].equipe_id,
      visitante_id: adv.equipe_id,
      placar_mandante: null,
      placar_visitante: null,
      vencedor_id: null,
      data_partida: null,
      status: 'AGENDADA'
    });
  }

  return true;
}

/**
 * Cria a rodada inicial de partidas da fase de grupos
 * (todos contra todos dentro de cada grupo).
 */
function gerarPartidasGrupos(campeonatoModalidadeId) {
  // limpa partidas de grupos antigas
  const s = DB.get();
  s.partidas = s.partidas.filter(p =>
    !(p.campeonato_modalidade_id === campeonatoModalidadeId && p.fase === 'GRUPOS')
  );
  DB.save(s);

  const grupos = DB.where('grupos', g => g.campeonato_modalidade_id === campeonatoModalidadeId);
  grupos.forEach(g => {
    const inscricoes = DB.where('inscricoes', i => i.grupo_id === g.id);
    const equipes = inscricoes.map(i => i.equipe_id);
    for (let i = 0; i < equipes.length; i++) {
      for (let j = i + 1; j < equipes.length; j++) {
        DB.insert('partidas', {
          campeonato_modalidade_id: campeonatoModalidadeId,
          fase: 'GRUPOS',
          mandante_id: equipes[i],
          visitante_id: equipes[j],
          placar_mandante: null,
          placar_visitante: null,
          vencedor_id: null,
          data_partida: null,
          status: 'AGENDADA'
        });
      }
    }
  });
}

/**
 * Registra placar e atualiza vencedor.
 */
function registrarPlacar(partidaId, placarM, placarV) {
  const p = DB.find('partidas', partidaId);
  if (!p) return false;
  let vencedor = null;
  if (placarM > placarV) vencedor = p.mandante_id;
  else if (placarV > placarM) vencedor = p.visitante_id;
  DB.update('partidas', partidaId, {
    placar_mandante: placarM,
    placar_visitante: placarV,
    vencedor_id: vencedor,
    status: 'FINALIZADA'
  });
  return true;
}

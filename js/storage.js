/* ================================================================
   storage.js
   CRUD em localStorage espelhando o schema MySQL.
   Estado é uma única chave 'gestao.state' com todas as "tabelas".
   ================================================================ */

const STORAGE_KEY = 'gestao.state';
const SCHEMA_VERSION = 3;  // bump quando o seed/schema mudar

const emptyState = () => ({
  _v: SCHEMA_VERSION,
  usuarios: [],
  universidades: [],
  atleticas: [],
  organizadores: [],
  planos: [],
  assinaturas: [],
  modalidades: [],
  campeonatos: [],
  campeonatoModalidades: [],
  equipes: [],
  jogadores: [],
  grupos: [],
  inscricoes: [],
  pagamentos: [],
  taxasPlataforma: [],
  partidas: [],
  eventosPartida: [],
  faturas: [],
  sessao: { usuarioId: null },
  _seq: {}
});

function load() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}
function save(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
function reset() {
  localStorage.removeItem(STORAGE_KEY);
}

function nextId(state, tabela) {
  state._seq[tabela] = (state._seq[tabela] || 0) + 1;
  return state._seq[tabela];
}

/* --------- API de alto nível ---------- */
const DB = {
  get() {
    let s = load();
    if (!s || s._v !== SCHEMA_VERSION) {
      s = emptyState();
      if (typeof seed === 'function') seed(s);
      save(s);
    }
    return s;
  },
  save,
  reset() {
    reset();
    return DB.get();
  },
  insert(tabela, registro) {
    const s = DB.get();
    registro.id = nextId(s, tabela);
    s[tabela].push(registro);
    save(s);
    return registro;
  },
  update(tabela, id, patch) {
    const s = DB.get();
    const row = s[tabela].find(r => r.id === id);
    if (!row) return null;
    Object.assign(row, patch);
    save(s);
    return row;
  },
  find(tabela, id) {
    return DB.get()[tabela].find(r => r.id === id);
  },
  where(tabela, predicate) {
    return DB.get()[tabela].filter(predicate);
  },
  all(tabela) {
    return DB.get()[tabela];
  },

  /* ---------- Sessão e autenticação ---------- */
  sessao() {
    return DB.get().sessao;
  },
  loginPorEmail(email, senha) {
    const s = DB.get();
    const u = s.usuarios.find(x => x.email.toLowerCase() === email.toLowerCase()
                               && x.senha === senha);
    if (!u) return null;
    s.sessao.usuarioId = u.id;
    save(s);
    return u;
  },
  loginPorId(usuarioId) {
    const s = DB.get();
    s.sessao.usuarioId = usuarioId;
    save(s);
  },
  logout() {
    const s = DB.get();
    s.sessao.usuarioId = null;
    save(s);
  },
  usuarioAtual() {
    const s = DB.get();
    return s.usuarios.find(u => u.id === s.sessao.usuarioId) || null;
  },
  cadastrarUsuario(dados) {
    // verifica e-mail duplicado
    const existente = DB.where('usuarios',
      u => u.email.toLowerCase() === dados.email.toLowerCase())[0];
    if (existente) return { erro: 'E-mail já cadastrado.' };
    const novo = DB.insert('usuarios', {
      nome: dados.nome,
      email: dados.email,
      senha: dados.senha,
      tipo: dados.tipo
    });
    // se for organizador, cria entidade organizador + assinatura padrão
    if (dados.tipo === 'ORGANIZADOR' && dados.razao_social) {
      const org = DB.insert('organizadores', {
        usuario_admin_id: novo.id,
        atletica_id: dados.atletica_id || null,
        razao_social: dados.razao_social,
        cnpj: dados.cnpj || ''
      });
      DB.insert('assinaturas', {
        organizador_id: org.id,
        plano_id: dados.plano_id || 2, // default = "Pago por Inscrição"
        inicio: new Date().toISOString().slice(0, 10),
        fim: null,
        status: 'ATIVA'
      });
    }
    return { usuario: novo };
  }
};

/* ---------- Auth guards (usar no topo de cada página protegida) ---------- */
function requireLogin() {
  const u = DB.usuarioAtual();
  if (!u) {
    // ajusta o caminho do redirecionamento conforme a profundidade
    const isInPages = location.pathname.includes('/pages/');
    location.href = isInPages ? 'login.html' : 'pages/login.html';
    return null;
  }
  return u;
}

function requireTipo(tipo) {
  const u = requireLogin();
  if (!u) return null;
  if (Array.isArray(tipo) ? !tipo.includes(u.tipo) : u.tipo !== tipo) {
    alert('Esta área é restrita a ' + (Array.isArray(tipo) ? tipo.join('/') : tipo) + '.');
    location.href = location.pathname.includes('/pages/') ? '../index.html' : 'index.html';
    return null;
  }
  return u;
}

/* ---------- Render de nav baseado em sessão (chamar após DOM) ---------- */
/* ---------- Troca de plano de um organizador ---------- */
function trocarPlanoOrganizador(organizadorId, novoPlanoId) {
  // encerra a assinatura ativa atual
  const ativas = DB.where('assinaturas',
    a => a.organizador_id === organizadorId && a.status === 'ATIVA');
  ativas.forEach(a => DB.update('assinaturas', a.id, {
    status: 'CANCELADA',
    fim: new Date().toISOString().slice(0, 10)
  }));
  // cria nova assinatura
  return DB.insert('assinaturas', {
    organizador_id: organizadorId,
    plano_id: novoPlanoId,
    inicio: new Date().toISOString().slice(0, 10),
    fim: null,
    status: 'ATIVA'
  });
}

function renderAuthNav(elId, prefix) {
  prefix = prefix || '';
  const u = DB.usuarioAtual();
  const el = document.getElementById(elId);
  if (!el) return;
  if (!u) {
    el.innerHTML = `
      <a href="${prefix}index.html">Início</a>
      <a href="${prefix}pages/login.html" class="btn btn-sm btn-accent">Entrar</a>
      <a href="${prefix}pages/signup.html" class="btn btn-sm btn-ghost" style="color:#fff;border-color:#fff">Criar conta</a>
    `;
  } else {
    // espectador não tem painel próprio
    const home = u.tipo === 'ADMIN'       ? 'admin.html'
               : u.tipo === 'ORGANIZADOR' ? 'dashboard.html'
               : u.tipo === 'LIDER'       ? 'equipe-nova.html'
               : null;
    const painelLink = home
      ? `<a href="${prefix}pages/${home}">Meu painel</a>`
      : '';
    el.innerHTML = `
      <a href="${prefix}index.html">Início</a>
      ${painelLink}
      <div class="user-chip">
        <span>${u.nome}</span>
        <span class="badge badge-info" style="margin-left:6px">${u.tipo}</span>
      </div>
      <a href="#" id="logout-link" style="color:#fff;opacity:0.85">Sair</a>
    `;
    document.getElementById('logout-link').onclick = (e) => {
      e.preventDefault();
      DB.logout();
      location.href = prefix + 'index.html';
    };
  }
}

/* --------- Helpers de consulta ---------- */
function organizadoresDoUsuario(usuarioId) {
  return DB.where('organizadores', o => o.usuario_admin_id === usuarioId);
}

function planoDe(organizadorId) {
  const ass = DB.where('assinaturas', a => a.organizador_id === organizadorId && a.status === 'ATIVA')[0];
  if (!ass) return null;
  return DB.find('planos', ass.plano_id);
}

function campeonatosDoOrganizador(organizadorId) {
  return DB.where('campeonatos', c => c.organizador_id === organizadorId);
}

function modalidadesDoCampeonato(campeonatoId) {
  const cms = DB.where('campeonatoModalidades', cm => cm.campeonato_id === campeonatoId);
  return cms.map(cm => ({
    ...cm,
    modalidade: DB.find('modalidades', cm.modalidade_id)
  }));
}

function inscricoesDe(campeonatoModalidadeId) {
  return DB.where('inscricoes', i => i.campeonato_modalidade_id === campeonatoModalidadeId);
}

function pagoDe(inscricaoId) {
  return DB.where('pagamentos', p => p.inscricao_id === inscricaoId)[0] || null;
}

function equipeNome(id) {
  const e = DB.find('equipes', id);
  return e ? e.nome : '?';
}

function atleticaDeEquipe(equipeId) {
  const e = DB.find('equipes', equipeId);
  if (!e) return null;
  return DB.find('atleticas', e.atletica_id);
}

function fmtMoeda(v) {
  return (v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function badgeStatus(status) {
  const map = {
    'CONFIRMADA': 'badge-success',
    'PENDENTE':   'badge-warn',
    'RECUSADA':   'badge-danger',
    'CANCELADA':  'badge-muted',
    'PAGO':       'badge-success',
    'GRATUITO':   'badge-info',
    'INSCRICOES': 'badge-info',
    'EM_ANDAMENTO':'badge-warn',
    'FINALIZADO': 'badge-muted',
    'RASCUNHO':   'badge-muted',
    'AGENDADA':   'badge-info',
    'FINALIZADA': 'badge-success',
    'ABERTA':     'badge-warn',
    'PAGA':       'badge-success'
  };
  return `<span class="badge ${map[status] || 'badge-muted'}">${status}</span>`;
}

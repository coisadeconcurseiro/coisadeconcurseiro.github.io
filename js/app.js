/* =====================================================================
   Coisa de Concurseiro · Questões — aplicativo
   ===================================================================== */
import { criarBackendLocal } from './backend-local.js?v=20270102a';
import { paraFala, criarLeitor, romano } from './leitura.js?v=20270102a';

const B = window.BANCO;
const SITE = window.SITE;
const MATS = B.materias.map(m => m.id);
const MAT = Object.fromEntries(B.materias.map(m => [m.id, m]));
const Q = {};
B.questoes.forEach((q, i) => { q.i = i; Q[q.id] = q; });
const TEXTOS = B.textos || {};   // textos de apoio (Português): { id: { t: título, p: [parágrafos], f: fonte } }; a questão aponta com q.tx
const TOP = {};
B.materias.forEach(m => m.topicos.forEach(t => { TOP[m.id + ':' + t.n] = t.t; }));
const ORGAOS = [...new Set(B.questoes.filter(q => q.org).map(q => q.org))].sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true }));
const ANOS = [...new Set(B.questoes.filter(q => q.ano).map(q => q.ano))].sort((a, b) => b - a);
/* Simulados por cargo: 40 questões de Conhecimentos Específicos (comp) e, se o aluno quiser,
   mais 20 de Conhecimentos Gerais (SIM_GERAIS, iguais para os dois cargos, no modelo do TRT-8).
   Divisão dos Gerais aprovada pelo José em 16/12/2026, a partir das provas de TRT da FCC de 2024 e 2025. */
const SIM_GERAIS = { LPORT: 8, MATRL: 3, INFO: 3, NLEG: 2, DHUM: 2, DPCD: 2 };
const PESO_GERAIS = 1, PESO_ESPEC = 2;   // pesos da prova objetiva do TRT-8
const SIMULADOS = {
  analista: { nome: 'Analista Judiciário – Área Judiciária', curto: 'Analista', comp: { DTRAB: 10, PTRAB: 10, DCIV: 5, PCIV: 5, DADM: 5, DCONST: 5 } },
  tecnico: { nome: 'Técnico Judiciário – Área Administrativa', curto: 'Técnico', comp: { DTRAB: 10, PTRAB: 10, ADMPUB: 10, DCONST: 5, DADM: 5 } }
};
/* Tópicos que estão no programa do Técnico Judiciário – Área Administrativa (cargo 21, Anexo II do edital).
   As questões foram organizadas pelos tópicos do Analista; o Técnico tem programa de "Noções", menor.
   null = todos os tópicos da matéria. Matéria ausente = não cai para o Técnico. */
const TECNICO_TOPICOS = {
  DTRAB: [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 20, 21, 22, 25, 26, 28, 30, 31, 32, 33, 36, 37, 38, 39, 40],
  PTRAB: [1, 2, 5, 7, 8, 9, 10, 12, 14, 15, 20, 22, 23, 24, 25, 26],
  DCONST: [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33],
  DADM: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 28, 29, 30, 31, 32, 33, 34, 35, 40],
  ADMPUB: null,
  /* Conhecimentos Gerais (15/11/2026): o programa de Noções de Legislação, Noções de Direitos Humanos e
     Noções sobre direitos das pessoas com deficiência é o mesmo para o Analista (cargo 01) e o Técnico (cargo 21). */
  NLEG: null,
  DHUM: null,
  DPCD: null,
  /* Língua Portuguesa, Matemática e Raciocínio Lógico e Noções de Informática (16/12/2026): Conhecimentos Gerais dos dois cargos. */
  LPORT: null,
  MATRL: null,
  INFO: null
};
const SO_TECNICO = ['ADMPUB'];   // matérias só do Técnico
/* a questão faz parte do programa do cargo? ('analista' | 'tecnico') */
function doCargo(q, cargo) {
  if (cargo === 'analista') return !SO_TECNICO.includes(q.m);
  if (cargo === 'tecnico') { if (!(q.m in TECNICO_TOPICOS)) return false; const t = TECNICO_TOPICOS[q.m]; return t === null || t.includes(q.tp); }
  return true;
}
const TOTAL_TOPICOS = B.materias.reduce((t, m) => t + m.topicos.length, 0);
function seloCargo(m, curto = false) {
  return SO_TECNICO.includes(m) ? `<span class="selo-cargo ${curto ? 'curto' : ''}" title="Matéria só do cargo de Técnico Judiciário – Área Administrativa">${curto ? 'Técnico' : 'Técnico – Área Administrativa'}</span>` : '';
}
const LETRAS = 'ABCDE';
const VIDEOS = window.VIDEOS || {};
const AULAS = window.AULAS || {};
/* aula programada no YouTube: 4º campo 'AAAA-MM-DD' = dia em que sai (às 0h de Brasília); antes disso fica "Em breve" */
function diaLiberado(d) { return !d || Date.now() >= Date.parse(d + 'T00:00:00-03:00'); }
function dataAula(id) {
  if (!dataAula.m) { dataAula.m = {}; for (const l of Object.values(AULAS)) for (const a of l) if (a[3]) dataAula.m[a[0]] = a[3]; }
  return dataAula.m[id] || '';
}
/* Direito do Trabalho (26/12/2026), Processo do Trabalho (27/12/2026), Direito Constitucional (28/12/2026), Direitos Humanos e Pessoa com Deficiência (29/12/2026) e Direito Administrativo (01/01/2027),
   pedido do José: em Videoaulas valem as aulas do curso novo (100, 118, 89, 48, 17 e 96, em dados/intensivos.js).
   Questão com linha em AULAS_Q (no fim de dados/aulas.js), de qualquer matéria: usa a aula dessa linha. Sem linha: nas matérias acima, fica sem aula; nas outras, vale a aula do tópico do edital.
   A aula pode ser de outra matéria (ex.: DCONST-026 usa DTRAB-A004): aí o nome da matéria aparece antes do título.
   Administração Pública (51 aulas) e Direito Previdenciário (49) entraram em Videoaulas em 01/01/2027.
   Noções de Informática fica fora desta lista até o curso estar completo: as questões com linha em AULAS_Q já abrem a aula nova (02/01/2027). */
const AULAS_Q = window.AULAS_Q || {};
const MAT_ACERVO = ['DTRAB', 'PTRAB', 'DCONST', 'DHUM', 'DPCD', 'DADM', 'ADMPUB', 'DPREV', 'LPORT'];   // LPORT: 02/01/2027, 69 aulas
function aulasAcervo(m) {          // Administração Pública só existe na lista do Técnico
  const l = intItens('br', 'a', m); return (l.length ? l : intItens('br', 't', m)).map(a => ({ ...a, titulo: `Aula ${a.tema}: ${a.titulo}` }));
}
function aulasDe(q) {              // aulas completas da questão ou do tópico dela (só as já publicadas)
  if (AULAS_Q[q.id] || MAT_ACERVO.includes(q.m)) {
    const l = {};
    return (AULAS_Q[q.id] || []).map(cod => { const m = cod.split('-')[0]; const a = (l[m] = l[m] || aulasAcervo(m)).find(x => x.cod === cod); return a && a.lib ? [a.id, (m !== q.m ? (MAT[m]?.nome || m) + ' · ' : '') + a.titulo] : null; }).filter(Boolean);
  }
  return (AULAS[q.m + ':' + q.tp] || []).filter(a => /^[A-Za-z0-9_-]{11}$/.test(a[0] || '') && diaLiberado(a[3]));
}
function videoDe(id) {             // só aceita códigos válidos do YouTube
  const v = VIDEOS[id];
  return v && /^[A-Za-z0-9_-]{11}$/.test(v.yt || '') ? v : null;
}
const MIN_REVISAO = 5;       // mínimo de respostas no assunto para entrar na lista de revisão
const LIMITE_REVISAO = 70;   // aproveitamento abaixo deste % entra na revisão
const MAX_CADERNO = 500;
const INTERVALO_GRAVACAO = 2300; // ms entre gravações (as regras do Firestore exigem 2 s)

const S = {
  backend: null, user: null, doc: null,
  cadernos: null, simulados: null, rank: null, rankEm: 0,
  filtros: {}, pratica: null, sim: null, simTimer: null,
  fila: null, gravando: false, ultimaGravacao: 0, timerFila: null,
  rankAba: 'geral',
  avisos: {}, riscos: null
};

/* ------------------------------------------------------------------ utilidades */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const hojeISO = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pct = (a, b) => b ? Math.round(a * 100 / b) : 0;
const fmtPct = (a, b) => b ? `${pct(a, b)}%` : '—';
const num = n => Number(n || 0).toLocaleString('pt-BR');
function fmtData(ms, hora = false) {
  if (!ms) return '—';
  const d = new Date(ms);
  return d.toLocaleDateString('pt-BR') + (hora ? ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '');
}
function fmtTempo(seg) {
  seg = Math.max(0, Math.round(seg));
  const h = Math.floor(seg / 3600), m = Math.floor(seg % 3600 / 60), s = seg % 60;
  return (h ? h + ':' + pad(m) : m) + ':' + pad(s);
}
function aleatorio(n) { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }
function embaralhar(arr) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = aleatorio(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function iniciais(n) { return esc((n || '?').slice(0, 1).toUpperCase()); }
function porBanco(ids) { return [...ids].sort((a, b) => Q[a].i - Q[b].i); }

function toast(msg, tipo = '') {
  const t = document.createElement('div');
  t.className = 'toast ' + tipo; t.textContent = msg;
  $('#toasts').appendChild(t);
  setTimeout(() => t.remove(), tipo === 'erro' ? 6000 : 3200);
}

/* modal genérico: botoes = [{rot, cls, acao(raiz) -> false para manter aberto}] */
function modal({ titulo, corpo, botoes = [], aoAbrir, fixo = false }) {   // fixo: tocar fora da janela não fecha
  return new Promise(resolve => {
    const raiz = document.createElement('div'), antes = document.activeElement;
    raiz.className = 'modal-fundo';
    raiz.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(titulo)}">
      <h2>${esc(titulo)}</h2><div class="modal-corpo">${corpo}</div>
      <div class="botoes">${botoes.map((b, i) => `<button type="button" class="btn ${b.cls || ''}" data-i="${i}">${b.rot}</button>`).join('')}</div></div>`;
    $('#modal-raiz').appendChild(raiz);
    const fechar = v => { raiz.remove(); if (antes?.isConnected && antes !== document.body) antes.focus({ preventScroll: true }); resolve(v); };   // fechou: o teclado e o leitor de tela voltam ao botão que abriu
    raiz.addEventListener('keydown', e => {   // Tab não sai da janela aberta
      if (e.key !== 'Tab') return;
      const l = $$('a[href], button, input, select, textarea, [tabindex="0"]', raiz).filter(x => !x.disabled && x.offsetParent); if (!l.length) return;
      const u = l[l.length - 1], a = document.activeElement;
      if (e.shiftKey && (a === l[0] || !raiz.contains(a))) { e.preventDefault(); u.focus(); } else if (!e.shiftKey && (a === u || !raiz.contains(a))) { e.preventDefault(); l[0].focus(); }
    });
    raiz.addEventListener('click', async e => {
      if (e.target === raiz) return fixo ? undefined : fechar(null);
      const bt = e.target.closest('button[data-i]');
      if (!bt) return;
      const b = botoes[+bt.dataset.i];
      if (!b.acao) return fechar(b.valor ?? null);
      bt.disabled = true;
      try {
        const r = await b.acao(raiz);
        if (r !== false) fechar(r === undefined ? true : r);
      } finally { bt.disabled = false; }
    });
    raiz.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(null); });
    aoAbrir && aoAbrir(raiz);
    const foco = raiz.querySelector('input, select, button.btn-ouro, button');
    foco && foco.focus();
  });
}
function confirmar(titulo, texto, rotOk = 'Confirmar', perigo = false) {
  return modal({
    titulo, corpo: `<p>${texto}</p>`,
    botoes: [{ rot: 'Cancelar', cls: 'btn-texto', valor: false }, { rot: rotOk, cls: perigo ? 'btn-perigo' : 'btn-ouro', valor: true }]
  }).then(v => v === true);
}

/* ------------------------------------------------------------------ ícones */
const IC = {
  celular: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M12 7v7M9 11l3 3 3-3M10.5 18.5h3"/></svg>',
  tutorial: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.5z" fill="currentColor"/></svg>',
  questoes: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  simulados: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>',
  cadernos: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z"/><path d="M8 3v18M11 8h4"/></svg>',
  livro: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10 5 7 4.5 3 4.5v14c4 0 7 .5 9 2 2-1.5 5-2 9-2v-14c-4 0-7 .5-9 2z"/><path d="M12 6.5v14"/></svg>',
  reta: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h13l-2.5 4L18 12H5"/></svg>',
  corrigir: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h11l5 5v11H4z"/><path d="M8 13l2.5 2.5L16 10"/></svg>',
  brasil: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg>',
  intensivo: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
  disc: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/><path d="M13 21h8"/></svg>',
  aulas: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2" y="4" width="20" height="14" rx="3"/><path d="M10 8.5v5l4.5-2.5z" fill="currentColor"/><path d="M7 21h10"/></svg>',
  crono: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3M8 17h6"/></svg>',
  raiox: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  ranking: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M8 21V11H3v10zM15 21V5h-6v16zM21 21v-7h-6v7z"/></svg>',
  conta: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  contato: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/></svg>',
  novidades: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.4 5.2 5.6.6-4.2 3.8 1.2 5.6L12 15.4 7 18.2l1.2-5.6L4 8.8l5.6-.6z"/></svg>',
  admin: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M9 12l2 2 4-4"/></svg>',
  yt: '<svg viewBox="0 0 24 24" width="20" height="20"><rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor"/><path d="M10 9v6l5-3z" fill="#0E2449"/></svg>',
  sol: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/></svg>',
  lua: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>'
};

/* ------------------------------------------------------------------ tema */
function tema() { return document.documentElement.getAttribute('data-tema') || 'escuro'; }
function alternarTema() {
  const novo = tema() === 'escuro' ? 'claro' : 'escuro';
  document.documentElement.setAttribute('data-tema', novo);
  try { localStorage.setItem('cdc_tema', novo); } catch (e) { }
  desenharMenu();
  if (location.hash.startsWith('#/conta')) render();
  if ($('#adm-conferir')) desenharConferir();
}

/* ------------------------------------------------------------------ progresso: gravação em fila */
function calcRank() {
  const pts = {}, resp = {};
  let total = 0, totalResp = 0;
  MATS.forEach(m => {
    pts[m] = Object.keys(S.doc.pc[m] || {}).length;
    resp[m] = pts[m] + Object.keys(S.doc.pe[m] || {}).length;
    total += pts[m]; totalResp += resp[m];
  });
  return { u: S.doc.username, pts, resp, total, totalResp };
}
function juntarPatch(a, b) {
  if (!a) return b;
  const r = { r: { ...a.r, ...b.r }, dias: { ...a.dias, ...b.dias }, pcAdd: {}, peAdd: {}, ciclo: (a.ciclo || b.ciclo) ? { ...(a.ciclo || {}), ...(b.ciclo || {}) } : null };
  MATS.forEach(m => {
    const pc = [...(a.pcAdd?.[m] || []), ...(b.pcAdd?.[m] || [])];
    const pe = [...(a.peAdd?.[m] || []), ...(b.peAdd?.[m] || [])];
    if (pc.length) r.pcAdd[m] = pc;
    if (pe.length) r.peAdd[m] = pe;
  });
  return r;
}
function enfileirar(patch) {
  S.fila = juntarPatch(S.fila, patch);
  agendarGravacao();
}
function agendarGravacao(atraso) {
  clearTimeout(S.timerFila);
  const espera = atraso ?? Math.max(0, INTERVALO_GRAVACAO - (Date.now() - S.ultimaGravacao));
  S.timerFila = setTimeout(gravarFila, espera);
}
async function gravarFila(tentativa = 0) {
  if (!S.fila || S.gravando) return;
  if (Date.now() - S.ultimaGravacao < INTERVALO_GRAVACAO) return agendarGravacao();
  const patch = S.fila; S.fila = null; S.gravando = true;
  const muda = MATS.some(m => patch.pcAdd?.[m]?.length || patch.peAdd?.[m]?.length);
  try {
    await S.backend.salvarProgresso(patch, muda ? calcRank() : null);
    S.ultimaGravacao = Date.now();
    S.rank = null;
  } catch (e) {
    console.error('Falha ao gravar progresso', e);
    S.ultimaGravacao = Date.now();
    S.fila = juntarPatch(patch, S.fila || { r: {}, dias: {}, pcAdd: {}, peAdd: {} });
    if (tentativa < 2) { S.gravando = false; setTimeout(() => gravarFila(tentativa + 1), 3000); return; }
    toast('Não foi possível salvar seu progresso agora. Recarregando seus dados do servidor…', 'erro');
    S.fila = null;
    try { S.doc = await S.backend.carregarDoc(); } catch (_) { }
  }
  S.gravando = false;
  if (S.fila) agendarGravacao();
}
window.addEventListener('beforeunload', e => {
  if (S.fila || S.gravando) { gravarFila(); e.preventDefault(); e.returnValue = ''; }
});

/* registra respostas (lista de {id, alt}) no documento local e na fila */
function registrarRespostas(lista) {
  const agora = Date.now();
  const dia = hojeISO();
  const patch = { r: {}, dias: {}, pcAdd: {}, peAdd: {} };
  for (const { id, alt } of lista) {
    const q = Q[id]; if (!q) continue;
    const ok = alt === q.g;
    const ant = S.doc.r[id] || { n: 0, a: 0 };
    const novo = { n: ant.n + 1, a: ant.a + (ok ? 1 : 0), l: alt, ok, t: agora };
    S.doc.r[id] = novo; patch.r[id] = novo;
    const dd = S.doc.dias[dia] || { r: 0, a: 0 };
    const nd = { r: dd.r + 1, a: dd.a + (ok ? 1 : 0) };
    S.doc.dias[dia] = nd; patch.dias[dia] = nd;
    if (!S.doc.pc[q.m][id] && !S.doc.pe[q.m][id]) {
      (ok ? S.doc.pc : S.doc.pe)[q.m][id] = true;
      const k = ok ? 'pcAdd' : 'peAdd';
      (patch[k][q.m] = patch[k][q.m] || []).push(id);
    }
  }
  enfileirar(patch);
}

/* ------------------------------------------------------------------ questões anuladas / desatualizadas
   O administrador marca no painel; fica no Firestore em avisos/questoes.
   q = { 'DTRAB-001': { t: 'anulada' | 'desatualizada', n: 'nota', em: ms } } */
const TIPOS_AVISO = { anulada: 'Anulada', desatualizada: 'Desatualizada' };
const TEXTO_AVISO = {
  anulada: 'Esta questão foi anulada. Ela continua aqui só para estudo.',
  desatualizada: 'A lei ou a jurisprudência mudou depois desta questão. O gabarito pode não valer mais.'
};
const avisoDe = id => { const a = S.avisos?.[id]; return a && TIPOS_AVISO[a.t] ? a : null; };
function contarAvisos(t) { return Object.keys(S.avisos || {}).filter(id => Q[id] && avisoDe(id)?.t === t).length; }
function faixaAviso(q) {
  const a = avisoDe(q.id); if (!a) return '';
  return `<div class="aviso-q aviso-${a.t}" role="note"><span class="aviso-ic">!</span><div>
    <b>Questão ${a.t === 'anulada' ? 'anulada' : 'desatualizada'}</b>
    <span>${esc(a.n || TEXTO_AVISO[a.t])}</span></div></div>`;
}
function pilulaAviso(id) {
  const a = avisoDe(id); if (!a) return '';
  return `<span class="pilula ${a.t === 'anulada' ? 'p-errada' : 'p-fcc-cobra'}" title="${esc(a.n || TEXTO_AVISO[a.t])}">${a.t === 'anulada' ? 'ANULADA' : 'DESATUALIZADA'}</span>`;
}
async function carregarAvisos() {
  try { S.avisos = await S.backend.avisosQuestoes() || {}; } catch (e) { console.warn('avisos', e); }
}
async function salvarAviso(qid, aviso) {
  const novo = { ...(await S.backend.avisosQuestoes() || {}) };   // parte sempre da versão do servidor
  if (aviso) novo[qid] = aviso; else delete novo[qid];
  await S.backend.admSalvarAvisos(novo);
  S.avisos = novo;
}

/* ------------------------------------------------------------------ tesoura: riscar alternativas
   Fica guardado só neste navegador (localStorage), por usuário: { qid: [k, ...] }.
   Os riscos de uma questão somem quando ela é respondida. */
function chaveRiscos() { return 'cdc_riscos_' + (S.user?.uid || 'x'); }
function lerRiscos() {
  if (!S.riscos) { try { S.riscos = JSON.parse(localStorage.getItem(chaveRiscos())) || {}; } catch (e) { S.riscos = {}; } }
  return S.riscos;
}
function gravarRiscos() { try { localStorage.setItem(chaveRiscos(), JSON.stringify(S.riscos || {})); } catch (e) { } }
function riscosDe(id) { return lerRiscos()[id] || []; }
function definirRisco(id, k, riscar) {
  const r = lerRiscos();
  const s = new Set(r[id] || []);
  if (riscar) s.add(k); else s.delete(k);
  if (s.size) r[id] = [...s].sort(); else delete r[id];
  gravarRiscos();
}
function limparRiscos(ids) {
  const r = lerRiscos(); let mudou = false;
  ids.forEach(id => { if (r[id]) { delete r[id]; mudou = true; } });
  if (mudou) gravarRiscos();
}
function pintarRisco(art, k, riscada) {
  const b = $(`.tesoura[data-alt="${k}"]`, art), a = $(`.alt[data-alt="${k}"]`, art);
  if (a) { a.classList.toggle('riscada', riscada); const s = $('.sr-risco', a); if (s) s.textContent = riscada ? ' (riscada)' : ''; }
  if (b) {
    b.classList.toggle('ativa', riscada);
    const t = riscada ? `Desfazer o risco da alternativa ${LETRAS[k]}` : `Riscar a alternativa ${LETRAS[k]}`;
    b.title = t; b.setAttribute('aria-label', t);
  }
}
const IC_TESOURA = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12"/></svg>';

/* ------------------------------------------------------------------ filtros */
function prefExcluir() { try { return JSON.parse(localStorage.getItem('cdc_excluir')) || {}; } catch (e) { return {}; } }
function filtrosPadrao() { const p = prefExcluir(); return { mats: [], tops: [], origem: 'todas', orgs: [], anos: [], situacao: 'todas', qtd: '20', ordem: 'banco', cargo: 'todos', semAnul: !!p.semAnul, semDesat: !!p.semDesat }; }
function situacaoDe(id) {
  const r = S.doc?.r?.[id];
  if (!r) return 'nao';
  return r.ok ? 'acertei' : 'errei';
}
function aplicarFiltros(f) {
  return B.questoes.filter(q => {
    if (f.cargo && f.cargo !== 'todos' && !doCargo(q, f.cargo)) return false;
    if (f.mats.length && !f.mats.includes(q.m)) return false;
    if (f.tops.length && !f.tops.includes(q.m + ':' + q.tp)) return false;
    if (f.origem === 'reais' && !q.r) return false;
    if (f.origem === 'ineditas' && q.r) return false;
    if (f.orgs.length && !f.orgs.includes(q.org)) return false;
    if (f.anos.length && !f.anos.includes(q.ano)) return false;
    if (f.situacao !== 'todas' && situacaoDe(q.id) !== f.situacao) return false;
    if (f.comVideo && !videoDe(q.id)) return false;
    if (f.semAnul || f.semDesat) {
      const a = avisoDe(q.id);
      if (a && ((f.semAnul && a.t === 'anulada') || (f.semDesat && a.t === 'desatualizada'))) return false;
    }
    return true;
  }).map(q => q.id);
}
function msHTML(nome, rotulo, opcoes, sel, larga = false) {
  const marcados = new Set(sel.map(String));
  let resumo = 'Todos';
  if (sel.length === 1) resumo = opcoes.find(o => String(o.v) === String(sel[0]))?.t || '1 selecionado';
  else if (sel.length > 1) resumo = `${sel.length} selecionados`;
  let lista = '', grupo = null;
  for (const o of opcoes) {
    if (o.g && o.g !== grupo) { grupo = o.g; lista += `<div class="grupo">${esc(grupo)}</div>`; }
    lista += `<label><input type="checkbox" value="${esc(o.v)}" ${marcados.has(String(o.v)) ? 'checked' : ''}><span>${esc(o.t)}</span></label>`;
  }
  return `<div class="campo" data-campo="${nome}"><span id="rot-${nome}">${rotulo}</span>
    <details class="ms" data-ms="${nome}"><summary id="sum-${nome}" aria-labelledby="rot-${nome} sum-${nome}">${esc(resumo)}</summary>
    <div class="ms-lista ${larga ? 'larga' : ''}"><div class="ms-acoes"><button type="button" class="btn btn-texto btn-peq" data-acao="ms-limpar">Limpar</button><button type="button" class="btn btn-ouro btn-peq" data-acao="ms-ok">OK</button></div>${lista || '<p class="apagado pequeno">Nada para escolher.</p>'}</div></details></div>`;
}
function opcoesTopicos(f) {
  const mats = f.mats.length ? f.mats : MATS;
  const op = [];
  const cargo = f.cargo && f.cargo !== 'todos' ? f.cargo : null;
  mats.forEach(m => MAT[m].topicos.forEach(t => {
    if (cargo && !doCargo({ m, tp: t.n }, cargo)) return;   // só os tópicos do programa do cargo escolhido
    op.push({ v: m + ':' + t.n, t: `${t.n}. ${t.t}`, g: MAT[m].nome });
  }));
  return op;
}
function filtrosHTML(chave, { situacao = true, extras = true } = {}) {
  const f = S.filtros[chave];
  const sel = (nome, rot, ops) => `<label class="campo"><span>${rot}</span><select data-f="${nome}">${ops.map(([v, t]) => `<option value="${v}" ${f[nome] === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
  return `<div class="filtros" data-filtros="${chave}">
    ${sel('cargo', 'Cargo', [['todos', 'Todos os cargos'], ['analista', 'Analista – Área Judiciária'], ['tecnico', 'Técnico – Área Administrativa']])}
    ${msHTML('mats', 'Matéria', B.materias.map(m => ({ v: m.id, t: m.nome + (SO_TECNICO.includes(m.id) ? ' (Técnico)' : '') })), f.mats)}
    ${msHTML('tops', 'Assunto (tópico do edital)', opcoesTopicos(f), f.tops, true)}
    ${sel('origem', 'Origem', [['todas', 'Todas'], ['reais', 'Reais da FCC'], ['ineditas', 'Inéditas (padrão FCC)']])}
    ${msHTML('orgs', 'Órgão', ORGAOS.map(o => ({ v: o, t: o })), f.orgs)}
    ${msHTML('anos', 'Ano', ANOS.map(a => ({ v: a, t: String(a) })), f.anos)}
    ${situacao ? sel('situacao', 'Situação', [['todas', 'Todas'], ['nao', 'Não resolvidas'], ['acertei', 'Acertei'], ['errei', 'Errei']]) : ''}
    ${extras ? sel('qtd', 'Quantidade', [['10', '10 questões'], ['20', '20 questões'], ['30', '30 questões'], ['50', '50 questões'], ['100', '100 questões'], ['todas', 'Todas as encontradas']]) : ''}
    ${extras ? sel('ordem', 'Ordem', [['banco', 'Ordem do banco'], ['aleatoria', 'Aleatória']]) : ''}
    <div class="campo"><span>Resolução em vídeo</span><div class="excluir-ops">
      <label class="chk"><input type="checkbox" data-fb="comVideo" ${f.comVideo ? 'checked' : ''}><span>Só as questões com vídeo <small>(${B.questoes.filter(q => videoDe(q.id)).length})</small></span></label>
    </div></div>
    <div class="campo"><span>Questões com aviso</span><div class="excluir-ops">
      <label class="chk"><input type="checkbox" data-fb="semAnul" ${f.semAnul ? 'checked' : ''}><span>Excluir as anuladas <small>(${contarAvisos('anulada')})</small></span></label>
      <label class="chk"><input type="checkbox" data-fb="semDesat" ${f.semDesat ? 'checked' : ''}><span>Excluir as desatualizadas <small>(${contarAvisos('desatualizada')})</small></span></label>
    </div></div>
  </div>`;
}
function atualizarContagem(chave) {
  const n = aplicarFiltros(S.filtros[chave]).length;
  $$(`[data-contagem="${chave}"]`).forEach(el => { el.innerHTML = `<b>${num(n)}</b> ${n === 1 ? 'questão encontrada' : 'questões encontradas'}`; });
  $$(`[data-precisa="${chave}"]`).forEach(b => { b.disabled = n === 0; });
}
function aoMudarFiltro(ev) {
  const caixa = ev.target.closest('[data-filtros]');
  if (!caixa) return;
  const chave = caixa.dataset.filtros;
  const f = S.filtros[chave];
  const ms = ev.target.closest('[data-ms]');
  if (ms) {
    const nome = ms.dataset.ms;
    const vals = $$('input:checked', ms).map(i => i.value);
    f[nome] = nome === 'anos' ? vals.map(Number) : vals;
    atualizarResumoMs(ms, f[nome]);
    if (nome === 'mats') {
      if (f.mats.length) f.tops = f.tops.filter(t => f.mats.includes(t.split(':')[0]));
      const campo = $('[data-campo="tops"]', caixa);
      campo.outerHTML = msHTML('tops', 'Assunto (tópico do edital)', opcoesTopicos(f), f.tops, true);
    }
  } else if (ev.target.matches('select[data-f]')) {
    f[ev.target.dataset.f] = ev.target.value;
    if (ev.target.dataset.f === 'cargo') {   // refaz a lista de assuntos conforme o cargo
      const validos = new Set(opcoesTopicos(f).map(o => o.v));
      f.tops = f.tops.filter(t => validos.has(t));
      const campo = $('[data-campo="tops"]', caixa);
      if (campo) campo.outerHTML = msHTML('tops', 'Assunto (tópico do edital)', opcoesTopicos(f), f.tops, true);
    }
  } else if (ev.target.matches('input[data-fb]')) {
    f[ev.target.dataset.fb] = ev.target.checked;
    try { localStorage.setItem('cdc_excluir', JSON.stringify({ semAnul: !!f.semAnul, semDesat: !!f.semDesat })); } catch (e) { }
  }
  atualizarContagem(chave);
}
function atualizarResumoMs(ms, sel) {
  const s = $('summary', ms);
  if (!sel.length) s.textContent = 'Todos';
  else if (sel.length === 1) s.textContent = $(`input[value="${CSS.escape(String(sel[0]))}"]`, ms)?.nextElementSibling?.textContent || '1 selecionado';
  else s.textContent = `${sel.length} selecionados`;
}
function idsDosFiltros(chave) {
  const f = S.filtros[chave];
  let ids = aplicarFiltros(f);
  if (f.ordem === 'aleatoria') ids = embaralhar(ids);
  if (f.qtd !== 'todas') ids = ids.slice(0, +f.qtd);
  return ids;
}
document.addEventListener('click', e => {
  $$('details.ms[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; });
});

/* ------------------------------------------------------------------ questão: HTML */
const RE_JURIS = /S[úu]m(ula)?\.?\s|S[úu]mula|\bOJ\b|\bOJs\b|STF|STJ|TST|\bTema\b|\bADI\b|\bADC\b|\bADPF\b|\bRE\s|\bREsp\b|IRR|IRDR|Precedente|Repercuss|\bSV\b|Vinculante|\bIAC\b|Informativo/;
function pilulaOrigem(q) {
  return q.r ? `<span class="pilula p-fcc">${esc(q.o)}</span>` : `<span class="pilula p-inedita">${esc(q.o)}</span>`;
}
/* ------------------------------------------------------------------ texto de apoio recolhível
   Aberto na primeira questão em que o texto aparece nesta visita; recolhido nas seguintes do mesmo texto.
   O que o aluno abrir ou fechar numa questão fica valendo para ela enquanto a página estiver aberta. */
const TX_ESTADO = {}, TX_PRIMEIRA = {};
function textoAberto(q) {
  if (q.id in TX_ESTADO) return TX_ESTADO[q.id];
  if (!(q.tx in TX_PRIMEIRA)) TX_PRIMEIRA[q.tx] = q.id;
  return TX_PRIMEIRA[q.tx] === q.id;
}
function textoApoioHTML(q) {
  const t = q.tx && TEXTOS[q.tx]; if (!t) return '';
  const aberto = textoAberto(q);
  return `<div class="texto-apoio ${aberto ? 'aberto' : ''}">
    <button type="button" class="texto-apoio-cab" data-acao="texto-apoio" aria-expanded="${aberto}">
      <span class="ic-doc" aria-hidden="true">📄</span><span class="tit">Texto: ${esc(t.t || 'texto de apoio')}</span>
      <span class="acao">${aberto ? 'Recolher texto' : 'Mostrar texto'}</span><span class="seta" aria-hidden="true">▾</span></button>
    <div class="texto-apoio-corpo">${(t.p || []).map(x => `<p>${esc(x)}</p>`).join('')}${t.f ? `<p class="fonte">${esc(t.f)}</p>` : ''}</div></div>`;
}
/* número do item (I, II…): para quem vê, o algarismo; para o leitor de tela, "Item 1" (o romano sozinho é lido como letra) */
function numItem(r) {
  const n = romano(String(r).replace(/[.\s)]+$/, ''));
  return n ? `<b><span aria-hidden="true">${esc(r)}</span><span class="sr">Item ${n}. </span></b>` : `<b>${esc(r)}</b>`;
}
function enunciadoHTML(q, riscos = null) {
  // riscos = lista de riscos da questão quando a tesoura está ligada (itens guardados como 'i0', 'i1'…); null = sem tesoura
  let h = '<div class="enunciado">' + textoApoioHTML(q), itens = [], n = 0;
  const descarregar = () => { if (itens.length) { h += `<div class="itens">${itens.join('')}</div>`; itens = []; } };
  for (const b of q.e) {
    if (Array.isArray(b)) {
      if (riscos) {
        const k = 'i' + (n++), risc = riscos.includes(k), rotulo = String(b[0]).replace(/[.\s]+$/, '');
        const rot = risc ? `Desfazer o risco do item ${rotulo}` : `Riscar o item ${rotulo}`;
        itens.push(`<div class="item com-tesoura ${risc ? 'riscado' : ''}" data-item="${k}">${numItem(b[0])}<span>${esc(b[1])}<span class="sr sr-risco">${risc ? ' (riscado)' : ''}</span></span><button type="button" class="tesoura tesoura-item ${risc ? 'ativa' : ''}" data-acao="riscar-item" data-item="${k}" title="${esc(rot)}" aria-label="${esc(rot)}">${IC_TESOURA}</button></div>`);
      } else itens.push(`<div class="item">${numItem(b[0])}<span>${esc(b[1])}</span></div>`);
    }
    else { descarregar(); h += `<p>${esc(b)}</p>`; }
  }
  descarregar();
  return h + '</div>';
}
/* ------------------------------------------------------------------ texto oficial do comentário (02/01/2027, pedido do José)
   Os textos ficam em dados/base-legal.js, um por dispositivo. A questão aponta com q.b (cada alternativa) e q.bi (cada item).
   Setinha sempre fechada no começo. Questão sem q.b continua como antes. */
const BASE_LEGAL = window.BASE_LEGAL || {};
function rotuloBase(d) {
  if (/^OJ\b/.test(d.titulo)) return 'Ver o texto da OJ';
  if (d.tipo === 'sumula') return 'Ver o texto da súmula';
  if (d.tipo === 'tese_tst') return 'Ver a tese do TST';
  if (d.tipo === 'tese') return /^STF\b/.test(d.titulo) ? 'Ver a decisão do STF' : 'Ver a decisão';
  return d.tipo === 'doutrina' ? 'Ver a doutrina' : 'Ver o texto da lei';
}
function baseLegalHTML(chaves, onde) {
  const l = (chaves || []).filter(k => BASE_LEGAL[k]); if (!l.length) return '';
  return `<div class="bases">${l.map(k => {
    const d = BASE_LEGAL[k], id = `base-${onde}-${k}`;
    return `<div class="base-legal"><button type="button" class="base-cab" data-acao="base-legal" aria-expanded="false" aria-controls="${id}"><span class="seta" aria-hidden="true">▸</span><span>${rotuloBase(d)}: <b>${esc(d.titulo)}</b></span></button>
      <div class="base-papel" id="${id}" hidden><div class="base-tit">${esc(d.titulo)}</div>${ouvirHTML(false, k)}${d.texto.map(t => `<p>${esc(t)}</p>`).join('')}${/^https:\/\//.test(d.fonte || '') ? `<a class="base-fonte" href="${esc(d.fonte)}" target="_blank" rel="noopener noreferrer" aria-label="Conferir na fonte: ${esc(d.titulo)} (abre em outra aba)">Conferir na fonte ↗</a>` : ''}</div></div>`;
  }).join('')}</div>`;
}
function correcaoHTML(q, marcada) {
  let h = '<div class="correcao">';
  const v = videoDe(q.id);
  if (v) {
    h += `<div class="video-q ${v.vertical === false ? 'deitado' : 'vertical'}" data-video="${v.yt}">
      <button type="button" class="btn-video" data-acao="video">
        <span class="play" aria-hidden="true">▶</span>
        <span><b>Ver resolução em vídeo</b>${v.titulo ? `<small>${esc(v.titulo)}</small>` : ''}</span>
      </button></div>`;
  }
  const aulas = aulasDe(q);
  if (aulas.length) {
    h += `<div class="aulas-q"><div class="aulas-rot"><span aria-hidden="true">🎓 </span>Aula completa do assunto</div>${aulas.map(([yt, t, pdf]) => `<div class="aula-linha"><div class="video-q deitado" data-video="${yt}">
      <button type="button" class="btn-video btn-aula" data-acao="video">
        <span class="play" aria-hidden="true">▶</span>
        <span><b>${esc(t)}</b><small>Aula completa no canal Coisa de Concurseiro</small></span>
      </button></div>${/^[A-Za-z0-9_-]{20,}$/.test(pdf || '') ? `<a class="btn-pdf" href="https://drive.google.com/file/d/${pdf}/view" target="_blank" rel="noopener" title="PDF de revisão com mapa mental (abre em outra aba)"><span aria-hidden="true">📄 </span>PDF da aula</a>` : ''}</div>`).join('')}</div>`;
  }
  if (q.ai) {
    h += `<div class="analise"><div class="pilula p-caso" style="margin-bottom:6px">ANÁLISE DOS ITENS</div>${q.ai.map(([r, t], i) => `<div class="linha">${numItem(r)}<span>${esc(t)}</span>${baseLegalHTML(q.bi?.[i], q.id + '-i' + i)}</div>`).join('')}</div>`;
  }
  h += '<h3>Fundamentação de cada alternativa</h3>';
  q.c.forEach(([ref, txt], k) => {
    const certa = k === q.g;
    const juris = RE_JURIS.test(ref), base = baseLegalHTML(q.b?.[k], q.id + '-' + LETRAS[k]);   // com setinha, o nome da lei não se repete em cima do comentário (José, 02/01/2027)
    h += `<div class="coment ${certa ? 'c-certa' : 'c-errada'} ${marcada === k ? 'sua' : ''}">
      <div class="c-topo" role="heading" aria-level="4"><span class="c-letra"><span class="sr">Alternativa </span>${LETRAS[k]}</span><span class="sr">, </span>
      <span class="pilula ${certa ? 'p-certa' : 'p-errada'}">${certa ? 'CERTA <span aria-hidden="true">✓</span>' : 'ERRADA <span aria-hidden="true">✗</span>'}</span>
      ${marcada === k ? '<span class="sr">, </span><span class="pilula p-neutra">SUA RESPOSTA</span>' : ''}<span class="sr">. </span>
      ${base ? '' : `<span class="ref ${juris ? 'juris' : 'lei'}">${esc(ref)}</span>`}</div>
      <p>${esc(txt)}</p>${base}</div>`;
  });
  return h + '</div>';
}
/* ------------------------------------------------------------------ acessibilidade das questões (02/01/2027, pedido do José)
   anunciar: recado lido pelo leitor de tela (TalkBack, VoiceOver, NVDA), invisível na tela. focarQuestao: depois de trocar de questão,
   a leitura recomeça no título "Questão N". */
function anunciar(t) { const r = $('#aviso-leitor'); if (!r) return; r.textContent = ''; setTimeout(() => { r.textContent = t; }, 60); }
function focarQuestao() { $('#conteudo .q-num')?.focus({ preventScroll: true }); }

/* "Ouvir a questão": voz do próprio aparelho (js/leitura.js). Antes da resposta, lê enunciado e alternativas; depois, há também o botão da correção.
   Os controles (parar e velocidade) aparecem só no quadro que está lendo. */
const IC_OUVIR = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>';
const IC_PAUSA = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
const IC_SEGUE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M7 4.500v15l13-7.500z"/></svg>';
const IC_PARA = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>';
const VELOCIDADES = [[.75, '0,75×, mais devagar'], [1, '1×, normal'], [1.25, '1,25×'], [1.5, '1,5×'], [2, '2×, bem rápido']];
const OUVIR_ROT = { q: 'Ouvir a questão', c: 'Ouvir o resultado e o comentário', b: 'Ouvir este texto' };
function velLeitura() { let v = S.velLeitura; if (!v) { try { v = +localStorage.getItem('cdc_voz_vel'); } catch (e) { } } return VELOCIDADES.some(x => x[0] === v) ? v : 1; }
function ouvirHTML(respondida, chave = '') {   // chave: o texto oficial de dentro da setinha (dados/base-legal.js)
  const b = p => `<button type="button" class="btn-ouvir" data-acao="ouvir" data-parte="${p}"${chave ? ` data-chave="${esc(chave)}"` : ''}>${IC_OUVIR}<span>${OUVIR_ROT[p]}</span></button>`;
  return `<div class="ouvir" role="group" aria-label="Ouvir em voz alta${chave ? ': ' + esc(BASE_LEGAL[chave].titulo) : ''}">${chave ? b('b') : (respondida ? b('c') : '') + b('q')}
    <div class="ouvir-mais" hidden><button type="button" class="btn-ouvir" data-acao="ouvir-parar">${IC_PARA}<span>Parar</span></button>
    <label>Velocidade <select class="ouvir-vel">${VELOCIDADES.map(([v, t]) => `<option value="${v}" ${v === velLeitura() ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
    <div class="ouvir-aviso" role="alert"></div></div>`;
}
/* o que a voz diz, já por extenso */
function textosDaQuestao(q, art) {
  const f = t => paraFala(t, { mat: q.m }), l = [], tx = q.tx && TEXTOS[q.tx];
  if (tx) { if (textoAberto(q)) l.push('Texto de apoio. ' + f(tx.t || '') + '.', ...(tx.p || []).map(f), 'Fim do texto.'); else l.push('O texto de apoio está recolhido. Abra o texto para ouvir.'); }
  for (const b of q.e) { const n = Array.isArray(b) && romano(String(b[0]).replace(/[.\s)]+$/, '')); l.push(Array.isArray(b) ? `${n ? 'Item ' + n : f(b[0])}. ${f(b[1])}` : f(b)); }
  q.a.forEach((t, k) => l.push(`Alternativa ${LETRAS[k]}${$(`.alt.riscada[data-alt="${k}"]`, art) ? ', riscada' : ''}. ${f(t)}`));
  return l;
}
function textosDaCorrecao(q, marcada) {
  const f = t => paraFala(t, { mat: q.m }), ok = marcada === q.g;
  const l = [marcada == null ? `Sem resposta. A alternativa certa é a ${LETRAS[q.g]}.` : ok ? `Você acertou! A alternativa certa é a ${LETRAS[q.g]}.` : `Você errou. Você marcou a alternativa ${LETRAS[marcada]}. A alternativa certa é a ${LETRAS[q.g]}.`];
  if (q.ai) l.push('Análise dos itens.', ...q.ai.map(([r, t]) => { const n = romano(String(r).replace(/[.\s)]+$/, '')); return `${n ? 'Item ' + n : f(r)}. ${f(t)}`; }));
  l.push('Comentário de cada alternativa.'); let ant = '';
  q.c.forEach(([ref, t], k) => {
    const diz = /^(Certa|Correta|Errada|Incorreta)\b/.test(t) ? '' : k === q.g ? 'Certa. ' : 'Errada. ';
    l.push(`Alternativa ${LETRAS[k]}. ${diz}${f(t)}`); if (ref !== ant && !/^Análise dos itens/.test(ref)) l.push(`Fundamento: ${f(ref)}`); ant = ref;
  });
  return l;
}
function textosDaBase(d) {
  const item = d.tipo === 'lei' ? 'Inciso' : 'Item';
  return [paraFala(d.titulo) + '.', ...d.texto.map(t => {
    if (/^[([]\.\.\.[)\]]$/.test(t.trim())) return 'Há um trecho omitido aqui.';
    const r = /^([IVXLC]+)\s*[-–]\s*/.exec(t), n = r && romano(r[1]), a = /^([a-z])\)\s*/.exec(t);
    return n ? `${item} ${n}. ${paraFala(t.slice(r[0].length))}` : a ? `Alínea ${a[1]}. ${paraFala(t.slice(a[0].length))}` : paraFala(t);
  })];
}
const AVISO_VOZ = {
  'sem-voz': () => `Este aparelho não tem voz em português, e por isso a leitura não começou. ${ehIOS() ? 'No iPhone, procure por “Vozes” em Ajustes › Acessibilidade e baixe uma voz em português.' : ehAndroid() ? 'Nas configurações do celular, procure por “conversão de texto em voz” e instale a voz em português (Brasil).' : 'Nas configurações do computador, procure por “voz” ou “fala” e instale a voz em português (Brasil).'} Depois, abra o site de novo.`,
  'sem-suporte': () => `Este navegador não lê em voz alta. Abra o site no ${ehIOS() ? 'Safari' : 'Chrome'} e toque de novo em “Ouvir”.`,
  falhou: () => 'A voz do aparelho não respondeu. Toque de novo em “Ouvir”. Se continuar, feche e abra o navegador.'
};
let ouvindo = null;   // { caixa, botao, parte } do quadro que está lendo
function pintarOuvir(estado) {
  const o = ouvindo; if (!o) return;
  const on = estado !== 'parado', ic = { lendo: IC_PAUSA, pausado: IC_SEGUE, parado: IC_OUVIR }[estado];
  o.botao.innerHTML = `${ic}<span>${{ lendo: 'Pausar', pausado: 'Continuar', parado: OUVIR_ROT[o.parte] }[estado]}</span>`; o.botao.classList.toggle('ativo', on);
  $('.ouvir-mais', o.caixa).hidden = !on;
  if (!on) { if (o.caixa.contains(document.activeElement) && document.activeElement !== o.botao) o.botao.focus({ preventScroll: true }); ouvindo = null; }
}
const leitor = criarLeitor({
  aoMudar: pintarOuvir,
  aoAvisar: k => { const c = S.ouvirCaixa; if (c?.isConnected) $('.ouvir-aviso', c).textContent = AVISO_VOZ[k](); }
});
function questaoHTML(q, { num, total, marcada = null, respondida = false, modo = 'pratica' }) {
  const ok = respondida && marcada === q.g;
  const r = S.doc?.r?.[q.id];
  const tesoura = !respondida;              // dá para riscar enquanto a questão não foi corrigida
  const riscos = tesoura ? riscosDe(q.id) : [];
  let alts = '<ol class="alternativas" role="list" aria-label="Alternativas">';
  q.a.forEach((t, k) => {
    let cls = '';
    if (respondida) { if (k === q.g) cls = 'certa'; else if (k === marcada) cls = 'errada'; }
    else if (k === marcada) cls = 'marcada';
    const risc = riscos.includes(k);
    const rot = risc ? `Desfazer o risco da alternativa ${LETRAS[k]}` : `Riscar a alternativa ${LETRAS[k]}`;
    /* leitor de tela: a alternativa vem antes da tesoura dela (na tela, a tesoura continua à esquerda); depois da resposta, deixa de ser botão e diz se é a certa e se foi a marcada */
    const dentro = `<span class="letra"><span class="sr">Alternativa </span>${LETRAS[k]}<span class="sr">. </span></span><span class="txt">${esc(t)}</span>`;
    alts += respondida
      ? `<li><div class="alt ${cls}" data-alt="${k}">${dentro}${k === q.g || k === marcada ? `<span class="sr"> (${[k === q.g ? 'alternativa certa' : 'errada', k === marcada && 'a sua resposta'].filter(Boolean).join(', ')})</span>` : ''}</div></li>`
      : `<li class="com-tesoura"><button type="button" class="alt ${cls} ${risc ? 'riscada' : ''}" data-acao="marcar" data-alt="${k}" aria-pressed="${k === marcada}">${dentro}<span class="sr sr-risco">${risc ? ' (riscada)' : ''}</span></button><button type="button" class="tesoura ${risc ? 'ativa' : ''}" data-acao="riscar" data-alt="${k}" title="${rot}" aria-label="${rot}">${IC_TESOURA}</button></li>`;
  });
  alts += '</ol>';
  const historico = (modo === 'pratica' && r && !respondida)
    ? `<span class="pilula ${r.ok ? 'p-certa' : 'p-errada'}" title="Sua última resposta a esta questão">${r.ok ? 'Você já acertou' : 'Você já errou'} · ${r.n}×</span>` : '';
  return `<article class="questao ${respondida ? (ok ? 'acertou' : 'errou') : ''}" data-qid="${q.id}">
    <div class="q-cab"><span class="q-num" role="heading" aria-level="3" tabindex="-1">Questão ${num}${total ? ` <span class="apagado" style="font-size:.85rem">de ${total}</span>` : ''}</span>${pilulaOrigem(q)}${historico}${videoDe(q.id) ? '<span class="pilula p-video" title="Esta questão tem resolução em vídeo, que aparece depois de responder"><span aria-hidden="true">▶ </span>tem vídeo</span>' : ''}<span class="q-cod">${q.id}</span></div>
    <div class="q-topico">${esc(MAT[q.m].nome)} · <b>${q.tp}. ${esc(TOP[q.m + ':' + q.tp])}</b>${seloCargo(q.m, true)}</div>
    ${ouvirHTML(respondida)}
    ${faixaAviso(q)}
    ${enunciadoHTML(q, tesoura ? riscos : null)}
    ${alts}
    ${respondida && modo !== 'simulado' ? `<div class="resultado ${ok ? 'ok' : 'nok'}" tabindex="-1" role="group"><span class="ic" aria-hidden="true"><span>${ok ? '✓' : '✗'}</span></span><span>${ok ? 'Você acertou!' : (marcada == null ? `Sem resposta. Gabarito: ${LETRAS[q.g]}` : `Você errou. Gabarito: ${LETRAS[q.g]}`)}${marcada == null ? '' : `<span class="sr">${ok ? '' : '.'} Você marcou a alternativa ${LETRAS[marcada]}. A explicação de cada alternativa vem a seguir.</span>`}</span></div>` : ''}
    ${respondida ? correcaoHTML(q, marcada) : ''}
    ${modo !== 'simulado' ? `<div class="q-erro"><button type="button" class="btn btn-texto btn-peq" data-acao="avisar-erro" data-id="${q.id}"><span aria-hidden="true">⚑ </span>Avisar erro nesta questão</button></div>` : ''}
  </article>`;
}

/* ------------------------------------------------------------------ menu */
const TUTORIAL_YT = 'gZjjQioF_qQ';   // vídeo "tutorial completo do site" no canal (troque aqui se gravar outro)
const CORRIGIR_YT = 'IyVmJ8b6ygg';   // vídeo que explica o "Corrija sua discursiva" (21/12/2026)
const ROTAS = [
  ['questoes', 'Questões', IC.questoes], ['reta', 'Reta Final', IC.reta, '#/aulas/reta'], ['aulas', 'Cursos por matéria', IC.aulas], ['discursiva', 'Curso de Discursiva', IC.disc, '#/aulas/discursiva'], ['intensivos', 'Cursos pós-edital', IC.intensivo], ['trtsbrasil', 'Curso TRTs Brasil', IC.brasil], ['cronograma', 'Cronograma', IC.crono], ['simulados', 'Simulados', IC.simulados], ['cadernos', 'Meus cadernos', IC.cadernos],
  ['raio-x', 'Raio-X', IC.raiox], ['ranking', 'Ranking', IC.ranking], ['contato', 'Fale comigo', IC.contato], ['tutorial', 'Como usar o site', IC.tutorial], ['novidades', 'Novidades', IC.novidades], ['conta', 'Minha conta', IC.conta]
];
const ehAdmin = () => !!(S.user && window.ADMIN_UID && S.user.uid === window.ADMIN_UID);
/* ------------------------------------------------------------------ modo conferência (02/01/2027, pedido do José)
   Só na conta do Administrador e com a chave do painel ligada (cdc_conferencia; começa ligada; vale para o aparelho).
   O que some para o aluno depois do 1º toque, ou que não aparece em certos aparelhos, continua aparecendo, com a etiqueta "só você vê".
   Os toques nesse modo ficam só em cdc_conf_toques: não gravam as marcas dos alunos no aparelho e não entram em contagem.
   REGRA: toda novidade que some depois do 1º uso, ou que só aparece em certos aparelhos, entra aqui também (guia: ATUALIZAR_BANCO.md).
   SIMULA: usado só pelos exemplos do quadro "Conferir novidades"; fora deles, é sempre null. */
let SIMULA = null;
function comoAluno(situacao, tocado, f) { SIMULA = { ...situacao, tocado }; try { return f(); } finally { SIMULA = null; } }
function chaveConf() {
  if (S.confLigado != null) return S.confLigado;
  try { return localStorage.getItem('cdc_conferencia') !== '0'; } catch (e) { return true; }
}
const conferindo = () => !SIMULA && ehAdmin() && chaveConf();
function toquesConf() {
  if (!S.confToques) { try { S.confToques = JSON.parse(localStorage.getItem('cdc_conf_toques')) || {}; } catch (e) { S.confToques = {}; } }
  return S.confToques;
}
function anotarConf(k) { toquesConf()[k] = 1; try { localStorage.setItem('cdc_conf_toques', JSON.stringify(S.confToques)); } catch (e) { } }
const tocouConf = k => conferindo() && !!toquesConf()[k];
const soVoce = mostrar => mostrar && conferindo() ? '<em class="so-voce" title="Aparece só por causa do Modo conferência. O aluno não vê mais.">só você vê</em>' : '';
function rotas() {
  /* "Corrija sua discursiva" (liberada a todos em 21/12/2026), logo abaixo do Curso de Discursiva */
  const l = [...ROTAS]; const i = l.findIndex(r => r[0] === 'discursiva');
  l.splice(i + 1, 0, ['corrigir', 'Corrija sua discursiva', IC.corrigir]);
  /* "Apostilas em PDF" (23/12/2026), logo abaixo do Curso TRTs Brasil: só para quem pode ver (apostVisivel) */
  if (apostVisivel()) l.splice(l.findIndex(r => r[0] === 'trtsbrasil') + 1, 0, ['apostilas', 'Apostilas em PDF', IC.livro]);
  return ehAdmin() ? [...l, ['admin', 'Administrador', IC.admin]] : l;
}
function seloMenu(r) {
  if (r === 'contato' && S.respostasNovas) return `<span class="selo-menu">${S.respostasNovas}</span>`;
  if (r === 'novidades' && novidadeNaoVista()) return `${soVoce(novidadeSoVoce())}<span class="selo-menu selo-novo">novo</span>`;
  if (r === 'intensivos' && INTENSIVOS.length && intEmProducao()) return `<span class="selo-menu selo-novo selo-producao">em produção</span>`;
  if (r === 'apostilas' && apostNova()) return `<span class="selo-menu selo-novo">novo</span>`;
    if (r === 'admin' && S.naoLidas) return `<span class="selo-menu">${S.naoLidas}</span>`;
  return '';
}
function pilulaOnline() {
  if (S.online == null) return '';
  return `<span class="online-agora" title="Pessoas com o site aberto nos últimos 3 minutos"><i></i><b>${num(S.online)}</b> ${S.online === 1 ? 'estudando agora' : 'estudando agora'}</span>`;
}
function atualizarOnlineNaTela() {
  $$('[data-online]').forEach(el => { el.innerHTML = pilulaOnline(); });
}
/* item do menu aceso: a Reta Final e a Discursiva ficam dentro de #/aulas, mas têm item próprio no menu */
function itemMenuAtual() {
  const h = location.hash;
  if (h.startsWith('#/aulas/reta')) return 'reta';
  if (h.startsWith('#/aulas/discursiva')) return 'discursiva';
  return h.split('/')[1] || 'questoes';
}
function desenharMenu() {
  const atual = itemMenuAtual();
  $('#menu').innerHTML = `
    <button type="button" class="btn-esconder-menu" data-acao="menu-esconder" title="Esconder o menu para ter mais espaço na tela">« Esconder menu</button>
    <a class="logo" href="#/questoes"><img src="img/logo-192.png" alt="Logotipo Coisa de Concurseiro">
      <span><span class="coisa">COISA DE</span><span class="concurseiro">Concurseiro</span><span class="sub">Teoria e questões · concursos</span></span></a>
    <nav>${rotas().map(([r, t, ic, href]) => `<a href="${href || '#/' + r}" class="${atual === r ? 'ativo' : ''}">${ic}${r === 'intensivos' && seloMenu(r) ? `<span class="rot-selo">${t}${seloMenu(r)}</span>` : `<span>${t}</span>${seloMenu(r)}`}</a>`).join('')}${itemInstalar()}</nav>
    <div class="menu-rodape">
      <div data-online>${pilulaOnline()}</div>
      <div class="usuario"><span class="avatar">${iniciais(S.doc?.username)}</span><div style="min-width:0"><b>${esc(S.doc?.username || '')}</b><span>${S.backend?.modo === 'demo' ? 'modo demonstração' : 'conectado'}</span></div></div>
      <button class="btn-tema" data-acao="tema">${tema() === 'escuro' ? IC.sol + ' Tema claro' : IC.lua + ' Tema escuro'}</button>
      <a class="btn-canal" href="${SITE.canal}" target="_blank" rel="noopener">${IC.yt} Assista às aulas no canal</a>
      <span>${esc(SITE.projeto)}</span>
    </div>`;
  atualizarBotaoMenu();
}
/* botão "Menu" do celular e do tablet (02/01/2027, pedido do José): número de respostas novas, para aparecer com o menu fechado,
   e o brilho da faixa até a pessoa abrir o menu pela 1ª vez neste aparelho (localStorage cdc_menu_aberto) */
function menuJaAberto() { if (S.menuAberto) return true; try { return localStorage.getItem('cdc_menu_aberto') === '1'; } catch (e) { return false; } }
function atualizarBotaoMenu() {
  const b = $('#abrir-menu'), s = $('#menu-selo'); if (!b || !s) return;
  const n = S.respostasNovas || 0;
  s.hidden = !n; s.textContent = n || '';
  b.setAttribute('aria-label', 'Abrir o menu' + (n ? ` (${n} resposta${n === 1 ? ' nova' : 's novas'} em Fale comigo)` : ''));
  b.classList.toggle('brilha', conferindo() || !menuJaAberto());
  $('.so-voce', b)?.remove(); b.insertAdjacentHTML('beforeend', soVoce(menuJaAberto() || tocouConf('menu')));
}
/* Brilho das novidades, UM DE CADA VEZ (02/01/2027, pedido do José): botão Menu, vídeos da faixa e "Instalar o app".
   Quem ainda é novidade tem a classe brilha (borda dourada) e data-brilho (apelido). A cada vez, um deles, que esteja à vista, pisca uma vez (classe pulsa).
   Cada um pisca BRILHO_VEZES por página aberta. Com o menu do celular aberto, só o que está dentro dele. */
const BRILHO_MS = 1600, BRILHO_VEZES = 2;   // BRILHO_MS é a duração em .brilha.pulsa, no css
function passoBrilho() {
  $$('.pulsa').forEach(e => e.classList.remove('pulsa'));
  if (document.visibilityState !== 'visible' || $('.modal-fundo')) return;
  const noMenu = $('#menu').classList.contains('aberto'), barra = Math.max(0, $('.topo-mobile').getBoundingClientRect().bottom);
  const vez = S.brilho = S.brilho || {};
  const l = (noMenu ? $$('#menu .brilha') : [...$$('#abrir-menu.brilha'), ...$$('#conteudo .brilha')]).filter(e => {
    const r = e.getBoundingClientRect(), min = e.closest('#conteudo') ? barra : 0;
    return r.width > 0 && r.top >= min - 4 && r.bottom <= innerHeight + 4 && r.left >= -4 && Math.min(r.right, innerWidth) - r.left >= r.width * .6 && (vez[e.dataset.brilho] || 0) < BRILHO_VEZES;
  });
  if (!l.length) return;
  const menos = Math.min(...l.map(e => vez[e.dataset.brilho] || 0)), e = l.find(x => (vez[x.dataset.brilho] || 0) === menos);
  vez[e.dataset.brilho] = menos + 1; void e.offsetWidth; e.classList.add('pulsa');
}
function recomecarBrilho() {   // abriu uma página: cada novidade volta a piscar
  S.brilho = {}; clearInterval(S.timerBrilho); clearTimeout(S.iniBrilho);
  S.iniBrilho = setTimeout(() => { passoBrilho(); S.timerBrilho = setInterval(passoBrilho, BRILHO_MS); }, 400);
}
function abrirMenuMobile() {
  if (conferindo()) anotarConf('menu');
  else { S.menuAberto = true; try { localStorage.setItem('cdc_menu_aberto', '1'); } catch (e) { } }
  $('#menu').classList.add('aberto'); $('#veu').classList.add('aberto'); atualizarBotaoMenu();
  $('#abrir-menu').setAttribute('aria-expanded', 'true'); $('#menu a')?.focus({ preventScroll: true });
}
function fecharMenuMobile() {
  const tinha = $('#menu').classList.contains('aberto') && $('#menu').contains(document.activeElement);
  $('#menu').classList.remove('aberto'); $('#veu').classList.remove('aberto'); $('#abrir-menu').setAttribute('aria-expanded', 'false');
  if (tinha) $('#abrir-menu').focus({ preventScroll: true });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#menu').classList.contains('aberto')) fecharMenuMobile(); });

/* ------------------------------------------------------------------ instalar o app (PWA)
   Item "Instalar o app" no menu: só no celular e só fora do app (some quando o site é aberto pelo ícone).
   Android com o pedido do Chrome guardado (index.html) → abre a janela de instalação do próprio celular.
   Sem o pedido, ou no iPhone → mostra as instruções. Nada abre sozinho. */
const UA = navigator.userAgent || '';
const ehIOS = () => SIMULA ? !!SIMULA.ios : /iPhone|iPad|iPod/i.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const ehAndroid = () => SIMULA ? !!SIMULA.android : /Android/i.test(UA);
const abertoComoApp = () => { if (SIMULA) return !!SIMULA.app; try { return window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true; } catch (e) { return false; } };
/* site aberto por dentro de outro aplicativo: pelos nomes conhecidos e pelo sinal geral ("; wv" no Android; no iPhone, sem "Safari" e fora do app instalado) */
const navegadorDeApp = () => SIMULA ? !!SIMULA.dentro : /Instagram|FBAN|FBAV|FB_IAB|BytedanceWebview|musical_ly|TikTok|Line\/|WhatsApp|; wv\)/i.test(UA) || (/iPhone|iPad|iPod/i.test(UA) && !/Safari\//i.test(UA) && !abertoComoApp());
/* "Instalar o app" (menu e alto de Questões; 02/01/2027, pedido do José): só no navegador do celular ou do tablet e só para quem não instalou.
   Some depois da instalação (cdc_app_instalado) ou do "Já instalei" (cdc_ja_instalei). Brilha até o primeiro toque em qualquer um dos dois (cdc_instalar_tocado).
   Sem localStorage, vale enquanto a página estiver aberta (S.app). O passo a passo continua sempre em #/instalar. */
const lerApp = k => { if (SIMULA) return k === 'cdc_instalar_tocado' ? SIMULA.tocado : !!SIMULA.instalado; if (S.app?.[k]) return true; try { return !!localStorage.getItem(k); } catch (e) { return false; } };
const guardarApp = k => { (S.app = S.app || {})[k] = 1; try { localStorage.setItem(k, '1'); } catch (e) { } };
function alunoVeInstalar() {
  if (abertoComoApp() || !(ehIOS() || ehAndroid()) || lerApp('cdc_ja_instalei')) return false;
  return !(lerApp('cdc_app_instalado') && (SIMULA || !window.__pedidoInstalar));
}
const mostrarInstalar = () => conferindo() || alunoVeInstalar();
const brilhoInstalar = () => !conferindo() && lerApp('cdc_instalar_tocado') ? '' : ' brilha';
const instalarSoVoce = () => soVoce(!alunoVeInstalar() || lerApp('cdc_instalar_tocado') || tocouConf('instalar') || tocouConf('ja-instalei'));
function itemInstalar() {
  if (!mostrarInstalar()) return '';
  return `<a href="#" class="item-instalar${brilhoInstalar()}" data-brilho="instalar-menu" data-acao="instalar-app">${IC.celular}<span>Instalar o app</span>${instalarSoVoce()}</a>`;
}
function altoQuestoesHTML() {   // logo abaixo da faixa: "Instalar o app" primeiro, depois o canal do WhatsApp
  const app = mostrarInstalar();
  return `<div class="alto-questoes${app ? ' com-app' : ''}">${app ? `<div class="instalar-alto"><button type="button" class="btn-instalar${brilhoInstalar()}" data-brilho="instalar" data-acao="instalar-app">${IC.celular}<span>Instalar o app</span></button><button type="button" class="ja-instalei" data-acao="ja-instalei">Já instalei</button>${instalarSoVoce()}</div>` : ''}${canalZapHTML(true)}</div>`;
}
function atualizarInstalar() {
  if (!S.user || !S.doc) return;
  desenharMenu(); const a = $('#conteudo > .alto-questoes'); if (a) a.outerHTML = altoQuestoesHTML();
}
document.addEventListener('cdc-instalar', atualizarInstalar);
/* aviso curto para quem abriu o site por dentro de outro aplicativo */
function abrirForaHTML(depois) {
  const nav = ehIOS() ? 'Safari' : 'Chrome';
  return `<ol class="passos-instalar">
        <li><span class="pi-n">1</span><span>Toque no menu do aplicativo (${ICI.pontos} ou ${ICI.reticencias}) e escolha <b>abrir no navegador</b>. Se não achar essa opção, abra o <b>${nav}</b> e digite <b>coisadeconcurseiro.github.io</b></span></li>
        <li><span class="pi-n">2</span><span>${depois}</span></li>
      </ol>`;
}
/* PDF (cadernos e Cronograma) por dentro de outro aplicativo: avisa, sem bloquear. Devolve true para seguir com a impressão.
   Não sugere instalar o app: ainda não se sabe se o PDF funciona por ele no iPhone (decisão do José, 02/01/2027). */
const pdfPodeFalhar = () => navegadorDeApp() && !abertoComoApp();
const corpoPdfNoApp = onde => `<p>Você abriu o site <b>por dentro de outro aplicativo</b> (Instagram, Facebook, TikTok…). Por aqui, o PDF pode não ser gerado.</p>${abrirForaHTML(`No ${ehIOS() ? 'Safari' : 'Chrome'}, entre na sua conta, ${onde} e toque de novo no botão do PDF.`)}`;
async function avisoPdfNoApp(onde = 'abra o caderno') {
  if (!pdfPodeFalhar()) return true;
  return await modal({ titulo: 'O PDF pode não abrir por aqui', aoAbrir: raiz => { raiz.style.zIndex = 75; },   // acima da prévia de impressão (70)
    corpo: corpoPdfNoApp(onde),
    botoes: [{ rot: 'Tentar assim mesmo', cls: 'btn-texto', valor: true }, { rot: 'Entendi', cls: 'btn-ouro', valor: false }] }) === true;
}
const ICI = {
  compartilhar: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#2F7DF6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>',
  mais: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
  pontos: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
  reticencias: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>'
};
function passosInstalar() {
  const passo = (n, txt) => `<li><span class="pi-n">${n}</span><span>${txt}</span></li>`;
  const fim = `<p class="pi-fim">Pronto: o ícone <img src="img/app-icon-180.png" alt="" width="26" height="26"> <b>Coisa de Concurseiro</b> aparece na tela do celular. Abra por ele, em tela cheia, com a mesma conta e o mesmo progresso.</p>`;
  if (navegadorDeApp()) {
    return `<p>Você abriu o site <b>por dentro de outro aplicativo</b> (Instagram, Facebook, TikTok…). Por aqui, pode não dar para instalar.</p>
      ${abrirForaHTML(`No ${ehIOS() ? 'Safari' : 'Chrome'}, toque de novo em <b>Instalar o app</b>.`)}`;
  }
  if (ehIOS()) {
    const safari = SIMULA ? !SIMULA.outroNavegador : !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\//i.test(UA);
    return `${safari ? '' : `<p class="pi-aviso">Para instalar no iPhone, abra o site no <b>Safari</b>: <b>coisadeconcurseiro.github.io</b></p>`}
      <ol class="passos-instalar">
        ${passo(1, `No Safari, toque no botão <b>Compartilhar</b> ${ICI.compartilhar} (na barra de baixo; no iPad, no alto da tela). Se não aparecer, toque antes em ${ICI.reticencias}.`)}
        ${passo(2, `Role a lista e toque em <b>Adicionar à Tela de Início</b> ${ICI.mais}.`)}
        ${passo(3, 'Toque em <b>Adicionar</b>, no canto de cima.')}
      </ol>${fim}
      <p class="pi-nota">No iPhone, o app pede o seu e-mail e a sua senha na primeira vez que for aberto.</p>`;
  }
  return `<ol class="passos-instalar">
      ${passo(1, `No Chrome, toque nos três pontinhos ${ICI.pontos} no canto de cima.`)}
      ${passo(2, 'Toque em <b>Instalar app</b> (ou <b>Adicionar à tela inicial</b>).')}
      ${passo(3, 'Confirme em <b>Instalar</b>.')}
    </ol>${fim}
    <p class="pi-nota">Em outro navegador (Samsung Internet, por exemplo), procure no menu a opção <b>Adicionar página a › Tela inicial</b>.</p>`;
}
function marcarOrigemApp(o) { if (conferindo()) return; try { localStorage.setItem('cdc_origem_app', o); } catch (e) { } }
/* conta a instalação uma única vez: na primeira entrada pela app (já com a conta), com a origem anotada */
function contarInstalacaoApp() {
  if (!abertoComoApp() || !S.backend.registrarApp || conferindo()) return;
  try { if (localStorage.getItem('cdc_app_contado') === '1') return; } catch (e) { return; }
  let origem = 'desconhecida'; try { origem = localStorage.getItem('cdc_origem_app') || 'desconhecida'; } catch (e) { }
  if (!['site', 'link'].includes(origem)) origem = 'desconhecida';
  const plat = ehIOS() ? 'iphone' : ehAndroid() ? 'android' : 'outro';
  const feito = () => { try { localStorage.setItem('cdc_app_contado', '1'); } catch (e) { } };
  S.backend.registrarApp(S.doc.username, origem, plat).then(feito)
    .catch(e => { if (/permission/i.test(e?.code || e?.message || '')) feito(); else console.warn('app instalado', e); });
}
async function instalarApp() {
  fecharMenuMobile();
  marcarOrigemApp('site');
  if (conferindo()) {   // Administrador: o botão continua brilhando; só a etiqueta muda
    anotarConf('instalar'); atualizarInstalar();
    if (!alunoVeInstalar() && (abertoComoApp() || !(ehIOS() || ehAndroid()))) return instalarConferencia();
  } else { guardarApp('cdc_instalar_tocado'); $$('[data-acao="instalar-app"]').forEach(e => e.classList.remove('brilha', 'pulsa')); }   // tocou em um, os dois param de brilhar
  const pedido = window.__pedidoInstalar;
  if (pedido && !navegadorDeApp()) {
    try {
      await pedido.prompt();
      const r = await pedido.userChoice;
      window.__pedidoInstalar = null;
      if (r && r.outcome === 'accepted') { guardarApp('cdc_app_instalado'); toast('App instalado! Procure o ícone Coisa de Concurseiro na tela do celular.', 'ok'); }
      atualizarInstalar();
      return;
    } catch (e) { window.__pedidoInstalar = null; }
  }
  await modal({ titulo: 'Instalar o app no celular', corpo: passosInstalar(), botoes: [{ rot: 'Entendi', cls: 'btn-ouro', valor: true }] });
}
/* Modo conferência, no computador ou dentro do app: ali o aluno não tem o botão, e nenhuma janela abre. Não pede instalação de verdade. */
async function instalarConferencia() {
  const v = await modal({ titulo: 'Modo conferência', corpo: `<p>${abertoComoApp() ? 'Dentro do app' : 'No computador'}, o aluno <b>não vê</b> o botão “Instalar o app”. Por isso, aqui nenhuma janela de instalação abre.</p><p>As janelas que aparecem em cada aparelho estão no painel, em <b>Conferir novidades</b>.</p>`,
    botoes: [{ rot: 'Fechar', cls: 'btn-texto', valor: false }, { rot: 'Ver no painel', cls: 'btn-ouro', valor: true }] });
  if (v) { S.irConferir = true; ir('#/admin'); }
}
const contaNoApp = () => { try { return localStorage.getItem('cdc_conta_no_app') === '1'; } catch (e) { return false; } };
/* Página de instalação (link para divulgar: coisadeconcurseiro.github.io/#/instalar).
   Sem login: mostra só o ícone, o botão e os passos. Instalar não libera nada: ao abrir o app,
   quem não tem conta cai na tela "Criar conta". Com login: a mesma caixa dentro do site. */
function caixaInstalar() {
  if (abertoComoApp()) return `<h2>O app já está instalado ✅</h2><p>Você está usando o Coisa de Concurseiro pelo app.</p>`;
  const celular = ehIOS() || ehAndroid();
  if (!celular) return `<h2>Instale o app no celular</h2>
    <p>Abra este endereço <b>no celular</b> para instalar o app Coisa de Concurseiro:</p>
    <p class="link-instalar">coisadeconcurseiro.github.io/#/instalar</p>
    <p class="pi-nota">No computador, use o site normalmente pelo navegador.</p>`;
  return `<h2>Instale o app Coisa de Concurseiro</h2>
    <p>É gratuito e ocupa pouco espaço. Depois de instalar, abra pelo ícone <img src="img/app-icon-180.png" alt="" width="26" height="26" style="vertical-align:middle;border-radius:7px"> <b>Coisa de Concurseiro</b> e <b>crie sua conta</b> (ou entre, se já tiver).</p>
    <button class="btn btn-ouro btn-instalar-grande" type="button" data-instalar-pag>📲 Instalar o app</button>
    <div class="instalar-passos" hidden></div>`;
}
async function acaoInstalarPagina(raiz) {
  const passos = raiz.querySelector('.instalar-passos');
  const pedido = window.__pedidoInstalar;
  if (pedido && !navegadorDeApp()) {
    try {
      await pedido.prompt();
      const r = await pedido.userChoice;
      window.__pedidoInstalar = null;
      if (r && r.outcome === 'accepted') {
        try { localStorage.setItem('cdc_app_instalado', '1'); } catch (e) { }
        passos.innerHTML = '<p class="pi-fim"><b>App instalado!</b> Agora feche esta página e abra o app pelo ícone <b>Coisa de Concurseiro</b> na tela do celular.</p>';
        passos.hidden = false; return;
      }
    } catch (e) { window.__pedidoInstalar = null; }
  }
  passos.innerHTML = passosInstalar(); passos.hidden = false;
  passos.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function telaInstalarPublica() {
  gaPagina('/instalar');
  marcarOrigemApp('link');
  const t = $('#tela-login');
  t.hidden = false; $('#layout').hidden = true;
  t.innerHTML = `
    <div class="login-lado">
      <div class="wordmark"><img src="img/logo-192.png" width="92" height="92" alt="Logotipo Coisa de Concurseiro"><div><div class="coisa">COISA DE</div><div class="concurseiro">Concurseiro</div></div></div>
      <p class="lema"><b style="color:#E9CD82">Videoaulas e questões</b> comentadas para concursos.<br>Teoria e prática, com videoaulas e questões gratuitas, do ${esc(SITE.projeto)}.</p>
      <div class="rodape-login">${esc(SITE.aviso)} · <a href="${SITE.canal}" target="_blank" rel="noopener">${esc(SITE.canalNome)}</a></div>
    </div>
    <div class="login-form"><div class="login-caixa caixa-instalar">
      ${caixaInstalar()}
      <p class="instalar-entrar"><a href="#" data-ir-login>Prefere usar pelo navegador? Criar conta ou entrar</a></p>
    </div></div>`;
  const ligar = () => { const b = t.querySelector('[data-instalar-pag]'); if (b) b.onclick = () => acaoInstalarPagina(t); };
  ligar();
  t.querySelector('[data-ir-login]').onclick = e => { e.preventDefault(); try { history.replaceState(null, '', location.pathname); } catch (e2) { } telaLogin('criar'); };
}
async function telaInstalarDentro(c) {
  if (!abertoComoApp()) marcarOrigemApp('link');
  c.innerHTML = `${faixaDemo()}<div class="cartao caixa-instalar" style="max-width:640px">${caixaInstalar()}</div>${rodape()}`;
  const b = c.querySelector('[data-instalar-pag]'); if (b) b.onclick = () => acaoInstalarPagina(c);
  topo();
}
(function () {
  const st = document.createElement('style');
  st.textContent = `
.aviso-app{background:rgba(219,176,64,.14);border:1.5px solid rgba(219,176,64,.7);border-radius:12px;padding:10px 12px;margin-bottom:14px;line-height:1.45}
.caixa-instalar h2{margin-top:0}
.btn-instalar-grande{width:100%;font-size:1.15rem;padding:14px 18px;margin:8px 0 4px}
.link-instalar{font-weight:800;font-size:1.1rem;word-break:break-all;color:#DBB040}
.instalar-entrar{text-align:center;margin:18px 0 0}
.menu nav a.item-instalar{margin-top:8px;border:1.5px dashed rgba(219,176,64,.7);color:#E9CD82}
.menu nav a.item-instalar:hover{background:rgba(219,176,64,.12);color:#fff}
.passos-instalar{list-style:none;padding:0;margin:12px 0;display:grid;gap:12px}
.passos-instalar li{display:flex;gap:12px;align-items:flex-start;line-height:1.5}
.passos-instalar li svg{vertical-align:middle;display:inline-block}
.pi-n{flex:none;width:30px;height:30px;border-radius:50%;background:#DBB040;color:#0E2449;font-weight:900;display:grid;place-items:center}
.pi-fim img{vertical-align:middle;border-radius:7px}
.pi-aviso{background:rgba(240,160,60,.15);border:1.5px solid rgba(240,160,60,.6);border-radius:12px;padding:10px 12px}
.pi-nota{font-size:.9rem;opacity:.8}`;
  document.head.appendChild(st);
})();

/* ------------------------------------------------------------------ novidades
   Lista em dados/novidades.js (a mais nova primeiro). "Já vi" fica no aparelho (localStorage cdc_novidade_vista). */
const NOVIDADES = window.NOVIDADES || [];
function novidadeVista() { if (SIMULA) return SIMULA.tocado ? NOVIDADES[0]?.id : ''; try { return localStorage.getItem('cdc_novidade_vista') || ''; } catch (e) { return ''; } }
function novidadeNaoVista() { return NOVIDADES.length && (conferindo() || novidadeVista() !== NOVIDADES[0].id) ? NOVIDADES[0] : null; }
const novidadeSoVoce = () => novidadeVista() === NOVIDADES[0]?.id || tocouConf('nov-' + NOVIDADES[0]?.id);
function marcarNovidadeVista() { if (!NOVIDADES.length) return; if (conferindo()) return anotarConf('nov-' + NOVIDADES[0].id); try { localStorage.setItem('cdc_novidade_vista', NOVIDADES[0].id); } catch (e) { } }
function dataNovidade(n) { const [a, m, d] = n.data.split('-'); return `${d}/${m}/${a}${n.hora ? ', ' + n.hora : ''}`; }
function faixaNovidade() {
  const n = novidadeNaoVista(); if (!n) return '';
  return `<div class="faixa-novidade" role="status"><span class="fn-ic">${IC.novidades}</span>
    <span class="fn-txt"><b>Novidade de ${dataNovidade(n)}:</b> ${esc(n.t)}${/[!?.]$/.test(n.t) ? '' : '.'} <a href="${n.b ? esc(n.b[1]) : '#/novidades'}">${n.b ? esc(n.b[0]) : 'Ver as novidades'}</a></span>${soVoce(novidadeSoVoce())}
    <button class="fn-fechar" data-acao="fechar-novidade" aria-label="Fechar aviso de novidade" title="Fechar">✕</button></div>`;
}
/* nome da tela de um endereço, para o botão Voltar (ex.: '#/aulas/reta/8' -> 'Reta Final') */
function nomeDaTela(h) {
  const p = (h || '').replace(/^#\/?/, '').split('/');
  if (p[0] === 'aulas' && p[1] === 'reta') return 'Reta Final';
  if (p[0] === 'aulas' && p[1] === 'discursiva') return 'Curso de Discursiva';
  const r = rotas().find(x => x[0] === (p[0] || 'questoes')); return r ? r[1] : 'a página anterior';
}
/* frase com prazo: dentro de p, uma lista mistura textos e [texto, fim]; depois do fim, só aquela frase some */
const textoNovidade = x => Array.isArray(x) ? x.map(y => !Array.isArray(y) ? esc(y) : Date.now() < Date.parse(y[1]) ? `<span class="nov-ate" data-ate="${esc(y[1])}">${esc(y[0])}</span>` : '').filter(Boolean).join(' ') : esc(x);
function telaNovidades(c) {
  const antes = conferindo() ? '' : novidadeVista(), etiqueta = soVoce(novidadeSoVoce());
  marcarNovidadeVista(); desenharMenu();
  const volta = S.hashAnterior && !S.hashAnterior.startsWith('#/novidades') ? S.hashAnterior : '';
  c.innerHTML = `${volta ? `<p class="voltar-aulas"><a href="${esc(volta)}">← Voltar para ${esc(nomeDaTela(volta))}</a></p>` : ''}<div class="cabecalho-pagina"><div><h1><span class="marca">Novidades</span> do site</h1>
      <p>O que foi acrescentado ou melhorado, da atualização mais recente para a mais antiga.</p></div></div>
    <div class="lista-novidades">${NOVIDADES.length ? NOVIDADES.map((n, i) => {
      const nova = i === 0 && antes !== n.id;
      return `<article class="cartao novidade${nova ? ' novidade-nova' : ''}">
        <div class="nov-data">${dataNovidade(n)}${nova ? ' <span class="selo-novo">novo</span>' + (etiqueta && ' ' + etiqueta) : ''}</div>
        <h2>${esc(n.t)}</h2><ul>${n.p.map(x => `<li>${textoNovidade(x)}</li>`).join('')}</ul>${n.b ? `<p class="nov-botao"><a class="btn btn-ouro" href="${esc(n.b[1])}">${esc(n.b[0])}</a></p>` : ''}</article>`;
    }).join('') : '<div class="cartao"><p>Nenhuma novidade por enquanto.</p></div>'}</div>`;
  topo();
}

/* ------------------------------------------------------------------ apostilas do TRT-23 (22/12/2026)
   Item "Apostilas em PDF" no menu (sem faixas, decisão de 23/12/2026) + página #/apostilas (abre com ou sem login) + "Quero ser avisado" (#/apostilas/avisar).
   Aviso: avisoapostilas/{uid} = { u, cargo: 'a' | 't' | 'at', aceite: true, em, visto, avisado }. Cancelar apaga o registro. O e-mail não é copiado: fica só no Firebase Authentication.
   24/12/2026: virou a página de VENDA (só Técnico). Os PDFs pagos NUNCA entram no site nem no repositório: a entrega é da Kiwify.
   Não usar brasão, marca de tribunal ou nome de banca; não prometer aprovação; sem contador nem "últimas vagas".
   APOST_LIBERADA = false: só o administrador vê (item do menu, página, pedido de aviso, texto de privacidade).
   Para liberar a todos, só com o "pode liberar para todos" do José: trocar para true, pôr a data em APOST_DESDE, publicar a Novidade pronta (dados/novidades.js) e mudar os ?v=. */
const APOST_LIBERADA = true;
const APOST_DESDE = '2026-12-23';   // dia da liberação para todos (AAAA-MM-DD, Brasília): a etiqueta "novo" do menu sai sozinha 30 dias depois
const apostNova = () => !APOST_DESDE || Date.now() < Date.parse(APOST_DESDE + 'T00:00:00-03:00') + 30 * 864e5;
const apostVisivel = () => APOST_LIBERADA || ehAdmin();
const APOST_CARGO = { a: 'Analista (Área Judiciária)', t: 'Técnico (Área Administrativa)', at: 'Analista e Técnico' };
const APOST_ACEITE = 'Aceito receber avisos por e-mail sobre as apostilas do Coisa de Concurseiro. Posso cancelar quando quiser.';
const APOST_ITENS = [['📘', 'curso do edital', 'k5sgjKyLuNM'], ['⏱️', 'reta final', 'BTVamJF8IH4'], ['🔁', 'revisão rápida', 'm6vsF4se2xc'], ['✍️', 'questões comentadas', 'fA4gaxGbh60']];   // Volumes 1 a 4; o último item é o vídeo "Ver por dentro" (YouTube, não listado)
/* VENDA (24/12/2026): pacotes na Kiwify. Preço cheio e com desconto; o cupom vai no fim do link.
   Fim da promoção: 10/01/2027 às 23h59 de Brasília. Passou disso, a página troca sozinha preço e links (promoAtiva), sem publicar nada. */
const APOST_PROMO_FIM = Date.parse('2027-01-11T00:00:00-03:00');
const APOST_CUPOM = '?coupon=LANCAMENTO50';
const promoAtiva = () => Date.now() < APOST_PROMO_FIM;
const APOST_PACOTES = [
  { id: 'completo', t: 'Pacote Completo', d: '12 matérias, 4 volumes cada, 3.457 questões inéditas.', de: '177,00', por: '88,50', link: 'https://pay.kiwify.com.br/6gHIyG5', selo: 'Melhor valor' },
  { id: 'especificos', t: 'Conhecimentos Específicos', d: '5 matérias, 4 volumes cada, mais de 2.000 questões: Direito do Trabalho, Processo do Trabalho, Direito Administrativo, Direito Constitucional e Administração Pública.', de: '127,00', por: '63,50', link: 'https://pay.kiwify.com.br/TqtjbOK' },
  { id: 'basicos', t: 'Conhecimentos Básicos', d: '7 matérias, 4 volumes cada, mais de 1.400 questões: Língua Portuguesa, Raciocínio Lógico, Noções de Legislação, Direitos Humanos, Direitos das Pessoas com Deficiência, Gestão de Pessoas e Informática.', de: '97,00', por: '48,50', link: 'https://pay.kiwify.com.br/2SH3aTC' },
  { id: 'questoes', t: 'Pacote de Questões', d: '12 cadernos, um por matéria, com 3.457 questões inéditas, comentários, folha de respostas e gabarito.', de: '97,00', por: '48,50', link: 'https://pay.kiwify.com.br/rNxYben', aviso: 'São as mesmas questões do Volume 4 dos outros pacotes. Quem compra o Completo já recebe todas.' }
];
/* Analista Judiciário – Área Judiciária (25/12/2026): mesmos cupom, prazo e visual. O id tem "a_" para a contagem separar os cargos (c_a_completo...). */
const APOST_PACOTES_A = [
  { id: 'a_completo', t: 'Pacote Completo', d: 'As 14 matérias, com os 4 volumes de cada uma, 5.645 questões comentadas e o caderno de questões de cada matéria.', de: '217,00', por: '108,50', link: 'https://pay.kiwify.com.br/quyU03Z', selo: 'Melhor valor' },
  { id: 'a_especificos', t: 'Conhecimentos Específicos', d: '7 matérias: Direito do Trabalho, Processo do Trabalho, Direito Constitucional, Direito Administrativo, Direito Civil, Processo Civil e Direito Previdenciário. 4 volumes por matéria e 4.223 questões comentadas.', de: '167,00', por: '83,50', link: 'https://pay.kiwify.com.br/7eTnPu1' },
  { id: 'a_basicos', t: 'Conhecimentos Básicos', d: '7 matérias: Língua Portuguesa, Raciocínio Lógico, Informática, Noções de Legislação, Direitos Humanos, Pessoas com Deficiência e Gestão de Pessoas. 4 volumes por matéria e 1.422 questões comentadas.', de: '97,00', por: '48,50', link: 'https://pay.kiwify.com.br/lDnZVVT' },
  { id: 'a_questoes', t: 'Pacote de Questões', d: '14 cadernos em PDF, um por matéria, com 5.645 questões comentadas, folha de respostas e gabarito.', de: '127,00', por: '63,50', link: 'https://pay.kiwify.com.br/MJEe6iD', aviso: 'São as mesmas questões do Volume 4 dos outros pacotes: quem compra o Pacote Completo já recebe todas.' }
].map(p => ({ ...p, cargo: 'Analista Judiciário' }));
/* Resumos em PDF do TRT 8 e do TRT 4 (26/12/2026): mesmos cupom, prazo e visual. Seção própria, separada das apostilas do TRT 23. */
const RESUMO_TXT = 'Revisão rápida antes da prova. Resumos em PDF, um por página, feitos com base no edital. Só resumos, sem questões. Não inclui Língua Portuguesa, Matemática, Raciocínio Lógico e Informática. Sem vínculo com o tribunal.';
const RESUMO_LEI = { 8: 'Legislação até 02/10/2026, com quadros do que mudou depois.', 4: 'Legislação até 22/10/2026, com quadros do que mudou depois.' };
const RESUMO_CIVIL = 'Em Direito Civil, ficam fora títulos de crédito, preferências creditórias, alimentos, tutela e curatela.';
const APOST_RESUMOS = [
  { id: 'r8_a', trt: 8, k: 'a', n: '789 resumos, 9 matérias', de: '24,90', por: '12,45', link: 'https://pay.kiwify.com.br/BoOg0fl' },
  { id: 'r8_t', trt: 8, k: 't', n: '406 resumos, 8 matérias', de: '19,90', por: '9,95', link: 'https://pay.kiwify.com.br/2BmhtBq' },
  { id: 'r4_a', trt: 4, k: 'a', n: '789 resumos, 8 matérias', de: '24,90', por: '12,45', link: 'https://pay.kiwify.com.br/52dZuzb' },
  { id: 'r4_t', trt: 4, k: 't', n: '421 resumos, 7 matérias', de: '19,90', por: '9,95', link: 'https://pay.kiwify.com.br/ti6uAZF' }
].map(p => ({ ...p, t: `Resumos TRT ${p.trt}`, cargo: p.k === 'a' ? 'Analista Judiciário – Área Judiciária' : 'Técnico Judiciário – Área Administrativa',
  capa: `img/capa-resumos-trt${p.trt}-${p.k === 'a' ? 'analista' : 'tecnico'}.jpg`,
  d: `<b class="venda-qtd">${p.n}</b>${RESUMO_TXT} ${RESUMO_LEI[p.trt]}${p.k === 'a' ? ' ' + RESUMO_CIVIL : ''}` }));
const APOST_TODOS = [...APOST_PACOTES, ...APOST_PACOTES_A, ...APOST_RESUMOS];
const APOST_SECOES = { tecnico: 'Técnico Judiciário – Área Administrativa', analista: 'Analista Judiciário – Área Judiciária' };
const APOST_DUVIDAS = [
  ['Como recebo?', 'Por e-mail, com acesso à área de membros da Kiwify, depois da confirmação do pagamento.'],
  ['Quais as formas de pagamento?', 'Pix, boleto ou cartão em até 12 vezes, com acréscimo no parcelamento.'],
  ['Posso imprimir?', 'Sim, para uso pessoal. Nos pacotes do TRT 23, cada página traz os dados do comprador.'],
  ['Posso desistir da compra?', 'Sim, em até 7 dias, com devolução do valor pago, conforme o art. 49 do Código de Defesa do Consumidor.'],
  ['As videoaulas continuam gratuitas?', 'Sim.']
];
const APOST_EMAIL = 'coisadeconcurseiro.trt@gmail.com';
const APOST_RODAPE = 'Iniciativa independente, sem vínculo com tribunais.';
/* Amostra grátis: 1 PDF por cargo, na pasta amostras/. Vazio = arquivo ainda não chegou ("Em preparação", só para o administrador).
   tam = páginas e tamanho, em letra pequena embaixo do botão. Só liberar as apostilas para todos com os 2 arquivos no lugar. */
const APOST_AMOSTRA = {
  a: { pdf: 'amostras/Direito_do_Trabalho_TRT23_Analista_Amostra_Gratis_Justa_Causa.pdf', tam: '35 páginas · 1,5 MB' },
  t: { pdf: 'amostras/Direito_do_Trabalho_TRT23_Tecnico_Amostra_Gratis_Justa_Causa.pdf', tam: '31 páginas · 1,5 MB' }
};
const amostraPronta = k => !!APOST_AMOSTRA[k].pdf;
const amostrasProntas = () => amostraPronta('a') && amostraPronta('t');
/* Compartilhar (23/12/2026): só links comuns e a lista do próprio aparelho. Sem programa das redes e sem enviar nada do aluno. */
const APOST_LINK = 'https://coisadeconcurseiro.github.io/apostilas/';   // sem #: página própria (apostilas/index.html), com o cartão das apostilas; leva a #/apostilas
const APOST_MSG = 'Apostilas em PDF para o TRT 23, Técnico e Analista Judiciário, do Coisa de Concurseiro. Dá para baixar a amostra grátis de cada cargo. O site também tem videoaulas e questões gratuitas:';
const IC_COMP = {
  zap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>',
  face: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/></svg>',
  link: '<svg viewBox="0 0 24 24" aria-hidden="true" class="traco"><path d="M10 14a4.500 4.500 0 0 0 6.400 0l3.200-3.200a4.500 4.500 0 0 0-6.400-6.400L12 5.600"/><path d="M14 10a4.500 4.500 0 0 0-6.400 0l-3.200 3.200a4.500 4.500 0 0 0 6.400 6.400L12 18.400"/></svg>',
  mais: '<svg viewBox="0 0 24 24" aria-hidden="true" class="traco"><path d="M12 15V4M8 7.500 12 3.500l4 4M6 11H5v9h14v-9h-1"/></svg>'
};
function compartilharHTML() {
  return `<div class="amostra-compartilhar"><span>Gostou? Compartilhe com os amigos:</span><div class="comp-botoes">
      <a class="btn-comp" href="https://wa.me/?text=${encodeURIComponent(APOST_MSG + ' ' + APOST_LINK)}" target="_blank" rel="noopener noreferrer">${IC_COMP.zap}WhatsApp</a>
      <a class="btn-comp" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(APOST_LINK)}" target="_blank" rel="noopener noreferrer">${IC_COMP.face}Facebook</a>
      <button type="button" class="btn-comp" data-comp="copiar">${IC_COMP.link}Copiar link</button>
      ${navigator.share ? `<button type="button" class="btn-comp" data-comp="mais">${IC_COMP.mais}Mais opções</button>` : ''}</div></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-comp]'); if (!b) return;
  if (b.dataset.comp === 'mais') return navigator.share({ title: 'Coisa de Concurseiro', text: APOST_MSG, url: APOST_LINK }).catch(() => { });   // fechou a lista: tudo bem
  const ok = () => toast('Link copiado', 'ok');
  const reserva = () => {   // navegador antigo
    const i = document.createElement('textarea'); i.value = APOST_LINK; i.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(i); i.select();
    let foi = false; try { foi = document.execCommand('copy'); } catch (x) { } i.remove(); foi ? ok() : toast('Não deu para copiar. O endereço é: ' + APOST_LINK, 'erro');
  };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(APOST_LINK).then(ok, reserva); else reserva();
});
function amostraHTML() {   // um botão por cargo, com o cargo em cima e no próprio botão (abre sem login)
  const um = (k, cargo, curto) => { const x = APOST_AMOSTRA[k];
    return `<div class="amostra-pdf"><b class="amostra-cargo">${cargo}</b><a class="btn btn-ouro" href="${esc(x.pdf)}" download data-amostra="${k}_pdf">⬇ Baixar amostra do ${curto}</a><small>PDF · ${esc(x.tam)}</small></div>`; };
  return `<section class="apost-amostra"><h2>Amostra grátis</h2>
    <p>Uma aula completa de Direito do Trabalho, sobre justa causa, com teoria, revisão e questões comentadas. Baixe a do seu cargo.</p>
    <div class="amostras-2">${um('t', 'Técnico Judiciário', 'Técnico')}${um('a', 'Analista Judiciário', 'Analista')}</div>
    ${compartilharHTML()}</section>`;
}
/* lista de avisos: desde 25/12/2026 (apostilas do Analista à venda) a página não chama mais para a lista.
   Quem já está nela vê a situação e pode mudar ou cancelar; por Minha conta, #/apostilas/avisar continua abrindo o pedido. */
/* contagem sem dados pessoais: só soma 1 no total de cada amostra (contagem/amostras). Depois da liberação, os cliques do administrador não contam. */
function contarAmostra(k) {
  if (APOST_LIBERADA && ehAdmin()) return;
  const t = Date.now(); S.amUlt = S.amUlt || {}; if (t - (S.amUlt[k] || 0) < 10000) return; S.amUlt[k] = t;   // clique repetido não conta
  S.backend.contarAmostra(k).catch(e => console.warn('amostra', e));
}
document.addEventListener('click', e => { const a = e.target.closest('[data-amostra]'); if (a) contarAmostra(a.dataset.amostra); });
const naApostilas = h => /^#\/apostilas(\/|$)/.test(h || '');
const querAvisar = () => APOST_LIBERADA && /^#\/apostilas\/avisar/.test(location.hash);
/* visitas e cliques da página das apostilas (24/12/2026), para o painel do administrador. Só totais por dia, em contagem/ap-AAAA-MM-DD (dia de Brasília):
   v_<origem>_s | _n = visitantes com | sem a conta aberta; n = aparelhos novos; c = clicaram em Comprar; c_<pacote> = clicaram naquele pacote.
   Cada aparelho conta uma vez por dia em cada item. Não guarda quem é a pessoa. A conta de administrador não conta.
   Origem ou pacote novo: mudar também somaApost() e camposApost() no firestore.rules, e publicar as regras antes do site. */
const APOST_ORIGENS = { site: 'Já estavam no site', youtube: 'YouTube', instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', whatsapp: 'WhatsApp', google: 'Google', outro: 'Outro lugar', direto: 'Link direto, sem origem marcada' };
const APOST_CONTA_DESDE = '2026-12-24';
const diaBrasilia = (menos = 0) => new Date(Date.now() - 3 * 36e5 - menos * 864e5).toISOString().slice(0, 10);
const apostOrigem = (() => {   // calculada ao abrir o site: quem abriu em outra tela e depois veio à página já "estava no site"
  const p = new URLSearchParams(location.search); let ref = null;
  try { ref = sessionStorage.getItem('cdc_ref'); sessionStorage.removeItem('cdc_ref'); } catch (e) { }   // guardado por apostilas/index.html
  if (!naApostilas(location.hash) && p.get('ir') !== 'apostilas') return 'site';
  if (ref == null) ref = document.referrer;
  let casa = '', cam = ''; try { if (ref) { const r = new URL(ref); casa = r.hostname; cam = r.pathname; } } catch (e) { }
  if (casa === location.hostname && /^\/apostilas\//.test(cam)) casa = '';   // recarregou a página: o endereço anterior é o da própria página
  const utm = (p.get('utm_source') || '').toLowerCase();
  if (!utm && casa && casa === location.hostname) return 'site';
  const x = utm || casa; if (!x) return 'direto';
  return [['youtube', /youtube|youtu\.be|^yt$/], ['instagram', /instagram|^ig$/], ['facebook', /facebook|^fb$|^fb\./], ['tiktok', /tiktok/], ['whatsapp', /whatsapp|wa\.me|^zap$/], ['google', /google/]].find(([, r]) => r.test(x))?.[0] || 'outro';
})();
const apostMem = {};
async function contarApost(k, sempre) {   // sempre = uma vez só por aparelho, e não uma por dia
  if (!APOST_LIBERADA || ehAdmin() || !S.backend?.contarApost) return;
  const dia = diaBrasilia(), item = /^v_/.test(k) ? 'v' : k, chave = sempre ? 'cdc_apost_' + item : 'cdc_apost_dia';
  let g = {}; try { g = JSON.parse(localStorage.getItem(chave)) || {}; } catch (e) { }
  if (!sempre && g.d !== dia) g = { d: dia };
  const mem = (sempre ? '' : dia) + item; if (g[item] || apostMem[mem]) return;
  apostMem[mem] = true;
  try {
    await S.backend.contarApost(dia, k);
    let h = {}; try { h = JSON.parse(localStorage.getItem(chave)) || {}; } catch (e) { } if (!sempre && h.d !== dia) h = { d: dia };
    h[item] = 1; try { localStorage.setItem(chave, JSON.stringify(h)); } catch (e) { }
  } catch (e) { delete apostMem[mem]; console.warn('contagem', e); }
}
function contarVisitaApost() { contarApost(`v_${apostOrigem}_${S.user ? 's' : 'n'}`); contarApost('n', true); }
/* "Ver por dentro" (24/12/2026): o vídeo do volume numa janela por cima da página. O iframe só nasce no toque e é apagado ao fechar
   (para o vídeo e o som). Quando o vídeo termina, o player avisa e a janela fecha sozinha: nada de vídeos de outros canais.
   Sem loop no endereço: com ele, o vídeo recomeçava e o aviso do fim não chegava. */
const VOL_ORIGEM = 'https://www.youtube-nocookie.com';
function abrirVolume(i, botao) {
  const [, t, id] = APOST_ITENS[i]; const nome = `Volume ${i + 1}: ${t}`;
  const raiz = document.createElement('div'); raiz.className = 'vol-janela'; raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-modal', 'true'); raiz.setAttribute('aria-label', `Vídeo do ${nome}`);
  raiz.innerHTML = `<div class="vol-quadro"><div class="vol-topo"><b>${nome}</b><button type="button" class="vol-fechar" aria-label="Fechar o vídeo" title="Fechar">✕</button></div>
    <div class="vol-video"><iframe title="Vídeo do ${nome}" src="${VOL_ORIGEM}/embed/${id}?autoplay=1&playsinline=1&rel=0&iv_load_policy=3&enablejsapi=1&origin=${encodeURIComponent(location.origin)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div></div>`;
  const quadro = $('iframe', raiz), antes = document.body.style.overflow;
  const pedir = () => quadro.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), VOL_ORIGEM);
  let ouvido = false; const relogio = setInterval(() => ouvido ? clearInterval(relogio) : pedir(), 400);
  const ouvir = e => {
    if (e.source !== quadro.contentWindow || e.origin !== VOL_ORIGEM) return;
    let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (x) { return; }
    ouvido = true;
    if ((d?.event === 'onStateChange' ? d.info : d?.info?.playerState) === 0) fechar();
  };
  const tecla = e => { if (e.key === 'Escape') fechar(); };
  function fechar() {
    clearInterval(relogio); removeEventListener('message', ouvir); removeEventListener('hashchange', fechar); document.removeEventListener('keydown', tecla);
    raiz.remove(); document.body.style.overflow = antes; if (botao?.isConnected) botao.focus({ preventScroll: true });
  }
  addEventListener('message', ouvir); addEventListener('hashchange', fechar); document.addEventListener('keydown', tecla);
  raiz.addEventListener('click', e => { if (!e.target.closest('.vol-video') && (e.target.closest('.vol-fechar') || !e.target.closest('.vol-topo'))) fechar(); });
  document.body.appendChild(raiz); document.body.style.overflow = 'hidden'; $('.vol-fechar', raiz).focus();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-volume]'); if (b && !$('.vol-janela')) abrirVolume(+b.dataset.volume, b); });
/* faixa e pacotes: a parte que muda quando a promoção acaba */
function vendaHTML() {
  const promo = promoAtiva();
  return `${promo ? '<p class="venda-faixa"><b>Lançamento: 50% de desconto</b> até 10/01/2027, às 23h59 (horário de Brasília).</p>' : ''}
    <section class="venda-cargo" id="apost-tecnico" aria-labelledby="tit-tecnico"><header><small>Apostilas TRT 23</small><h2 id="tit-tecnico">${APOST_SECOES.tecnico}</h2><p>Feitas em cima do edital.</p></header>
    ${pacotesHTML(APOST_PACOTES, promo)}</section>
    <section class="venda-cargo" id="apost-analista" aria-labelledby="tit-analista"><header><small>Apostilas TRT 23</small><h2 id="tit-analista">${APOST_SECOES.analista}</h2>
      <p>14 matérias, feitas em cima do edital. Cada matéria tem 4 volumes em PDF: curso do edital, reta final, revisão rápida e questões. São 5.645 questões inéditas, com todas as alternativas comentadas.</p></header>
    ${pacotesHTML(APOST_PACOTES_A, promo)}
    <p class="venda-nota">${promo ? 'Preço de lançamento até 10/01/2027, às 23h59, com o cupom LANCAMENTO50, que já vai aplicado no botão. ' : ''}Material independente, sem vínculo com o tribunal.</p></section>`;
}
/* resumos: um quadro por tribunal, com os dois cargos lado a lado (no celular, um embaixo do outro) */
function resumosHTML() {
  const promo = promoAtiva();
  return `<section class="venda-cargo" id="apost-resumos" aria-labelledby="tit-resumos"><header><small>Resumos em PDF</small><h2 id="tit-resumos">Resumos para o TRT&nbsp;8 e o TRT&nbsp;4</h2><p>Revisão rápida antes da prova. Escolha o tribunal e o cargo.</p></header>
    ${[8, 4].map(t => `<h3 class="venda-trt" id="apost-resumos${t}">TRT ${t}</h3>${pacotesHTML(APOST_RESUMOS.filter(p => p.trt === t), promo)}`).join('')}
    ${promo ? '<p class="venda-nota">Preço de lançamento até 10/01/2027, às 23h59, com o cupom LANCAMENTO50, que já vai aplicado no botão.</p>' : ''}</section>`;
}
function pacotesHTML(lista, promo) {
  return `<div class="venda-pacotes${lista[0].capa ? ' venda-resumos' : ''}">${lista.map(p => `<article class="cartao venda-pacote${p.selo ? ' venda-destaque' : ''}">
      ${p.capa ? `<img class="venda-capa" src="${p.capa}" width="900" height="750" loading="lazy" alt="Capa: ${p.t}, ${p.cargo}">` : ''}${p.selo ? `<span class="venda-selo">${p.selo}</span>` : ''}<h2>${p.t}${p.cargo ? `<span class="venda-de-quem">${p.cargo}</span>` : ''}</h2><p class="venda-desc">${p.d}</p>
      ${p.aviso ? `<p class="venda-aviso">${p.aviso}</p>` : ''}
      <div class="venda-compra"><p class="venda-preco">${promo ? `<span class="venda-de">De <s>R$&nbsp;${p.de}</s> por</span> <strong>R$&nbsp;${p.por}</strong>` : `<strong>R$&nbsp;${p.de}</strong>`}</p>
      <a class="btn btn-ouro" href="${p.link}${promo ? APOST_CUPOM : ''}" target="_blank" rel="noopener" data-pacote="${p.id}" aria-label="Comprar: ${p.t}${p.cargo ? ', ' + p.cargo : ''} (abre em nova aba)">Comprar</a>
      ${DUVIDAS.pacotes?.[p.id] ? `<button type="button" class="duv-abrir" data-duvidas="${p.id}" aria-haspopup="dialog">Dúvidas sobre este pacote?</button>` : ''}</div></article>`).join('')}</div>`;
}
/* "Dúvidas sobre este pacote?" (27/12/2026): janelinha por cima da página, só com as perguntas daquele pacote (textos em dados/duvidas.js).
   As perguntas abrem uma a uma, ao tocar. No fim, a conversa no WhatsApp, com a mensagem do pacote já escrita. */
const DUVIDAS = window.DUVIDAS_PACOTES || {};
const ZAP_DUVIDAS = '5594984261389';
function abrirDuvidas(id, botao) {
  const d = DUVIDAS.pacotes?.[id], p = APOST_TODOS.find(x => x.id === id); if (!d || !p) return;
  const lista = [...d.p, ...(DUVIDAS.grupos?.[d.g] || []), ...(DUVIDAS.todos || [])];
  const quem = p.cargo || APOST_SECOES.tecnico;
  const raiz = document.createElement('div'); raiz.className = 'duv-janela'; raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-modal', 'true'); raiz.setAttribute('aria-labelledby', 'duv-tit');
  raiz.innerHTML = `<div class="duv-quadro"><div class="duv-topo"><h2 id="duv-tit">${p.t}<small>${p.trt ? '' : 'TRT 23 · '}${quem}</small></h2><button type="button" class="vol-fechar" aria-label="Fechar as dúvidas" title="Fechar">✕</button></div>
    <div class="duv-corpo">${lista.map(([q, ...r]) => `<details class="duv-item"><summary>${esc(q)}</summary><div>${r.map(x => `<p>${esc(x)}</p>`).join('')}</div></details>`).join('')}
      <div class="duv-fim"><b>Ainda ficou com dúvida?</b><a class="btn btn-ouro" href="https://wa.me/${ZAP_DUVIDAS}?text=${encodeURIComponent(d.zap)}" target="_blank" rel="noopener noreferrer">${IC_COMP.zap}Falar no WhatsApp</a><small>Respondemos assim que possível.</small></div></div></div>`;
  const antes = document.body.style.overflow;
  const tecla = e => {
    if (e.key === 'Escape') return fechar();
    if (e.key !== 'Tab') return;   // o Tab fica dentro da janelinha
    const f = $$('button, summary, a[href]', raiz), i = f.indexOf(document.activeElement);
    if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
  };
  function fechar() {
    removeEventListener('hashchange', fechar); document.removeEventListener('keydown', tecla);
    raiz.remove(); document.body.style.overflow = antes; if (botao?.isConnected) botao.focus({ preventScroll: true });
  }
  addEventListener('hashchange', fechar); document.addEventListener('keydown', tecla);
  raiz.addEventListener('click', e => { if (e.target === raiz || e.target.closest('.vol-fechar')) fechar(); });
  document.body.appendChild(raiz); document.body.style.overflow = 'hidden'; $('.vol-fechar', raiz).focus();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-duvidas]'); if (b && !$('.duv-janela')) abrirDuvidas(b.dataset.duvidas, b); });
/* canal público do WhatsApp (27/12/2026): botão na tela de entrada, em Questões (abaixo dos atalhos) e no alto de cada lista de aulas,
   uma vez por página, e link no rodapé. Endereço em js/config.js (SITE.zapCanal). alto = versão mais baixa, para não empurrar a página. */
function canalZapHTML(alto) {
  return SITE.zapCanal ? `<div class="canal-zap${alto ? ' canal-zap-alto' : ''}"><a class="btn-canal-zap" href="${esc(SITE.zapCanal)}" target="_blank" rel="noopener noreferrer">${IC_COMP.zap}Siga o canal no WhatsApp</a><span>Receba avisos de aulas novas, dicas e novidades.</span></div>` : '';
}
/* página aberta na virada: confere a cada 20 segundos, ao voltar para a aba e no próprio toque em Comprar */
function conferirPromo() {
  $$('.nov-ate').forEach(e => { if (Date.now() >= Date.parse(e.dataset.ate)) e.remove(); });   // frase com prazo nas Novidades
  const v = $('#apost-venda'); if (!v || v.dataset.promo === String(promoAtiva())) return;
  v.dataset.promo = String(promoAtiva()); v.innerHTML = vendaHTML(); const r = $('#resumos-venda'); if (r) r.innerHTML = resumosHTML();
}
setInterval(conferirPromo, 20000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) conferirPromo(); });
document.addEventListener('click', e => {
  const a = e.target.closest('[data-pacote]'); if (!a) return;
  const p = APOST_TODOS.find(x => x.id === a.dataset.pacote); a.href = p.link + (promoAtiva() ? APOST_CUPOM : ''); setTimeout(conferirPromo, 0);
  contarApost('c'); contarApost('c_' + p.id);
}, true);
document.addEventListener('click', e => { const b = e.target.closest('[data-ir-cargo]'); if (b) $('#apost-' + b.dataset.irCargo)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
/* link por cargo (26/12/2026): /apostilas/?cargo=analista ou ?cargo=tecnico, com ou sem &utm_source=...
   Abre a mesma página já no título do cargo. Vale só para a abertura: ao mudar de tela no site, a página volta a abrir pelo alto.
   Sem cargo, ou com cargo desconhecido, abre pelo alto, como sempre. */
let apostCargo = (() => {
  const p = new URLSearchParams(location.search); if (!naApostilas(location.hash) && p.get('ir') !== 'apostilas') return '';
  const k = (p.get('cargo') || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return Object.keys(APOST_SECOES).includes(k) ? k : '';
})();
addEventListener('hashchange', () => { if (!naApostilas(location.hash)) apostCargo = ''; });
function abrirNoCargo() {
  const alvo = /^#\/apostilas\/resumos/.test(location.hash) ? 'resumos' : apostCargo;   // #/apostilas/resumos: já na parte dos resumos do TRT 8 e do TRT 4
  const e = alvo && !querAvisar() && $(`#apost-${alvo} > header`); if (!e) return;
  let livre = true; const ir = () => { if (livre && e.isConnected) e.scrollIntoView({ behavior: 'instant', block: 'start' }); };
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(t => addEventListener(t, () => { livre = false; }, { once: true, passive: true }));   // a pessoa mexeu: não puxar mais a tela
  ir(); document.fonts?.ready.then(ir); [300, 1000, 2000].forEach(t => setTimeout(ir, t));   // as letras chegam depois e mudam a altura
}
function apostilasHTML() {
  return `<div class="cabecalho-pagina"><div><h1>Apostilas em PDF para o <span class="marca">TRT&nbsp;23</span></h1>
      <p class="venda-sub">Escolha o seu cargo:</p>
      <div class="venda-escolha">${Object.entries(APOST_SECOES).map(([k, t]) => `<button type="button" data-ir-cargo="${k}">${t}</button>`).join('')}</div>
      <p class="venda-sub">Resumos em PDF para outros tribunais:</p>
      <div class="venda-escolha">${[8, 4].map(t => `<button type="button" data-ir-cargo="resumos${t}">Resumos TRT ${t}</button>`).join('')}</div></div></div>
    <div id="apost-venda" data-promo="${promoAtiva()}">${vendaHTML()}</div>
    <section class="venda-volumes"><h2>O que vem em cada matéria</h2>
      <div class="apost-itens">${APOST_ITENS.map(([ic, t], i) => `<article class="cartao apost-item"><span class="apost-ic" aria-hidden="true">${ic}</span><div class="vol-corpo"><p><b>Volume ${i + 1}:</b> ${t}.</p><button type="button" class="vol-ver" data-volume="${i}" aria-label="Ver por dentro o Volume ${i + 1}: ${t} (vídeo)"><span aria-hidden="true">▶</span> Ver por dentro</button></div></article>`).join('')}</div></section>
    ${amostraHTML()}
    <div id="resumos-venda">${resumosHTML()}</div>
    <div id="apost-avisar"></div>
    <section class="venda-duvidas"><h2>Dúvidas rápidas</h2>
      <dl class="cartao">${APOST_DUVIDAS.map(([p, r]) => `<div><dt>${p}</dt><dd>${r}</dd></div>`).join('')}<div><dt>Dúvidas</dt><dd><a href="mailto:${APOST_EMAIL}">${APOST_EMAIL}</a></dd></div></dl></section>`;
}
/* sem login: a mesma página, sem o menu */
function telaApostilasPublica() {
  gaPagina('/apostilas');
  const t = $('#tela-login'); t.hidden = false; $('#layout').hidden = true;
  t.innerHTML = `<div class="apost-publica"><header class="apost-topo"><a class="wordmark" href="#/"><img src="img/logo-192.png" width="52" height="52" alt="Logotipo Coisa de Concurseiro"><span><span class="coisa">COISA DE</span><span class="concurseiro">Concurseiro</span></span></a>
      <a class="btn btn-peq" href="#/">Entrar no site</a></header>
    ${apostilasHTML()}${rodape(APOST_RODAPE)}</div>`;
  window.scrollTo(0, 0); abrirNoCargo(); contarVisitaApost();
}
function avisoFormHTML(reg) {
  return `<section class="cartao cartao-ouro apost-form"><h2>${reg ? 'Mudar o cargo' : 'Avisos por e-mail sobre as apostilas'}</h2>
    <form id="form-apost" novalidate>
      <fieldset><legend>Qual é o seu cargo?</legend>${Object.entries({ a: APOST_CARGO.a, t: APOST_CARGO.t, at: 'Os dois' }).map(([k, v]) => `<label class="chk"><input type="radio" name="cargo" value="${k}" ${reg?.cargo === k ? 'checked' : ''}><span>${v}</span></label>`).join('')}</fieldset>
      <label class="chk apost-aceite"><input type="checkbox" name="aceite"><span>${APOST_ACEITE}</span></label>
      <p class="texto2 pequeno">Os avisos vão para o e-mail da sua conta: <b>${esc(S.user.email)}</b></p>
      <div class="erro-form" id="erro-apost" role="alert"></div>
      <div class="botoes"><button class="btn btn-ouro" type="submit">Confirmar</button>${reg ? '<button type="button" class="btn btn-texto" data-apost-voltar>Voltar</button>' : ''}</div>
    </form></section>`;
}
function avisoFeitoHTML(reg) {
  return `<p class="apost-nalista"><span><b>✓ Você já está na lista de avisos</b> · ${APOST_CARGO[reg.cargo] || ''}</span>
    <span class="nalista-acoes"><button type="button" class="btn btn-texto" data-apost-mudar>Mudar o cargo</button><button type="button" class="btn btn-texto" data-apost-cancelar>Cancelar</button></span></p>`;
}
async function telaApostilas(c, partes) {
  if (!apostVisivel()) { location.hash = '#/questoes'; return; }
  const abrir = partes[0] === 'avisar';
  c.innerHTML = `${faixaDemo()}<p class="voltar-aulas"><a href="#/questoes">← Página inicial</a></p>${apostilasHTML()}${rodape(APOST_RODAPE)}`;
  topo(); abrirNoCargo(); contarVisitaApost();
  const cx = $('#apost-avisar', c); let reg = null, falhou = false;
  try { reg = await S.backend.lerAvisoApost(); } catch (e) { console.warn('apostilas', e); falhou = true; }
  if (!cx.isConnected) return;
  const erro = e => /permission/i.test(e?.code || '') ? 'Não foi possível gravar agora. Tente de novo mais tarde.' : msgErro(e);
  const mostrar = (modo, foco) => {
    cx.innerHTML = modo === 'feito' ? avisoFeitoHTML(reg) : modo === 'form' ? avisoFormHTML(reg) : '';
    if (foco) cx.scrollIntoView({ block: 'center' });
    const f = $('#form-apost', cx);
    if (f) f.onsubmit = async ev => {
      ev.preventDefault(); const er = $('#erro-apost', cx); er.textContent = '';
      const cargo = f.elements.cargo.value;
      if (!cargo) { er.textContent = 'Escolha o cargo.'; return; }
      if (!f.elements.aceite.checked) { er.textContent = 'Para receber os avisos, marque a caixa de aceite.'; return; }
      const b = $('button[type=submit]', f); b.disabled = true;
      try {
        await S.backend.salvarAvisoApost(S.doc.username, cargo); reg = { cargo, em: Date.now() };
        gaEvento('apostilas_aviso', {}); mostrar('feito', true); toast('Pronto! Você vai ser avisado por e-mail.', 'ok');
      } catch (e) { console.warn(e); er.textContent = erro(e); b.disabled = false; }
    };
    const liga = (sel, fn) => { const b = $(sel, cx); if (b) b.onclick = fn; };
    liga('[data-apost-mudar]', () => mostrar('form', true));
    liga('[data-apost-voltar]', () => mostrar('feito', true));
    liga('[data-apost-cancelar]', async () => {
      if (!await confirmar('Cancelar os avisos?', 'Você sai da lista e deixa de receber os avisos sobre as apostilas. Se mudar de ideia, é só pedir de novo.', 'Cancelar os avisos', true)) return;
      try { await S.backend.cancelarAvisoApost(); reg = null; mostrar('botao', true); toast('Avisos cancelados.', 'ok'); }
      catch (e) { console.warn(e); toast(erro(e), 'erro'); }
    });
  };
  if (falhou && !abrir) return;   // fica a linha comum; o botão tenta de novo
  if (falhou) { cx.innerHTML ='<p class="texto2">Não foi possível carregar os avisos agora. Tente de novo mais tarde.</p>'; return; }
  mostrar(reg ? 'feito' : abrir ? 'form' : 'botao', abrir);
}
/* painel: visitas e cliques da página de venda; entra logo acima da amostra e carrega sozinho */
async function carregarVisitasApost() {
  const cx = $('#adm-visitas'); if (!cx) return;
  const tit = '<h2 style="margin:0 0 4px">🛒 Página das apostilas</h2>'; let dias;
  try { dias = await S.backend.admApost(APOST_CONTA_DESDE, diaBrasilia()); }
  catch (e) { console.warn('contagem', e); cx.innerHTML = tit + '<p class="texto2 pequeno" style="margin:0">Não foi possível ler a contagem. Confira se as regras novas do Firebase (contagem) foram publicadas.</p>'; visitasProntas(cx, null); return; }
  const hoje = diaBrasilia(), de7 = diaBrasilia(6);
  const col = [d => d === hoje, d => d >= de7, () => true].map(f => { const t = {}; for (const [d, v] of Object.entries(dias)) if (f(d)) for (const [k, n] of Object.entries(v)) t[k] = (t[k] || 0) + n; return t; });
  const soma = re => col.map(t => Object.entries(t).reduce((s, [k, n]) => s + (re.test(k) ? n : 0), 0));
  const linha = (r, v, c = '') => `<tr class="${c}"><td>${r}</td>${v.map(x => `<td class="num">${typeof x === 'number' ? num(x) : x}</td>`).join('')}</tr>`;
  const vis = soma(/^v_/), cli = soma(/^c$/);
  const fora = Object.entries(APOST_ORIGENS).filter(([k]) => k !== 'site').map(([k, r]) => [r, soma(new RegExp('^v_' + k + '_'))]).filter(([, v]) => v[2]);
  cx.innerHTML = `${tit}<p class="texto2 pequeno" style="margin:0 0 10px">Cada aparelho conta uma vez por dia. Os seus acessos nesta conta não entram. Contagem desde ${retaDia(APOST_CONTA_DESDE)}/${APOST_CONTA_DESDE.slice(0, 4)}.</p>
    <table class="tabela tabela-visitas"><thead><tr><th></th><th class="num">Hoje</th><th class="num">7 dias</th><th class="num">Total</th></tr></thead><tbody>
      ${linha('Visitaram a página', vis, 'forte')}
      ${linha('Já estavam no site', soma(/^v_site_/), 'sub')}
      ${linha('Vieram de fora do site', soma(/^v_(?!site_)/), 'sub')}
      ${fora.map(([r, v]) => linha(r, v, 'sub2')).join('')}
      ${linha('Com a conta aberta (inscritos)', soma(/^v_.*_s$/), 'divide')}
      ${linha('Sem a conta aberta', soma(/^v_.*_n$/))}
      ${linha('Clicaram em Comprar', cli, 'forte')}
      ${linha('Clicaram, de cada 100 visitantes', vis.map((v, i) => v ? num(Math.round(cli[i] * 100 / v)) : '–'), 'sub')}
      ${[['Técnico', APOST_PACOTES], ['Analista', APOST_PACOTES_A], ['Resumos TRT 8 e TRT 4', APOST_RESUMOS]].map(([r, l]) => linha(r + ': cliques por pacote', ['', '', ''], 'divide') + l.map(p => linha(p.trt ? `TRT ${p.trt} · ${p.k === 'a' ? 'Analista' : 'Técnico'}` : p.t, soma(new RegExp('^c_' + p.id + '$')), 'sub')).join('')).join('')}
    </tbody></table>
    <p class="texto2 pequeno" style="margin:10px 0 0">Aparelhos diferentes desde o início: <b>${num(col[2].n || 0)}</b>. Quem voltou em outro dia conta de novo na tabela, mas não aqui. Clicar em Comprar não é o mesmo que comprar: as vendas ficam na Kiwify. Quem clicou em dois pacotes aparece nos dois.</p>`;
  visitasProntas(cx, vis);
}
/* o quadro das visitas carrega depois dos outros: põe o número na janelinha e, se o José acabou de clicar numa janelinha, acerta a posição */
function visitasProntas(cx, vis) {
  const v = $('#jan-visitas .val'), h = $('#jan-visitas .texto2');
  if (v) v.textContent = vis ? num(vis[2]) : '—';
  if (h && vis) h.textContent = `visitas · ${num(vis[0])} hoje`;
  botoesTopoAdm(cx);
  if (S.adm?.irAlvo && Date.now() - S.adm.irEm < 3000) irQuadroAdm(S.adm.irAlvo);
}
/* ------------------------------------------------------------------ recado dentro da conta (27/12/2026)
   Texto, id e prazo em dados/recados.js. Só para quem está na lista de avisos e pediu antes de "pedidosAte".
   Depois de "Ver as apostilas" ou "Fechar", não volta: a marca fica na conta (visto) e, se a internet falhar, também no aparelho. */
const RECADO = window.RECADO_APOST || null;
const recadoServe = em => !!RECADO && !!em && em < Date.parse(RECADO.pedidosAte);
const chaveRecado = () => 'cdc_recado_apost_' + S.user.uid;
async function recadoApostilas() {
  if (!RECADO || !S.user) return;
  const uid = S.user.uid; let reg;
  try { reg = await S.backend.lerAvisoApost(); } catch (e) { console.warn('recado', e); return; }
  if (S.user?.uid !== uid || !reg || !recadoServe(reg.em) || reg.visto === RECADO.id) return;
  const gravarVisto = () => S.backend.marcarRecadoVisto(RECADO.id).catch(e => console.warn('recado', e));
  let local = ''; try { local = localStorage.getItem(chaveRecado()) || ''; } catch (e) { }
  if (local === RECADO.id) { gravarVisto(); return; }   // já viu neste aparelho, mas a gravação na conta tinha falhado
  const abrir = async () => {
    if (S.user?.uid !== uid) return;
    if ($('.modal-fundo, .duv-janela, .vol-janela') || /^#\/simulados\/fazer/.test(location.hash)) { setTimeout(abrir, 1500); return; }   // espera a outra janela ou o simulado
    const v = await modal({ titulo: RECADO.titulo, corpo: `<p class="recado-txt">${textoNovidade(RECADO.texto)}</p>`, fixo: true,
      botoes: [{ rot: 'Fechar', cls: 'btn-texto', valor: 'fechar' }, { rot: esc(RECADO.botao[0]), cls: 'btn-ouro', valor: 'ver' }] });
    if (S.user?.uid !== uid) return;
    try { localStorage.setItem(chaveRecado(), RECADO.id); } catch (e) { }
    gravarVisto();
    if (v === 'ver') ir(RECADO.botao[1]);
  };
  setTimeout(abrir, 700);
}
/* painel: quem pediu aviso, por cargo, se já viu o recado e se já foi avisado por e-mail. Não mostra o e-mail. */
function fmtBrasilia(t) {
  if (!t) return '—';
  const [d, h] = new Date(t - 3 * 36e5).toISOString().split('T'), [a, m, x] = d.split('-');
  return `${x}/${m}/${a}, ${h.slice(0, 5).replace(':', 'h')}`;
}
function pedidoAvisoHTML(x, nome) {
  const viu = RECADO && x.visto?.id === RECADO.id, avisado = RECADO && x.avisado?.id === RECADO.id;
  const recado = !RECADO ? '' : viu ? `<span class="pilula p-certa">Já viu o recado · ${fmtBrasilia(x.visto.em)}</span>`
    : recadoServe(x.em) ? '<span class="pilula p-neutra">Ainda não viu o recado</span>' : '<span class="pilula p-neutra">Pediu depois da venda: não recebe este recado</span>';
  return `<li class="pedido-aviso" data-uid="${esc(x.uid)}"><div class="pa-info"><b>${esc(nome)}</b><span class="texto2 pequeno">${esc(APOST_CARGO[x.cargo] || '')}</span><span class="texto2 pequeno">Pediu em ${fmtBrasilia(x.em)}</span></div>
    <div class="pa-sit">${recado}${avisado ? `<span class="pilula p-certa">✉ Avisado por e-mail · ${fmtBrasilia(x.avisado.em)}</span>` : ''}
      ${RECADO ? `<button type="button" class="btn btn-peq${avisado ? ' btn-texto' : ''}" data-acao="adm-avisado" data-id="${esc(x.uid)}" data-u="${esc(nome)}" data-em="${avisado ? x.avisado.em : ''}">${avisado ? 'Corrigir a data' : 'Marcar como avisado por e-mail'}</button>` : ''}</div></li>`;
}
function cartaoAmostras(n) {
  setTimeout(carregarVisitasApost, 0);
  const tit = '<h2 style="margin:0 0 4px">⬇ Amostra grátis das apostilas</h2>'; const cx = x => `<section class="cartao" style="margin-top:16px" id="adm-visitas" data-quadro><p class="texto2 pequeno" style="margin:0">Carregando as visitas da página das apostilas…</p></section><section class="cartao" style="margin-top:16px" id="adm-amostra" data-quadro>${tit}${x}</section>`;
  if (!amostrasProntas()) return cx('<p class="texto2 pequeno" style="margin:0">Em preparação. A contagem começa quando os arquivos da amostra entrarem no site.</p>');
  if (n == null) return cx('<p class="texto2 pequeno" style="margin:0">Não foi possível ler a contagem. Confira se as regras novas do Firebase (contagem) foram publicadas.</p>');
  const linha = (r, k) => `<tr><td>${r}</td><td style="text-align:right;font-weight:800">${num(n[k + '_pdf'] || 0)}</td></tr>`;
  return cx(`<p class="texto2 pequeno" style="margin:0 0 10px">Quantas vezes cada amostra foi baixada. Não guarda quem baixou; a mesma pessoa pode contar mais de uma vez.</p>
    <table class="tabela" style="width:100%"><thead><tr><th>Cargo</th><th style="text-align:right">PDF</th></tr></thead><tbody>${linha('Analista', 'a')}${linha('Técnico', 't')}</tbody></table>`);
}
function cartaoAvisosApost(l, nomes = {}) {
  const tit = '<h2 style="margin:0 0 4px">🔔 Avisos das apostilas';
  if (l == null) return `<section class="cartao" style="margin-top:16px" id="adm-apost" data-quadro>${tit}</h2><p class="texto2 pequeno" style="margin:0">Não foi possível ler a contagem. Confira se as regras novas do Firebase (avisoapostilas) foram publicadas.</p></section>`;
  const n = k => l.filter(x => x.cargo === k).length;
  const linha = (r, v) => `<tr><td>${r}</td><td style="text-align:right;font-weight:800;font-size:1.2rem">${num(v)}</td></tr>`;
  return `<section class="cartao" style="margin-top:16px" id="adm-apost" data-quadro>${tit} <span class="pilula">${num(l.length)} pessoa${l.length === 1 ? '' : 's'}</span></h2>
    <p class="texto2 pequeno" style="margin:0 0 10px">Quem pediu para ser avisado e aceitou receber e-mail. Quem cancela sai desta lista.</p>
    <table class="tabela" style="width:100%"><tbody>${linha('Só Analista', n('a'))}${linha('Só Técnico', n('t'))}${linha('Os dois cargos', n('at'))}</tbody></table>
    ${l.length ? `<h3 class="pa-tit">Quem pediu</h3><ul class="pedidos-aviso">${[...l].sort((a, b) => (b.em || 0) - (a.em || 0)).map(x => pedidoAvisoHTML(x, nomes[x.uid] || x.u || '(sem nome)')).join('')}</ul>` : ''}</section>`;
}

/* ------------------------------------------------------------------ roteador */
function rodape(aviso = SITE.aviso) {
  return `<footer class="rodape-site"><span>© ${new Date().getFullYear()} ${esc(SITE.nome)} · ${esc(SITE.projeto)}</span><span>${esc(aviso)}</span><a href="${SITE.canal}" target="_blank" rel="noopener">${esc(SITE.canalNome)}</a>${SITE.zapCanal ? `<a href="${esc(SITE.zapCanal)}" target="_blank" rel="noopener noreferrer">Canal no WhatsApp</a>` : ''}</footer>`;
}
function faixaDemo() {
  return S.backend?.modo === 'demo' ? `<div class="faixa-demo"><b>Modo demonstração:</b> o Firebase ainda não foi configurado, então contas e progresso ficam só neste navegador. Veja o GUIA_PUBLICACAO.md.</div>` : '';
}
async function render() {
  if (!S.doc) return;
  /* lembra a tela anterior (20/12/2026): a página Novidades mostra "← Voltar" para onde o aluno estava */
  const hAgora = location.hash || '#/questoes';
  if (S.hashAtual && S.hashAtual !== hAgora) S.hashAnterior = S.hashAtual;
  if (S.hashAtual !== hAgora) recomecarBrilho();
  S.hashAtual = hAgora;
  const partes = location.hash.replace(/^#\/?/, '').split('/');
  const rota = partes[0] || 'questoes';
  if (S.simTimer && !(rota === 'simulados' && partes[1] === 'fazer')) { clearInterval(S.simTimer); S.simTimer = null; }
  desenharMenu();
  fecharMenuMobile();
  const c = $('#conteudo');
  gaPagina('/' + rota);
  const telas = { questoes: telaQuestoes, aulas: telaAulas, cronograma: telaCronograma, simulados: telaSimulados, cadernos: telaCadernos, 'raio-x': telaRaioX, ranking: telaRanking, conta: telaConta, contato: telaContato, tutorial: telaTutorial, intensivos: telaIntensivos, trtsbrasil: telaTrtsBrasil, corrigir: telaCorrigir, novidades: telaNovidades, instalar: telaInstalarDentro, apostilas: telaApostilas, admin: telaAdmin };
  const mob = $('.topo-mobile > span:last-child'); if (mob) { mob.setAttribute('data-online', ''); mob.innerHTML = pilulaOnline(); }
  const f = telas[rota] || telaQuestoes;
  if (S.deAtalho && !location.hash.startsWith(S.deAtalho)) S.deAtalho = null;
  try { await f(c, partes.slice(1)); botaoVoltarQuestoes(c); }
  catch (e) { console.error(e); c.innerHTML = `<div class="cartao"><h2>Algo deu errado</h2><p>${esc(e.message || e)}</p><button class="btn" onclick="location.reload()">Recarregar</button></div>`; }
}
function botaoVoltarQuestoes(c) {
  if (!S.deAtalho || location.hash.startsWith('#/simulados/fazer') || c.querySelector('.voltar-questoes')) return;
  const de = S.atalhoDe || '#/questoes';   // a faixa também está em Ranking e Raio-X: volta para a página do clique
  c.insertAdjacentHTML('afterbegin', `<a class="voltar-questoes" href="${esc(de)}">← Voltar para ${esc(nomeDaTela(de))}</a>`);
}
function ir(h) { if (location.hash === h && S.doc) render(); else location.hash = h; }
function topo() { window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' }); $('#conteudo').focus({ preventScroll: true }); }

/* ================================================================== QUESTÕES */
/* faixa de botões no alto de Questões, Ranking e Raio-X (02/01/2027, pedido do José). Botões, ordem, datas e novidades: dados/faixa.js.
   Novidade (sem "novo: false"): brilho dourado até o primeiro clique, um botão de cada vez (passoBrilho); depois, só a borda dourada.
   Os já clicados ficam só neste aparelho (localStorage cdc_faixa_vistos); sem localStorage, valem enquanto a página estiver aberta. */
const IC_PLAY = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M7 4.500v15l13-7.500z"/></svg>';
function faixaVistos() {
  if (!S.faixaVistos) { try { S.faixaVistos = JSON.parse(localStorage.getItem('cdc_faixa_vistos')) || {}; } catch (e) { S.faixaVistos = {}; } }
  return S.faixaVistos;
}
function faixaAtual() {
  return (window.FAIXA || []).filter(b => !b.sai || !diaLiberado(b.sai)).map(b => b.troca && diaLiberado(b.troca.em) ? { ...b, nome: b.troca.nome || b.nome, link: b.troca.link || b.link } : b);
}
const faixaSinal = l => l.map(b => b.id + b.nome + b.link).join('|');
function atalhosSite() {
  const l = faixaAtual(); if (!l.length) return '';
  const vistos = SIMULA ? {} : faixaVistos(), conf = conferindo();
  return `<nav class="atalhos" aria-label="Atalhos do site" data-sinal="${esc(faixaSinal(l))}">${l.map(b => {
    const fora = /^https:/.test(b.link), nova = b.novo !== false && (conf || !(SIMULA ? SIMULA.tocado : vistos[b.id]));
    return `<a class="atalho${nova ? ' brilha' : ''}" href="${esc(b.link)}" data-faixa="${esc(b.id)}"${nova ? ` data-brilho="${esc(b.id)}"` : ''}${fora ? ' target="_blank" rel="noopener noreferrer" title="Assistir no YouTube (abre em outra aba)"' : ` data-atalho="${esc(b.link)}"`}><span class="atalho-ic">${fora ? IC_PLAY : IC[b.ic] || IC.aulas}</span><b>${esc(b.nome)}</b>${soVoce(nova && (vistos[b.id] || tocouConf('faixa-' + b.id)))}</a>`;
  }).join('')}</nav>`;
}
function faixaClicada(e) {
  const a = e.target.closest?.('[data-faixa]'); if (!a || (e.type === 'auxclick' && e.button !== 1)) return;
  if (conferindo()) {   // Administrador: continua brilhando e ganha a etiqueta
    if (a.classList.contains('brilha')) { anotarConf('faixa-' + a.dataset.faixa); if (!$('.so-voce', a)) a.insertAdjacentHTML('beforeend', soVoce(true)); }
    return;
  }
  const v = faixaVistos(); v[a.dataset.faixa] = 1; a.classList.remove('brilha');
  try { localStorage.setItem('cdc_faixa_vistos', JSON.stringify(v)); } catch (x) { }
}
document.addEventListener('click', faixaClicada, true); document.addEventListener('auxclick', faixaClicada, true);
/* página aberta na virada do dia: a faixa e o quadro das capas se acertam sozinhos */
setInterval(() => {
  const n = $('.atalhos[data-sinal]'); if (n && n.dataset.sinal !== faixaSinal(faixaAtual())) n.outerHTML = atalhosSite();
  const r = $('.revisoes'); if (r) { const h = revisoesHTML(); if (!h.includes(`data-n="${r.dataset.n}"`)) r.outerHTML = h; }
}, 20000);
/* "Revisões em 1 vídeo" (02/01/2027, pedido do José): na Reta Final e em Cursos por matéria. Os vídeos ficam em dados/videos.js (REVISOES). Abrem no YouTube. */
function revisoesHTML() {
  const l = (window.REVISOES || []).filter(v => !v[3] || !diaLiberado(v[3]));   // 4º campo: dia em que a capa sai (0h de Brasília)
  if (!l.length) return '';   // sem vídeo, o quadro some inteiro
  return `<section class="cartao revisoes" aria-label="Revisões em 1 vídeo" data-n="${l.length}" style="--n:${l.length}"><h2>Revisões em 1 vídeo</h2>
    <div class="revisoes-lista">${l.map(([id, t, d]) => `<a class="revisao" href="https://youtu.be/${esc(id)}" target="_blank" rel="noopener noreferrer">
      <span class="revisao-capa"><img src="https://i.ytimg.com/vi/${esc(id)}/mqdefault.jpg" alt="" width="320" height="180" onerror="this.remove()"><em>${esc(d)}</em></span>
      <b>${esc(t)}</b></a>`).join('')}</div></section>`;
}
async function telaQuestoes(c, sub) {
  if (sub[0] === 'resolver' && S.pratica) { telaResolver(c); return focarQuestao(); }
  if (!S.filtros.q) S.filtros.q = filtrosPadrao();
  const totalResp = Object.keys(S.doc.r).length;
  c.innerHTML = `${faixaDemo()}
    <div class="cabecalho-pagina"><div><h1>Resolver <span class="marca">questões</span></h1>
      <p>${num(B.questoes.length)} questões comentadas, alternativa por alternativa, nos ${TOTAL_TOPICOS} tópicos do edital.</p></div>
      <span class="dica">${totalResp ? `você já resolveu ${num(totalResp)} questões diferentes!` : 'comece por um tópico que caiu na aula de hoje :)'}</span></div>
    ${faixaNovidade()}
    ${atalhosSite()}
    ${altoQuestoesHTML()}
    ${S.pratica ? `<div class="cartao cartao-ouro" style="margin-bottom:16px;display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center">
        <div><b>${esc(S.pratica.titulo)}</b><div class="texto2 pequeno">Questão ${S.pratica.i + 1} de ${S.pratica.ids.length} · ${Object.keys(S.pratica.resp).length} respondidas</div></div>
        <div class="botoes"><button class="btn btn-ouro" data-acao="continuar-pratica">Continuar</button><button class="btn btn-texto" data-acao="descartar-pratica">Descartar</button></div></div>` : ''}
    <section class="cartao">
      <h2>Filtros</h2>
      ${filtrosHTML('q')}
      <div class="resumo-filtro"><span class="contador-grande" data-contagem="q"></span>
        <div class="botoes"><button class="btn btn-texto" data-acao="limpar-filtros" data-chave="q">Limpar filtros</button>
        <button class="btn btn-ouro" data-acao="iniciar-pratica" data-precisa="q">Resolver questões</button></div></div>
    </section>
    <section class="grade g3" style="margin-top:16px">
      ${B.materias.map(m => {
        const ids = B.questoes.filter(q => q.m === m.id);
        const feitas = ids.filter(q => S.doc.r[q.id]).length;
        return `<button class="cartao" style="text-align:left;cursor:pointer;color:inherit" data-acao="atalho-materia" data-m="${m.id}">
          <div class="pequeno texto2" style="font-weight:800;letter-spacing:.04em">${m.topicos.length} TÓPICOS · ${ids.length} QUESTÕES</div>
          <h3 style="margin:4px 0 10px">${esc(m.nome)}</h3>${seloCargo(m.id)}
          <div class="q-progresso" style="margin:0 0 6px"><i style="width:${pct(feitas, ids.length)}%"></i></div>
          <div class="pequeno texto2">${feitas} de ${ids.length} resolvidas</div></button>`;
      }).join('')}
    </section>${rodape()}`;
  atualizarContagem('q');
}
function iniciarPratica(ids, titulo, origem = 'filtro') {
  S.pratica = { ids, i: 0, resp: {}, marc: {}, titulo, origem };
  ir('#/questoes/resolver');
}
function telaResolver(c) {
  const p = S.pratica;
  const id = p.ids[p.i];
  const q = Q[id];
  const resp = p.resp[id];
  const nResp = Object.keys(p.resp).length;
  const nOk = Object.values(p.resp).filter(r => r.ok).length;
  const fim = nResp === p.ids.length;
  c.innerHTML = `
    <div class="q-barra"><div><h2 style="margin:0">${esc(p.titulo)}</h2>
      <span class="texto2 pequeno">${nResp} ${nResp === 1 ? 'respondida' : 'respondidas'} · <b style="color:var(--verde)">${nOk} ${nOk === 1 ? 'acerto' : 'acertos'}</b> · <b style="color:var(--verm)">${nResp - nOk} ${nResp - nOk === 1 ? 'erro' : 'erros'}</b></span></div>
      <div class="botoes"><button class="btn btn-texto" data-acao="add-caderno" data-id="${id}">+ Adicionar a caderno</button>
      <button class="btn" data-acao="encerrar-pratica">${fim ? 'Ver resultado' : 'Encerrar'}</button></div></div>
    <div class="q-progresso"><i style="width:${pct(p.i + 1, p.ids.length)}%"></i></div>
    ${questaoHTML(q, { num: p.i + 1, total: p.ids.length, marcada: resp ? resp.alt : (p.marc[id] ?? null), respondida: !!resp })}
    <div class="q-acoes">
      <div class="navq"><button class="btn" data-acao="nav" data-d="-1" ${p.i === 0 ? 'disabled' : ''} aria-label="Questão anterior"><span aria-hidden="true">← </span>Anterior</button>
      ${resp ? '' : `<button class="btn" data-acao="nav" data-d="1" ${p.i === p.ids.length - 1 ? 'disabled' : ''} aria-label="Pular esta questão">Pular<span aria-hidden="true"> →</span></button>`}</div>
      ${resp ? (p.i === p.ids.length - 1 || fim ? `<button class="btn btn-ouro" data-acao="encerrar-pratica">Ver resultado</button>` : `<button class="btn btn-ouro" data-acao="nav" data-d="1">Próxima questão<span aria-hidden="true"> →</span></button>`)
        : `<button class="btn btn-ouro" data-acao="responder" ${p.marc[id] == null ? 'disabled' : ''}>Responder</button>`}
    </div>`;
}
function resultadoPratica() {
  const p = S.pratica;
  const c = $('#conteudo');
  const lista = Object.entries(p.resp);
  const ok = lista.filter(([, r]) => r.ok).length;
  const erradas = lista.filter(([, r]) => !r.ok).map(([id]) => id);
  c.innerHTML = `<div class="cabecalho-pagina"><div><h1>Resultado: <span class="marca">${esc(p.titulo)}</span></h1><p>${lista.length} de ${p.ids.length} questões respondidas.</p></div></div>
    <div class="grade g3"><div class="stat ok"><div class="rot">Acertos</div><div class="val">${ok}</div></div>
    <div class="stat err"><div class="rot">Erros</div><div class="val">${lista.length - ok}</div></div>
    <div class="stat ouro"><div class="rot">Aproveitamento</div><div class="val">${fmtPct(ok, lista.length)}</div></div></div>
    <div class="cartao" style="margin-top:16px"><div class="botoes">
      ${erradas.length ? `<button class="btn btn-ouro" data-acao="refazer-erradas">Refazer as ${erradas.length} que errei</button>` : ''}
      <button class="btn" data-acao="salvar-sessao-caderno">Salvar estas questões como caderno</button>
      <button class="btn" data-acao="nova-pratica">Novo filtro</button></div>
      ${lista.length < p.ids.length ? '<p class="texto2 pequeno" style="margin-bottom:0">As questões não respondidas não entram nas suas estatísticas.</p>' : ''}</div>${rodape()}`;
  S.pratica._erradas = erradas;
  topo();
}

/* ================================================================== SIMULADOS */
function chaveSim() { return 'cdc_sim_' + S.user.uid; }
/* simulado em andamento: neste navegador e na conta (users/{uid}/dados/simulado), para continuar em outro aparelho */
function salvarSimLocal() { try { localStorage.setItem(chaveSim(), JSON.stringify(S.sim)); } catch (e) { } nuvemMudou('simulado'); }
function lerSimLocal() { try { const x = JSON.parse(localStorage.getItem(chaveSim())); return x && Array.isArray(x.qids) && x.qids.length ? x : null; } catch (e) { return null; } }
function apagarSimLocal() { try { localStorage.removeItem(chaveSim()); } catch (e) { } nuvemMudou('simulado'); }

/* Sorteio do simulado. O ciclo (sem repetição) é por matéria e vale para os dois cargos.
   tipo: 'analista' | 'tecnico'; soReais: só questões reais da FCC. */
function compSimulado(tipo, gerais) { return gerais ? { ...SIM_GERAIS, ...SIMULADOS[tipo].comp } : SIMULADOS[tipo].comp; }
function sortearSimulado(tipo = 'analista', soReais = false, gerais = false) {
  const ciclo = {}, qids = [];
  for (const [m, n] of Object.entries(compSimulado(tipo, gerais && !soReais))) {
    const todos = B.questoes.filter(q => q.m === m && !avisoDe(q.id)).map(q => q.id);   // anuladas e desatualizadas não entram
    let pool = B.questoes.filter(q => q.m === m && !avisoDe(q.id) && doCargo(q, tipo) && (!soReais || q.r)).map(q => q.id);
    if (pool.length < n) pool = todos;   // segurança: nunca acontece com o banco atual
    const noPool = new Set(pool);
    const usados = new Set((S.doc.ciclo?.[m] || []).filter(id => Q[id]));
    const disp = pool.filter(id => !usados.has(id));
    let esc_, novo;
    if (disp.length >= n) {
      esc_ = embaralhar(disp).slice(0, n);
      novo = [...usados, ...esc_];
    } else {
      // o que restou do ciclo nesse grupo + começo de um novo ciclo nesse grupo
      const resto = embaralhar(pool.filter(id => !disp.includes(id))).slice(0, n - disp.length);
      esc_ = [...disp, ...resto];
      novo = [...[...usados].filter(id => !noPool.has(id)), ...resto];
    }
    const sn = new Set(novo);
    ciclo[m] = todos.every(id => sn.has(id)) ? [] : novo;   // todas da matéria já saíram: recomeça
    qids.push(...embaralhar(esc_));
  }
  return { qids, ciclo };
}
function pilulasSimulado(s) {
  const t = SIMULADOS[s.tipo || 'analista'];
  return `<span class="pilula ${s.tipo === 'tecnico' ? 'p-caso' : 'p-juris'}" title="${esc(t.nome)}">${t.curto}</span>${s.gerais ? ' <span class="pilula p-neutra" title="Com 20 questões de Conhecimentos Gerais">+ Gerais</span>' : ''}${s.reais ? ' <span class="pilula p-fcc" title="Só questões reais da FCC">Só reais</span>' : ''}`;
}
/* nota do simulado: sem os Gerais, acertos/total; com os Gerais, média ponderada (Gerais peso 1, Específicos peso 2) */
function partesSim(s) {
  let ga = 0, gt = 0;
  if (s.gerais) Object.keys(SIM_GERAIS).forEach(m => { const p = s.porMateria?.[m]; if (p) { ga += p.a; gt += p.t; } });
  return { ga, gt, ea: s.acertos - ga, et: s.total - gt };
}
function notaSim(s) {
  const { ga, gt, ea, et } = partesSim(s);
  if (!s.gerais || !gt || !et) return s.acertos / s.total * 10;
  return ((ga / gt * 10) * PESO_GERAIS + (ea / et * 10) * PESO_ESPEC) / (PESO_GERAIS + PESO_ESPEC);
}
const fmtNota = n => n.toFixed(1).replace('.', ',');
function lerSimGerais() { try { return localStorage.getItem('cdc_sim_gerais') !== '0'; } catch (e) { return true; } }
async function telaSimulados(c, sub) {
  if (sub[0] === 'fazer') return telaFazerSimulado(c);
  if (sub[0] === 'ver' && sub[1]) return telaVerSimulado(c, sub[1]);
  if (!S.simulados) S.simulados = await S.backend.listarSimulados();
  const andamento = lerSimLocal();
  const hist = [...S.simulados].sort((a, b) => (b.criadoEm || b.data) - (a.criadoEm || a.data));
  c.innerHTML = `${faixaDemo()}
    <div class="cabecalho-pagina"><div><h1>Simulados <span class="marca">no modelo da prova</span></h1>
      <p>Sorteio fechado, no modelo da prova: 40 questões de Conhecimentos Específicos e, se você quiser, mais 20 de Conhecimentos Gerais. Você só vê a nota e a correção no final.</p></div></div>
    ${andamento ? `<section class="cartao cartao-ouro" style="margin-bottom:16px;display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center">
        <div><b>Simulado em andamento</b> ${pilulasSimulado(andamento)}<div class="texto2 pequeno">${Object.keys(andamento.resp || {}).length} de ${andamento.qids.length} respondidas · começou em ${fmtData(andamento.inicio, true)}</div></div>
        <div class="botoes"><button class="btn btn-ouro" data-acao="continuar-sim">Continuar</button><button class="btn btn-texto" data-acao="descartar-sim">Descartar</button></div></section>` : ''}
    <section class="cartao" style="margin-bottom:16px"><h2>Gerar novo simulado</h2>
      <label class="chk chk-grande"><input type="checkbox" id="sim-gerais" ${S.simGerais ?? lerSimGerais() ? 'checked' : ''}><span><b>Incluir Conhecimentos Gerais</b> <small>(mais 20 questões: Português, Matemática e Raciocínio Lógico, Informática, Legislação, Direitos Humanos e Pessoas com Deficiência)</small></span></label>
      <label class="chk chk-grande" style="margin-top:6px"><input type="checkbox" id="sim-reais" ${S.simReais ? 'checked' : ''}><span><b>Só questões reais da FCC</b> <small>(sem as inéditas; neste caso, o simulado fica só com os Conhecimentos Específicos, porque as questões de Conhecimentos Gerais do site são inéditas)</small></span></label>
      <div class="grade g2" style="margin-top:14px">
        ${Object.entries(SIMULADOS).map(([k, t]) => `<div class="cartao-sim ${k}">
          <h3>${esc(t.nome)}</h3>
          <div class="composicao comp-gerais"><div class="comp-tit">Conhecimentos Gerais · 20 · peso ${PESO_GERAIS}</div>${Object.entries(SIM_GERAIS).map(([m, n]) => `<div><span>${esc(MAT[m].nome)}</span><b>${n}</b></div>`).join('')}</div>
          <div class="composicao"><div class="comp-tit">Conhecimentos Específicos · 40 · peso ${PESO_ESPEC}</div>${Object.entries(t.comp).map(([m, n]) => `<div><span>${esc(MAT[m].nome)}${SO_TECNICO.includes(m) ? ' ' + seloCargo(m, true) : ''}</span><b>${n}</b></div>`).join('')}</div>
          ${k === 'tecnico' ? '<p class="texto2 pequeno" style="margin:8px 0 0">Só entram os assuntos do programa do Técnico no edital.</p>' : ''}
          <button class="btn btn-ouro" style="width:100%;margin-top:12px" data-acao="iniciar-sim" data-tipo="${k}" ${andamento ? 'disabled title="Termine ou descarte o simulado em andamento"' : ''}>Gerar simulado de ${t.curto}</button></div>`).join('')}
      </div>
      <p class="texto2 pequeno" style="margin-bottom:0">Em cada matéria, uma questão só volta a aparecer depois que todas as questões daquela matéria já tiverem saído nos seus simulados (nos dois cargos). Aí o ciclo recomeça. Questões anuladas ou desatualizadas não são sorteadas.</p>
    </section>
    <div class="grade g2">
      <section class="cartao" style="grid-column:1/-1"><h2>Ciclo de sorteio</h2>
        <div class="barras">${MATS.filter(m => m in SIM_GERAIS || Object.values(SIMULADOS).some(t => m in t.comp)).map(m => {   // só as matérias que entram em algum simulado
          const tot = B.questoes.filter(q => q.m === m).length;
          const us = (S.doc.ciclo?.[m] || []).length;
          return `<div class="barra-linha"><span class="nome">${esc(MAT[m].curto)}</span><div class="barra" title="${us} de ${tot} já sorteadas no ciclo atual"><i class="ok" style="width:${pct(us, tot)}%;background:var(--ouro);border-radius:4px"></i></div><span class="num">${us}/${tot}<small>já saíram</small></span></div>`;
        }).join('')}</div></section>
    </div>
    <section class="cartao" style="margin-top:16px"><h2>Histórico de simulados</h2>
      ${hist.length ? `<div class="rolagem"><table class="tabela"><thead><tr><th>Data</th><th>Simulado</th><th class="num">Nota</th><th class="num">Acertos</th><th class="num some-cel">Tempo</th><th class="some-cel">Por matéria</th><th></th></tr></thead><tbody>
      ${hist.map(s => `<tr><td>${fmtData(s.data, true)}</td><td>${pilulasSimulado(s)}</td><td class="num"><b>${fmtNota(notaSim(s))}</b></td><td class="num">${s.acertos}/${s.total}</td><td class="num some-cel">${fmtTempo(s.tempo)}</td>
        <td class="some-cel">${MATS.map(m => s.porMateria?.[m] ? `<span class="pilula p-neutra" style="margin:2px" title="${esc(MAT[m].nome)}">${esc(MAT[m].curto)} ${s.porMateria[m].a}/${s.porMateria[m].t}</span>` : '').join('')}</td>
        <td><button class="btn btn-peq" data-acao="ver-sim" data-id="${s.id}">Correção</button></td></tr>`).join('')}
      </tbody></table></div>` : '<div class="vazio">Você ainda não fez nenhum simulado.<span class="dica">que tal o primeiro hoje?</span></div>'}
    </section>${rodape()}`;
}
async function iniciarSimulado(tipo, soReais, gerais) {
  const comGerais = !!gerais && !soReais;
  const { qids, ciclo } = sortearSimulado(tipo, soReais, comGerais);
  Object.keys(ciclo).forEach(m => { S.doc.ciclo[m] = ciclo[m]; });
  enfileirar({ r: {}, dias: {}, pcAdd: {}, peAdd: {}, ciclo });
  S.sim = { qids, resp: {}, i: 0, inicio: Date.now(), tipo, reais: !!soReais, gerais: comGerais };
  salvarSimLocal();
  ir('#/simulados/fazer');
}
function telaFazerSimulado(c) {
  if (!S.sim) S.sim = lerSimLocal();
  if (!S.sim) return ir('#/simulados');
  const s = S.sim;
  const q = Q[s.qids[s.i]];
  const nResp = Object.keys(s.resp).length;
  c.innerHTML = `<div class="sim-layout">
    <div>
      <div class="q-barra"><h2 style="margin:0">Simulado ${SIMULADOS[s.tipo || 'analista'].curto} · ${esc(MAT[q.m].nome)}</h2><span class="texto2">${nResp} de ${s.qids.length} respondidas</span></div>
      ${questaoHTML(q, { num: s.i + 1, total: s.qids.length, marcada: s.resp[q.id] ?? null, respondida: false, modo: 'simulado' })}
      <div class="q-acoes"><div class="navq"><button class="btn" data-acao="sim-nav" data-d="-1" ${s.i === 0 ? 'disabled' : ''} aria-label="Questão anterior"><span aria-hidden="true">← </span>Anterior</button>
        <button class="btn" data-acao="sim-nav" data-d="1" ${s.i === s.qids.length - 1 ? 'disabled' : ''} aria-label="Próxima questão">Próxima<span aria-hidden="true"> →</span></button></div>
        <button class="btn btn-ouro" data-acao="sim-finalizar">Finalizar simulado</button></div>
    </div>
    <aside class="sim-lado">
      <div class="cartao" style="text-align:center"><div class="rot texto2 pequeno" style="font-weight:800">TEMPO DE PROVA</div><div class="cronometro" id="cronometro">${fmtTempo((Date.now() - s.inicio) / 1000)}</div></div>
      <div class="cartao"><div class="mapa-sim">${s.qids.map((id, k) => `<button data-acao="sim-ir" data-k="${k}" aria-label="Questão ${k + 1}, ${esc(MAT[Q[id].m].nome)}, ${s.resp[id] != null ? 'respondida' : 'sem resposta'}"${k === s.i ? ' aria-current="true"' : ''} class="${s.resp[id] != null ? 'resp' : ''} ${k === s.i ? 'atual' : ''}" title="${esc(MAT[Q[id].m].curto)}">${k + 1}</button>`).join('')}</div>
      <p class="texto2 pequeno" style="margin:10px 0 0">Clique numa alternativa para marcar; clique de novo para desmarcar. Você pode trocar a resposta até finalizar.</p></div>
    </aside></div>`;
  clearInterval(S.simTimer);
  S.simTimer = setInterval(() => { const el = $('#cronometro'); if (el) el.textContent = fmtTempo((Date.now() - S.sim.inicio) / 1000); }, 1000);
}
async function finalizarSimulado() {
  const s = S.sim;
  const faltam = s.qids.length - Object.keys(s.resp).length;
  const ok = await confirmar('Finalizar o simulado?', faltam ? `Ainda há <b>${faltam}</b> ${faltam === 1 ? 'questão' : 'questões'} sem resposta, que contarão como erro.` : 'Todas as questões foram respondidas. Depois de finalizar, não dá para mudar as respostas.', 'Finalizar e ver a nota');
  if (!ok) return;
  clearInterval(S.simTimer); S.simTimer = null;
  const tempo = Math.round((Date.now() - s.inicio) / 1000);
  const porMateria = {};
  let acertos = 0;
  s.qids.forEach(id => {
    const q = Q[id];
    porMateria[q.m] = porMateria[q.m] || { a: 0, t: 0 };
    porMateria[q.m].t++;
    if (s.resp[id] === q.g) { porMateria[q.m].a++; acertos++; }
  });
  registrarRespostas(s.qids.filter(id => s.resp[id] != null).map(id => ({ id, alt: s.resp[id] })));
  limparRiscos(s.qids);
  const dados = { data: Date.now(), acertos, total: s.qids.length, tempo, porMateria, qids: s.qids, resp: s.qids.map(id => s.resp[id] ?? -1), tipo: s.tipo || 'analista', reais: !!s.reais };
  if (s.gerais) dados.gerais = true;
  gaEvento('simulado_concluido', { acertos });
  try {
    const sid = await S.backend.salvarSimulado(dados);
    S.simulados = null;
    S.sim = null; apagarSimLocal();
    S.simVisto = { id: sid, ...dados };
    ir('#/simulados/ver/' + sid);
  } catch (e) {
    console.error(e);
    toast('Não foi possível salvar o simulado. Verifique a conexão e tente finalizar de novo.', 'erro');
  }
}
async function telaVerSimulado(c, sid) {
  let s = S.simVisto?.id === sid ? S.simVisto : null;
  if (!s) { if (!S.simulados) S.simulados = await S.backend.listarSimulados(); s = S.simulados.find(x => x.id === sid); }
  if (!s) return ir('#/simulados');
  S.simVisto = s;
  const soErr = S.simSoErradas;
  const itens = s.qids.map((id, k) => ({ id, k, alt: s.resp[k] === -1 ? null : s.resp[k] })).filter(x => Q[x.id]);
  const lista = soErr ? itens.filter(x => x.alt !== Q[x.id].g) : itens;
  c.innerHTML = `<div class="cabecalho-pagina"><div><h1>Simulado de <span class="marca">${fmtData(s.data, true)}</span></h1><p>${pilulasSimulado(s)} · Tempo: ${fmtTempo(s.tempo)}</p></div>
      <div class="botoes"><button class="btn" data-acao="voltar-sims">← Simulados</button></div></div>
    <div class="grade g4"><div class="stat ouro"><div class="rot">${s.gerais ? 'Nota (pesos do TRT-8)' : 'Nota'}</div><div class="val">${fmtNota(notaSim(s))}<small> / 10</small></div></div>
      <div class="stat ok"><div class="rot">Acertos</div><div class="val">${s.acertos}<small> / ${s.total}</small></div></div>
      <div class="stat err"><div class="rot">Erros</div><div class="val">${s.total - s.acertos}</div></div>
      <div class="stat"><div class="rot">Tempo</div><div class="val">${fmtTempo(s.tempo)}</div></div></div>
    ${s.gerais ? (() => { const p = partesSim(s); return `<div class="grade g2" style="margin-top:16px"><div class="stat"><div class="rot">Conhecimentos Gerais · peso ${PESO_GERAIS}</div><div class="val">${fmtNota(p.ga / p.gt * 10)}<small> · ${p.ga}/${p.gt} acertos</small></div></div><div class="stat"><div class="rot">Conhecimentos Específicos · peso ${PESO_ESPEC}</div><div class="val">${fmtNota(p.ea / p.et * 10)}<small> · ${p.ea}/${p.et} acertos</small></div></div></div>
      <p class="texto2 pequeno" style="margin:8px 0 0">Nota final = (Gerais × ${PESO_GERAIS} + Específicos × ${PESO_ESPEC}) ÷ ${PESO_GERAIS + PESO_ESPEC}, como na prova objetiva do TRT-8. Português, Matemática e Informática são questões inéditas no padrão FCC.</p>`; })() : ''}
    <section class="cartao" style="margin-top:16px"><h2>Acertos por matéria</h2>
      <div class="legenda"><span style="--c:var(--verde)">Acertos</span><span style="--c:var(--verm)">Erros</span></div>
      <div class="barras">${MATS.filter(m => s.porMateria?.[m]).map(m => { const p = s.porMateria[m]; return barraLinha(MAT[m].nome, p.a, p.t); }).join('')}</div></section>
    <section class="cartao" style="margin-top:16px"><div class="q-barra"><h2 style="margin:0">Gabarito e comentários</h2>
      <div class="seg"><button class="${soErr ? '' : 'ativa'}" data-acao="sim-filtro" data-v="0">Todas</button><button class="${soErr ? 'ativa' : ''}" data-acao="sim-filtro" data-v="1">Só as que errei</button></div></div>
      <div class="mapa-sim" style="margin-bottom:16px">${itens.map(x => `<button data-acao="rolar" data-alvo="sq-${x.k}" aria-label="Ir para a questão ${x.k + 1}: ${x.alt === Q[x.id].g ? 'acertou' : x.alt == null ? 'sem resposta' : 'errou'}" class="${x.alt === Q[x.id].g ? 'ok' : 'nok'}">${x.k + 1}</button>`).join('')}</div>
      <div style="display:grid;gap:16px">${lista.map(x => `<div id="sq-${x.k}">${questaoHTML(Q[x.id], { num: x.k + 1, total: s.total, marcada: x.alt, respondida: true, modo: 'revisao' })}</div>`).join('') || '<div class="vazio">Você não errou nenhuma questão neste simulado. 🎉</div>'}</div>
    </section>${rodape()}`;
}

/* ================================================================== CADERNOS */
async function carregarCadernos() { if (!S.cadernos) S.cadernos = await S.backend.listarCadernos(); return S.cadernos; }
function materiasDe(ids) { return MATS.filter(m => ids.some(id => Q[id]?.m === m)); }
async function telaCadernos(c, sub) {
  await carregarCadernos();
  if (sub[0] === 'novo') return telaNovoCaderno(c, null);
  if (sub[0] === 'adicionar' && sub[1]) return telaNovoCaderno(c, sub[1]);
  if (sub[0]) return telaCaderno(c, sub[0]);
  const lista = [...S.cadernos].sort((a, b) => (b.atualizadoEm || 0) - (a.atualizadoEm || 0));
  c.innerHTML = `${faixaDemo()}
    <div class="cabecalho-pagina"><div><h1>Meus <span class="marca">cadernos</span></h1><p>Monte cadernos com os filtros, resolva no site ou imprima em PDF.</p></div>
      <button class="btn btn-ouro" data-acao="novo-caderno">+ Novo caderno</button></div>
    ${lista.length ? `<div class="lista-cads">${lista.map(cad => {
      const ids = cad.qids.filter(id => Q[id]);
      const feitas = ids.filter(id => S.doc.r[id]).length;
      return `<article class="cartao cad"><h3>${esc(cad.nome)}</h3>
        <div class="meta">${ids.length} questões · ${materiasDe(ids).map(m => esc(MAT[m].curto)).join(', ') || '—'}</div>
        <div class="q-progresso" style="margin:0"><i style="width:${pct(feitas, ids.length)}%"></i></div>
        <div class="meta pequeno">${feitas} resolvidas · atualizado em ${fmtData(cad.atualizadoEm)}</div>
        <div class="botoes"><button class="btn btn-ouro btn-peq" data-acao="resolver-caderno" data-id="${cad.id}">Resolver</button><a class="btn btn-peq" href="#/cadernos/${cad.id}">Abrir</a></div></article>`;
    }).join('')}</div>`
      : `<div class="cartao vazio"><p>Você ainda não tem cadernos.</p><p class="pequeno">Crie um pelos filtros, marque questões avulsas com “+ Adicionar a caderno” enquanto resolve, ou gere um caderno de revisão no Raio-X.</p><span class="dica">dica: um caderno “só as que errei” é ótimo para a reta final!</span></div>`}
    ${rodape()}`;
}
function telaNovoCaderno(c, cid) {
  const cad = cid ? S.cadernos.find(x => x.id === cid) : null;
  const chave = cid ? 'cadAdd' : 'cadNovo';
  if (!S.filtros[chave] || S.filtros._para !== cid) { S.filtros[chave] = { ...filtrosPadrao(), qtd: '50' }; S.filtros._para = cid; }
  c.innerHTML = `<div class="cabecalho-pagina"><div><h1>${cad ? `Adicionar questões a <span class="marca">${esc(cad.nome)}</span>` : 'Novo <span class="marca">caderno</span>'}</h1>
      <p>${cad ? `O caderno tem ${cad.qids.length} questões. As repetidas são ignoradas.` : 'Escolha as questões pelos filtros, defina a quantidade e a ordem.'}</p></div>
      <a class="btn" href="#/cadernos${cad ? '/' + cad.id : ''}">← Voltar</a></div>
    <section class="cartao">
      ${cad ? '' : `<label class="campo"><span>Nome do caderno</span><input type="text" id="nome-cad" maxlength="80" placeholder="Ex.: Revisão de Processo do Trabalho – erradas"></label>`}
      ${filtrosHTML(chave)}
      <div class="resumo-filtro"><span class="contador-grande" data-contagem="${chave}"></span>
        <div class="botoes"><button class="btn btn-ouro" data-acao="salvar-filtro-caderno" data-chave="${chave}" data-id="${cid || ''}" data-precisa="${chave}">${cad ? 'Adicionar ao caderno' : 'Criar caderno'}</button></div></div>
      <p class="texto2 pequeno" style="margin-bottom:0">Limite de ${MAX_CADERNO} questões por caderno.</p>
    </section>${rodape()}`;
  atualizarContagem(chave);
}
function telaCaderno(c, cid) {
  const cad = S.cadernos.find(x => x.id === cid);
  if (!cad) return ir('#/cadernos');
  const ids = cad.qids.filter(id => Q[id]);
  const removidas = cad.qids.length - ids.length;
  c.innerHTML = `<div class="cabecalho-pagina"><div><h1><span class="marca">${esc(cad.nome)}</span></h1>
      <p>${ids.length} questões · ${materiasDe(ids).map(m => esc(MAT[m].nome)).join(', ') || 'sem questões'} · ordem ${cad.ordem === 'aleatoria' ? 'aleatória' : 'do banco'}</p></div>
      <a class="btn" href="#/cadernos">← Meus cadernos</a></div>
    <section class="cartao"><div class="botoes">
      <button class="btn btn-ouro" data-acao="resolver-caderno" data-id="${cid}" ${ids.length ? '' : 'disabled'}>Resolver no site</button>
      <button class="btn" data-acao="imprimir" data-formato="responder" data-id="${cid}" ${ids.length ? '' : 'disabled'}>🖨 Caderno para responder</button>
      <button class="btn" data-acao="imprimir" data-formato="comentado" data-id="${cid}" ${ids.length ? '' : 'disabled'}>🖨 Caderno comentado</button>
      <button class="btn btn-texto" data-acao="renomear-caderno" data-id="${cid}">Renomear</button>
      <a class="btn btn-texto" href="#/cadernos/adicionar/${cid}">+ Adicionar questões</a>
      <button class="btn btn-texto" data-acao="embaralhar-caderno" data-id="${cid}">Embaralhar ordem</button>
      <button class="btn btn-perigo" data-acao="excluir-caderno" data-id="${cid}">Excluir</button></div>
      <p class="texto2 pequeno" style="margin-bottom:0">Na impressão, as questões são agrupadas por matéria e tópico, como nos cadernos em PDF, com capa, sumário${''} e numeração de páginas. Use “Salvar como PDF” na janela de impressão.</p>
      ${removidas ? `<p class="pequeno" style="color:var(--laranja)">${removidas} questão(ões) deste caderno não existem mais no banco e foram ignoradas.</p>` : ''}</section>
    <section class="cartao" style="margin-top:16px"><h2>Questões do caderno</h2>
      ${ids.length ? `<div class="rolagem"><table class="tabela"><thead><tr><th>#</th><th>Código</th><th>Assunto</th><th class="some-cel">Origem</th><th>Situação</th><th></th></tr></thead><tbody>
      ${ids.map((id, k) => { const q = Q[id]; const s = situacaoDe(id); return `<tr><td class="pos">${k + 1}</td><td><b>${id}</b>${avisoDe(id) ? ' ' + pilulaAviso(id) : ''}</td><td class="pequeno">${esc(MAT[q.m].curto)} · ${q.tp}. ${esc(TOP[q.m + ':' + q.tp])}</td><td class="some-cel">${q.r ? `<span class="pilula p-fcc">${esc(q.org)} · ${q.ano}</span>` : '<span class="pilula p-inedita">Inédita</span>'}</td>
        <td>${s === 'nao' ? '<span class="apagado pequeno">não resolvida</span>' : `<span class="pilula ${s === 'acertei' ? 'p-certa' : 'p-errada'}">${s === 'acertei' ? 'acertei' : 'errei'}</span>`}</td>
        <td><button class="btn btn-texto btn-peq" data-acao="remover-do-caderno" data-id="${cid}" data-q="${id}" title="Remover do caderno">✕</button></td></tr>`; }).join('')}
      </tbody></table></div>` : '<div class="vazio">Este caderno está vazio. Use “+ Adicionar questões”.</div>'}
    </section>${rodape()}`;
}
async function salvarCaderno(cid, dados) {
  dados.qids = [...new Set(dados.qids)].slice(0, MAX_CADERNO);
  const id = await S.backend.salvarCaderno(cid, dados);
  S.cadernos = null;
  await carregarCadernos();
  return id;
}
async function escolherCaderno(qid) {
  await carregarCadernos();
  const lista = [...S.cadernos].sort((a, b) => (b.atualizadoEm || 0) - (a.atualizadoEm || 0));
  return modal({
    titulo: 'Adicionar a caderno',
    corpo: `<p class="texto2">Questão <b>${qid}</b>.</p>
      ${lista.length ? `<div class="lista-escolha">${lista.map(c => `<button type="button" data-cad="${c.id}"><span>${esc(c.nome)}</span><span class="apagado">${c.qids.includes(qid) ? 'já está aqui' : c.qids.length + ' questões'}</span></button>`).join('')}</div>` : ''}
      <label class="campo" style="margin-top:12px"><span>Ou crie um caderno novo</span><input type="text" id="novo-cad-nome" maxlength="80" placeholder="Nome do novo caderno"></label><div class="erro-form" id="erro-cad"></div>`,
    botoes: [{ rot: 'Fechar', cls: 'btn-texto', valor: null }, {
      rot: 'Criar e adicionar', cls: 'btn-ouro', acao: async raiz => {
        const nome = $('#novo-cad-nome', raiz).value.trim();
        if (!nome) { $('#erro-cad', raiz).textContent = 'Digite um nome ou escolha um caderno da lista.'; return false; }
        await salvarCaderno(null, { nome, qids: [qid], ordem: 'banco' });
        toast(`Questão adicionada ao caderno “${nome}”.`);
      }
    }],
    aoAbrir: raiz => raiz.addEventListener('click', async e => {
      const b = e.target.closest('[data-cad]'); if (!b) return;
      const cad = S.cadernos.find(c => c.id === b.dataset.cad);
      if (cad.qids.includes(qid)) { toast('Essa questão já está nesse caderno.'); return; }
      if (cad.qids.length >= MAX_CADERNO) { toast(`O caderno já tem ${MAX_CADERNO} questões.`, 'erro'); return; }
      b.disabled = true;
      await salvarCaderno(cad.id, { nome: cad.nome, qids: [...cad.qids, qid], ordem: cad.ordem });
      toast(`Questão adicionada ao caderno “${cad.nome}”.`);
      raiz.remove();
    })
  });
}
async function pedirNomeCaderno(titulo, inicial = '') {
  return modal({
    titulo,
    corpo: `<label class="campo"><span>Nome do caderno</span><input type="text" id="nome-modal" maxlength="80" value="${esc(inicial)}"></label><div class="erro-form" id="erro-nome"></div>`,
    botoes: [{ rot: 'Cancelar', cls: 'btn-texto', valor: null }, {
      rot: 'Salvar', cls: 'btn-ouro', acao: raiz => {
        const v = $('#nome-modal', raiz).value.trim();
        if (!v) { $('#erro-nome', raiz).textContent = 'Digite um nome.'; return false; }
        return v;
      }
    }],
    aoAbrir: raiz => { const i = $('#nome-modal', raiz); i.addEventListener('keydown', e => { if (e.key === 'Enter') raiz.querySelector('.btn-ouro').click(); }); setTimeout(() => i.select(), 30); }
  });
}

/* ------------------------------------------------------------------ impressão */
async function imprimirCaderno(cad, formato) {
  const ids = porBanco(cad.qids.filter(id => Q[id]));
  const comentado = formato === 'comentado';
  const mats = materiasDe(ids);
  const data = new Date().toLocaleDateString('pt-BR');
  const reais = ids.filter(id => Q[id].r).length;
  // sumário por tópico
  const grupos = [];
  ids.forEach((id, k) => {
    const q = Q[id]; const ch = q.m + ':' + q.tp;
    const g = grupos[grupos.length - 1];
    if (g && g.ch === ch) g.fim = k + 1; else grupos.push({ ch, m: q.m, tp: q.tp, ini: k + 1, fim: k + 1 });
  });
  let sum = '<table>';
  let matAnt = null, txAnt = null;
  grupos.forEach(g => {
    if (g.m !== matAnt) { sum += `<tr class="mat"><td colspan="3">${esc(MAT[g.m].nome)}</td></tr>`; matAnt = g.m; }
    sum += `<tr><td class="n">${g.tp}.</td><td>${esc(TOP[g.ch])}</td><td class="q">${g.ini === g.fim ? `Questão ${g.ini}` : `Questões ${g.ini} a ${g.fim}`}</td></tr>`;
  });
  sum += '</table>';
  let corpo = '';
  matAnt = null;
  let k = 0;
  grupos.forEach(g => {
    if (g.m !== matAnt) { corpo += `<h2 class="pr-materia">${esc(MAT[g.m].nome)}</h2>`; matAnt = g.m; }
    corpo += `<div class="pr-topico"><span>${g.tp}.</span>${esc(TOP[g.ch])}</div>`;
    for (let n = g.ini; n <= g.fim; n++) {
      const q = Q[ids[n - 1]]; k++;
      let h = `<div class="pr-q"><div class="pr-q-cab"><b>Questão ${n}</b><span class="pr-tag ${q.r ? '' : 'ined'}">${esc(q.o)}</span></div>`;
      const av = avisoDe(q.id);
      if (av) h += `<div class="pr-aviso" style="border:1.5pt solid #B9302A;border-radius:6px;padding:4px 8px;margin:4px 0 6px;font-size:9pt;color:#7A1F1A"><b>Questão ${av.t === 'anulada' ? 'anulada' : 'desatualizada'}:</b> ${esc(av.n || TEXTO_AVISO[av.t])}</div>`;
      if (q.tx && TEXTOS[q.tx] && q.tx !== txAnt) { const t = TEXTOS[q.tx]; h += `<div class="pr-texto">${t.t ? `<div class="pr-texto-tit">${esc(t.t)}</div>` : ''}${(t.p || []).map(x => `<p>${esc(x)}</p>`).join('')}${t.f ? `<p class="pr-texto-fonte">${esc(t.f)}</p>` : ''}</div>`; }
      txAnt = q.tx || null;
      let itens = '';
      const desc = () => { if (itens) { h += `<div class="pr-itens">${itens}</div>`; itens = ''; } };
      q.e.forEach(b => { if (Array.isArray(b)) itens += `<div class="pr-item"><b>${esc(b[0])}</b><span>${esc(b[1])}</span></div>`; else { desc(); h += `<p>${esc(b)}</p>`; } });
      desc();
      h += '<div class="pr-alts">' + q.a.map((t, j) => `<div class="pr-alt ${comentado && j === q.g ? 'certa' : ''}"><b>${LETRAS[j]})</b><span>${esc(t)}</span></div>`).join('') + '</div>';
      if (comentado) {
        h += `<div class="pr-gab">Gabarito: ${LETRAS[q.g]}</div>`;
        if (q.ai) h += `<div class="pr-analise"><div class="t">Análise dos itens</div>${q.ai.map(([r, t]) => `<div><b>${esc(r)}</b><span>– ${esc(t)}</span></div>`).join('')}</div>`;
        h += q.c.map(([ref, t], j) => `<div class="pr-com"><b class="${j === q.g ? 'c' : 'e'}">${LETRAS[j]})</b><span><span class="ref">${esc(ref)}</span> ${esc(t)}</span></div>`).join('');
      }
      corpo += h + '</div>';
    }
  });
  let extras = '';
  if (!comentado) {
    extras += `<section class="pr-folha"><h2>Folha de respostas</h2><div class="pr-instr">Marque uma alternativa por questão. Confira com o gabarito na última página.</div><div class="pr-folha-grade">
      ${ids.map((_, n) => `<div class="pr-linha-folha"><b>${n + 1}</b>${[...LETRAS].map(l => `<span class="pr-bolha">${l}</span>`).join('')}</div>`).join('')}</div></section>
      <section class="pr-gabarito"><h2>Gabarito</h2><div class="pr-gab-grade">${ids.map((id, n) => `<div><b>${n + 1}</b><span>${LETRAS[Q[id].g]}</span></div>`).join('')}</div></section>`;
  }
  const titulo = comentado ? 'Caderno de Questões Comentadas' : 'Caderno de Questões para Responder';
  const el = $('#impressao');
  el.className = 'impressao previa';
  el.setAttribute('aria-hidden', 'false');
  el.innerHTML = `<div class="barra-previa"><span><b>${esc(titulo)}</b> · ${ids.length} questões · prévia de impressão</span>
      <span class="botoes"><button class="btn btn-ouro btn-peq" data-pr="imprimir">🖨 Imprimir / Salvar em PDF</button><button class="btn btn-peq" data-pr="fechar">Fechar</button></span></div>
    <div class="pr-folha-pagina">
      <section class="pr-capa">
        <div class="pr-marca"><img src="img/logo-192.png" alt=""><div><span class="coisa">COISA DE</span><span class="concurseiro">Concurseiro</span></div></div>
        <h1>${titulo}</h1>
        <div class="pr-nome">${esc(cad.nome)}</div>
        <div class="pr-caixa">
          <p><b>${ids.length} ${ids.length === 1 ? 'questão' : 'questões'}</b>${reais ? `, sendo <b>${reais} ${reais === 1 ? 'real' : 'reais'} da FCC</b>` : ''}${ids.length - reais ? `${reais ? ' e' : ', sendo'} <b>${ids.length - reais} ${ids.length - reais === 1 ? 'inédita' : 'inéditas'} no padrão FCC</b>` : ''}.</p>
          <p><b>Matérias:</b> ${mats.map(m => esc(MAT[m].nome)).join(' · ')}</p>
          <p><b>Aluno(a):</b> ${esc(S.doc.username)} · <b>Data:</b> ${data}</p>
          <p>${comentado ? 'Cada questão traz o gabarito e a fundamentação de todas as alternativas, e a análise dos itens quando houver.' : 'Questões sem resposta. Use a folha de respostas e confira com o gabarito no final.'}</p>
        </div>
        <div class="pr-rodape">${esc(SITE.nome)} · ${esc(SITE.projeto)} · ${esc(SITE.aviso)}</div>
      </section>
      <section class="pr-sumario"><h2>Sumário por tópico do edital</h2>${sum}</section>
      <section>${corpo}</section>
      ${extras}
    </div>`;
  // rodapé de página com nome do caderno e numeração
  let st = $('#estilo-pagina');
  if (!st) { st = document.createElement('style'); st.id = 'estilo-pagina'; document.head.appendChild(st); }
  const rot = (cad.nome + ' · ' + S.doc.username).replace(/["\\]/g, '');
  st.textContent = `@media print { @page { @bottom-left { content: "${rot}"; font: 7.5pt Nunito, Arial, sans-serif; color: #475569; } @bottom-right { content: "Página " counter(page) " de " counter(pages); font: 7.5pt Nunito, Arial, sans-serif; color: #475569; } } @page :first { @bottom-left { content: none; } @bottom-right { content: none; } } }`;
  document.body.style.overflow = 'hidden';
  window.scrollTo(0, 0);
  el.onclick = async e => {
    const b = e.target.closest('[data-pr]'); if (!b) return;
    if (b.dataset.pr === 'fechar') return fecharImpressao();
    if (!await avisoPdfNoApp()) return;
    try { await document.fonts.ready; } catch (_) { }
    window.print();
  };
}
function fecharImpressao() {
  const el = $('#impressao');
  el.className = 'impressao'; el.innerHTML = ''; el.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

/* ================================================================== RAIO-X */
function barraLinha(nome, a, t, extra = '') {
  return `<div class="barra-linha" title="${esc(nome)}: ${a} acertos e ${t - a} erros em ${t} respostas"><span class="nome">${esc(nome)}</span>
    <div class="barra">${t ? `<i class="ok" style="width:${a / t * 100}%"></i><i class="nok" style="width:${(t - a) / t * 100}%"></i>` : ''}</div>
    <span class="num">${fmtPct(a, t)}<small>${a}/${t}${extra}</small></span></div>`;
}
function estatisticas() {
  const porM = {}, porT = {};
  let resolvidas = 0, acertos = 0;
  MATS.forEach(m => porM[m] = { n: 0, a: 0, u: 0 });
  for (const [id, r] of Object.entries(S.doc.r)) {
    const q = Q[id]; if (!q) continue;
    resolvidas += r.n; acertos += r.a;
    porM[q.m].n += r.n; porM[q.m].a += r.a; porM[q.m].u++;
    const ch = q.m + ':' + q.tp;
    porT[ch] = porT[ch] || { n: 0, a: 0, u: 0 };
    porT[ch].n += r.n; porT[ch].a += r.a; porT[ch].u++;
  }
  return { resolvidas, acertos, unicas: Object.keys(S.doc.r).filter(id => Q[id]).length, porM, porT };
}
async function telaRaioX(c) {
  const e = estatisticas();
  if (!S.simulados) S.simulados = await S.backend.listarSimulados();
  const revisao = Object.entries(e.porT).filter(([, v]) => v.n >= MIN_REVISAO && pct(v.a, v.n) < LIMITE_REVISAO)
    .sort((a, b) => (a[1].a / a[1].n) - (b[1].a / b[1].n) || b[1].n - a[1].n).slice(0, 12);
  // últimos 30 dias
  const dias = [];
  for (let i = 29; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = hojeISO(d); dias.push({ k, d, ...(S.doc.dias[k] || { r: 0, a: 0 }) }); }
  const max = Math.max(5, ...dias.map(d => d.r));
  const sims = [...S.simulados].sort((a, b) => b.data - a.data).slice(0, 6);
  c.innerHTML = `${faixaDemo()}
    <div class="cabecalho-pagina"><div><h1>Raio-<span class="marca">X</span></h1><p>Seu desempenho em todas as questões resolvidas (prática e simulados).</p></div>
      <span class="dica">${e.resolvidas ? (pct(e.acertos, e.resolvidas) >= 70 ? 'mandando bem! continue assim.' : 'erro é pista de onde revisar :)') : 'resolva questões para ver seu raio-x'}</span></div>
    ${atalhosSite()}
    <div class="grade g4" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
      <div class="stat"><div class="rot">Resolvidas</div><div class="val">${num(e.resolvidas)}</div></div>
      <div class="stat"><div class="rot">Questões únicas</div><div class="val">${num(e.unicas)}<small> / ${num(B.questoes.length)}</small></div></div>
      <div class="stat ok"><div class="rot">Acertos</div><div class="val">${num(e.acertos)}</div></div>
      <div class="stat err"><div class="rot">Erros</div><div class="val">${num(e.resolvidas - e.acertos)}</div></div>
      <div class="stat ouro"><div class="rot">Média geral</div><div class="val">${fmtPct(e.acertos, e.resolvidas)}</div></div>
    </div>
    <section class="cartao" style="margin-top:16px"><h2>Desempenho por matéria</h2>
      <div class="legenda"><span style="--c:var(--verde)">% de acertos</span><span style="--c:var(--verm)">% de erros</span></div>
      <div class="barras">${MATS.map(m => barraLinha(MAT[m].nome, e.porM[m].a, e.porM[m].n)).join('')}</div></section>
    <section class="cartao" style="margin-top:16px"><h2>Assuntos que merecem revisão</h2>
      <p class="texto2 pequeno">Tópicos com pelo menos ${MIN_REVISAO} respostas e aproveitamento abaixo de ${LIMITE_REVISAO}%, do pior para o melhor.</p>
      ${revisao.length ? `<div class="barras">${revisao.map(([ch, v]) => barraLinha(`${MAT[ch.split(':')[0]].curto} · ${ch.split(':')[1]}. ${TOP[ch]}`, v.a, v.n)).join('')}</div>
        <div class="botoes" style="margin-top:16px"><button class="btn btn-ouro" data-acao="caderno-revisao" data-tops="${revisao.map(r => r[0]).join(',')}">Gerar caderno com esses assuntos</button></div>`
      : '<div class="vazio">Nenhum assunto abaixo de ' + LIMITE_REVISAO + '% (com ' + MIN_REVISAO + ' respostas ou mais) até agora.</div>'}
    </section>
    <section class="cartao" style="margin-top:16px"><h2>Desempenho por assunto</h2>
      ${MATS.map(m => `<details class="bloco-materia"><summary><span>${esc(MAT[m].nome)}</span><span class="texto2 pequeno">${fmtPct(e.porM[m].a, e.porM[m].n)} · ${e.porM[m].u}/${B.questoes.filter(q => q.m === m).length} questões</span></summary>
        <div class="barras">${MAT[m].topicos.map(t => { const v = e.porT[m + ':' + t.n] || { n: 0, a: 0 }; return barraLinha(`${t.n}. ${t.t}`, v.a, v.n); }).join('')}</div></details>`).join('')}
    </section>
    <div class="grade g2" style="margin-top:16px">
      <section class="cartao"><h2>Resoluções por dia</h2><p class="texto2 pequeno" style="margin-top:-6px">Últimos 30 dias</p>
        <div class="legenda"><span style="--c:var(--verde)">Acertos</span><span style="--c:var(--verm)">Erros</span></div>
        <div class="colunas">${dias.map(d => `<div class="col">${d.r ? `<i class="nok" style="height:${(d.r - d.a) / max * 100}%"></i><i class="ok" style="height:${d.a / max * 100}%;order:-1"></i>` : ''}<span class="dica-col">${d.d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}: ${d.r} resolvidas, ${d.a} acertos</span></div>`).join('')}</div>
        <div class="eixo-x"><span>${dias[0].d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</span><span>hoje</span></div></section>
      <section class="cartao"><h2>Últimas notas de simulados</h2>
        ${sims.length ? `<div class="barras">${sims.map(s => barraLinha(fmtData(s.data), s.acertos, s.total, ` · nota ${(s.acertos / s.total * 10).toFixed(1).replace('.', ',')}`)).join('')}</div>` : '<div class="vazio">Nenhum simulado feito ainda.</div>'}
      </section></div>
    <section class="cartao" style="margin-top:16px;display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center">
      <div><b>Zerar meu histórico</b><div class="texto2 pequeno">Apaga o Raio-X, a situação acertei/errei, o histórico de simulados e o ciclo de sorteio. Os pontos do ranking são mantidos.</div></div>
      <button class="btn btn-perigo" data-acao="zerar">Zerar histórico</button></section>
    ${rodape()}`;
}

/* ================================================================== RANKING */
function ordenarRanking(lista, m) {
  const p = r => m ? (r.pts?.[m] || 0) : (r.total || 0);
  const t = r => m ? (r.resp?.[m] || 0) : (r.totalResp || 0);
  return lista.filter(r => t(r) > 0 && r.uid !== window.ADMIN_UID).sort((a, b) =>
    p(b) - p(a) || (p(b) / t(b)) - (p(a) / t(a)) || t(b) - t(a) || (a.em || 0) - (b.em || 0)).map(r => ({ ...r, P: p(r), T: t(r) }));
}
async function telaRanking(c) {
  if (!S.rank || Date.now() - S.rankEm > 60000) {
    c.innerHTML = '<div class="vazio">Carregando ranking…</div>';
    S.rank = await S.backend.ranking(); S.rankEm = Date.now();
  }
  const m = S.rankAba === 'geral' ? null : S.rankAba;
  const lista = ordenarRanking(S.rank, m);
  const meu = lista.findIndex(r => r.uid === S.user.uid);
  const top = [lista[1], lista[0], lista[2]];
  c.innerHTML = `${faixaDemo()}
    <div class="cabecalho-pagina"><div><h1><span class="marca">Ranking</span></h1>
      <p>1 ponto por questão acertada na <b>primeira tentativa</b>. Desempate: aproveitamento, depois mais questões respondidas.</p></div>
      ${meu >= 0 ? `<span class="dica">você está em ${meu + 1}º lugar!</span>` : ''}</div>
    ${atalhosSite()}
    <div class="abas-rank"><button class="${!m ? 'ativa' : ''}" data-acao="rank-aba" data-v="geral">Geral</button>${MATS.map(x => `<button class="${m === x ? 'ativa' : ''}" data-acao="rank-aba" data-v="${x}">${esc(MAT[x].curto)}</button>`).join('')}</div>
    <div class="podio">${top.map((r, i) => { const pos = [2, 1, 3][i]; return r ? `<div class="degrau p${pos}"><div class="medalha">${pos}º</div><div class="nome" title="${esc(r.u)}">${esc(r.u)}</div><div class="pts">${num(r.P)} pts</div><div class="texto2 pequeno">${fmtPct(r.P, r.T)} · ${num(r.T)} resp.</div></div>` : `<div class="degrau p${pos} vazio-p"><div class="medalha">${pos}º</div><div class="nome">—</div></div>`; }).join('')}</div>
    <section class="cartao">${lista.length ? `<div class="rolagem"><table class="tabela"><thead><tr><th>#</th><th>Usuário</th><th class="num">Pontos</th><th class="num">Aproveitamento</th><th class="num some-cel">Respondidas</th></tr></thead><tbody>
      ${lista.map((r, i) => `<tr class="${r.uid === S.user.uid ? 'eu' : ''}"><td class="pos">${i + 1}º</td><td>${esc(r.u)}${r.uid === S.user.uid ? ' <span class="apagado">(você)</span>' : ''}</td><td class="num"><b>${num(r.P)}</b></td><td class="num">${fmtPct(r.P, r.T)}</td><td class="num some-cel">${num(r.T)}</td></tr>`).join('')}
      </tbody></table></div>` : '<div class="vazio">Ninguém pontuou aqui ainda. Seja a primeira pessoa!</div>'}
      <p class="texto2 pequeno" style="margin-bottom:0">Atualizado em ${fmtData(S.rankEm, true)}. <button class="btn btn-texto btn-peq" data-acao="rank-atualizar">Atualizar</button></p></section>
    ${rodape()}`;
}

/* ================================================================== CONTA */
function telaConta(c) {
  c.innerHTML = `${faixaDemo()}
    <div class="cabecalho-pagina"><div><h1>Minha <span class="marca">conta</span></h1></div></div>
    <div class="grade g2">
      <section class="cartao"><h2>Dados</h2>
        <p><span class="texto2">Nome de usuário (aparece no ranking)</span><br><b style="font-size:1.15rem">${esc(S.doc.username)}</b></p>
        <p><span class="texto2">E-mail (só você vê)</span><br><b>${esc(S.user.email)}</b></p>
        <p><span class="texto2">Conta criada em</span><br><b>${fmtData(S.doc.criadoEm)}</b></p>
        <div class="botoes"><button class="btn" data-acao="trocar-senha">Trocar senha</button><button class="btn" data-acao="sair">Sair</button></div></section>
      <section class="cartao"><h2>Preferências</h2>
        <p class="texto2">Tema atual: <b>${tema() === 'escuro' ? 'escuro' : 'claro'}</b></p>
        <button class="btn" data-acao="tema">${tema() === 'escuro' ? IC.sol + ' Usar tema claro' : IC.lua + ' Usar tema escuro'}</button>
        <p class="texto2" style="margin-top:16px">☕ Aviso de descanso a cada 2 horas de estudo seguido: <b>${lerDesc().desligado ? 'desligado' : 'ligado'}</b></p>
        <button class="btn" data-acao="descanso-mudar">${lerDesc().desligado ? 'Ligar o aviso de descanso' : 'Desligar o aviso de descanso'}</button>
        <h2 style="margin-top:22px">Aulas</h2>
        <p class="texto2">As videoaulas de estudo reverso estão no canal <b>${esc(SITE.nome)}</b>.</p>
        <a class="btn btn-ouro" href="${SITE.canal}" target="_blank" rel="noopener">${IC.yt} Abrir o canal no YouTube</a></section>
    </div>
    <section class="cartao" style="margin-top:16px"><h2>Privacidade</h2>
      <p class="texto2">Seu e-mail e sua senha servem ${apostVisivel() ? '' : 'só '}para o login e ficam com o Firebase Authentication (Google). ${apostVisivel() ? 'O e-mail só é usado para avisos se você pedir, como no caso das apostilas. ' : ''}A senha nunca é guardada pelo site. Suas respostas são usadas só para as suas estatísticas. Os outros usuários veem apenas o seu nome de usuário e a sua pontuação no ranking.</p>
      ${apostVisivel() ? '<p class="texto2">Avisos por e-mail sobre as apostilas: <a href="#/apostilas/avisar">ver, mudar ou cancelar</a></p>' : ''}
      ${gaId() ? `<p class="texto2">Se você aceitar, o site também usa cookies do Google Analytics para contar visitas de forma anônima (páginas vistas, tipo de aparelho, cidade aproximada e de onde você veio). Nenhum e-mail, nome ou resposta é enviado ao Analytics.</p>
      <div class="botoes"><span class="pequeno">Cookies de estatística: <b>${consentimento() === 'sim' ? 'aceitos' : 'recusados'}</b></span><button class="btn btn-peq" data-acao="cookies-mudar">${consentimento() === 'sim' ? 'Recusar' : 'Aceitar'}</button></div>` : ''}</section>
    <section class="cartao" style="margin-top:16px"><h2>Zona de cuidado</h2>
      <div class="botoes"><button class="btn btn-perigo" data-acao="zerar">Zerar histórico</button><button class="btn btn-perigo" data-acao="excluir-conta">Excluir minha conta</button></div>
      <p class="texto2 pequeno" style="margin-bottom:0">Zerar histórico apaga o Raio-X, os simulados e a situação das questões (os cadernos e os pontos do ranking ficam). Excluir a conta apaga tudo, inclusive os cadernos e a sua posição no ranking.</p></section>
    ${rodape()}`;
}

/* ================================================================== AÇÕES (cliques) */

/* ------------------------------------------------------------------ Cursos por matéria (até 02/01/2027, "Videoaulas"): todas as aulas do canal, por matéria e em sequência. O endereço continua #/aulas */
const ORDEM_AULAS = ['DTRAB', 'PTRAB', 'DCIV', 'PCIV', 'DADM', 'DCONST', 'DPREV', 'NLEG', 'ADMPUB', 'DHUM', 'DPCD', 'LPORT'];
function nomeMatAula(m) { return MAT[m]?.nome || intDados().mats?.[m]?.[0] || m; }   // matéria sem questões no banco (Previdenciário)
const SUB_AULAS = { NLEG: 'Regimento Interno do TRT-8, curso completo em 21 aulas, e Código de Ética do TRT-8' };
const rotAula = a => { const t = partesTitulo(a.titulo); return 'aula ' + (t.num === '•' ? t.nome : t.num.replace(/^0(?=\d)/, '')); };   // aula sem número: vale o nome
function listaAulas(m) {
  if (MAT_ACERVO.includes(m)) {   // curso novo: aulas do acervo, na ordem da playlist, com as questões ligadas uma a uma
    const qs = {};
    for (const q of B.questoes) if (q.m === m) for (const cod of AULAS_Q[q.id] || []) (qs[cod] = qs[cod] || []).push(q);
    /* tops: assuntos da própria matéria; qids: todas as questões ligadas à aula, também as de outra matéria (02/01/2027, pedido do José), como nos cursos */
    return aulasAcervo(m).map(a => ({ id: a.id, titulo: a.titulo, pdf: '', data: a.data, lib: a.lib, atu: a.atu, tops: new Set((qs[a.cod] || []).map(q => q.tp)), qids: [...questoesDoCod(a.cod)] }));
  }
  const mapa = new Map();
  for (const [k, lista] of Object.entries(AULAS)) {
    const [mm, tp] = k.split(':'); if (mm !== m) continue;
    for (const [id, titulo, pdf, data] of lista) {
      if (!/^[A-Za-z0-9_-]{11}$/.test(id || '')) continue;
      if (!mapa.has(id)) mapa.set(id, { id, titulo: titulo || '', pdf: pdf || '', data: data || '', lib: diaLiberado(data), tops: new Set() });
      mapa.get(id).tops.add(+tp);
    }
  }
  const n = a => { const x = /Aula\s+(\d+)/i.exec(a.titulo); return x ? +x[1] : 9999; };
  return [...mapa.values()].sort((a, b) => n(a) - n(b) || a.titulo.localeCompare(b.titulo, 'pt-BR'));
}
function partesTitulo(t) {
  const x = /^Aula\s+(\d+)\s*[:–-]\s*(.*)$/i.exec(t || '');
  return x ? { num: String(+x[1]).padStart(2, '0'), nome: x[2] } : { num: '•', nome: t || '' };
}
function chaveAssistidas() { return 'cdc_assistidas_' + (S.user?.uid || 'x'); }
function assistidas() {
  if (!S.assistidas) { try { S.assistidas = JSON.parse(localStorage.getItem(chaveAssistidas()) || '{}') || {}; } catch (e) { S.assistidas = {}; } }
  const v = S.assistidas;   // aula regravada (26/12/2026): a marca do vídeo antigo passa para o novo ("trocados" em dados/intensivos.js)
  for (const [velho, novo] of Object.entries(intDados().trocados || {})) if (v[velho]) { v[novo] = v[novo] || v[velho]; delete v[velho]; }
  return v;
}
function gravarAssistidas() { try { localStorage.setItem(chaveAssistidas(), JSON.stringify(S.assistidas || {})); } catch (e) { } nuvemMudou('assistidas'); }
function questoesDaAula(m, a) { if (a.qids) return a.qids; return B.questoes.filter(q => q.m === m && a.tops.has(q.tp)).map(q => q.id); }
/* "Continuar de onde parou" (20/12/2026, pedido do José): fica dentro da matéria, acima da aula 1.
   Aula = a seguinte à ÚLTIMA aula marcada como concluída. O botão só leva até a aula e a destaca; não abre o vídeo. */
function continuarHTML(l, vistas, rot) {
  let ult = -1; l.forEach((a, i) => { if (a.id && vistas[a.id]) ult = i; });
  if (ult < 0) return '';
  let pi = ult + 1; while (l[pi]?.atu) pi++;   // aula em atualização: pula para a seguinte
  const prox = l[pi];
  if (!prox) {
    /* marcou a última: avisa as aulas que ficaram sem marcar no meio (as "Em produção" não contam) */
    const falta = l.map((a, i) => ({ a, i })).filter(x => x.a.id && x.a.lib !== false && !vistas[x.a.id]);
    if (!falta.length) return '<div class="continuar-parou feito">✓ Você concluiu todas as aulas desta matéria</div>';
    const nomes = falta.map(x => rot(x.a).replace(/^(aula|tema) /, ''));
    const quais = falta.length <= 5 ? ': ' + (nomes.length > 1 ? nomes.slice(0, -1).join(', ') + ' e ' + nomes[nomes.length - 1] : nomes[0]) : '';
    return `<div class="continuar-parou feito com-falta"><span>✓ Você já marcou a última aula desta matéria, mas <b>falta${falta.length === 1 ? '' : 'm'} ${falta.length} aula${falta.length === 1 ? '' : 's'} sem marcar${esc(quais)}</b>.</span>
      <button type="button" class="btn btn-ouro btn-peq" data-acao="ir-aula" data-i="${falta[0].i}">▶ Ir para a ${esc(rot(falta[0].a))}</button></div>`;
  }
  return `<div class="continuar-parou"><button type="button" class="btn btn-ouro" data-acao="ir-aula" data-i="${pi}">▶ Continuar de onde parou: ${esc(rot(prox))}</button></div>`;
}
function barraProg(feitas, total) {
  const p = total ? Math.round(feitas * 100 / total) : 0;
  return `<div class="prog-aulas"><div class="prog-barra"><i style="width:${p}%"></i></div><span>${feitas} de ${total} assistida${total === 1 ? '' : 's'}</span></div>`;
}
async function telaAulas(c, partes) {
  const m = partes[0];
  if (m === 'reta') return telaReta(c, partes.slice(1));
  if (m === 'discursiva') return telaDiscursiva(c, partes[1]);
  if (m && (MAT[m] || ORDEM_AULAS.includes(m))) return telaAulasMateria(c, m);
  const vistas = assistidas();
  const mats = ORDEM_AULAS.filter(x => listaAulas(x).length);
  const total = mats.reduce((t, x) => t + listaAulas(x).length, 0);
  c.innerHTML = `${faixaDemo()}
    <div class="cabecalho-pagina"><div><h1>Cursos <span class="marca">por matéria</span></h1>
      <p>Aulas em vídeo de cada matéria, na sequência certa. Assista aqui mesmo e treine as questões de cada assunto. As videoaulas são gratuitas.</p></div>
      <span class="dica">${num(total)} aulas grátis :)</span></div>
    <p class="voltar-aulas" style="margin-bottom:16px"><a class="btn" href="cursos/">▶ Ver todos os cursos no YouTube</a></p>
    ${revisoesHTML()}
    <div class="grade-aulas">${mats.map(x => {
      const l = listaAulas(x); const f = l.filter(a => vistas[a.id]).length;
      return `<a class="cartao cartao-mat-aulas" href="#/aulas/${x}">
        <span class="qtd-aulas">${l.length} aula${l.length === 1 ? '' : 's'}</span>
        <h3>${esc(nomeMatAula(x))}</h3>
        ${SUB_AULAS[x] ? `<p class="sub-aulas">${esc(SUB_AULAS[x])}</p>` : ''}
        ${barraProg(f, l.length)}
        <span class="btn btn-peq btn-ouro">${f && f < l.length ? 'Continuar ▶' : 'Ver aulas ▶'}</span>
      </a>`;
    }).join('')}</div>
    ${rodape()}`;
  topo();
}
function telaAulasMateria(c, m) {
  const l = listaAulas(m); const vistas = assistidas();
  const f = l.filter(a => vistas[a.id]).length;
  const prox = l.find(a => a.lib && !vistas[a.id]);
  c.innerHTML = `${faixaDemo()}
    <p class="voltar-aulas"><a href="#/aulas">← Todas as matérias</a></p>
    <div class="cabecalho-pagina"><div><h1>${esc(nomeMatAula(m))}</h1>
      <p>${SUB_AULAS[m] ? esc(SUB_AULAS[m]) + ' · ' : ''}${l.length} aula${l.length === 1 ? '' : 's'} na sequência do canal.</p></div>
</div>
    ${canalZapHTML(true)}
    <section class="cartao" style="margin-bottom:16px">${barraProg(f, l.length)}</section>
    ${continuarHTML(l, vistas, rotAula)}
    <div class="lista-aulas" data-mat="${m}">${l.map(a => {
      const t = partesTitulo(a.titulo); const nq = questoesDaAula(m, a).length; const v = !!vistas[a.id];
      const assuntos = [...a.tops].sort((x, y) => x - y).map(tp => TOP[m + ':' + tp]).filter(Boolean);
      return `<article class="aula-item ${v ? 'vista' : ''} ${a.lib ? '' : 'em-breve'}" data-aid="${a.id}">
        <div class="aula-cab">
          <span class="aula-num">${t.num}</span>
          <div class="aula-info"><b>${esc(t.nome)}</b>${assuntos.length ? `<small>${esc(assuntos.join(' · '))}</small>` : ''}</div>
          ${a.lib ? `<button type="button" class="aula-check ${v ? 'on' : ''}" data-acao="aula-assistida" data-aid="${a.id}" title="${v ? 'Desmarcar' : 'Marcar como assistida'}" aria-pressed="${v}">✓<span>${v ? 'Assistida' : 'Marcar assistida'}</span></button>`
            : a.atu ? '<span class="selo-breve selo-atu">🔄 Em atualização</span>' : `<span class="selo-breve">🔒 Em breve · ${esc(retaDia(a.data))}</span>`}
        </div>
        <div class="aula-botoes">
          ${a.lib ? `<button type="button" class="btn btn-peq btn-ouro" data-acao="aula-ver" data-aid="${a.id}">▶ Assistir</button>` : ''}
          ${/^[A-Za-z0-9_-]{20,}$/.test(a.pdf) ? `<a class="btn btn-peq" href="https://drive.google.com/file/d/${a.pdf}/view" target="_blank" rel="noopener">📄 PDF da aula</a>` : ''}
          ${nq ? `<button type="button" class="btn btn-peq" data-acao="aula-treinar" data-aid="${a.id}">✏️ Treinar ${nq} quest${nq === 1 ? 'ão' : 'ões'}</button>` : ''}
        </div>
        <div class="aula-player" hidden></div>
      </article>`;
    }).join('')}</div>
    ${rodape()}`;
  topo();
}
function aulaPorId(m, id) { return listaAulas(m).find(a => a.id === id); }
function atualizarProgAulas() {
  const lista = $('.lista-aulas'); if (!lista) return;
  const l = listaTela(); const v = assistidas();
  const el =$('#conteudo .cartao .prog-aulas'); if (el) el.outerHTML = barraProg(l.filter(a => a.id && v[a.id]).length, l.length);
  /* refaz o "Continuar de onde parou" depois de marcar ou desmarcar uma aula */
  const rot = lista.dataset.mat ? rotAula
    : lista.dataset.int ? (a => 'aula ' + a.tema)
    : (a => a.tema ? (lista.dataset.reta === 'DISC' ? 'aula ' : 'tema ') + a.tema : 'apresentação');
  $('#conteudo .continuar-parou')?.remove();
  const novo = continuarHTML(l, v, rot); if (novo) lista.insertAdjacentHTML('beforebegin', novo);
}

/* ------------------------------------------------------------------ tutorial do site (vídeo do canal; só carrega o player quando a pessoa clica) */
/* ------------------------------------------------------------------ vídeos assistidos no site (14/12/2026)
   Todo vídeo do site abre PARADO (o aluno aperta o play do próprio YouTube; vídeo incorporado que começa sozinho
   não conta visualização no YouTube). Com a API do player do YouTube, o site soma o tempo em que o vídeo
   está tocando e grava em videos/{uid} = { u, d: { 'AAAA-MM-DD': { idDoVideo: { a: vezes que deu play, s: segundos } } }, em }.
   Grava a cada 2 minutos de vídeo, ao pausar, ao terminar e ao sair da aba. Só o administrador lê (painel).
   A conta do administrador não é contada. */
const VID = { trk: [], pend: {}, ultEnvio: 0, timer: null, api: null, agendado: null };
const VID_TIQUE = 5000, VID_ENVIO = 120000, VID_MIN = 15000, VID_MAXPASSO = 90;
function iframeYT(id, titulo) {
  return `<iframe class="yt-site" data-vid="${esc(id)}" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}" title="${esc(titulo)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
}
function carregarApiYT() {
  if (VID.api) return VID.api;
  VID.api = new Promise(res => {
    if (window.YT && window.YT.Player) return res(window.YT);
    const antes = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { try { if (antes) antes(); } catch (e) { } res(window.YT); };
    const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.async = true;
    sc.onerror = () => { VID.api = null; res(null); };
    document.head.appendChild(sc);
    setTimeout(() => res(window.YT && window.YT.Player ? window.YT : null), 15000);
  });
  return VID.api;
}
function contaVideos() { return !!(S.user && S.doc && !ehAdmin() && S.backend && typeof S.backend.registrarVideos === 'function'); }
async function vigiarVideos() {
  const novos = $$('iframe.yt-site').filter(f => !f._vig); if (!novos.length) return;
  novos.forEach(f => { f._vig = true; });
  if (!contaVideos()) return;
  let YT = null; try { YT = await carregarApiYT(); } catch (e) { }
  if (!YT || !YT.Player) return;
  for (const f of novos) {
    if (!f.isConnected) continue;
    const t = { f, vid: f.dataset.vid, tocando: false, t0: 0, contou: false };
    try { t.p = new YT.Player(f, { events: { onStateChange: e => estadoVideo(t, e.data) } }); VID.trk.push(t); }
    catch (e) { console.warn('player', e); }
  }
  ligarTiqueVideos();
}
function pendVideo(vid, a, s) {
  if (!vid) return;
  const dia = hojeISO(); const d = VID.pend[dia] = VID.pend[dia] || {};
  const p = d[vid] = d[vid] || { a: 0, s: 0 }; p.a += a; p.s += s;
}
function somarVideo(t, agora) {
  if (!t.tocando) return;
  const s = Math.min((agora - t.t0) / 1000, VID_MAXPASSO);
  if (s > 0) pendVideo(t.vid, 0, s);
  t.t0 = agora;
}
function estadoVideo(t, st) {      // 1 = tocando; 0 = terminou; 2 = pausado; 3 = carregando; -1 = parado
  const agora = Date.now();
  if (st === 1) {
    if (!t.tocando) { t.tocando = true; t.t0 = agora; }
    if (!t.contou) { t.contou = true; pendVideo(t.vid, 1, 0); }
    ligarTiqueVideos();
  } else {
    somarVideo(t, agora); t.tocando = false;
    if (st === 0 || st === 2) enviarVideos();
  }
}
function ligarTiqueVideos() { if (!VID.timer) VID.timer = setInterval(tiqueVideos, VID_TIQUE); }
function tiqueVideos() {
  const agora = Date.now();
  VID.trk = VID.trk.filter(t => {
    somarVideo(t, agora);
    if (t.f.isConnected) return true;
    t.tocando = false; try { t.p && t.p.destroy && t.p.destroy(); } catch (e) { }
    return false;
  });
  const temPend = Object.keys(VID.pend).length > 0;
  if (temPend && (agora - VID.ultEnvio >= VID_ENVIO || !VID.trk.some(t => t.tocando))) enviarVideos();
  if (!VID.trk.length && !temPend) { clearInterval(VID.timer); VID.timer = null; }
}
async function enviarVideos(agora) {
  if (!contaVideos() || !Object.keys(VID.pend).length) return;
  const falta = VID_MIN - (Date.now() - VID.ultEnvio);
  if (!agora && falta > 0) { if (!VID.agendado) VID.agendado = setTimeout(() => { VID.agendado = null; enviarVideos(); }, falta); return; }
  const lote = {};
  for (const [dia, vs] of Object.entries(VID.pend)) for (const [vid, p] of Object.entries(vs)) {
    const s = Math.round(p.s); if (!p.a && s < 1) continue;
    (lote[dia] = lote[dia] || {})[vid] = { a: p.a, s };
  }
  VID.pend = {}; if (!Object.keys(lote).length) return;
  VID.ultEnvio = Date.now();
  try { await S.backend.registrarVideos(S.doc.username || '', lote); }
  catch (e) {
    console.warn('videos', e);
    for (const [dia, vs] of Object.entries(lote)) for (const [vid, p] of Object.entries(vs)) pendVideo2(dia, vid, p.a, p.s);
  }
}
function pendVideo2(dia, vid, a, s) { const d = VID.pend[dia] = VID.pend[dia] || {}; const p = d[vid] = d[vid] || { a: 0, s: 0 }; p.a += a; p.s += s; }
function fecharVideosAgora() { const agora = Date.now(); VID.trk.forEach(t => somarVideo(t, agora)); return enviarVideos(true); }
window.addEventListener('pagehide', () => { fecharVideosAgora(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') fecharVideosAgora(); });
/* catálogo para o painel: código do vídeo → título e de onde ele é */
function catalogoVideos() {
  const c = {};
  for (const [k, lista] of Object.entries(AULAS)) {
    const m = k.split(':')[0];
    for (const [id, titulo] of lista) if (id && !c[id]) c[id] = { titulo: titulo || id, curso: m === 'NLEG' ? 'Regimento TRT-8' : 'Aulas · ' + (MAT[m]?.curto || m) };
  }
  for (const mt of retaMats()) for (const v of mt.temas) if (v[2] && !c[v[2]]) c[v[2]] = { titulo: v[1], curso: 'Reta Final · ' + mt.nome };
  if (window.DISCURSIVA) for (const v of window.DISCURSIVA.temas) if (v[2] && !c[v[2]]) c[v[2]] = { titulo: v[1], curso: 'Discursiva (curso antigo)' };
  for (const [cod, a] of Object.entries(intDados().aulas)) if (a[1] && !c[a[1]]) c[a[1]] = { titulo: a[0], curso: (intDados().mats[cod.split('-')[0]] || ['Cursos'])[0] };
  for (const [m, l] of Object.entries(window.AULAS_ANTIGAS || {})) for (const [id, titulo] of Object.entries(l)) if (!c[id]) c[id] = { titulo, curso: `Aulas · ${MAT[m]?.curto || m} (curso antigo)` };
  for (const [velho, novo] of Object.entries(intDados().trocados || {})) if (c[novo] && !c[velho]) c[velho] = { titulo: c[novo].titulo + ' (vídeo antigo)', curso: c[novo].curso };
  for (const [qid, v] of Object.entries(window.VIDEOS || {})) if (v && v.yt && !c[v.yt]) c[v.yt] = { titulo: v.titulo || qid, curso: 'Resolução · ' + qid };
  if (!c[TUTORIAL_YT]) c[TUTORIAL_YT] = { titulo: 'Tutorial do site', curso: 'Como usar o site' };
  if (!c[CORRIGIR_YT]) c[CORRIGIR_YT] = { titulo: 'Corrija sua discursiva', curso: 'Como usar o site' };
  return c;
}
function fmtTempoVideo(s) {
  s = Math.round(s || 0);
  if (s < 60) return s ? s + ' s' : '0';
  if (s < 3600) return Math.round(s / 60) + ' min';
  return (s / 3600).toFixed(1).replace('.', ',') + ' h';
}

function playerTutorial(yt = TUTORIAL_YT, nome = 'Tutorial do site') {
  return `<button type="button" class="tutorial-capa" data-acao="tutorial-play" data-yt="${yt}" data-nome="${esc(nome)}" aria-label="Assistir: ${esc(nome)}">
    <img src="https://i.ytimg.com/vi/${yt}/hqdefault.jpg" alt="" loading="lazy" onerror="this.remove()"><span class="tutorial-play">▶</span></button>`;
}
function abrirTutorial(origem) {
  gaEvento('tutorial_aberto', { origem });
  return modal({ titulo: 'Como usar o site (5 min)', corpo: `<div class="tutorial-video">${playerTutorial()}</div>
    <p class="texto2 pequeno" style="margin:10px 0 0">Você encontra este vídeo de novo quando quiser no menu, em <b>Como usar o site</b>.</p>`,
    botoes: [{ rot: 'Fechar', cls: 'btn-texto', valor: false }] });
}
function abrirVideoCorrigir() {   // vídeo que explica a tela "Corrija sua discursiva"
  gaEvento('tutorial_aberto', { origem: 'corrigir' });
  return modal({ titulo: 'Corrija sua discursiva: como funciona (3 min)', corpo: `<div class="tutorial-video">${playerTutorial(CORRIGIR_YT, 'Corrija sua discursiva')}</div>`,
    botoes: [{ rot: 'Fechar', cls: 'btn-texto', valor: false }] });
}
function telaTutorial(c) {
  c.innerHTML = `${faixaDemo()}
    <div class="cabecalho-pagina"><div><h1>Como usar <span class="marca">o site</span></h1>
      <p>Um tutorial de 5 minutos mostrando tudo o que o site oferece, passo a passo.</p></div>
      <span class="dica">é rapidinho :)</span></div>
    <section class="cartao tutorial-cartao"><div class="tutorial-video">${playerTutorial()}</div></section>
    <section class="cartao"><h3 style="margin-top:0">Por onde começar</h3>
      <ul class="tutorial-passos">
        <li><b>No celular:</b> toque em Menu, no alto da tela, para ver todas as páginas.</li>
        <li><b>Questões:</b> escolha a matéria e o assunto e resolva com o comentário de cada alternativa.</li>
        <li><b>Reta Final:</b> vídeos curtos por tema e a discursiva do seu cargo, para cada prova (hoje, TRT-8 e TRT-4), cada uma com a sua cor.</li>
        <li><b>Cursos por matéria:</b> as matérias completas, com todas as aulas do canal na sequência.</li>
        <li><b>Curso de Discursiva:</b> um curso de Redação e um de Estudo de Caso, com textos resolvidos passo a passo.</li>
        <li><b>Cursos pós-edital:</b> cursos completos para concursos com edital publicado, com todo o conteúdo do edital, de forma enxuta e direta ao ponto (hoje, o TRT-23).</li>
        <li><b>Curso TRTs Brasil:</b> para Analista e Técnico de TRT se prepararem antes de o edital sair.</li>
        <li><b>Cronograma:</b> escolha um curso e o seu cargo, marque o que quer estudar e seus dias e horários, e o site monta o plano. Dá para ter um cronograma em cada curso, e a aula feita conta em todos.</li>
        <li><b>Simulados</b> no peso da prova, <b>Cadernos</b> em PDF, <b>Raio-X</b> para ver onde revisar e <b>Ranking</b>.</li>
      </ul>
      <p class="texto2 pequeno" style="margin-bottom:0">Ficou com dúvida? Escreva em <a href="#/contato">Fale comigo</a>.</p></section>
    ${rodape()}`;
  topo();
}

/* ------------------------------------------------------------------ Reta Final TRT-8 e TRT-4 (vídeos curtos por tema · dados/reta.js)
   Cada tema: [nº, título, id do YouTube ('' = ainda não publicado), dia programado 'AAAA-MM-DD', matéria do banco, tópico].
   O vídeo só aparece para assistir a partir das 0h (Brasília) do dia programado; antes disso, "Em breve". */
const RETA_CARGOS = { a: 'Analista', t: 'Técnico' };
function retaMats() { return Array.isArray(window.RETA) ? window.RETA : []; }
function retaLiberado(v) { return !!v[2] && (!v[3] || Date.now() >= Date.parse(v[3] + 'T' + (v[6] || '00:00') + ':00-03:00')); }
function cursoPor(k) { return retaMats().find(x => x.k === k) || (window.DISCURSIVA && window.DISCURSIVA.k === k ? window.DISCURSIVA : null); }
function retaItens(k) {
  const mt = cursoPor(k);
  return mt ? mt.temas.map(v => ({ id: v[2] || '', tema: v[0], titulo: v[1], data: v[3] || '', hora: v[6] || '', m: v[4] || '', tp: v[5] || 0, lib: retaLiberado(v) })) : [];
}
function retaQuestoes(a) { return a.m ? B.questoes.filter(q => q.m === a.m && String(q.tp) === String(a.tp)).map(q => q.id) : []; }
function retaDia(d) { const x = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return x ? `${x[3]}/${x[2]}` : ''; }
function retaProvas(mt) { return mt.provas === '48' ? 'TRT-8 e TRT-4' : mt.provas === '8' ? 'Só TRT-8' : 'Só TRT-4'; }
function retaCargos(mt) { return mt.cargos === 'at' ? 'Analista e Técnico' : 'Só ' + RETA_CARGOS[mt.cargos]; }
/* lista de aulas da tela aberta (videoaulas completas ou Reta Final) — usada pelos botões das aulas */
function listaTela() {
  const L = $('.lista-aulas'); if (!L) return [];
  if (L.dataset.int) { const [p, cg, k] = L.dataset.int.split('|'); return intItens(p, cg, k); }
  return L.dataset.reta ? retaItens(L.dataset.reta) : listaAulas(L.dataset.mat);
}
/* Reta Final separada por prova (TRT-8 / TRT-4) e por cargo (Analista / Técnico).
   Rotas: #/aulas/reta (escolher a prova) · #/aulas/reta/8 (escolher o cargo) · #/aulas/reta/8/a (matérias) · #/aulas/reta/8/a/DT (temas) */
/* Para acrescentar a Reta Final de outro tribunal: mais uma linha aqui, com uma cor nova
   (sugestões ainda livres: laranja #E07B2A, azul #3B8FD9, roxo #9061D1, turquesa #1FA5A5). */
const RETA_PROVAS = [
  { p: '8', nome: 'TRT-8', data: '17/01/2027', iso: '2027-01-17', reg: '8ª Região · Pará e Amapá', cor: '#2FA36B' },
  { p: '4', nome: 'TRT-4', data: '31/01/2027', iso: '2027-01-31', reg: '4ª Região · Rio Grande do Sul', cor: '#C2456A' },
  /* A Reta Final ficou só com o TRT-8 e o TRT-4 (19/12/2026). Os tribunais novos entram em CURSOS INTENSIVOS (INTENSIVOS, mais abaixo). */
];
/* ================================================================== CURSOS PÓS-EDITAL e CURSO TRTs BRASIL (20/12/2026)
   Antes "Cursos Intensivos" (19/12/2026). Pedido do José (20/12/2026): no menu, "Cursos pós-edital"; o cartão de cada
   tribunal se chama "Curso TRT-23 pós-edital"; e um curso novo, "Curso TRTs Brasil", com tudo o que os editais dos TRTs
   cobram de cada cargo (sem o Regimento Interno nem o Código de Ética de cada tribunal), para estudar antes do edital.
   As aulas são as do acervo do canal (código fixo, ex.: DTRAB-A001), listadas por curso e cargo em dados/intensivos.js.
   Rotas: #/intensivos · #/intensivos/23 (cargo) · #/intensivos/23/a (matérias) · #/intensivos/23/a/DTRAB (aulas).
          #/trtsbrasil (cargo) · #/trtsbrasil/a (matérias) · #/trtsbrasil/a/DTRAB (aulas).
   Cada aula aparece com o botão "Assistir" (já pública no YouTube) ou com o aviso "Em produção".
   O José pediu (19/12/2026) para não mostrar contagens nem o aviso "programada": só Assistir ou Em produção.
   Para acrescentar um tribunal pós-edital: mais uma linha em INTENSIVOS, com uma cor nova, e a lista dele em dados/intensivos.js. */
const INTENSIVOS = [
  { p: '23', nome: 'TRT-23', data: '16/05/2027', iso: '2027-05-16', reg: '23ª Região · Mato Grosso', banca: 'FCC', cor: '#3F86C9', info: 'Edital publicado. Inscrições de 11/01 a 12/02/2027; prova em Cuiabá (Técnico de manhã, Analista à tarde).' },
];
const TRTS_BRASIL = { p: 'br', nome: 'TRTs Brasil', geral: true, reg: 'Prepare-se antes do edital sair', cor: '#C98A1E' };
const INT_CARGO_NOME = { a: 'Analista Judiciário – Área Judiciária', t: 'Técnico Judiciário – Área Administrativa' };
function intDados() { return window.INTENSIVO || { mats: {}, aulas: {}, cursos: {} }; }
function intProva(p) { return INTENSIVOS.find(x => x.p === p) || null; }
function intBase(pv) { return pv.geral ? '#/trtsbrasil' : '#/intensivos/' + pv.p; }
function intBanca(pv) { return pv.banca ? ' · banca ' + esc(pv.banca) : ''; }
function intNome(pv) { return pv.geral ? 'Curso TRTs Brasil' : `Curso ${pv.nome} pós-edital`; }
function intNomeHtml(pv, cls) { return pv.geral ? `Curso <span class="${cls}">TRTs Brasil</span>` : `Curso <span class="${cls}">${pv.nome}</span> pós-edital`; }
function intLiberado(a) { return !!a[1] && Date.now() >= Date.parse((a[2] || '2000-01-01') + 'T' + (a[3] || '00:00') + ':00-03:00'); }
function intMat(p, cg, k, cor) {   // [nome, cor] da matéria; o nome pode ser próprio do curso e do cargo (dados/intensivos.js, nomes)
  const D = intDados(); const m = D.mats[k] || [k, cor]; return [(((D.nomes || {})[p] || {})[cg] || {})[k] || m[0], m[1]];
}
function intMats(p, cg) { return ((intDados().cursos[p] || {})[cg] || []).map(x => x[0]); }
function intSoAdmin(p, cg, s) {   // lista em conferência: só o administrador vê (dados/intensivos.js, soAdmin)
  const l = (((intDados().soAdmin || {})[p] || {})[cg] || {})[s]; return l && ehAdmin() ? l : null;
}
/* aula em atualização (23/12/2026): código na lista "atualizando" de dados/intensivos.js. A aula fica na lista, com o mesmo número e o mesmo
   progresso, mas sem vídeo e com este aviso, em todos os cursos e no cronograma. Para desfazer: tirar o código daquela lista. */
const AVISO_ATU = '<b>Aula em atualização.</b> Esta aula está sendo regravada. Ela volta assim que a nova versão estiver pronta. Enquanto isso, siga para a próxima.';
const ATU_LIBERADA = true;   // false = só a conta de administrador vê o aviso (alunos e visitantes continuam com o vídeo); true = todos veem
const intAtualizando = cod => (ATU_LIBERADA || ehAdmin()) && (intDados().atualizando || []).includes(cod);
/* quadro de atualização ou correção (23/12/2026): a aula continua no ar, com o vídeo; o quadro fica sempre visível logo abaixo.
   Textos em "quadros" de dados/intensivos.js, pelo código da aula. Aula ainda sem vídeo: só o administrador vê o quadro, mesmo depois de liberado. */
const QUADRO_LIBERADO = true;   // false = só a conta de administrador vê os quadros; true = todos veem
function quadroAula(cod, lib) {
  const q = (intDados().quadros || {})[cod]; if (!q || !(ehAdmin() || (QUADRO_LIBERADO && lib))) return '';
  return `<div class="quadro-aula" role="note"><b>${esc(q[0])}</b>${q.slice(1).map(x => `<p>${esc(x)}</p>`).join('')}</div>`;
}
function intItens(p, cg, s) {
  const D = intDados(); let lin = ((D.cursos[p] || {})[cg] || []).find(x => x[0] === s); if (!lin) return [];
  const conf = intSoAdmin(p, cg, s); if (conf) lin = [s, ...conf];
  return lin.slice(1).map((c, i) => {
    const comp = c.endsWith('*'); const cod = comp ? c.slice(0, -1) : c; const a = D.aulas[cod] || [cod];
    return { cod, tema: i + 1, titulo: a[0], id: a[1] || '', data: a[2] || '', hora: a[3] || '', dur: a[4] || '', comp, atu: intAtualizando(cod), lib: !intAtualizando(cod) && intLiberado(a) };
  });
}
/* "Treinar N questões" nas aulas dos cursos TRTs Brasil e pós-edital (30/12/2026, pedido do José): só as questões ligadas àquela aula
   em AULAS_Q (dados/aulas.js), também as de outra matéria. Aula sem questão ligada: sem botão. */
function questoesDoCod(cod) {
  if (!questoesDoCod.m) { questoesDoCod.m = {}; for (const q of B.questoes) for (const c of AULAS_Q[q.id] || []) (questoesDoCod.m[c] = questoesDoCod.m[c] || []).push(q.id); }
  return questoesDoCod.m[cod] || [];
}
function botaoTreinarCurso(a) {
  const n = a.lib ? questoesDoCod(a.cod).length : 0;
  return n ? `<button type="button" class="btn btn-peq" data-acao="aula-treinar" data-aid="${a.id}">✏️ Treinar ${n} quest${n === 1 ? 'ão' : 'ões'}</button>` : '';
}
function intTodos(p, cg) {   // sem repetir a mesma aula (ex.: DHUM-A017 está em duas matérias)
  const vistos = new Set(); return intMats(p, cg).flatMap(s => intItens(p, cg, s)).filter(a => !vistos.has(a.cod) && vistos.add(a.cod));
}
function intCargoSalvo(pv) { try { const v = localStorage.getItem(pv && pv.geral ? 'cdc_br_cargo' : 'cdc_int_cargo'); return v === 'a' || v === 't' ? v : ''; } catch (e) { return ''; } }
function intEmProducao() { return INTENSIVOS.every(pv => !intTodos(pv.p, 'a').concat(intTodos(pv.p, 't')).some(a => a.lib)); }
function cartaoIntensivo(pv) {
  const ta = intTodos(pv.p, 'a'), tt = intTodos(pv.p, 't');
  if (!ta.length && !tt.length) return `<div class="cartao faixa-reta reta-prova reta-embreve" style="--cor-prova:${pv.cor}">
      <span class="reta-prova-sigla">${esc(pv.nome)}</span>
      <span class="faixa-reta-txt"><b>${intNome(pv)} <span class="data-prova">Prova: ${pv.data}</span> ${seloFaltam(pv)}</b><span class="reta-prova-reg">${esc(pv.reg)}${intBanca(pv)}</span><small>${esc(pv.info)} O curso está em produção.</small></span>
      <span class="selo-embreve">Em produção</span></div>`;
    return `<a class="cartao faixa-reta reta-prova" style="--cor-prova:${pv.cor}" href="${intBase(pv)}">
      <span class="reta-prova-sigla">${esc(pv.nome)}</span>
      <span class="faixa-reta-txt"><b>${intNome(pv)} <span class="data-prova">Prova: ${pv.data}</span> ${seloFaltam(pv)}</b><span class="reta-prova-reg">${esc(pv.reg)}${intBanca(pv)}</span><small>Analista e Técnico · todo o conteúdo do edital, matéria por matéria · as aulas entram no canal aos poucos</small></span>
      <span class="btn btn-peq btn-ouro">Abrir ▶</span></a>`;
}
function telaTrtsBrasil(c, partes) { return telaCursoCargo(c, TRTS_BRASIL, ...(partes || [])); }
/* endereço de uma aula: #/intensivos/23/a/DTRAB/A072 (23/12/2026). Estes endereços estão nos botões e nos QR das apostilas (PDF): NÃO PODEM MUDAR.
   Aula aproveitada de outra matéria: vale o código curto (.../GPES/A017), o completo (.../NLEG/DHUM-A042) ou a matéria de origem (.../DHUM/A042).
   Devolve { s: matéria da lista em que a aula está, cod } ou null (código que não existe: abre a lista normal). */
function acharAula(p, cg, s, codigo) {
  const x = (String(codigo || '').toUpperCase().match(/^[A-Z0-9-]+/) || [''])[0]; if (!x || !INT_CARGO_NOME[cg]) return null;
  s = String(s || '').toUpperCase();
  const mats = intMats(p, cg), cods = m => intItens(p, cg, m).map(a => a.cod);
  const aqui = mats.includes(s) ? cods(s) : [];
  const na = cod => { const m = [s, ...mats].find(k => mats.includes(k) && cods(k).includes(cod)); return m ? { s: m, cod } : null; };
  if (x.includes('-')) return na(x);
  if (aqui.includes(s + '-' + x)) return { s, cod: s + '-' + x };
  const curto = aqui.find(cod => cod.endsWith('-' + x)); if (curto) return { s, cod: curto };
  return na(s + '-' + x);
}
function aulaDoEndereco(h) {
  const [rota, a, b, d, e] = String(h || '').replace(/^#\/?/, '').split('/');
  const [p, cg, s, cod] = rota === 'intensivos' ? [a, b, d, e] : rota === 'trtsbrasil' ? [TRTS_BRASIL.p, a, b, d] : [];
  const r = cod ? acharAula(p, cg, s, cod) : null; return r && intItens(p, cg, r.s).find(x => x.cod === r.cod) || null;
}
/* leva a tela até a aula do endereço e deixa a aula em destaque */
function irParaAula(c, cod) {
  const el = c.querySelector(`.aula-item[data-cod="${cod}"]`); if (!el) return;
  el.classList.add('aula-alvo');
  const rolar = () => { if (el.isConnected) el.scrollIntoView({ block: 'center', behavior: 'instant' }); };
  rolar();
  const y = window.scrollY;   // quando as letras terminam de carregar, a página muda de altura: acerta de novo, se a pessoa não mexeu
  document.fonts?.ready.then(() => { if (Math.abs(window.scrollY - y) < 5) rolar(); });
}
function telaIntensivos(c, partes) {
  const [p, cg, s, cod] = partes || [];
  const pv = intProva(p);
  if (!pv) {   // escolher o tribunal
    c.innerHTML = `${faixaDemo()}
      <div class="cabecalho-pagina"><div><h1>Cursos <span class="marca">pós-edital</span></h1>
        <p>Cursos completos para concursos com edital publicado: todo o conteúdo do edital, de forma enxuta e direta ao ponto, sem enrolação.</p></div>
        <span class="dica">escolha a sua prova :)</span></div>
      ${INTENSIVOS.map(cartaoIntensivo).join('')}
      <p class="texto2 pequeno">O seu edital ainda não saiu? Se for de TRT, prepare-se antes do edital sair com o <a href="#/trtsbrasil">Curso TRTs Brasil</a>.</p>
      ${rodape()}`;
    return topo();
  }
  return telaCursoCargo(c, pv, cg, s, cod);
}
function telaCursoCargo(c, pv, cg, s, cod) {
  const base = intBase(pv);
  if (!intMats(pv.p, 'a').length && !intMats(pv.p, 't').length) { location.hash = pv.geral ? '#/questoes' : '#/intensivos'; return; }
  if (cg && !INT_CARGO_NOME[cg]) { location.hash = base; return; }
  const alvo = cod ? acharAula(pv.p, cg, s, cod) : null;
  if (alvo) { telaIntensivoMateria(c, pv, cg, alvo.s); return irParaAula(c, alvo.cod); }
  if (cg && s && intMats(pv.p, cg).includes(s)) return telaIntensivoMateria(c, pv, cg, s);
  if (cg) { try { localStorage.setItem(pv.geral ? 'cdc_br_cargo' : 'cdc_int_cargo', cg); } catch (e) { } }
  const salvo = cg || intCargoSalvo(pv);
  const botao = x => `<a class="cargo-reta ${cg === x ? 'on' : ''}" href="${base}/${x}">
      <span class="cargo-reta-ic">${x === 'a' ? '⚖️' : '📋'}</span>
      <span><b>${x === 'a' ? 'Analista' : 'Técnico'}</b><small>${INT_CARGO_NOME[x]} · ${num(intTodos(pv.p, x).length)} aulas</small></span>
      ${!cg && salvo === x ? '<em>sua última escolha</em>' : ''}</a>`;
  const mats = cg ? intMats(pv.p, cg) : []; const vistas = assistidas();
  const texto = pv.geral
    ? `O que costuma cair nos editais dos TRTs para o seu cargo, matéria por matéria, para você se preparar antes de o seu edital sair. Quando o edital sair, confira o que ele pede. O Regimento Interno e o Código de Ética de cada tribunal não entram aqui. As aulas entram no canal aos poucos: as que já estão no ar aparecem com o botão “Assistir”; as outras aparecem como “Em produção”.`
    : `Todo o conteúdo do edital do ${pv.nome} para o seu cargo, matéria por matéria. As aulas entram no canal aos poucos: as que já estão no ar aparecem com o botão “Assistir”; as outras aparecem como “Em produção”. As aulas marcadas como <span class="selo-comp">complemento</span> são um reforço: o assunto não aparece com esse nome no edital, mas ajuda a entender uma matéria que cai na prova.`;
  c.innerHTML = `${faixaDemo()}
    ${pv.geral ? '' : `<p class="voltar-aulas"><a href="#/intensivos">← Todos os cursos pós-edital</a></p>`}
    <div class="cabecalho-pagina cab-prova" style="--cor-prova:${pv.cor}"><div><h1>${intNomeHtml(pv, 'marca-prova')}</h1>
      <p>${pv.geral ? 'Prepare-se antes do edital sair' : `${pv.reg}${intBanca(pv)} · <b class="data-prova">Prova: ${pv.data}</b> ${seloFaltam(pv)}`}</p></div>
      </div>
    <section class="cartao escolha-cargo" style="--cor-prova:${pv.cor}">
      <h3>${cg ? 'Seu cargo' : 'Escolha o seu cargo'}</h3>
      <div class="cargos-reta">${botao('a')}${botao('t')}</div>
      <p class="texto2 pequeno" style="margin:0">${texto}</p>
    </section>
    ${cg ? `<div class="grade-aulas">${mats.map(k => {
      const l = intItens(pv.p, cg, k); const vis = l.filter(a => a.id && vistas[a.id]).length; const [nome, cor] = intMat(pv.p, cg, k, pv.cor);
      return `<a class="cartao cartao-mat-aulas cartao-reta" style="--cor-reta:${cor}" href="${base}/${cg}/${k}">
        <span class="qtd-aulas">${l.length} aula${l.length === 1 ? '' : 's'}</span>
        <h3>${esc(nome)}</h3>
        ${barraProg(vis, l.length)}
        <span class="btn btn-peq btn-ouro">${vis && vis < l.length ? 'Continuar ▶' : 'Ver aulas ▶'}</span>
      </a>`;
    }).join('')}</div>` : ''}
    ${rodape()}`;
  topo();
}
/* Curso de Discursiva (21/12/2026): dois cursos na mesma aba. Rotas: #/aulas/discursiva (escolher) · /caso · /redacao
   Usam as mesmas aulas do Curso TRTs Brasil (DISCR e DISCE, dados/intensivos.js). Em 22/12/2026, o curso antigo de Estudo de Caso (21 casos,
   dados/discursiva.js) saiu do site a pedido do José e ficou só no YouTube; o arquivo continua só para o painel mostrar os títulos do histórico: marcar assistida num lugar vale nos dois. */
function telaDiscursiva(c, sub) {
  if (sub === 'caso') return telaIntensivoMateria(c, TRTS_BRASIL, 'a', 'DISCE', true);
  if (sub === 'redacao') return telaIntensivoMateria(c, TRTS_BRASIL, 't', 'DISCR', true);
  const vistas = assistidas();
  const cartao = (href, ic, nome, txt, l) => { const f = l.filter(a => a.id && vistas[a.id]).length;
    return `<a class="cartao corr-tipo" href="${href}"><span class="corr-ic">${ic}</span><span><b>${nome}</b><small>${txt}</small><small>${f} de ${l.length} assistidas</small></span><span class="btn btn-peq btn-ouro">Abrir ▶</span></a>`; };
  c.innerHTML = `${faixaDemo()}
    <div class="cabecalho-pagina"><div><h1>Curso de <span class="marca">Discursiva</span></h1>
      <p>Dois cursos, um para cada tipo de prova. Confira no edital do seu concurso qual é a do seu cargo.</p></div></div>
    <div class="corr-tipos">
      ${cartao('#/aulas/discursiva/redacao', '📝', 'Redação', 'Regras da prova, técnica e 15 redações resolvidas passo a passo.', intItens('br', 't', 'DISCR'))}
      ${cartao('#/aulas/discursiva/caso', '⚖️', 'Estudo de caso', 'Técnica de resposta e 27 casos da área jurídica resolvidos passo a passo.', intItens('br', 'a', 'DISCE'))}
    </div>
    <p class="texto2 pequeno">Já escreveu o seu texto? Use o <a href="#/corrigir">Corrija sua discursiva</a>.</p>
    ${rodape()}`;
  topo();
}
/* Discursiva dentro da Reta Final (22/12/2026): Redação (Técnico) e Estudo de Caso (Analista), com as mesmas aulas do acervo.
   Lista em dados/intensivos.js, cursos.reta. Rota: #/aulas/reta/8/t/DISCR · #/aulas/reta/8/a/DISCE */
const RETA_DISC = { a: 'DISCE', t: 'DISCR' };
function cartaoRetaDisc(pv, cg, vistas) {
  const k = RETA_DISC[cg]; const l = intItens('reta', cg, k); if (!l.length) return '';
  const vis = l.filter(a => a.id && vistas[a.id]).length;
  return `<h3 class="reta-disc-tit">✍️ Discursiva</h3>
    <div class="grade-aulas"><a class="cartao cartao-mat-aulas cartao-reta" style="--cor-reta:${intDados().mats[k][1]}" href="#/aulas/reta/${pv.p}/${cg}/${k}">
      <span class="qtd-aulas">${l.length} aulas</span>
      <h3>${k === 'DISCR' ? 'Redação' : 'Estudo de Caso'}</h3>
      <p class="sub-aulas">curso completo, das regras da prova ${k === 'DISCR' ? 'às redações resolvidas' : 'aos casos resolvidos'}</p>
      ${barraProg(vis, l.length)}
      <span class="btn btn-peq btn-ouro">${vis && vis < l.length ? 'Continuar ▶' : 'Ver aulas ▶'}</span>
    </a></div>`;
}
function telaIntensivoMateria(c, pv, cg, k, disc, reta) {   // reta = prova da Reta Final de onde a tela foi aberta
  const [nome, cor] = intMat(pv.p, cg, k, pv.cor); const l = intItens(pv.p, cg, k); const vistas = assistidas();
  const f = l.filter(a => a.id && vistas[a.id]).length; const prox = l.find(a => a.lib && !vistas[a.id]);
  c.innerHTML = `${faixaDemo()}
    ${reta ? `<p class="voltar-aulas"><a href="#/aulas/reta/${reta.p}/${cg}">← Reta Final ${reta.nome} · ${cg === 'a' ? 'Analista' : 'Técnico'}</a></p>
    <div class="faixa-prova-topo" style="--cor-prova:${reta.cor}"><b>Reta Final ${reta.nome}</b><span>Prova: ${reta.data}</span>${seloFaltam(reta)}</div>`
    : disc ? '<p class="voltar-aulas"><a href="#/aulas/discursiva">← Curso de Discursiva</a></p>' : `<p class="voltar-aulas"><a href="${intBase(pv)}/${cg}">← ${intNome(pv)} · ${cg === 'a' ? 'Analista' : 'Técnico'}</a></p>
    <div class="faixa-prova-topo" style="--cor-prova:${pv.cor}"><b>${intNome(pv)}</b>${pv.geral ? '<span>Prepare-se antes do edital sair</span>' : `<span>Prova: ${pv.data}</span>${seloFaltam(pv)}`}</div>`}
    <div class="cabecalho-pagina"><div><h1>${disc ? (reta ? 'Discursiva: ' : 'Curso de Discursiva: ') + (k === 'DISCR' ? 'Redação' : 'Estudo de Caso') : esc(nome)}</h1>
      <p>${disc ? (k === 'DISCR' ? 'Das regras da prova à redação pronta' : 'Das regras da prova à resposta pronta') : INT_CARGO_NOME[cg]} · ${l.length} aula${l.length === 1 ? '' : 's'}</p></div>
</div>
    ${canalZapHTML(true)}
    ${intSoAdmin(pv.p, cg, k) ? '<p class="aviso-demo">👁️ Em conferência: só você, administrador, vê esta lista. Os alunos continuam vendo a lista anterior.</p>' : ''}
    <section class="cartao" style="margin-bottom:16px">${barraProg(f, l.length)}</section>
    ${continuarHTML(l, vistas, a => 'aula ' + a.tema)}
    <div class="lista-aulas lista-reta" data-int="${esc(pv.p + '|' + cg + '|' + k)}" style="--cor-reta:${cor}">${l.map(a => {
      const v = !!(a.id && vistas[a.id]); const treinar = botaoTreinarCurso(a);
      return `<article class="aula-item ${v ? 'vista' : ''} ${a.lib ? '' : a.atu ? 'em-atualizacao' : 'em-breve'}${treinar ? ' com-treino' : ''}" data-aid="${a.lib ? a.id : 'x' + a.cod}" data-cod="${esc(a.cod)}">
        <div class="aula-cab">
          <span class="aula-num">${String(a.tema).padStart(2, '0')}</span>
          <div class="aula-info"><b>${esc(a.titulo)}</b>${a.lib && a.dur || a.comp ? `<small>${a.lib && a.dur ? `<span class="aula-dur">⏱ ${esc(a.dur)}</span>` : ''}${a.comp ? '<span class="selo-comp">complemento</span>' : ''}</small>` : ''}</div>
          ${a.lib ? `<button type="button" class="aula-check ${v ? 'on' : ''}" data-acao="aula-assistida" data-aid="${a.id}" title="${v ? 'Desmarcar' : 'Marcar como assistida'}" aria-pressed="${v}">✓<span>${v ? 'Assistida' : 'Marcar assistida'}</span></button>`
            : a.atu ? (v ? '<span class="aula-check on so-ver">✓<span>Assistida</span></span>' : '<span class="selo-breve selo-atu">🔄 Em atualização</span>')
            : `<span class="selo-breve selo-producao-aula">🛠️ Em produção</span>`}
        </div>${a.atu ? `<p class="aviso-atu">${AVISO_ATU}</p>` : ''}
        ${a.lib ? `<div class="aula-botoes"><button type="button" class="btn btn-peq btn-ouro" data-acao="aula-ver" data-aid="${a.id}">▶ Assistir</button>${treinar}</div>` : ''}
        <div class="aula-player" hidden></div>${quadroAula(a.cod, a.lib)}
      </article>`;
    }).join('')}</div>
    ${rodape()}`;
  topo();
}
/* dias que faltam até a prova (pelo dia de Brasília) */
function diasAteProva(iso) {
  const hoje = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
  return Math.round((Date.parse(iso) - Date.parse(hoje)) / 864e5);
}
function seloFaltam(pv) {
  const d = diasAteProva(pv.iso);
  if (d < 0) return '<span class="faltam-prova passou">prova realizada</span>';
  return `<span class="faltam-prova">${d === 0 ? 'a prova é hoje!' : d === 1 ? 'falta 1 dia' : `faltam ${d} dias`}</span>`;
}
const RETA_CARGO_NOME = { a: 'Analista Judiciário – Área Judiciária', t: 'Técnico Judiciário' };
function retaProva(p) { return RETA_PROVAS.find(x => x.p === p) || null; }
function retaMatsDe(p, cg) { return retaMats().filter(mt => mt.provas.includes(p) && (!cg || mt.cargos.includes(cg))); }
function retaCargoSalvo() { try { const v = localStorage.getItem('cdc_reta_cargo'); return v === 'a' || v === 't' ? v : ''; } catch (e) { return ''; } }
function cartaoRetaProva(pv) {
  if (pv.emBreve) return `<div class="cartao faixa-reta reta-prova reta-embreve" style="--cor-prova:${pv.cor}">
      <span class="reta-prova-sigla">${esc(pv.nome)}</span>
      <span class="faixa-reta-txt"><b>Reta Final ${pv.nome} <span class="data-prova">Prova: ${pv.data}</span> ${seloFaltam(pv)}</b><span class="reta-prova-reg">${esc(pv.reg)} · banca FCC</span><small>${esc(pv.emBreve)}</small></span>
      <span class="selo-embreve">Em breve</span></div>`;
  const l = retaMatsDe(pv.p).flatMap(mt => retaItens(mt.k)); const lb = l.filter(a => a.lib).length;
  return `<a class="cartao faixa-reta reta-prova" style="--cor-prova:${pv.cor}" href="#/aulas/reta/${pv.p}">
      <span class="reta-prova-sigla">${esc(pv.nome)}</span>
      <span class="faixa-reta-txt"><b>Reta Final ${pv.nome} <span class="data-prova">Prova: ${pv.data}</span> ${seloFaltam(pv)}</b><span class="reta-prova-reg">${esc(pv.reg)} · banca FCC</span><small>Analista e Técnico · ${num(l.length)} vídeos curtos, um por tema, com questão comentada · ${lb ? `${num(lb)} já liberado${lb === 1 ? '' : 's'}` : 'os primeiros saem em breve'}</small></span>
      <span class="btn btn-peq btn-ouro">Abrir ▶</span></a>`;
}
function telaReta(c, partes) {
  const [p, cg, k] = partes;
  // links antigos (#/aulas/reta/DT) continuam abrindo a matéria
  if (p && !retaProva(p) && retaMats().some(x => x.k === p)) return telaRetaMateria(c, p);
  const pv = retaProva(p);
  if (pv && pv.emBreve) { location.hash = '#/aulas/reta'; return; }
  if (!pv) {   // escolher a prova
    c.innerHTML = `${faixaDemo()}
      <div class="cabecalho-pagina"><div><h1>Reta <span class="marca">Final</span></h1>
        <p>Um curso de Reta Final para cada prova, cada um com a sua cor. Vídeos curtos, de 3 a 5 minutos, um por tema, com uma questão comentada (da FCC ou inédita no padrão FCC) e, no quadro, tudo o que pode cair.</p></div>
        <span class="dica">escolha a sua prova :)</span></div>
      ${revisoesHTML()}
      ${RETA_PROVAS.map(cartaoRetaProva).join('')}
      ${rodape()}`;
    return topo();
  }
  if (cg && !RETA_CARGO_NOME[cg]) { location.hash = '#/aulas/reta/' + pv.p; return; }
  if (cg && k && k === RETA_DISC[cg] && !pv.emBreve) return telaIntensivoMateria(c, { p: 'reta' }, cg, k, true, pv);
  if (cg && k && retaMatsDe(pv.p, cg).some(x => x.k === k)) return telaRetaMateria(c, k, pv.p, cg);
  if (cg) { try { localStorage.setItem('cdc_reta_cargo', cg); } catch (e) { } }
  const salvo = cg || retaCargoSalvo();
  const botao = x => `<a class="cargo-reta ${cg === x ? 'on' : ''}" href="#/aulas/reta/${pv.p}/${x}">
      <span class="cargo-reta-ic">${x === 'a' ? '⚖️' : '📋'}</span>
      <span><b>${x === 'a' ? 'Analista' : 'Técnico'}</b><small>${RETA_CARGO_NOME[x]}</small></span>
      ${!cg && salvo === x ? '<em>sua última escolha</em>' : ''}</a>`;
  const mats = cg ? retaMatsDe(pv.p, cg) : [];
  const todos = mats.flatMap(mt => retaItens(mt.k)); const lib = todos.filter(a => a.lib).length; const vistas = assistidas();
  c.innerHTML = `${faixaDemo()}
    <p class="voltar-aulas"><a href="#/aulas/reta">← Todas as Retas Finais</a></p>
    <div class="cabecalho-pagina cab-prova" style="--cor-prova:${pv.cor}"><div><h1>Reta Final <span class="marca-prova">${pv.nome}</span></h1>
      <p>${pv.reg} · banca FCC · <b class="data-prova">Prova: ${pv.data}</b> ${seloFaltam(pv)}</p></div>
      ${cg ? `<span class="dica">${num(lib)} de ${num(todos.length)} já liberados</span>` : ''}</div>
    <section class="cartao escolha-cargo" style="--cor-prova:${pv.cor}">
      <h3>${cg ? 'Seu cargo' : 'Escolha o seu cargo'}</h3>
      <div class="cargos-reta">${botao('a')}${botao('t')}</div>
      <p class="texto2 pequeno" style="margin:0">${cg ? 'Aparecem só as matérias da Reta Final do seu cargo nesta prova.' : 'Ao escolher, aparecem só as matérias da Reta Final do seu cargo nesta prova.'} Os vídeos novos entram no canal um pouco por dia; os que ainda não saíram aparecem com o aviso “Em breve” e o dia previsto.</p>
    </section>
    ${cg ? `<div class="grade-aulas">${mats.map(mt => {
      const l = retaItens(mt.k); const lb = l.filter(a => a.lib).length; const vis = l.filter(a => a.id && vistas[a.id]).length;
      return `<a class="cartao cartao-mat-aulas cartao-reta" style="--cor-reta:${mt.cor}" href="#/aulas/reta/${pv.p}/${cg}/${mt.k}">
        <span class="qtd-aulas">${l.length} tema${l.length === 1 ? '' : 's'}</span>
        <h3>${esc(mt.nome)}</h3>
        <p class="sub-aulas">${lb === l.length ? 'todos liberados' : lb ? `${lb} liberado${lb === 1 ? '' : 's'}, ${l.length - lb} em breve` : 'em breve'}</p>
        ${barraProg(vis, l.length)}
        <span class="btn btn-peq btn-ouro">${vis && vis < l.length ? 'Continuar ▶' : 'Ver temas ▶'}</span>
      </a>`;
    }).join('')}</div>${cartaoRetaDisc(pv, cg, vistas)}` : ''}
    ${rodape()}`;
  topo();
}
function telaRetaMateria(c, k, p, cg) {
  const mt = cursoPor(k); const l = retaItens(k); const vistas = assistidas(); const disc = k === 'DISC';
  const f = l.filter(a => a.id && vistas[a.id]).length;
  const prox = l.find(a => a.lib && !vistas[a.id]);
  c.innerHTML = `${faixaDemo()}
    ${disc ? '<p class="voltar-aulas"><a href="#/aulas/discursiva">← Curso de Discursiva</a></p>' : `<p class="voltar-aulas">${p && cg ? `<a href="#/aulas/reta/${p}/${cg}">← Reta Final ${retaProva(p).nome} · ${cg === 'a' ? 'Analista' : 'Técnico'}</a>` : '<a href="#/aulas/reta">← Reta Final</a>'}</p>`}
    ${!disc && p ? `<div class="faixa-prova-topo" style="--cor-prova:${retaProva(p).cor}"><b>Reta Final ${retaProva(p).nome}</b><span>Prova: ${retaProva(p).data}</span>${seloFaltam(retaProva(p))}</div>` : ''}
    <div class="cabecalho-pagina"><div><h1>${esc(mt.nome)}</h1>
      <p>${disc ? `Para Analista Judiciário – Área Judiciária em TRT com banca FCC. Em cada aula, um estudo de caso resolvido do enunciado à resposta final, com o método de 5 passos. ${l.length - 1} aulas e a apresentação.`
        : `Reta Final${p ? ' ' + retaProva(p).nome + ' · Prova: ' + retaProva(p).data : ''} · ${p && cg ? (cg === 'a' ? 'Analista' : 'Técnico') : esc(retaCargos(mt))} · ${l.length} tema${l.length === 1 ? '' : 's'} na sequência do canal.`}</p></div>
</div>
    ${canalZapHTML(true)}
    <section class="cartao" style="margin-bottom:16px">${barraProg(f, l.length)}</section>
    ${continuarHTML(l, vistas, a => a.tema ? (disc ? 'aula ' : 'tema ') + a.tema : 'apresentação')}
    <div class="lista-aulas lista-reta" data-reta="${esc(k)}" style="--cor-reta:${mt.cor}">${l.map(a => {
      const nq = retaQuestoes(a).length; const v = !!(a.id && vistas[a.id]);
      const assunto = a.m ? TOP[a.m + ':' + a.tp] : '';
      const quando = a.lib ? '' : (a.id && a.data ? `Em breve · ${retaDia(a.data)}${a.hora ? ' às ' + Number(a.hora.slice(0, 2)) + 'h' : ''}` : 'Em breve');
      return `<article class="aula-item ${v ? 'vista' : ''} ${a.lib ? '' : 'em-breve'}" data-aid="${a.id || 'x' + a.tema}">
        <div class="aula-cab">
          <span class="aula-num">${a.tema ? String(a.tema).padStart(2, '0') : '▶'}</span>
          <div class="aula-info"><b>${esc(a.titulo)}</b>${assunto ? `<small>${esc(assunto)}</small>` : ''}</div>
          ${a.lib ? `<button type="button" class="aula-check ${v ? 'on' : ''}" data-acao="aula-assistida" data-aid="${a.id}" title="${v ? 'Desmarcar' : 'Marcar como assistida'}" aria-pressed="${v}">✓<span>${v ? 'Assistida' : 'Marcar assistida'}</span></button>`
            : `<span class="selo-breve">🔒 ${esc(quando)}</span>`}
        </div>
        <div class="aula-botoes">
          ${a.lib ? `<button type="button" class="btn btn-peq btn-ouro" data-acao="aula-ver" data-aid="${a.id}">▶ Assistir</button>` : ''}
          ${nq ? `<button type="button" class="btn btn-peq" data-acao="aula-treinar" data-aid="${a.id || 'x' + a.tema}">✏️ Treinar ${nq} questões</button>` : ''}
        </div>
        <div class="aula-player" hidden></div>
      </article>`;
    }).join('')}</div>
    ${rodape()}`;
  topo();
}

/* ------------------------------------------------------------------ cronograma de estudo (teoria = videoaulas; questões = blocos por assunto)
   Fica na conta (sincronizarNuvem) e neste navegador, por usuário: { teoria: {cfg, itens, feitos, plano}, questoes: {...} } */
const DUR_AULA = { Uhe3jVSDLkU: 24, U1xFNxv_tpE: 25, '2i8m7A0qDlw': 23, MMiQIIQ1Ias: 19, '8Pao-8ZJV5U': 18, 'nv-i-yVGtO4': 15, PNpjJ9Dfbzc: 20, RBZI4OF7jfE: 23, _zM4HNU5JYM: 20, x1rQa672KLc: 14, vTF1KK6LmbA: 19, zVig2WOqLh4: 21, '7hROUN14LcM': 21, ktVoQaIL6YE: 18, MmARdsxjF78: 11, 'I-T42u4F1yY': 19, 'j-1U2h9JVMs': 17, XjX28HaE3ZI: 20, HqBSUbLNhJY: 15, wht4XBr2McQ: 17, w0Qlx1I9pv8: 18, '6KF1NCypUqk': 18, zAtVVSvlKhw: 17, RsnpcHgQ0rY: 25, S3paIYnL5Go: 21, '4h9C6c5qSz4': 23, ywxF7shyoAQ: 20, IV1NAZUDupw: 19, '92zzNuSHrYc': 19, z666SEo31u4: 21, nBLY5Uscpn0: 22, '-5BcmjccCBw': 23, L22REnGZXEM: 15, s6jaIjqK9rI: 22, mf3ZrmDTtso: 22, AxljGHoSxws: 21, WL5meeMnM0A: 16,
  cTxVr7aolrc: 21, oKX6_vJd90s: 21, '1lmEzTlbFec': 21, Jc5a1AaKx4o: 16, YJNjH7aIElU: 21, eujk6aLpFaM: 21, CotaXFT03vM: 20, d3YJ5rHqEck: 19, k0TIGWTsmuI: 16,
  'g-vm18ExssQ': 13, OwB5H_jA3cg: 18, tQtHnOnVh4Y: 16, clW835Nt8W8: 17, '0yoBgm90PXQ': 16, YZ6q182UVGQ: 18, cFMcXtPk4eU: 17, EWPsuQgUYmU: 17, '8lzGY6SQ-Vg': 18, 's81KWc9Vz-8': 17, tMMsjjsRAyQ: 17, pRjRSb2k6s8: 14 };
const DUR_PADRAO = 20;   // minutos, quando a duração exata não foi medida
const PROVAS = { trt8: ['TRT-8', '2027-01-17'], trt4: ['TRT-4', '2027-01-31'] };
const PESO_PROVA = { analista: { DTRAB: 10, PTRAB: 10, DCIV: 5, PCIV: 5, DADM: 5, DCONST: 5, NLEG: 3, DHUM: 2, DPCD: 2 }, tecnico: { DTRAB: 10, PTRAB: 10, ADMPUB: 10, DCONST: 5, DADM: 5, NLEG: 3, DHUM: 2, DPCD: 2 } };
const DIAS_SEM = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const DIAS_CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
function chaveCrono() { return 'cdc_crono_' + (S.user?.uid || 'x'); }
function lerCrono() {
  if (!S.crono) { try { S.crono = JSON.parse(localStorage.getItem(chaveCrono()) || '{}') || {}; } catch (e) { S.crono = {}; } }
  return migrarCrono(S.crono);
}
/* 20/12/2026: um cronograma por curso E por cargo (chave "r8-t", "ibr-a"...). Os criados antes (chave "r8") passam para a chave do cargo deles. */
function migrarCrono(o) {
  for (const k of Object.keys(o || {})) {
    const x = o[k]; if (!x || !x.cfg || k.includes('-') || k === 'teoria' || k === 'questoes' || k.startsWith('_')) continue;
    const novo = k + '-' + (x.cfg.cargo === 't' ? 't' : 'a'); if (!o[novo]) o[novo] = x; delete o[k];
  }
  /* 22/12/2026: no Técnico do TRT-23, ADMPUB virou GPES + ADMPUB. O cronograma criado antes, com ADMPUB marcada, ganha GPES (senão perderia 6 aulas). */
  const c = o?.['i23-t']?.cfg;
  if (c && c.nomesMats && !c.nomesMats.GPES) {
    if ((c.mats || []).includes('ADMPUB')) c.mats.push('GPES');
    c.nomesMats.GPES = 'Gestão de Pessoas'; c.nomesMats.ADMPUB = 'Administração Pública';
  }
  delete o._ult; return o;
}
const slotCrono = cfg => cfg.curso + '-' + cfg.cargo;
function gravarCrono() { try { localStorage.setItem(chaveCrono(), JSON.stringify(S.crono || {})); } catch (e) { } nuvemMudou('cronograma'); }

/* ---------------------------------------------------------------- cronograma e aulas na conta
   Ficam na conta (users/{uid}/dados/cronograma e /assistidas) e também neste navegador, como cópia.
   Vale a versão mais recente (campo em). Na primeira vez, o que está só no aparelho sobe para a conta. */
const NUVEM = {
  cronograma: { chave: () => chaveCrono(), ler: () => lerCrono(), por: v => { S.crono = migrarCrono(v); } },
  assistidas: { chave: () => chaveAssistidas(), ler: () => assistidas(), por: v => { S.assistidas = v; } },
  simulado: { chave: () => chaveSim(), ler: () => lerSimLocal() || {}, por: v => { S.sim = vazio(v) ? null : v; } }
};
function emLocal(id) { try { return +localStorage.getItem(NUVEM[id].chave() + '_em') || 0; } catch (e) { return 0; } }
function marcarEmLocal(id, em) { try { localStorage.setItem(NUVEM[id].chave() + '_em', String(em)); } catch (e) { } }
function vazio(o) { return !o || !Object.keys(o).length; }
function nuvemMudou(id) {
  marcarEmLocal(id, Date.now());
  S.nuvemPend = S.nuvemPend || {}; S.nuvemPend[id] = true;
  clearTimeout(S.nuvemTimer); S.nuvemTimer = setTimeout(enviarNuvem, 1200);
}
async function enviarNuvem() {
  if (!S.user || !S.backend?.salvarDado) return;
  const ids = Object.keys(S.nuvemPend || {}); S.nuvemPend = {};
  for (const id of ids) {
    try { await S.backend.salvarDado(id, JSON.stringify(NUVEM[id].ler() || {}), emLocal(id)); }
    catch (e) {
      console.warn('nuvem', id, e); S.nuvemPend[id] = true;
      if (!S.nuvemAvisou) { S.nuvemAvisou = true; toast('Não foi possível salvar na sua conta agora. Ficou salvo neste aparelho e será enviado quando a conexão voltar.', 'erro'); }
    }
  }
}
async function sincronizarNuvem() {
  if (!S.backend?.lerDado || !S.user) return;
  const uid = S.user.uid; let mudou = false;
  for (const id of Object.keys(NUVEM)) {
    try {
      const nv = await S.backend.lerDado(id);
      if (S.user?.uid !== uid) return;
      const loc = NUVEM[id].ler(), emL = emLocal(id);
      if (nv && nv.em > emL) {
        const val = JSON.parse(nv.v || '{}') || {};
        NUVEM[id].por(val);
        try { if (vazio(val)) localStorage.removeItem(NUVEM[id].chave()); else localStorage.setItem(NUVEM[id].chave(), nv.v); } catch (e) { }
        marcarEmLocal(id, nv.em); mudou = true;
      } else if (!vazio(loc) && (!nv || emL > nv.em)) {
        const em = emL || Date.now(); marcarEmLocal(id, em);
        await S.backend.salvarDado(id, JSON.stringify(loc), em);
      }
    } catch (e) { console.warn('sincronizar', id, e); }
  }
  S.nuvemPronta = true;
  if (mudou && /^#\/(cronograma|aulas|simulados)/.test(location.hash)) render();
}
window.addEventListener('online', () => { if (S.nuvemPend && Object.keys(S.nuvemPend).length) enviarNuvem(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.user) sincronizarNuvem(); else if (S.nuvemPend && Object.keys(S.nuvemPend).length) enviarNuvem(); });
const isoD = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dataDe = iso => { const [a, m, d] = iso.split('-').map(Number); return new Date(a, m - 1, d); };
const fmtDiaC = iso => { const d = dataDe(iso); return `${DIAS_CURTO[d.getDay()]}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)}`; };
const fmtMin = m => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h ? `${h}h${r ? pad(r) : ''}` : `${r} min`; };
const somaHora = (hhmm, min) => { const [h, m] = hhmm.split(':').map(Number); const t = h * 60 + m + Math.round(min); return `${pad(Math.floor(t / 60) % 24)}:${pad(t % 60)}`; };
/* ================================================================== cronograma por curso (19/12/2026)
   Pedido do José: o cronograma é montado a partir de um curso do site (Reta Final TRT-8, Reta Final TRT-4,
   Curso Intensivo TRT-23), não mais com as videoaulas soltas e as questões soltas.
   O aluno escolhe o curso, o cargo, se entram as aulas e/ou as questões (tudo começa marcado) e as matérias.
   Fica em lerCrono()["curso-cargo"] = { cfg, feitos, plano: [{data, ini, ks: [chaves das tarefas]}] } (por curso E cargo desde 20/12/2026). Os cronogramas antigos (teoria/questoes) só geram um aviso. */
function cronoCursos() {
  const l = [
    ...RETA_PROVAS.map(pv => ({ id: 'r' + pv.p, tipo: 'reta', p: pv.p, nome: 'Reta Final ' + pv.nome, curto: pv.nome, data: pv.iso, cor: pv.cor })),
    ...INTENSIVOS.filter(pv => intMats(pv.p, 'a').length || intMats(pv.p, 't').length).map(pv => ({ id: 'i' + pv.p, tipo: 'int', p: pv.p, nome: 'Curso ' + pv.nome + ' pós-edital', curto: pv.nome, data: pv.iso, cor: pv.cor }))
  ].filter(c => diasAteProva(c.data) > 0);   // a prova já passou: o curso sai do cronograma
  /* Curso TRTs Brasil (20/12/2026): não tem prova marcada; o aluno escolhe até quando quer terminar (sugestão: daqui a 90 dias) */
  if (intMats(TRTS_BRASIL.p, 'a').length || intMats(TRTS_BRASIL.p, 't').length)
    l.push({ id: 'ibr', tipo: 'int', p: TRTS_BRASIL.p, geral: true, nome: 'Curso TRTs Brasil', curto: 'TRTs Brasil', data: metaPadrao(), cor: TRTS_BRASIL.cor });
  return l;
}
function metaPadrao() { const d = dataDe(hojeISO()); d.setDate(d.getDate() + 90); return hojeISO(d); }
const ehMetaLivre = cfg => cfg?.curso === 'ibr';   // curso sem prova: a data é a meta do aluno
const txtAte = cfg => ehMetaLivre(cfg) ? 'a sua meta' : 'a prova';
function cronoCurso(id) { return cronoCursos().find(c => c.id === id) || null; }
/* matérias do curso para o cargo, na ordem do curso */
function cronoMats(cur, cg) {
  if (!cur) return [];
  if (cur.tipo === 'reta') return retaMatsDe(cur.p, cg).map(mt => ({ k: mt.k, nome: mt.nome, cor: mt.cor }));
  return intMats(cur.p, cg).map(k => { const [nome, cor] = intMat(cur.p, cg, k, cur.cor); return { k, nome, cor }; });
}
function nomeMatCrono(cfg, k) { const cur = cronoCurso(cfg.curso); return (cronoMats(cur, cfg.cargo).find(m => m.k === k) || {}).nome || cfg.nomesMats?.[k] || k; }
const durMinutos = d => { const x = /^(\d+):(\d{2})$/.exec(d || ''); return x ? +x[1] + +x[2] / 60 : 0; };
function cfgPadrao(cur, cargo) {
  const dias = {}; [1, 2, 3, 4, 5, 6].forEach(d => dias[d] = { ini: '19:00', min: 120 });
  return { curso: cur.id, nome: cur.nome, data: cur.data, cargo, aulas: true, questoes: cur.tipo === 'reta', dias, mats: cronoMats(cur, cargo).map(m => m.k), veloc: 1, minQ: 3, pausa: true };
}
/* aulas do curso que ainda estão em produção (sem vídeo): não entram no plano até saírem */
function cronoEmProducao(cfg) {
  const cur = cronoCurso(cfg.curso); if (!cur || cur.tipo !== 'int' || !cfg.aulas) return 0;
  const vistos = new Set(); let n = 0;
  for (const k of cfg.mats) for (const a of intItens(cur.p, cfg.cargo, k)) { if (vistos.has(a.cod)) continue; vistos.add(a.cod); if (!a.id) n++; }
  return n;
}
/* tarefas feitas: as marcadas neste cronograma + as aulas já assistidas em qualquer lugar do site
   (outro cronograma, página do curso), para o aluno não repetir aula. Tarefa com questões só conta quando marcada aqui. */
function feitosDe(cfg, feitos) {
  const v = assistidas(); const r = { ...(feitos || {}) };
  for (const t of Object.values(tarefasCrono(cfg)).flat()) if (t.aid && !t.nq && v[t.aid] && !r[t.k]) r[t.k] = v[t.aid];
  return r;
}
/* o plano fica guardado só com as chaves das tarefas (ocupa pouco espaço na conta); aqui ele volta completo */
function planoDe(cr) {
  if (!cr?.plano) return [];
  if (cr.plano.length && cr.plano[0].itens) return cr.plano;   // formato antigo (até 20/12/2026)
  const idx = {}; for (const t of Object.values(tarefasCrono(cr.cfg)).flat()) idx[t.k] = t;
  return cr.plano.map(d => ({ data: d.data, ini: d.ini, itens: (d.ks || []).map(k => k.startsWith('r:') ? { k, tipo: 'rev', titulo: 'Revisão dos assuntos fracos (Raio-X)', min: 30 } : idx[k]).filter(Boolean) })).filter(d => d.itens.length);
}
/* lista de tarefas, na ordem do curso. Cada tarefa = um tema (Reta Final) ou uma aula (Curso Intensivo):
   a aula e/ou as questões do tema, com o tempo somado. */
function tarefasCrono(cfg) {
  const porMat = {}; const cur = cronoCurso(cfg.curso); if (!cur) return porMat;
  const ordem = cronoMats(cur, cfg.cargo).map(m => m.k).filter(k => cfg.mats.includes(k));
  const vistos = new Set();
  for (const k of ordem) {
    const lista = [];
    if (cur.tipo === 'reta') {
      for (const a of retaItens(k)) {
        const aula = cfg.aulas && a.id; const ids = cfg.questoes ? retaQuestoes(a) : [];
        if (!aula && !ids.length) continue;
        const exata = aula ? DUR_AULA[a.id] : 0; const dur = aula ? (exata || 5) : 0;
        lista.push({ k: `${cur.id}:${k}:${a.tema}`, m: k, titulo: a.titulo, ...(aula ? { aid: a.id, dur, est: !exata, data: a.data, hora: a.hora, ...(a.data ? { desde: a.data } : {}) } : {}),
          nq: ids.length, ids, min: (aula ? Math.ceil(dur / cfg.veloc) + 2 : 0) + ids.length * cfg.minQ });
      }
    } else {
      for (const a of intItens(cur.p, cfg.cargo, k)) {
        if (vistos.has(a.cod) || !a.id || !cfg.aulas) continue; vistos.add(a.cod);
        const dm = durMinutos(a.dur); const dur = dm || 7;
        lista.push({ k: `${cur.id}:${a.cod}`, m: k, titulo: a.titulo, aid: a.id, dur, durTxt: a.dur, est: !dm, comp: a.comp, data: a.data, hora: a.hora, ...(a.data ? { desde: a.data } : {}), nq: 0, ids: [], min: Math.ceil(dur / cfg.veloc) + 2, ...(a.atu ? { atu: true } : {}) });
      }
    }
    if (lista.length) porMat[k] = lista;
  }
  return porMat;
}
/* distribui as tarefas pendentes nos dias de estudo, de hoje até a véspera da prova.
   Cada dia pega no máximo 2 matérias, sempre a que está mais atrasada em proporção, para todas terminarem juntas. */
function gerarPlano(cfg, feitos) {
  const porMat = tarefasCrono(cfg);
  const fila = {}, total = {}, feito = {};
  for (const [m, l] of Object.entries(porMat)) {
    total[m] = l.reduce((s, t) => s + t.min, 0);
    feito[m] = l.filter(t => feitos[t.k]).reduce((s, t) => s + t.min, 0);
    fila[m] = l.filter(t => !feitos[t.k]);
  }
  const plano = []; let d = dataDe(hojeISO()); const fim = dataDe(cfg.data);
  let revisaoCont = 0;
  const pendente = () => Object.values(fila).some(l => l.length);
  while (d < fim && pendente()) {
    const sem = cfg.dias[d.getDay()];
    if (sem && sem.min > 0) {
      let livre = sem.min; const itens = [];
      if (cfg.questoes && ++revisaoCont % 6 === 0 && livre >= 60) { itens.push({ k: 'r:' + isoD(d), tipo: 'rev', titulo: 'Revisão dos assuntos fracos (Raio-X)', min: 30 }); livre -= 30; }
      const hojeD = isoD(d);
      const pode = m => fila[m].length && (!fila[m][0].desde || fila[m][0].desde <= hojeD);   // aula programada só entra a partir do dia em que sai
      const ativas = () => Object.keys(fila).filter(pode).sort((x, y) => feito[x] / total[x] - feito[y] / total[y]);
      const metaPrim = ativas().length > 1 ? livre / 2 : livre;
      const usadas = [];
      while (livre > 0) {
        const cand = ativas(); if (!cand.length) break;
        let m = usadas[usadas.length - 1];
        const gasto = m ? itens.filter(i => i.m === m).reduce((x, i) => x + i.min, 0) : 0;
        if (!m || !pode(m) || (usadas.length === 1 && gasto >= metaPrim)) {
          m = cand.find(x => !usadas.includes(x)); if (!m) break; usadas.push(m);
        }
        const t = fila[m][0];
        if (t.min > livre + 10 && itens.length) break;
        fila[m].shift(); itens.push(t); livre -= t.min; feito[m] += t.min;
      }
      if (itens.length) plano.push({ data: isoD(d), ini: sem.ini, itens });
    }
    d.setDate(d.getDate() + 1);
  }
  const falta = Object.values(fila).flat();
  return { plano, falta, faltaMin: falta.reduce((s, t) => s + t.min, 0), total: Object.values(total).reduce((s, v) => s + v, 0) };
}
/* descanso de 15 min a cada 2 horas de estudo (cfg.pausa; os cronogramas antigos também ganham o descanso) */
const PAUSA_CADA = 120, PAUSA_MIN = 15;
const temPausa = cfg => cfg?.pausa !== false;
function pausasNoDia(itens, cfg) {        // índices dos itens antes dos quais entra um descanso
  const r = new Set(); if (!temPausa(cfg)) return r;
  let acum = 0;
  itens.forEach((t, i) => { if (i > 0 && acum + t.min > PAUSA_CADA + 10) { r.add(i); acum = 0; } acum += t.min; });   // nunca mais de ~2h seguidas
  return r;
}
function duracaoDia(itens, cfg) { return itens.reduce((s, t) => s + t.min, 0) + pausasNoDia(itens, cfg).size * PAUSA_MIN; }
const pausasDoTempo = (min, cfg) => temPausa(cfg) && min > PAUSA_CADA ? Math.ceil(min / PAUSA_CADA - 1) * PAUSA_MIN : 0;
function capacidade(cfg) {
  let min = 0; const d = dataDe(hojeISO()); const fim = dataDe(cfg.data);
  while (d < fim) { min += cfg.dias[d.getDay()]?.min || 0; d.setDate(d.getDate() + 1); }
  return min;
}
function cronoPassosHTML() {
  return `<div class="crono-passos"><b>Como montar o seu cronograma</b>
    <ol><li>Tudo já vem marcado: aulas, questões e todas as matérias. Desmarque o que você não quiser estudar.</li>
      <li>Confira os dias e horários. O site já preenche para caber tudo até a prova, e você pode mudar se quiser.</li>
      <li>Toque em <b>Criar meu cronograma</b>. Depois, é só marcar cada tarefa como feita.</li></ol></div>`;
}
const CARGO_CRONO = { a: 'Analista', t: 'Técnico' };
function cronoCargos(cur) { return ['a', 't'].filter(cg => cronoMats(cur, cg).length); }
function resumoSlot(cr) {   // "12 de 129 feitas"
  const todos = Object.values(tarefasCrono(cr.cfg)).flat(); const f = feitosDe(cr.cfg, cr.feitos);
  return `${num(todos.filter(t => f[t.k]).length)} de ${num(todos.length)} feitas`;
}
/* trilha: Cronograma › Curso › Cargo, cada pedaço volta para aquela tela; e o botão Voltar (um passo) */
function trilhaCrono(cur, cg) {
  const p = [`<a href="#/cronograma">Cronograma</a>`];
  if (cur) p.push(cg ? `<a href="#/cronograma/${cur.id}">${esc(cur.nome)}</a>` : `<b>${esc(cur.nome)}</b>`);
  if (cur && cg) p.push(`<b>${CARGO_CRONO[cg]}</b>`);
  const volta = cg ? '#/cronograma/' + cur.id : '#/cronograma';
  return `<div class="trilha-crono"><a class="btn btn-peq" href="${volta}">← Voltar</a><nav aria-label="Você está em">${p.join(' <span>›</span> ')}</nav></div>`;
}
async function telaCronograma(c, partes) {
  const cr = lerCrono(); const cursos = cronoCursos();
  const [id, cg, modo] = partes || [];
  const cur = cronoCurso(id);
  if (id && !cur) { location.hash = '#/cronograma'; return; }
  if (cur && cg && !cronoCargos(cur).includes(cg)) { location.hash = '#/cronograma/' + cur.id; return; }
  const antigo = cr.teoria || cr.questoes;
  let corpo;
  if (!cur) {   // 1) só os cartões dos cursos
    corpo = `<div class="cabecalho-pagina"><div><h1>Faça o seu <span class="marca">cronograma</span></h1>
      <p>Escolha um curso e o seu cargo, e o site monta o seu plano de estudo. Você pode ter um cronograma em cada curso.</p></div>
      <span class="dica">um passo por dia, até a posse :)</span></div>
    ${antigo ? `<section class="cartao crono-aviso-antigo"><b>O cronograma mudou.</b> Agora ele é montado a partir de um curso do site, com as aulas e as questões de cada tema juntas. O seu cronograma antigo de ${cr.teoria && cr.questoes ? 'teoria e de questões' : cr.teoria ? 'teoria' : 'questões'} não aparece mais: escolha um curso abaixo e crie um novo.</section>` : ''}
    ${cursos.length ? cursos.map(x => { const tem = cronoCargos(x).filter(g => cr[x.id + '-' + g]);
      return `<a class="cartao faixa-reta reta-prova crono-cartao" style="--cor-prova:${x.cor}" href="#/cronograma/${x.id}">
        <span class="reta-prova-sigla">${esc(x.curto)}</span>
        <span class="faixa-reta-txt"><b>${esc(x.nome)}</b><span class="reta-prova-reg">${x.geral ? 'Sem prova marcada · você escolhe até quando quer terminar' : `Prova: ${fmtDiaC(x.data)}/${x.data.slice(0, 4)}`}</span>
          <small>${tem.length ? tem.map(g => `Seu cronograma de ${CARGO_CRONO[g]}: ${resumoSlot(cr[x.id + '-' + g])}`).join(' · ') : 'Você ainda não tem cronograma neste curso'}</small></span>
        <span class="btn btn-peq btn-ouro">${tem.length ? 'Abrir ▶' : 'Criar ▶'}</span></a>`; }).join('')
      : '<section class="cartao"><p class="texto2" style="margin:0">Nenhum curso disponível no momento.</p></section>'}`;
  } else if (!cg) {   // 2) escolher o cargo
    corpo = `${trilhaCrono(cur)}
    <div class="cabecalho-pagina cab-prova" style="--cor-prova:${cur.cor}"><div><h1>Cronograma · <span class="marca-prova">${esc(cur.nome)}</span></h1>
      <p>${cur.geral ? 'Sem prova marcada: você escolhe até quando quer terminar.' : `Prova em ${fmtDiaC(cur.data)}/${cur.data.slice(0, 4)} ${seloFaltam({ iso: cur.data })}`}</p></div></div>
    <section class="cartao escolha-cargo" style="--cor-prova:${cur.cor}"><h3>Escolha o seu cargo</h3>
      <div class="cargos-reta">${cronoCargos(cur).map(g => { const x = cr[cur.id + '-' + g];
        return `<a class="cargo-reta" href="#/cronograma/${cur.id}/${g}"><span class="cargo-reta-ic">${g === 'a' ? '⚖️' : '📋'}</span>
          <span><b>${CARGO_CRONO[g]}</b><small>${x ? 'Seu cronograma: ' + resumoSlot(x) : 'Criar o cronograma'}</small></span></a>`; }).join('')}</div>
      <p class="texto2 pequeno" style="margin:0">Cada cargo tem o seu cronograma. A aula que você marcar como feita fica feita em todos os seus cronogramas.</p></section>`;
  } else {   // 3) o cronograma do cargo
    const slot = cur.id + '-' + cg; const atual = cr[slot];
    corpo = `${trilhaCrono(cur, cg)}
    ${!atual || modo === 'editar' ? cronoFormHTML(cur, atual?.cfg, cg) : `<div class="faixa-prova-topo" style="--cor-prova:${cur.cor}"><b>Cronograma · ${esc(cur.nome)} · ${CARGO_CRONO[cg]}</b></div>${cronoPlanoHTML(slot, atual)}`}`;
  }
  c.innerHTML = `${faixaDemo()}${corpo}${rodape()}`;
  if ($('.crono-form')) { atualizarResumoCrono(); if (!$('.crono-form').dataset.manual) autoPreencherCrono(); }
  topo();
}
function cronoMatsHTML(cur, cfg) {
  return cronoMats(cur, cfg.cargo).map(m => `<label class="chk"><input type="checkbox" value="${esc(m.k)}" ${cfg.mats.includes(m.k) ? 'checked' : ''}><span><i class="bola-mat" style="background:${m.cor}"></i>${esc(m.nome)}</span></label>`).join('');
}
function cronoFormHTML(cur, cfg, cg) {
  const novo = !cfg; cfg = cfg || cfgPadrao(cur, cg); cfg.cargo = cg;
  const horas = [[0, '—']]; for (let v = 15; v <= 720; v += 15) horas.push([v, fmtMin(v)]);
  const ehInt = cur.tipo === 'int';
  return `<section class="cartao cartao-ouro crono-form" data-curso="${cur.id}" data-cargo="${cg}" data-manual="${novo ? '' : '1'}" style="--cor-prova:${cur.cor}">
    <h2>${novo ? 'Montar o cronograma' : 'Editar o cronograma'} · ${esc(cur.nome)} · ${CARGO_CRONO[cg]}</h2>
    ${cur.geral ? `<label class="campo crono-meta" style="max-width:340px;margin:4px 0 8px"><span>Quero terminar até</span><input type="date" id="cr-meta" value="${esc(cfg.data)}" min="${hojeISO()}">
      <small class="texto2 pequeno">Este curso não tem prova marcada. Escolha a data em que você quer terminar (por exemplo, quando espera o edital). Dá para mudar depois.</small></label>`
      : `<p class="texto2" style="margin-top:-4px">Prova em ${fmtDiaC(cur.data)}/${cur.data.slice(0, 4)} ${seloFaltam({ iso: cur.data })}</p>`}
    ${cronoPassosHTML()}
    <div class="grade g2" style="gap:12px 16px;margin-top:14px">
      <div class="campo"><span>O que entra no cronograma</span><div class="crono-oque">
        <label class="chk"><input type="checkbox" id="cr-aulas" ${cfg.aulas ? 'checked' : ''}><span>🎓 Aulas</span></label>
        <label class="chk ${ehInt ? 'desligado' : ''}"><input type="checkbox" id="cr-questoes" ${cfg.questoes && !ehInt ? 'checked' : ''} ${ehInt ? 'disabled' : ''}><span>✏️ Questões${ehInt ? ' <small>(em breve neste curso)</small>' : ''}</span></label></div></div>
      <label class="campo"><span>Velocidade dos vídeos</span><select id="cr-veloc">${[1, 1.25, 1.5, 1.75, 2].map(v => `<option value="${v}" ${+cfg.veloc === v ? 'selected' : ''}>${String(v).replace('.', ',')}x${v === 1 ? ' (normal)' : ''}</option>`).join('')}</select></label>
      ${ehInt ? '' : `<label class="campo"><span>Tempo por questão</span><select id="cr-minq">${[2, 3, 4, 5].map(v => `<option value="${v}" ${+cfg.minQ === v ? 'selected' : ''}>${v} minutos${v === 3 ? ' (recomendado)' : ''}</option>`).join('')}</select></label>`}
    </div>
    <h3 style="margin:18px 0 4px">Matérias</h3>
    <p class="texto2 pequeno" style="margin:0 0 8px">Todas vêm marcadas. Desmarque as que você não quiser no cronograma. <button type="button" class="btn btn-texto btn-peq" data-acao="crono-mats-todas" data-v="1">Marcar todas</button> <button type="button" class="btn btn-texto btn-peq" data-acao="crono-mats-todas" data-v="">Desmarcar todas</button></p>
    <div class="crono-mats">${cronoMatsHTML(cur, cfg)}</div>
    <h3 style="margin:18px 0 4px">Dias e horários</h3>
    <p class="texto2 pequeno" style="margin:0 0 8px">O site preenche segunda a sábado, a partir das 19h, com o tempo necessário para caber tudo até ${cur.geral ? 'a data escolhida' : 'a prova'}. Você pode mudar à mão.</p>
    <div class="crono-auto" id="cr-auto"></div>
    <label class="chk" style="margin:0 0 10px"><input type="checkbox" id="cr-pausa" ${temPausa(cfg) ? 'checked' : ''}><span>☕ Descanso de 15 minutos a cada 2 horas de estudo</span></label>
    <div class="crono-dias">${[1, 2, 3, 4, 5, 6, 0].map(d => { const x = cfg.dias[d] || { ini: '19:00', min: 0 }; return `<div class="crono-dia ${x.min ? 'on' : ''}" data-dia="${d}">
      <b>${DIAS_SEM[d]}</b>
      <input type="time" value="${x.ini}" aria-label="Horário de início (${DIAS_SEM[d]})">
      <select aria-label="Tempo de estudo (${DIAS_SEM[d]})">${horas.map(([v, t]) => `<option value="${v}" ${x.min === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>`; }).join('')}</div>
    <div class="crono-resumo" id="cr-resumo"></div>
    <div class="botoes" style="margin-top:14px"><button class="btn btn-texto" data-acao="crono-auto">✨ Preencher dias e horários automaticamente</button>${S.crono?.[cur.id + '-' + cg] ? '<button class="btn btn-texto" data-acao="crono-cancelar">Cancelar</button>' : ''}<button class="btn btn-ouro" data-acao="crono-criar">📅 ${S.crono?.[cur.id + '-' + cg] ? 'Salvar as mudanças' : 'Criar meu cronograma'}</button></div>
  </section>`;
}
function lerFormCrono() {
  const f = $('.crono-form'); if (!f) return null;
  const cur = cronoCurso(f.dataset.curso); if (!cur) return null;
  const dias = {}; $$('.crono-dia', f).forEach(el => { const min = +$('select', el).value; if (min) dias[el.dataset.dia] = { ini: $('input', el).value || '19:00', min }; });
  const cargo = f.dataset.cargo === 't' ? 't' : 'a';
  const meta = cur.geral ? ($('#cr-meta')?.value || cur.data) : cur.data;
  return { curso: cur.id, nome: cur.nome, data: meta, cargo, dias, aulas: !!$('#cr-aulas')?.checked, questoes: cur.tipo === 'reta' && !!$('#cr-questoes')?.checked,
    mats: $$('.crono-mats input:checked', f).map(i => i.value), nomesMats: Object.fromEntries(cronoMats(cur, cargo).map(m => [m.k, m.nome])),
    veloc: +($('#cr-veloc')?.value || 1), minQ: +($('#cr-minq')?.value || 3), pausa: !!$('#cr-pausa')?.checked };
}
function atualizarResumoCrono() {
  const cfg = lerFormCrono(); const el = $('#cr-resumo'); if (!cfg || !el) return;
  $$('.crono-dia').forEach(d => d.classList.toggle('on', +$('select', d).value > 0));
  if (!cfg.aulas && !cfg.questoes) { el.innerHTML = '<p class="aviso-crono">Marque pelo menos uma opção: aulas ou questões.</p>'; return; }
  if (!cfg.mats.length || !Object.keys(cfg.dias).length) { el.innerHTML = '<p class="aviso-crono">Escolha pelo menos uma matéria e um dia de estudo.</p>'; return; }
  const porMat = tarefasCrono(cfg); const todas = Object.values(porMat).flat(); const precisa = todas.reduce((s, t) => s + t.min, 0); const tem = capacidade(cfg);
  const sem = Object.values(cfg.dias).reduce((s, x) => s + x.min, 0); const prod = cronoEmProducao(cfg);
  $$('.crono-dia').forEach(d => { const v = +$('select', d).value; let fimEl = $('.crono-fim', d); if (!fimEl) { fimEl = document.createElement('small'); fimEl.className = 'crono-fim'; d.appendChild(fimEl); }
    fimEl.textContent = v ? `até ${somaHora($('input', d).value || '19:00', v + pausasDoTempo(v, cfg))}${pausasDoTempo(v, cfg) ? ' com descanso' : ''}` : ''; });
  const nAulas = todas.filter(t => t.aid).length, nQ = todas.reduce((s, t) => s + t.nq, 0);
  el.innerHTML = `<div class="crono-conta ${tem >= precisa ? 'ok' : 'nok'}"><div><b>${fmtMin(sem)}</b> por semana</div><div><b>${fmtMin(tem)}</b> até ${txtAte(cfg)}</div><div><b>${fmtMin(precisa)}</b> de estudo</div></div>
    <p class="texto2 pequeno" style="margin:6px 0">No cronograma: ${[nAulas ? `${num(nAulas)} aula${nAulas === 1 ? '' : 's'}` : '', nQ ? `${num(nQ)} questões` : ''].filter(Boolean).join(' e ') || 'nada ainda'}.${prod ? ` As outras ${num(prod)} aulas deste curso ainda estão em produção: quando saírem no canal, toque em “Reorganizar a partir de hoje” para elas entrarem.` : ''}</p>
    <p class="${tem >= precisa ? 'texto2' : 'aviso-crono'}">${tem >= precisa ? `Cabe tudo, e ainda sobram ${fmtMin(tem - precisa)} para revisar. 👏` : `Faltam ${fmtMin(precisa - tem)}. Acrescente horas, aumente a velocidade dos vídeos${cfg.questoes ? ', diminua o tempo por questão' : ''} ou deixe de fora alguma matéria. O cronograma vai até a véspera da prova e mostra o que ficou de fora.`}</p>`;
}
/* preenche segunda a sábado: começa às 19h; se não couber até as 23h, começa mais cedo (no máximo 8h de estudo por dia).
   Testa o plano de verdade (gerarPlano) e aumenta de 15 em 15 minutos até caber tudo. */
const AUTO_FIM = 23 * 60, AUTO_INI = 19 * 60, AUTO_MAX = 480, AUTO_DIAS = [1, 2, 3, 4, 5, 6];
function autoPreencherCrono() {
  const f = $('.crono-form'); const cfg = lerFormCrono(); const aviso = $('#cr-auto'); if (!f || !cfg) return;
  if (!cfg.mats.length || (!cfg.aulas && !cfg.questoes) || !cfg.data || cfg.data <= hojeISO()) { if (aviso) aviso.innerHTML = ''; atualizarResumoCrono(); return; }
  const feitos = feitosDe(cfg, S.crono?.[slotCrono(cfg)]?.feitos);
  let nDias = 0; for (const d = dataDe(hojeISO()), fim = dataDe(cfg.data); d < fim; d.setDate(d.getDate() + 1)) if (AUTO_DIAS.includes(d.getDay())) nDias++;
  const precisa = Object.values(tarefasCrono(cfg)).flat().filter(t => !feitos[t.k]).reduce((s, t) => s + t.min, 0);
  if (!nDias) { aviso.innerHTML = `<p class="aviso-crono">Não há dias de segunda a sábado até ${txtAte(cfg)}.</p>`; return; }
  let min = Math.max(30, Math.ceil(precisa / nDias / 15) * 15), cabe = false;
  const montar = m => { const dias = {}; const span = m + pausasDoTempo(m, cfg); let ini = Math.min(AUTO_INI, AUTO_FIM - span); ini = Math.max(6 * 60, Math.floor(ini / 15) * 15);
    AUTO_DIAS.forEach(d => dias[d] = { ini: `${pad(Math.floor(ini / 60))}:${pad(ini % 60)}`, min: m }); return dias; };
  for (; min <= AUTO_MAX; min += 15) { if (!gerarPlano({ ...cfg, dias: montar(min) }, feitos).falta.length) { cabe = true; break; } }
  if (!cabe) min = AUTO_MAX;
  const dias = montar(min);
  $$('.crono-dia', f).forEach(el => { const x = dias[el.dataset.dia]; $('select', el).value = String(x ? x.min : 0); if (x) $('input', el).value = x.ini; });
  const ini = dias[1].ini, fimH = somaHora(ini, min + pausasDoTempo(min, cfg));
  aviso.innerHTML = cabe
    ? `<p class="crono-auto-ok">✨ Preenchido para caber tudo até ${fmtDiaC(cfg.data)}: <b>segunda a sábado, ${fmtMin(min)} de estudo por dia, das ${ini} às ${fimH}</b>${pausasDoTempo(min, cfg) ? ', com descanso' : ''}. Se quiser, mude os dias e horários abaixo.</p>`
    : `<p class="aviso-crono">Mesmo com 8 horas de estudo por dia, de segunda a sábado, não cabe tudo até ${fmtDiaC(cfg.data)}. Desmarque algumas matérias, aumente a velocidade dos vídeos ou acrescente o domingo.</p>`;
  f.dataset.manual = '';
  atualizarResumoCrono();
}
const cronoLib = t => !t.data || Date.now() >= Date.parse(t.data + 'T' + (t.hora || '00:00') + ':00-03:00');
const fmtDurAula = d => { const m = Math.floor(d), s = Math.round((d - m) * 60); return s ? `${m}:${pad(s)}` : `${m} min`; };
function rotItem(t, cfg) {
  if (t.tipo === 'rev') return { ic: '🔁', nome: t.titulo, sub: 'Use o Raio-X para escolher os assuntos' };
  const partes = [];
  if (t.aid) partes.push(`aula de ${t.durTxt || (t.est ? '~' : '') + fmtDurAula(t.dur)}`);
  if (t.nq) partes.push(`${t.nq} quest${t.nq === 1 ? 'ão' : 'ões'}`);
  return { ic: t.aid ? '▶' : '✏️', nome: t.titulo, sub: `${nomeMatCrono(cfg, t.m)} · ${partes.join(' + ')}` };
}
function itemCronoHTML(aba, t, feitos, hora) {
  const cfg = lerCrono()[aba]?.cfg || {}; const r = rotItem(t, cfg); const ok = !!feitos[t.k]; const ehInt = String(cfg.curso || '').startsWith('i');
  let acao = '';
  if (t.tipo === 'rev') acao = `<a class="btn btn-peq" href="#/raio-x">Abrir Raio-X</a>`;
  else {
    if (t.atu) acao += '<span class="selo-breve selo-atu">🔄 Em atualização</span>';
    else if (t.aid) acao += cronoLib(t) ? `<button class="btn btn-peq btn-ouro" data-acao="crono-assistir" data-k="${esc(t.k)}">▶ Assistir</button>`
      : ehInt ? `<span class="selo-breve selo-producao-aula">🛠️ Em produção</span>` : `<span class="selo-breve">🔒 Sai no YouTube em ${esc(retaDia(t.data))}</span>`;
    if (t.nq) acao += `<button class="btn btn-peq ${t.aid ? '' : 'btn-ouro'}" data-acao="crono-resolver" data-k="${esc(t.k)}">✏️ Resolver ${t.nq} questões</button>`;
  }
  return `<div class="crono-item ${ok ? 'feito' : ''}" data-k="${esc(t.k)}">
    <button type="button" class="crono-ok" data-acao="crono-feito" data-k="${esc(t.k)}" aria-pressed="${ok}" title="${ok ? 'Desmarcar' : 'Marcar como feito'}">✓</button>
    <div class="crono-txt"><b>${esc(r.nome)}</b><small>${hora ? hora + ' · ' : ''}${esc(r.sub)} · ${fmtMin(t.min)}${t.comp ? ' · <span class="selo-comp">complemento</span>' : ''}</small></div>
    <div class="crono-acao">${acao}</div>
    ${t.atu ? `<p class="aviso-atu">${AVISO_ATU}</p>` : t.aid ? '<div class="aula-player" hidden></div>' : ''}${ehInt ? quadroAula(t.k.split(':')[1], cronoLib(t)) : ''}</div>`;
}
function diaCronoHTML(aba, dia, feitos, destaque) {
  const cfg = lerCrono()[aba]?.cfg; const pausas = pausasNoDia(dia.itens, cfg);
  const tot = duracaoDia(dia.itens, cfg); const f = dia.itens.filter(t => feitos[t.k]).length;
  let rel = 0, html = '';
  dia.itens.forEach((t, i) => {
    if (pausas.has(i)) { html += `<div class="crono-pausa">☕ <b>Descanso de ${PAUSA_MIN} minutos</b><span>${somaHora(dia.ini, rel)} às ${somaHora(dia.ini, rel + PAUSA_MIN)}</span></div>`; rel += PAUSA_MIN; }
    html += itemCronoHTML(aba, t, feitos, somaHora(dia.ini, rel)); rel += t.min;
  });
  return `<article class="crono-diabox ${destaque ? 'hoje' : ''} ${f === dia.itens.length ? 'completo' : ''}">
    <div class="crono-diacab"><b>${destaque ? 'Hoje · ' : ''}${fmtDiaC(dia.data)}</b><span>${dia.ini} às ${somaHora(dia.ini, tot)} · ${f}/${dia.itens.length} feitas</span></div>
    ${html}</article>`;
}
function cronoPlanoHTML(aba, cr0) {
  const cr = { ...cr0, plano: planoDe(cr0) }; const cfg = cr.cfg; const feitos = feitosDe(cfg, cr.feitos); const hoje = hojeISO();
  const todos = Object.values(tarefasCrono(cfg)).flat();
  const nFeitos = todos.filter(t => feitos[t.k]).length;
  const atrasados = cr.plano.filter(d => d.data < hoje).flatMap(d => d.itens).filter(t => !feitos[t.k] && t.tipo !== 'rev' && !t.atu).length;
  const hojeDia = cr.plano.find(d => d.data === hoje);
  const prox = cr.plano.filter(d => d.data > hoje).slice(0, 6);
  const ultimo = cr.plano[cr.plano.length - 1];
  const diasProva = Math.round((dataDe(cfg.data) - dataDe(hoje)) / 864e5);
  const cur = cronoCurso(cfg.curso); const prod = cronoEmProducao(cfg);
  const oque = [cfg.aulas ? 'aulas' : '', cfg.questoes ? 'questões' : ''].filter(Boolean).join(' e ').replace(/^./, x => x.toUpperCase());
  return `<p class="texto2 crono-qual">${oque} · ${cfg.mats.length} matéria${cfg.mats.length === 1 ? '' : 's'}${ehMetaLivre(cfg) ? ` · meta: ${fmtDiaC(cfg.data)}/${cfg.data.slice(0, 4)}` : ''}</p>
    <section class="grade g3 crono-stats">
      <div class="stat ouro"><div class="rot">Faltam para ${txtAte(cfg)}</div><div class="val">${diasProva} dia${diasProva === 1 ? '' : 's'}</div></div>
      <div class="stat ok"><div class="rot">${cfg.questoes ? 'Tarefas concluídas' : 'Aulas concluídas'}</div><div class="val">${nFeitos} de ${todos.length}</div></div>
      <div class="stat"><div class="rot">Último dia de estudo</div><div class="val">${ultimo ? fmtDiaC(ultimo.data) : '—'}</div></div></section>
    <section class="cartao" style="margin:16px 0">${barraProg(nFeitos, todos.length).replace(/assistidas?/, cfg.questoes ? 'tarefas concluídas' : 'aulas concluídas')}
      ${cr.faltaN ? `<p class="aviso-crono">Não coube tudo até ${txtAte(cfg)}: ficaram de fora ${cr.faltaN} tarefas (${fmtMin(cr.faltaMin)}). Edite o cronograma para acrescentar horas ou aumentar a velocidade.</p>` : ''}
      ${prod ? `<p class="texto2 pequeno">${num(prod)} aulas deste curso ainda estão em produção. Quando saírem no canal, toque em “Reorganizar a partir de hoje” para elas entrarem no seu cronograma.</p>` : ''}
      ${atrasados ? `<p class="aviso-crono">Você tem ${atrasados} tarefa${atrasados === 1 ? '' : 's'} atrasada${atrasados === 1 ? '' : 's'}. Toque em "Reorganizar" para redistribuir a partir de hoje.</p>` : ''}
      <div class="botoes"><button class="btn ${atrasados ? 'btn-ouro' : ''}" data-acao="crono-reorganizar">🔄 Reorganizar a partir de hoje</button>
      <button class="btn" data-acao="crono-editar">⚙️ Editar matérias e horários</button>
      <button class="btn" data-acao="crono-agenda">📲 Levar para a agenda</button>
      <button class="btn" data-acao="crono-imprimir">🖨️ Imprimir / PDF</button>
      <button class="btn btn-texto" data-acao="crono-apagar">Apagar</button></div></section>
    <div class="crono-lista" data-aba="${esc(aba)}">
      ${hojeDia ? diaCronoHTML(aba, hojeDia, feitos, true) : `<article class="crono-diabox hoje"><div class="crono-diacab"><b>Hoje · ${fmtDiaC(hoje)}</b><span>dia de descanso 😌</span></div></article>`}
      ${prox.length ? `<h2 style="margin:22px 0 10px">Próximos dias</h2>${prox.map(d => diaCronoHTML(aba, d, feitos)).join('')}` : ''}
      ${cr.plano.filter(d => d.data > hoje).length > 6 ? `<details class="crono-tudo"><summary>Ver o cronograma completo (${cr.plano.length} dias de estudo)</summary>${cr.plano.filter(d => d.data > hoje).slice(6).map(d => diaCronoHTML(aba, d, feitos)).join('')}</details>` : ''}
    </div>`;
}
function itemPorK(aba, k) { const cr = lerCrono()[aba]; for (const d of planoDe(cr)) for (const t of d.itens) if (t.k === k) return t; return null; }
function criarCrono(cfg, manterFeitos) {
  const cr = lerCrono(); const slot = slotCrono(cfg); const ant = cr[slot];
  const feitos = manterFeitos && ant ? ant.feitos || {} : {};
  const g = gerarPlano(cfg, feitosDe(cfg, feitos));
  cr[slot] = { cfg, feitos, plano: g.plano.map(d => ({ data: d.data, ini: d.ini, ks: d.itens.map(t => t.k) })), faltaN: g.falta.length, faltaMin: g.faltaMin, criadoEm: Date.now() };
  delete cr.teoria; delete cr.questoes;   // os cronogramas do modelo antigo saem
  gravarCrono();
  return g;
}
function icsCrono(aba) {
  const cr = { ...lerCrono()[aba] }; cr.plano = planoDe(cr); const dt = (iso, hh) => iso.replace(/-/g, '') + 'T' + hh.replace(':', '') + '00';
  const escI = s => String(s).replace(/[\\,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const ev = cr.plano.map((d, i) => { const tot = duracaoDia(d.itens, cr.cfg); const mats = [...new Set(d.itens.filter(t => t.m).map(t => nomeMatCrono(cr.cfg, t.m)))].join(' + ');
    return ['BEGIN:VEVENT', `UID:cdc-${aba}-${d.data}-${i}@coisadeconcurseiro`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`, `DTSTART:${dt(d.data, d.ini)}`, `DTEND:${dt(d.data, somaHora(d.ini, tot))}`,
      `SUMMARY:${escI('📚 ' + (cr.cfg.nome || '') + ': ' + mats)}`, `DESCRIPTION:${escI(d.itens.map((t, j) => (pausasNoDia(d.itens, cr.cfg).has(j) ? '☕ Descanso de 15 minutos\n' : '') + '• ' + rotItem(t, cr.cfg).nome).join('\n') + '\n\ncoisadeconcurseiro.github.io/#/cronograma')}`, 'END:VEVENT'].join('\r\n'); });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Coisa de Concurseiro//Cronograma//PT', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR'].join('\r\n');
}
function imprimirCrono(aba) {
  const cr = { ...lerCrono()[aba] }; cr.plano = planoDe(cr);
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Meu cronograma · Coisa de Concurseiro</title>
    <style>body{font-family:Arial,sans-serif;color:#0E2449;margin:24px}h1{margin:0 0 4px}p{margin:0 0 16px;color:#555}table{width:100%;border-collapse:collapse;font-size:13px}td,th{border:1px solid #ccd;padding:6px 8px;vertical-align:top;text-align:left}th{background:#0E2449;color:#fff}td.d{white-space:nowrap;font-weight:bold}.c{width:22px}</style></head><body>
    <h1>Meu cronograma · ${esc(cr.cfg.nome || '')} · ${CARGO_CRONO[cr.cfg.cargo] || ''}</h1><p>Coisa de Concurseiro · coisadeconcurseiro.github.io · ${ehMetaLivre(cr.cfg) ? 'meta' : 'prova'} em ${fmtDiaC(cr.cfg.data)}/${cr.cfg.data.slice(0, 4)}</p>
    <table><tr><th>Dia</th><th>Horário</th><th>Tarefas</th></tr>${cr.plano.map(d => { const tot = duracaoDia(d.itens, cr.cfg); const pz = pausasNoDia(d.itens, cr.cfg);
      return `<tr><td class="d">${fmtDiaC(d.data)}</td><td>${d.ini}–${somaHora(d.ini, tot)}</td><td>${d.itens.map((t, j) => `${pz.has(j) ? '<i>☕ Descanso de 15 minutos</i><br>' : ''}☐ ${esc(rotItem(t, cr.cfg).nome)} <small>(${esc(rotItem(t, cr.cfg).sub)})</small>`).join('<br>')}</td></tr>`; }).join('')}</table>
    <script>setTimeout(()=>print(),300)<\/script></body></html>`;
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  const w = window.open(url, '_blank'); if (!w) location.href = url;
}

const ACOES = {
  'instalar-app': () => instalarApp(),
  'ja-instalei': () => { if (conferindo()) { anotarConf('ja-instalei'); atualizarInstalar(); return toast('Modo conferência: para o aluno, os botões sumiriam agora.'); } guardarApp('cdc_ja_instalei'); atualizarInstalar(); toast('Certo! Se quiser instalar de novo, o passo a passo está em coisadeconcurseiro.github.io/#/instalar', 'ok'); },
  'ir-aula': el => {
    const it = $$('.lista-aulas .aula-item')[+el.dataset.i]; if (!it) return;
    $$('.aula-item.destaque').forEach(x => x.classList.remove('destaque'));
    it.classList.add('destaque'); it.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => it.classList.remove('destaque'), 4000);
  },
  'corr-video': () => abrirVideoCorrigir(),
  'corr-gerar': () => {
    const tipo = $('.corr-form').dataset.tipo; const e = corrEditais().find(x => x.id === $('#corr-edital').value);
    const enun = $('#corr-enun').value, texto = $('#corr-texto').value;
    if (!enun.trim()) return toast('Cole o enunciado na caixa 1.', 'erro');
    if (corrPalavras(texto) < 30) return toast('Escreva o seu texto na caixa 2 (pelo menos algumas linhas).', 'erro');
    const linhas = corrLinhas(texto, CORR_LETRA[$('#corr-letra').value][1]);
    $('#corr-pedido').value = corrPedido(tipo, e, enun, texto, linhas, $('#corr-modelo')?.value || '');
    $('#corr-resolucao').innerHTML = corrResolucao(tipo, $('#corr-modelo')?.value || '');
    $('#corr-saida').hidden = false; $('#corr-saida').scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
  'corr-calc-abrir': () => {
    const cod = $('#corr-modelo')?.value; if (!cod || !window.CORRECAO.grades[cod]) return;
    if (corrPalavras($('#corr-texto').value) < 30 && !confirm('Você ainda não escreveu a sua resposta. A grade mostra o que era esperado. Quer ver mesmo assim?')) return;
    $('#corr-calc-box').innerHTML = corrCalcHTML(cod); corrCalcAtualizar();
    $('.corr-calc').scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
  'corr-limpar': el => {
    const t = $(el.dataset.alvo); if (!t) return;
    if (t.value.trim() && !confirm('Apagar todo o texto desta caixa?')) return;
    t.value = '';
    if (el.dataset.alvo === '#corr-enun' && $('#corr-modelo')) { $('#corr-modelo').value = ''; corrCalcBotao(); }
    $('#corr-saida').hidden = true;
    t.dispatchEvent(new Event('input')); t.focus();
  },
  'corr-copiar': el => {
    const txt = $('#corr-pedido').value; const url = { claude: 'https://claude.ai/new', chatgpt: 'https://chatgpt.com/' }[el.dataset.ia];
    const ok = () => toast(url ? 'Pedido copiado! Na aba que abriu, cole e envie.' : 'Pedido copiado!', 'ok');
    const reserva = () => { const t = $('#corr-pedido'); t.focus(); t.select(); try { document.execCommand('copy'); ok(); } catch (e) { toast('Não deu para copiar sozinho: selecione o texto do quadro e copie.', 'erro'); } };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).then(ok, reserva); else reserva();
    if (url) window.open(url, '_blank', 'noopener');
  },
  'menu-esconder': () => { document.body.classList.add('menu-escondido'); },
  'menu-mostrar': () => { document.body.classList.remove('menu-escondido'); },
  'crono-auto': () => autoPreencherCrono(),
  'adm-testar-descanso': () => { if (ehAdmin()) avisoDescanso(); },
  'descanso-mudar': () => { const d = lerDesc(); d.desligado = !d.desligado; d.est = 0; gravarDesc(d); toast(d.desligado ? 'Aviso de descanso desligado neste aparelho.' : 'Aviso de descanso ligado. Bons estudos!', 'ok'); render(); },
  'crono-mats-todas': el => { $$('.crono-mats input').forEach(i => { i.checked = !!el.dataset.v; }); const f = $('.crono-form'); if (!f.dataset.manual) autoPreencherCrono(); else atualizarResumoCrono(); },
  'crono-criar': () => {
    const cfg = lerFormCrono(); if (!cfg) return;
    if (!cfg.aulas && !cfg.questoes) return toast('Marque pelo menos uma opção: aulas ou questões.', 'erro');
    if (!cfg.mats.length) return toast('Escolha pelo menos uma matéria.', 'erro');
    if (!Object.keys(cfg.dias).length) return toast('Escolha pelo menos um dia de estudo.', 'erro');
    if (!cfg.data || cfg.data <= hojeISO()) return toast(ehMetaLivre(cfg) ? 'Escolha uma data para terminar, depois de hoje.' : 'A data da prova precisa ser depois de hoje.', 'erro');
    const g = criarCrono(cfg, true);
    toast(g.falta.length ? `Cronograma criado. ${g.falta.length} tarefas não couberam até ${txtAte(cfg)}.` : 'Cronograma criado! Bons estudos. 📅', g.falta.length ? '' : 'ok');
    if (!Object.values(tarefasCrono(cfg)).flat().length) toast('Ainda não há aulas com vídeo nas matérias escolhidas. Elas entram quando saírem no canal.');
    gaEvento('cronograma_criado', { curso: cfg.curso, cargo: cfg.cargo });
    ir('#/cronograma/' + cfg.curso + '/' + cfg.cargo);
  },
  'crono-cancelar': () => { const f = $('.crono-form'); ir('#/cronograma/' + (f ? f.dataset.curso + '/' + f.dataset.cargo : '')); },
  'crono-editar': () => ir('#/cronograma/' + $('.crono-lista').dataset.aba.replace('-', '/') + '/editar'),
  'crono-reorganizar': () => { const aba = $('.crono-lista').dataset.aba; const g = criarCrono(lerCrono()[aba].cfg, true); toast(g.falta.length ? `Reorganizado. ${g.falta.length} tarefas não couberam até ${txtAte(lerCrono()[aba].cfg)}.` : 'Cronograma reorganizado a partir de hoje.', 'ok'); render(); },
  'crono-apagar': async () => { const aba = $('.crono-lista').dataset.aba; if (!await confirmar('Apagar o cronograma?', 'Você perde as tarefas marcadas como feitas neste cronograma. Dá para criar outro depois.', 'Apagar', true)) return; delete lerCrono()[aba]; gravarCrono(); render(); },
  'crono-feito': el => {
    const aba = $('.crono-lista').dataset.aba; const cr = lerCrono()[aba]; const k = el.dataset.k;
    cr.feitos = cr.feitos || {}; const t = itemPorK(aba, k); const v = assistidas();
    const era = !!(cr.feitos[k] || (t?.aid && !t.nq && v[t.aid]));
    if (era) { delete cr.feitos[k]; if (t?.aid && v[t.aid]) { delete v[t.aid]; gravarAssistidas(); } }   // desmarcou: a aula deixa de contar como assistida em todo o site
    else { cr.feitos[k] = Date.now(); if (t?.aid) { v[t.aid] = v[t.aid] || Date.now(); gravarAssistidas(); } }
    gravarCrono(); const y = window.scrollY; render().then(() => window.scrollTo(0, y));
  },
  'crono-assistir': el => {
    const box = el.closest('.crono-item'); const aba = $('.crono-lista').dataset.aba; const t = itemPorK(aba, el.dataset.k); if (!box || !t) return;
    $$('.crono-item .aula-player').forEach(p => { if (!box.contains(p)) { p.innerHTML = ''; p.hidden = true; } });
    const p = box.querySelector('.aula-player'); p.hidden = false;
    p.innerHTML = `${iframeYT(t.aid, 'Aula completa')}
      <div class="aula-player-botoes"><button type="button" class="btn btn-peq" data-acao="aula-fechar">✕ Fechar vídeo</button>${!feitosDe(lerCrono()[aba].cfg, lerCrono()[aba].feitos)[t.k] ? `<button type="button" class="btn btn-peq btn-ouro" data-acao="crono-feito" data-k="${t.k}">✓ Concluí esta aula</button>` : ''}</div>`;
    vigiarVideos();
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
  'crono-resolver': el => { const aba = $('.crono-lista').dataset.aba; const t = itemPorK(aba, el.dataset.k); if (!t || !t.ids?.length) return; S.cronoVolta = true; iniciarPratica(t.ids, `Cronograma · ${t.titulo}`); },
  'crono-agenda': () => {
    const aba = $('.crono-lista').dataset.aba;
    const url = URL.createObjectURL(new Blob([icsCrono(aba)], { type: 'text/calendar' }));
    const a = document.createElement('a'); a.href = url; a.download = `cronograma-${aba}.ics`; document.body.appendChild(a); a.click(); a.remove();
    toast('Arquivo da agenda baixado. Abra o arquivo no celular para adicionar os horários ao Google Agenda ou à agenda do iPhone.', 'ok');
  },
  'crono-imprimir': async () => {
    const aba = $('.crono-lista').dataset.aba;
    if (pdfPodeFalhar() && !await avisoPdfNoApp('abra o Cronograma')) return;
    imprimirCrono(aba);
  },
  'aula-ver': el => {
    const id = el.dataset.aid; const item = $(`.aula-item[data-aid="${id}"]`); if (!item) return;
    $$('.aula-player').forEach(p => { if (p !== item.querySelector('.aula-player')) { p.innerHTML = ''; p.hidden = true; } });
    const L = $('.lista-aulas'); const m = L.dataset.mat || (L.dataset.int ? 'int:' + L.dataset.int : 'reta:' + L.dataset.reta);
    const l = listaTela().filter(a => a.lib !== false); const k = l.findIndex(a => a.id === id); const prox = l[k + 1];
    const p = item.querySelector('.aula-player'); p.hidden = false;
    p.innerHTML = `${iframeYT(id, 'Aula completa')}
      <div class="aula-player-botoes"><button type="button" class="btn btn-peq" data-acao="aula-fechar" data-aid="${id}">✕ Fechar vídeo</button>
      ${L.dataset.int && l[k] ? botaoTreinarCurso(l[k]) : ''}
      ${prox ? `<button type="button" class="btn btn-peq btn-ouro" data-acao="aula-proxima" data-aid="${id}">✓ Concluí · próxima aula ▶</button>` : `<button type="button" class="btn btn-peq btn-ouro" data-acao="aula-proxima" data-aid="${id}">✓ ${listaTela().slice(k + 1).length ? 'Concluí esta aula' : 'Concluí a última aula'}</button>`}</div>`;
    vigiarVideos();
    item.scrollIntoView({ behavior: 'smooth', block: 'start' });
    gaEvento('aula_aberta', { aula: id, materia: m });
  },
  'aula-fechar': el => { const p = el.closest('.aula-player'); if (p) { p.innerHTML = ''; p.hidden = true; } },
  'aula-assistida': el => {
    const id = el.dataset.aid; const v = assistidas();
    if (v[id]) delete v[id]; else v[id] = Date.now();
    gravarAssistidas();
    const item = $(`.aula-item[data-aid="${id}"]`); const on = !!v[id];
    if (item) { item.classList.toggle('vista', on); const b = item.querySelector('.aula-check'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.querySelector('span').textContent = on ? 'Assistida' : 'Marcar assistida'; }
    atualizarProgAulas();
  },
  'aula-proxima': el => {
    const id = el.dataset.aid; const v = assistidas(); v[id] = v[id] || Date.now(); gravarAssistidas();
    const item = $(`.aula-item[data-aid="${id}"]`);
    if (item) { item.classList.add('vista'); const b = item.querySelector('.aula-check'); b.classList.add('on'); b.setAttribute('aria-pressed', true); b.querySelector('span').textContent = 'Assistida'; const p = item.querySelector('.aula-player'); p.innerHTML = ''; p.hidden = true; }
    atualizarProgAulas();
    const l = listaTela(); const k = l.findIndex(a => a.id === id); const prox = l.slice(k + 1).find(a => a.lib !== false);
    if (prox) ACOES['aula-ver']({ dataset: { aid: prox.id } });
    else if (l.slice(k + 1).length) toast('Você está em dia! Os próximos vídeos ainda vão sair no canal. 🎉', 'ok');
    else toast('Parabéns! Você concluiu todas as aulas desta matéria. 🎉', 'ok');
  },
  'aula-treinar': el => {
    const L = $('.lista-aulas');
    if (L.dataset.reta) {
      const a = retaItens(L.dataset.reta).find(x => (x.id || 'x' + x.tema) === el.dataset.aid); if (!a) return;
      const ids = retaQuestoes(a); if (!ids.length) return toast('Ainda não há questões deste assunto.');
      return iniciarPratica(ids, `Reta Final · ${a.titulo}`);
    }
    if (L.dataset.int) {   // cursos TRTs Brasil e pós-edital
      const a = listaTela().find(x => x.lib && x.id === el.dataset.aid); const ids = a ? questoesDoCod(a.cod) : []; if (!ids.length) return;
      const [p, cg, k] = L.dataset.int.split('|');
      return iniciarPratica([...ids], `${intMat(p, cg, k, '')[0]} · ${a.titulo}`);
    }
    const m = L.dataset.mat; const a = aulaPorId(m, el.dataset.aid); if (!a) return;
    const ids = questoesDaAula(m, a); if (!ids.length) return toast('Ainda não há questões deste assunto.');
    iniciarPratica(ids, `${nomeMatAula(m)} · ${partesTitulo(a.titulo).nome}`);
  },
  'tutorial': () => abrirTutorial('login'),
  'tutorial-play': el => {
    const caixa = el.closest('.tutorial-video'); if (!caixa) return;
    caixa.innerHTML = iframeYT(el.dataset.yt || TUTORIAL_YT, el.dataset.nome || 'Tutorial do site');
    vigiarVideos();
    gaEvento('tutorial_play', {});
  },
  'video': el => {           // o YouTube só carrega quando o aluno pede
    const caixa = el.closest('.video-q'); if (!caixa) return;
    leitor.parar();
    const id = caixa.dataset.video;
    caixa._original = caixa.innerHTML;          // para o botão "Fechar vídeo" voltar ao estado inicial
    caixa.classList.add('aberto');
    caixa.innerHTML = `<button type="button" class="fechar-video" data-acao="fechar-video" aria-label="Fechar o vídeo">✕ Fechar vídeo</button>${iframeYT(id, 'Resolução em vídeo')}`;
    vigiarVideos();
    gaEvento('video_aberto', { questao: el.closest('[data-qid]')?.dataset.qid || '' });
  },
  'fechar-video': el => {    // remove o player (o vídeo para) e volta ao botão
    const caixa = el.closest('.video-q'); if (!caixa) return;
    caixa.classList.remove('aberto');
    caixa.innerHTML = caixa._original || '';
  },
  'tema': () => alternarTema(),
  'apost-avisar': () => ir('#/apostilas/avisar'),
  'fechar-novidade': () => { marcarNovidadeVista(); if (conferindo()) { const f = $('#conteudo > .faixa-novidade'); if (f) f.outerHTML = faixaNovidade(); desenharMenu(); toast('Modo conferência: para o aluno, o aviso sumiria agora.'); return; } $$('.faixa-novidade').forEach(el => el.remove()); desenharMenu(); },
  'ms-limpar': (el) => { const ms = el.closest('[data-ms]'); $$('input', ms).forEach(i => { i.checked = false; }); ms.querySelector('input')?.dispatchEvent(new Event('change', { bubbles: true })); },
  'ms-ok': (el) => { el.closest('details').open = false; },
  'limpar-filtros': (el) => { S.filtros[el.dataset.chave] = filtrosPadrao(); render(); },
  'atalho-materia': (el) => { S.filtros.q = { ...filtrosPadrao(), mats: [el.dataset.m] }; render().then(() => $('[data-filtros]')?.scrollIntoView({ behavior: 'smooth' })); },
  'iniciar-pratica': () => {
    const ids = idsDosFiltros('q');
    if (!ids.length) return toast('Nenhuma questão com esses filtros.');
    const f = S.filtros.q;
    const nome = f.mats.length === 1 ? MAT[f.mats[0]].nome : (f.mats.length ? `${f.mats.length} matérias` : 'Todas as matérias');
    iniciarPratica(ids, nome);
  },
  'continuar-pratica': () => ir('#/questoes/resolver'),
  'descartar-pratica': () => { S.pratica = null; render(); },
  'marcar': (el) => {
    const art = el.closest('[data-qid]'); const id = art.dataset.qid; const alt = +el.dataset.alt;
    if (location.hash.startsWith('#/simulados/fazer')) {
      if (S.sim.resp[id] === alt) delete S.sim.resp[id];
      else { S.sim.resp[id] = alt; definirRisco(id, alt, false); }   // marcar desfaz o risco
      salvarSimLocal(); telaFazerSimulado($('#conteudo'));
      $(`.alt[data-alt="${alt}"]`)?.focus({ preventScroll: true });   // a tela foi refeita: o foco volta à alternativa
      anunciar(S.sim.resp[id] === alt ? `Alternativa ${LETRAS[alt]} marcada.` : `Alternativa ${LETRAS[alt]} desmarcada.`);
      return;
    }
    const p = S.pratica; if (!p || p.resp[id]) return;
    p.marc[id] = p.marc[id] === alt ? null : alt;
    if (p.marc[id] === alt && riscosDe(id).includes(alt)) { definirRisco(id, alt, false); pintarRisco(art, alt, false); }
    $$('.alt', art).forEach(b => { const k = +b.dataset.alt; b.classList.toggle('marcada', k === p.marc[id]); b.setAttribute('aria-pressed', k === p.marc[id]); });
    const r = $('[data-acao="responder"]'); if (r) r.disabled = p.marc[id] == null;
    anunciar(p.marc[id] === alt ? `Alternativa ${LETRAS[alt]} marcada. Use o botão Responder para conferir.` : `Alternativa ${LETRAS[alt]} desmarcada.`);
  },
  'responder': () => {
    const p = S.pratica; const id = p.ids[p.i]; const alt = p.marc[id];
    if (alt == null) return;
    const ok = alt === Q[id].g;
    p.resp[id] = { alt, ok };
    limparRiscos([id]);
    registrarRespostas([{ id, alt }]);
    gaEvento('questao_respondida', { materia: Q[id].m, acertou: ok ? 'sim' : 'nao' });
    telaResolver($('#conteudo'));
    $('.resultado')?.focus({ preventScroll: true });   // o leitor de tela lê o resultado logo depois da resposta
    $('.resultado')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  },
  'texto-apoio': (el) => {
    const art = el.closest('[data-qid]'); const caixa = el.closest('.texto-apoio'); if (!art || !caixa) return;
    const aberto = !caixa.classList.contains('aberto');
    caixa.classList.toggle('aberto', aberto); TX_ESTADO[art.dataset.qid] = aberto;
    el.setAttribute('aria-expanded', aberto); $('.acao', el).textContent = aberto ? 'Recolher texto' : 'Mostrar texto';
  },
  'riscar-item': (el) => {
    // riscar um item (I, II, III…) só tacha o texto; não mexe na alternativa marcada
    const art = el.closest('[data-qid]'); const id = art.dataset.qid; const k = el.dataset.item;
    const riscar = !riscosDe(id).includes(k);
    definirRisco(id, k, riscar);
    const it = el.closest('.item'); if (it) { it.classList.toggle('riscado', riscar); const s = $('.sr-risco', it); if (s) s.textContent = riscar ? ' (riscado)' : ''; }
    el.classList.toggle('ativa', riscar);
    const rotulo = (it?.querySelector('b [aria-hidden], b')?.textContent || '').replace(/[.\s]+$/, '');
    anunciar(`Item ${rotulo} ${riscar ? 'riscado' : 'sem risco'}.`);
    const t = riscar ? `Desfazer o risco do item ${rotulo}` : `Riscar o item ${rotulo}`;
    el.title = t; el.setAttribute('aria-label', t);
  },
  'riscar': (el) => {
    const art = el.closest('[data-qid]'); const id = art.dataset.qid; const k = +el.dataset.alt;
    const riscar = !riscosDe(id).includes(k);
    definirRisco(id, k, riscar);
    pintarRisco(art, k, riscar);
    anunciar(`Alternativa ${LETRAS[k]} ${riscar ? 'riscada' : 'sem risco'}.`);
    if (!riscar) return;
    // riscar a alternativa que estava marcada desfaz a marcação
    if (location.hash.startsWith('#/simulados/fazer')) {
      if (S.sim?.resp[id] === k) { delete S.sim.resp[id]; salvarSimLocal(); telaFazerSimulado($('#conteudo')); $(`.tesoura[data-alt="${k}"]`)?.focus({ preventScroll: true }); }
      return;
    }
    const p = S.pratica;
    if (p && !p.resp[id] && p.marc[id] === k) {
      p.marc[id] = null;
      const a = $(`.alt[data-alt="${k}"]`, art); a.classList.remove('marcada'); a.setAttribute('aria-pressed', false);
      const r = $('[data-acao="responder"]'); if (r) r.disabled = true;
    }
  },
  'nav': (el) => { const p = S.pratica; p.i = Math.min(p.ids.length - 1, Math.max(0, p.i + +el.dataset.d)); telaResolver($('#conteudo')); topo(); focarQuestao(); },
  'encerrar-pratica': () => { if (!Object.keys(S.pratica.resp).length) { S.pratica = null; return ir('#/questoes'); } resultadoPratica(); },
  'refazer-erradas': () => { const e = S.pratica._erradas; iniciarPratica(e, 'Refazendo as que errei'); },
  'nova-pratica': () => { S.pratica = null; ir('#/questoes'); },
  'salvar-sessao-caderno': async () => {
    const nome = await pedirNomeCaderno('Salvar como caderno', S.pratica.titulo);
    if (!nome) return;
    const id = await salvarCaderno(null, { nome, qids: S.pratica.ids, ordem: 'banco' });
    toast('Caderno criado!'); ir('#/cadernos/' + id);
  },
  'add-caderno': (el) => escolherCaderno(el.dataset.id),
  // simulados
  'iniciar-sim': (el) => {
    S.simReais = !!$('#sim-reais')?.checked; S.simGerais = !!$('#sim-gerais')?.checked;
    try { localStorage.setItem('cdc_sim_gerais', S.simGerais ? '1' : '0'); } catch (e) { }
    iniciarSimulado(el.dataset.tipo || 'analista', S.simReais, S.simGerais);
  },
  'continuar-sim': () => { S.sim = lerSimLocal(); ir('#/simulados/fazer'); },
  'descartar-sim': async () => { if (await confirmar('Descartar o simulado?', 'As respostas deste simulado em andamento serão perdidas.', 'Descartar', true)) { if (S.sim || lerSimLocal()) limparRiscos((S.sim || lerSimLocal()).qids || []); S.sim = null; apagarSimLocal(); render(); } },
  'sim-nav': (el) => { S.sim.i = Math.min(S.sim.qids.length - 1, Math.max(0, S.sim.i + +el.dataset.d)); salvarSimLocal(); telaFazerSimulado($('#conteudo')); topo(); focarQuestao(); },
  'sim-ir': (el) => { S.sim.i = +el.dataset.k; salvarSimLocal(); telaFazerSimulado($('#conteudo')); topo(); focarQuestao(); },
  'sim-finalizar': () => finalizarSimulado(),
  'ver-sim': (el) => { S.simSoErradas = false; ir('#/simulados/ver/' + el.dataset.id); },
  'voltar-sims': () => ir('#/simulados'),
  'sim-filtro': (el) => { S.simSoErradas = el.dataset.v === '1'; render(); },
  'rolar': (el) => { const a = document.getElementById(el.dataset.alvo); if (a) { a.scrollIntoView({ behavior: 'smooth' }); $('.q-num', a)?.focus({ preventScroll: true }); } else { S.simSoErradas = false; render().then(() => document.getElementById(el.dataset.alvo)?.scrollIntoView()); } },
  // cadernos
  'novo-caderno': () => { S.filtros.cadNovo = null; ir('#/cadernos/novo'); },
  'salvar-filtro-caderno': async (el) => {
    const chave = el.dataset.chave; const cid = el.dataset.id || null;
    const ids = idsDosFiltros(chave);
    if (!ids.length) return toast('Nenhuma questão com esses filtros.');
    if (cid) {
      const cad = S.cadernos.find(c => c.id === cid);
      const novos = ids.filter(id => !cad.qids.includes(id));
      const espaco = MAX_CADERNO - cad.qids.length;
      if (espaco <= 0) return toast(`O caderno já tem ${MAX_CADERNO} questões.`, 'erro');
      await salvarCaderno(cid, { nome: cad.nome, qids: [...cad.qids, ...novos.slice(0, espaco)], ordem: cad.ordem });
      toast(`${Math.min(novos.length, espaco)} questões adicionadas.`);
      S.filtros.cadAdd = null;
      return ir('#/cadernos/' + cid);
    }
    const nome = $('#nome-cad').value.trim();
    if (!nome) { $('#nome-cad').focus(); return toast('Dê um nome ao caderno.', 'erro'); }
    const id = await salvarCaderno(null, { nome, qids: ids.slice(0, MAX_CADERNO), ordem: S.filtros[chave].ordem });
    S.filtros.cadNovo = null;
    toast('Caderno criado!');
    ir('#/cadernos/' + id);
  },
  'resolver-caderno': async (el) => {
    await carregarCadernos();
    const cad = S.cadernos.find(c => c.id === el.dataset.id);
    const ids = cad.qids.filter(id => Q[id]);
    if (!ids.length) return;
    iniciarPratica(ids, cad.nome, 'caderno');
  },
  'renomear-caderno': async (el) => {
    const cad = S.cadernos.find(c => c.id === el.dataset.id);
    const nome = await pedirNomeCaderno('Renomear caderno', cad.nome);
    if (!nome) return;
    await salvarCaderno(cad.id, { nome, qids: cad.qids, ordem: cad.ordem });
    render();
  },
  'embaralhar-caderno': async (el) => {
    const cad = S.cadernos.find(c => c.id === el.dataset.id);
    await salvarCaderno(cad.id, { nome: cad.nome, qids: embaralhar(cad.qids), ordem: 'aleatoria' });
    toast('Ordem embaralhada.'); render();
  },
  'excluir-caderno': async (el) => {
    const cad = S.cadernos.find(c => c.id === el.dataset.id);
    if (!await confirmar('Excluir caderno?', `O caderno “${esc(cad.nome)}” será apagado. Seu progresso nas questões continua.`, 'Excluir', true)) return;
    await S.backend.excluirCaderno(cad.id); S.cadernos = null; toast('Caderno excluído.'); ir('#/cadernos');
  },
  'remover-do-caderno': async (el) => {
    const cad = S.cadernos.find(c => c.id === el.dataset.id);
    await salvarCaderno(cad.id, { nome: cad.nome, qids: cad.qids.filter(q => q !== el.dataset.q), ordem: cad.ordem });
    render();
  },
  'imprimir': async (el) => {
    await carregarCadernos();
    const cad = S.cadernos.find(c => c.id === el.dataset.id);
    imprimirCaderno(cad, el.dataset.formato);
  },
  'caderno-revisao': async (el) => {
    const tops = el.dataset.tops.split(',');
    const escolha = await modal({
      titulo: 'Caderno de revisão',
      corpo: `<p>${tops.length} assuntos com menor aproveitamento. Quais questões entram?</p>
        <label class="campo"><span>Questões</span><select id="rev-tipo"><option value="todas">Todas as questões desses assuntos</option><option value="errei">Só as que errei</option><option value="naoacertei">As que errei e as que ainda não resolvi</option></select></label>
        <label class="campo"><span>Nome</span><input type="text" id="rev-nome" maxlength="80" value="Revisão – ${new Date().toLocaleDateString('pt-BR')}"></label>`,
      botoes: [{ rot: 'Cancelar', cls: 'btn-texto', valor: null }, { rot: 'Criar caderno', cls: 'btn-ouro', acao: raiz => ({ tipo: $('#rev-tipo', raiz).value, nome: $('#rev-nome', raiz).value.trim() || 'Revisão' }) }]
    });
    if (!escolha) return;
    let ids = B.questoes.filter(q => tops.includes(q.m + ':' + q.tp)).map(q => q.id);
    if (escolha.tipo === 'errei') ids = ids.filter(id => situacaoDe(id) === 'errei');
    if (escolha.tipo === 'naoacertei') ids = ids.filter(id => situacaoDe(id) !== 'acertei');
    if (!ids.length) return toast('Nenhuma questão nessa combinação.');
    const id = await salvarCaderno(null, { nome: escolha.nome, qids: ids, ordem: 'banco' });
    toast('Caderno de revisão criado!'); ir('#/cadernos/' + id);
  },
  // ranking
  'rank-aba': (el) => { S.rankAba = el.dataset.v; render(); },
  'rank-atualizar': () => { S.rank = null; render(); },
  // conta
  'sair': async () => { pararPresenca(); await gravarFila(); try { await fecharVideosAgora(); } catch (e) { } S.doc = null; S.pratica = null; S.cadernos = null; S.simulados = null; S.rank = null; await S.backend.sair(); location.hash = ''; },
  'trocar-senha': async () => {
    try { await S.backend.redefinirSenha(S.user.email); toast('Enviamos um e-mail para você criar uma nova senha.'); }
    catch (e) { toast(msgErro(e), 'erro'); }
  },
  'zerar': async () => {
    if (!await confirmar('Zerar seu histórico?', 'Isso apaga o Raio-X, a situação acertei/errei das questões, o histórico de simulados e o ciclo de sorteio. <b>Não dá para desfazer.</b> Seus cadernos e seus pontos no ranking são mantidos.', 'Zerar histórico', true)) return;
    await gravarFila();
    const espera = INTERVALO_GRAVACAO - (Date.now() - S.ultimaGravacao);
    if (espera > 0) await new Promise(r => setTimeout(r, espera));
    try {
      await S.backend.zerar();
      S.ultimaGravacao = Date.now();
      S.doc.r = {}; S.doc.dias = {}; MATS.forEach(m => { S.doc.ciclo[m] = []; });
      S.simulados = null; S.sim = null; apagarSimLocal();
      toast('Histórico zerado.'); render();
    } catch (e) { console.error(e); toast('Não foi possível zerar agora. Tente de novo em alguns segundos.', 'erro'); }
  },
  'excluir-conta': async () => {
    const senha = await modal({
      titulo: 'Excluir minha conta',
      corpo: `<p>Isso apaga sua conta, seus cadernos, seu histórico e sua posição no ranking. <b>Não dá para desfazer.</b></p>
        <label class="campo"><span>Digite sua senha para confirmar</span><input type="password" id="senha-exc" autocomplete="current-password"></label><div class="erro-form" id="erro-exc"></div>`,
      botoes: [{ rot: 'Cancelar', cls: 'btn-texto', valor: null }, {
        rot: 'Excluir definitivamente', cls: 'btn-perigo', acao: async raiz => {
          const s = $('#senha-exc', raiz).value;
          if (!s) { $('#erro-exc', raiz).textContent = 'Digite a senha.'; return false; }
          try { await S.backend.excluirConta(s); return true; }
          catch (e) { $('#erro-exc', raiz).textContent = msgErro(e); return false; }
        }
      }]
    });
    if (senha) { S.doc = null; apagarSimLocal(); toast('Conta excluída.'); }
  }
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-acao]');
  if (!el || el.disabled) return;
  const f = ACOES[el.dataset.acao];
  if (f) { e.preventDefault(); Promise.resolve(f(el, e)).catch(err => { console.error(err); toast(msgErro(err), 'erro'); }); }
});
/* faixa de botões: lembra de onde o aluno veio, para mostrar "Voltar para Questões" (ou Ranking, ou Raio-X) */
document.addEventListener('click', e => { const a = e.target.closest('[data-atalho]'); if (a) { S.deAtalho = a.dataset.atalho; S.atalhoDe = '#/' + itemMenuAtual(); } else if (e.target.closest('#menu a')) S.deAtalho = null; }, true);
/* menu do celular: tocar na página em que a pessoa já está fecha o menu e volta ao alto (o endereço não muda, e a tela não é refeita) */
document.addEventListener('click', e => {
  const a = e.target.closest('#menu a[href^="#/"]');
  if (!a || !$('#menu').classList.contains('aberto') || a.getAttribute('href') !== (location.hash || '#/questoes')) return;
  e.preventDefault(); fecharMenuMobile(); topo();
});
document.addEventListener('change', aoMudarFiltro);
document.addEventListener('change', e => {
  const f = e.target.closest('.crono-form'); if (!f) return;
  if (e.target.id === 'cr-cargo') {                                                   // trocou o cargo: aparecem as matérias desse cargo, todas marcadas
    const cur = cronoCurso(f.dataset.curso); const cg = e.target.value;
    $('.crono-mats', f).innerHTML = cronoMatsHTML(cur, { cargo: cg, mats: cronoMats(cur, cg).map(m => m.k) });
  }
  if (e.target.closest('.crono-dia')) f.dataset.manual = '1';                       // mexeu à mão: o site respeita
  else if (!f.dataset.manual) { atualizarResumoCrono(); return autoPreencherCrono(); } // matérias, cargo, velocidade, descanso
  atualizarResumoCrono();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') fecharImpressao();
  if (!location.hash.startsWith('#/questoes/resolver') || !S.pratica || e.target.matches('input, select, textarea')) return;
  if (e.ctrlKey || e.metaKey || e.altKey || $('.modal-fundo')) return;   // Ctrl+C não marca a C; com janela aberta, o teclado é da janela
  const k = e.key.toUpperCase();
  if (LETRAS.includes(k) && k.length === 1) { const b = $(`.alt[data-alt="${LETRAS.indexOf(k)}"]`); if (b && !b.disabled) b.click(); }
  else if (e.key === 'Enter') {
    /* Enter num botão ou link vale para ele. Exceção: na alternativa já marcada, Enter responde (como depois de clicar nela) */
    const foco = e.target.closest('button, a, summary'); if (foco && !foco.matches('.alt[aria-pressed="true"]')) return;
    if (foco) e.preventDefault();
    const b = $('[data-acao="responder"]') || $('.q-acoes .btn-ouro'); if (b && !b.disabled) b.click(); }
  else if (e.key === 'ArrowRight') $('[data-acao="nav"][data-d="1"]:not(:disabled)')?.click();
  else if (e.key === 'ArrowLeft') $('[data-acao="nav"][data-d="-1"]:not(:disabled)')?.click();
});

/* ================================================================== LOGIN */
const ERROS = {
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/wrong-password': 'E-mail ou senha incorretos.',
  'auth/user-not-found': 'E-mail ou senha incorretos.',
  'auth/invalid-email': 'E-mail inválido.',
  'auth/email-already-in-use': 'Já existe uma conta com este e-mail. Use “Entrar” ou “Esqueci minha senha”.',
  'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
  'auth/too-many-requests': 'Muitas tentativas. Espere alguns minutos e tente de novo.',
  'auth/network-request-failed': 'Sem conexão com a internet.',
  'auth/missing-email': 'Digite seu e-mail.',
  'auth/requires-recent-login': 'Por segurança, saia e entre de novo antes de fazer isso.',
  'nome-em-uso': 'Esse nome de usuário já está em uso. Escolha outro.',
  'demo/sem-email': 'No modo demonstração não há envio de e-mail. Depois de configurar o Firebase, este botão envia o e-mail de redefinição.',
  'permission-denied': 'Permissão negada pelo servidor.',
  'unavailable': 'Servidor indisponível. Verifique sua conexão.'
};
function msgErro(e) { return ERROS[e?.code] || ERROS[e?.message] || 'Algo deu errado. Tente de novo.'; }
const RE_USER = /^[A-Za-z0-9_.]{3,20}$/;

function telaLogin(aba = 'entrar') {
  gaPagina('/entrar');
  const bvApp = abertoComoApp() && !contaNoApp() && aba !== 'esqueci';
  const t = $('#tela-login');
  t.hidden = false; $('#layout').hidden = true;
  t.innerHTML = `
    <div class="login-lado">
      <div class="wordmark"><img src="img/logo-192.png" width="92" height="92" alt="Logotipo Coisa de Concurseiro"><div><div class="coisa">COISA DE</div><div class="concurseiro">Concurseiro</div></div></div>
      <p class="lema"><b style="color:#E9CD82">Videoaulas e questões</b> comentadas para concursos.<br>Teoria e prática, com videoaulas e questões gratuitas, do ${esc(SITE.projeto)}.</p>
      <ul>
        <li><span class="selo-check">✓</span><span><b>Videoaulas das matérias</b>, com a Reta Final, os cursos pós-edital, o Curso TRTs Brasil, o Curso de Discursiva e um cronograma de estudo.</span></li>
        <li><span class="selo-check">✓</span><span><b>${num(B.questoes.length)} questões</b> comentadas alternativa por alternativa, nos ${TOTAL_TOPICOS} tópicos do edital.</span></li>
        <li><span class="selo-check">✓</span><span><b>Simulados no modelo da prova</b>: 40 questões de Específicos e, se quiser, mais 20 de Conhecimentos Gerais, sem repetir até acabar o banco.</span></li>
        <li><span class="selo-check">✓</span><span><b>Cadernos para imprimir</b> ou salvar em PDF, para responder ou já comentados.</span></li>
        <li><span class="selo-check">✓</span><span><b>Raio-X e ranking</b> para ver onde revisar e acompanhar a turma.</span></li>
      </ul>
      <button type="button" class="btn-tutorial-login" data-acao="tutorial">▶ Veja como o site funciona <small>(5 min)</small></button>
      ${APOST_LIBERADA ? '<a class="btn-apost-login" href="#/apostilas">Conheça as apostilas em PDF</a><a class="btn-apost-login btn-resumos-login" href="#/apostilas/resumos">Novo: resumos do TRT&nbsp;8 e do TRT&nbsp;4</a>' : ''}
      ${canalZapHTML()}
      <span class="dica">estude comigo: teoria e questão, tudo aqui!</span>
      <div class="rodape-login">${esc(SITE.aviso)} · <a href="${SITE.canal}" target="_blank" rel="noopener">${esc(SITE.canalNome)}</a>${SITE.zapCanal ? ` · <a href="${esc(SITE.zapCanal)}" target="_blank" rel="noopener noreferrer">Canal no WhatsApp</a>` : ''}</div>
    </div>
    <div class="login-form"><div class="login-caixa">
      ${S.backend.modo === 'demo' ? '<div class="aviso-demo"><b>Modo demonstração.</b> O Firebase ainda não foi configurado: a conta fica só neste navegador.</div>' : ''}
      ${bvApp ? '<div class="aviso-app"><b>Bem-vindo ao app Coisa de Concurseiro!</b> Crie sua conta gratuita para começar. Já tem conta? Toque em <b>Entrar</b>.</div>' : ''}
      ${querAvisar() ? '<div class="aviso-app"><b>Quer ser avisado das apostilas?</b> Crie sua conta gratuita. Já tem conta? Toque em <b>Entrar</b>. Depois você volta para a página das apostilas.</div>' : ''}
      ${aulaDoEndereco(location.hash) ? `<div class="aviso-app"><b>Aula: ${esc(aulaDoEndereco(location.hash).titulo)}</b><br>Entre na sua conta ou crie uma, é grátis. Depois você vai direto para esta aula.</div>` : ''}
      <div class="abas" role="tablist">
        <button class="${aba === 'entrar' ? 'ativa' : ''}" data-aba="entrar" role="tab">Entrar</button>
        <button class="${aba === 'criar' ? 'ativa' : ''}" data-aba="criar" role="tab">Criar conta</button></div>
      <form id="form-login" novalidate>${formLogin(aba)}</form>
      <div class="privacidade"><span>🔒</span><span>Seus dados são usados só para o login e para estatísticas de uso do site. No ranking aparece apenas o seu nome de usuário; o e-mail nunca é mostrado.${APOST_LIBERADA ? ' Avisos por e-mail, só para quem pedir.' : ''}${gaId() ? ' Com a sua permissão, o site conta visitas de forma anônima pelo Google Analytics.' : ''}</span></div>
    </div></div>`;
  t.querySelectorAll('[data-aba]').forEach(b => b.onclick = () => telaLogin(b.dataset.aba));
  t.querySelector('[data-esqueci]')?.addEventListener('click', e => { e.preventDefault(); telaLogin('esqueci'); });
  t.querySelector('[data-voltar]')?.addEventListener('click', e => { e.preventDefault(); telaLogin('entrar'); });
  $('#form-login').onsubmit = e => enviarLogin(e, aba);
  setTimeout(() => $('#form-login input')?.focus(), 30);
}
function formLogin(aba) {
  if (aba === 'criar') return `
    <label class="campo"><span>Nome de usuário <span class="apagado">(aparece no ranking)</span></span><input type="text" name="username" autocomplete="username" maxlength="20" placeholder="ex.: ana_trt8" required></label>
    <label class="campo"><span>E-mail</span><input type="email" name="email" autocomplete="email" required></label>
    <label class="campo"><span>Senha <span class="apagado">(mínimo 6 caracteres)</span></span><input type="password" name="senha" autocomplete="new-password" minlength="6" required></label>
    <label class="campo"><span>Repita a senha</span><input type="password" name="senha2" autocomplete="new-password" required></label>
    <div class="erro-form" id="erro-login"></div>
    <button class="btn btn-ouro" style="width:100%" type="submit">Criar minha conta</button>
    <p class="pequeno apagado" style="margin-bottom:0">Nome de usuário: 3 a 20 caracteres, só letras sem acento, números, ponto e sublinhado.</p>`;
  if (aba === 'esqueci') return `
    <h2>Esqueci minha senha</h2><p class="texto2 pequeno">Digite o e-mail da sua conta. Vamos enviar um link para você criar uma nova senha.</p>
    <label class="campo"><span>E-mail</span><input type="email" name="email" autocomplete="email" required></label>
    <div class="erro-form" id="erro-login"></div>
    <button class="btn btn-ouro" style="width:100%" type="submit">Enviar link de redefinição</button>
    <p style="text-align:center"><a href="#" data-voltar>← Voltar para o login</a></p>`;
  return `
    <label class="campo"><span>E-mail</span><input type="email" name="email" autocomplete="email" required></label>
    <label class="campo"><span>Senha</span><input type="password" name="senha" autocomplete="current-password" required></label>
    <div class="erro-form" id="erro-login"></div>
    <button class="btn btn-ouro" style="width:100%" type="submit">Entrar</button>
    <p style="text-align:center;margin-bottom:0"><a href="#" data-esqueci>Esqueci minha senha</a></p>`;
}
async function enviarLogin(e, aba) {
  e.preventDefault();
  const f = e.target; const erro = $('#erro-login'); erro.textContent = ''; erro.className = 'erro-form';
  const v = n => (f.elements[n]?.value || '').trim();
  const bt = f.querySelector('button[type=submit]'); bt.disabled = true;
  try {
    if (aba === 'criar') {
      const username = v('username');
      if (!RE_USER.test(username)) throw { code: 'x', msg: 'Nome de usuário inválido: use 3 a 20 caracteres (letras sem acento, números, ponto ou sublinhado).' };
      if (!/^\S+@\S+\.\S+$/.test(v('email'))) throw { code: 'auth/invalid-email' };
      if (f.elements.senha.value.length < 6) throw { code: 'auth/weak-password' };
      if (f.elements.senha.value !== f.elements.senha2.value) throw { code: 'x', msg: 'As senhas não são iguais.' };
      if (!await S.backend.nomeDisponivel(username)) throw { code: 'nome-em-uso' };
      try { localStorage.setItem('cdc_tutorial_novo', '1'); } catch (e2) { }   // conta nova: mostra o tutorial uma vez
      try { await S.backend.cadastrar({ username, email: v('email'), senha: f.elements.senha.value }); }
      catch (e2) { try { localStorage.removeItem('cdc_tutorial_novo'); } catch (e3) { } throw e2; }
      gaEvento('sign_up', { method: 'email' });
    } else if (aba === 'esqueci') {
      if (!v('email')) throw { code: 'auth/missing-email' };
      await S.backend.redefinirSenha(v('email'));
      erro.className = 'ok-form';
      erro.textContent = 'Se existir uma conta com esse e-mail, o link de redefinição já foi enviado. Confira também a caixa de spam.';
    } else {
      if (!v('email') || !f.elements.senha.value) throw { code: 'x', msg: 'Preencha e-mail e senha.' };
      await S.backend.entrar(v('email'), f.elements.senha.value);
      gaEvento('login', { method: 'email' });
    }
  } catch (err) {
    console.warn(err);
    erro.className = 'erro-form';
    erro.textContent = err.msg || msgErro(err);
  } finally { bt.disabled = false; }
}
function telaEscolherNome() {
  const t = $('#tela-login');
  t.hidden = false; $('#layout').hidden = true;
  t.innerHTML = `<div class="login-lado"><div class="wordmark"><img src="img/logo-192.png" width="80" height="80" alt=""><div><div class="coisa">COISA DE</div><div class="concurseiro">Concurseiro</div></div></div></div>
    <div class="login-form"><div class="login-caixa"><h2>Falta só escolher seu nome de usuário</h2>
      <p class="texto2 pequeno">Ele aparece no ranking no lugar do seu e-mail.</p>
      <form id="form-nome"><label class="campo"><span>Nome de usuário</span><input type="text" name="username" maxlength="20" required></label>
      <div class="erro-form" id="erro-nome"></div><button class="btn btn-ouro" style="width:100%">Continuar</button>
      <p style="text-align:center"><a href="#" id="sair-nome">Sair</a></p></form></div></div>`;
  $('#sair-nome').onclick = e => { e.preventDefault(); S.backend.sair(); };
  $('#form-nome').onsubmit = async e => {
    e.preventDefault();
    const u = e.target.elements.username.value.trim();
    const er = $('#erro-nome');
    if (!RE_USER.test(u)) { er.textContent = 'Use 3 a 20 caracteres: letras sem acento, números, ponto ou sublinhado.'; return; }
    try {
      if (!await S.backend.nomeDisponivel(u)) throw { code: 'nome-em-uso' };
      await S.backend.definirUsername(u);
      await entrarNoApp();
    } catch (err) { er.textContent = msgErro(err); }
  };
}

/* ================================================================== PRESENÇA (online agora) */
const PULSO_MS = 120000, CONTAGEM_MS = 60000;
function pararPresenca() { clearInterval(S.timerPulso); clearInterval(S.timerOnline); S.timerPulso = S.timerOnline = null; }
async function pulsar() {
  if (!S.doc || document.visibilityState !== 'visible') return;
  S.ultimoPulso = Date.now();
  try { await S.backend.pulso(S.doc.username); } catch (e) { console.warn('presença', e); }
}
async function contarOnline() {
  if (!S.doc || document.visibilityState !== 'visible') return;
  try { S.online = Math.max(1, await S.backend.contarOnline()); atualizarOnlineNaTela(); } catch (e) { console.warn('online', e); }
}
function iniciarPresenca() {
  pararPresenca();
  pulsar().then(contarOnline);
  S.timerPulso = setInterval(pulsar, PULSO_MS);
  S.timerOnline = setInterval(contarOnline, CONTAGEM_MS);
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && S.doc) {
    if (!S.ultimoPulso || Date.now() - S.ultimoPulso > 60000) pulsar().then(contarOnline);
    atualizarSelos();
  }
});
async function atualizarSelos() {
  if (!S.doc) return;
  try {
    const minhas = await S.backend.minhasMensagens();
    S.minhasMsgs = minhas;
    S.respostasNovas = minhas.filter(respostaNova).length;
    if (S.respostasNovas) mostrarMinhasMsgs(minhas);   // Fale comigo já estava aberto: a resposta nova aparece sem recarregar a página
    await carregarAvisos();
    if (ehAdmin()) S.naoLidas = await S.backend.admContarNaoLidas();
    desenharMenu();
  } catch (e) { console.warn('selos', e); }
}

/* ================================================================== CONTA BLOQUEADA */
function telaBloqueado() {
  const t = $('#tela-login');
  t.hidden = false; $('#layout').hidden = true;
  t.innerHTML = `<div class="login-lado"><div class="wordmark"><img src="img/logo-192.png" width="80" height="80" alt=""><div><div class="coisa">COISA DE</div><div class="concurseiro">Concurseiro</div></div></div></div>
    <div class="login-form"><div class="login-caixa"><h2>Conta bloqueada</h2>
      <p class="texto2">Esta conta foi bloqueada pelo administrador do site e não pode mais ser usada.</p>
      <p class="texto2 pequeno">Se você acha que foi um engano, fale com o canal <a href="${SITE.canal}" target="_blank" rel="noopener">${esc(SITE.nome)}</a> no YouTube.</p>
      <button class="btn" style="width:100%" id="sair-bloq">Sair</button></div></div>`;
  $('#sair-bloq').onclick = () => S.backend.sair();
}

/* ================================================================== FALE COMIGO */
const TIPOS_MSG = { sugestao: 'Sugestão', solicitacao: 'Solicitação', problema: 'Problema no site', erro: 'Erro em questão', outro: 'Outro assunto' };
const MAX_MSG = 1500;
function pilulaTipo(t) {
  const cls = { sugestao: 'p-caso', solicitacao: 'p-juris', problema: 'p-fcc-cobra', erro: 'p-errada', outro: 'p-neutra' }[t] || 'p-neutra';
  return `<span class="pilula ${cls}">${esc(TIPOS_MSG[t] || t)}</span>`;
}
function rotuloQuestao(qid) {
  const q = Q[qid]; if (!q) return esc(qid || '');
  return `<b>${esc(qid)}</b> · ${esc(MAT[q.m].curto)} · ${q.tp}. ${esc(TOP[q.m + ':' + q.tp])}`;
}
async function enviarMensagem({ tipo, texto, qid }) {
  texto = (texto || '').trim();
  if (texto.length < 3) throw { code: 'x', msg: 'Escreva a sua mensagem.' };
  if (texto.length > MAX_MSG) throw { code: 'x', msg: `A mensagem pode ter no máximo ${MAX_MSG} caracteres.` };
  if (S.ultimaMsg && Date.now() - S.ultimaMsg < 20000) throw { code: 'x', msg: 'Aguarde alguns segundos antes de enviar outra mensagem.' };
  if (qid && !Q[qid]) throw { code: 'x', msg: 'Código de questão não encontrado. Confira o código (ex.: DTRAB-001).' };
  await S.backend.enviarMensagem({ u: S.doc.username, tipo, texto, qid: qid || null });
  S.ultimaMsg = Date.now();
}
/* Resposta vista (02/01/2027, pedido do José): a resposta nova aparece no alto de Fale comigo, antes do formulário, e "vista" só é marcada
   quando ela aparece mesmo na tela (aba na frente, sem janela nem menu por cima). Fica no alto até a pessoa sair da página;
   na próxima vez, está na lista de baixo. Resposta editada volta a ser nova: a chave leva a hora da resposta. */
const chaveResp = m => m.id + ':' + (m.respondidaEm || 0);
const respostaNova = m => !!m.resposta && !m.vista && !S.respVistas?.has(chaveResp(m));
function respostasTopoHTML(l) {
  return `<section class="cartao cartao-ouro" style="margin-bottom:16px"><h2>${l.length === 1 ? 'Você tem uma resposta nova' : `Você tem ${l.length} respostas novas`}</h2>
      <div class="lista-msg">${l.map(m => `
        <article class="msg msg-nova">
          <div class="msg-topo">${pilulaTipo(m.tipo)}<span class="pilula p-fcc">NOVA RESPOSTA</span></div>
          <div class="msg-resposta" data-resp-nova="${esc(chaveResp(m))}"><div class="pequeno" style="font-weight:800;color:var(--ouro)">Resposta do administrador · ${fmtData(m.respondidaEm, true)}</div><p class="msg-texto">${esc(m.resposta)}</p></div>
          <div class="pequeno texto2" style="margin-top:12px">Sua mensagem · ${fmtData(m.criadoEm, true)}</div>
          ${m.qid ? `<div class="pequeno texto2">Questão: ${rotuloQuestao(m.qid)}</div>` : ''}
          <p class="msg-texto texto2">${esc(m.texto)}</p>
        </article>`).join('')}</div></section>`;
}
function minhasMsgsHTML(minhas) {
  return `<h2>Minhas mensagens</h2>
      ${minhas.length ? `<div class="lista-msg">${minhas.map(m => `
        <article class="msg">
          <div class="msg-topo">${pilulaTipo(m.tipo)}<span class="apagado pequeno">${fmtData(m.criadoEm, true)}</span>
            ${m.resposta ? '<span class="pilula p-certa">Respondida</span>' : '<span class="pilula p-neutra">Aguardando resposta</span>'}</div>
          ${m.qid ? `<div class="pequeno texto2">Questão: ${rotuloQuestao(m.qid)}</div>` : ''}
          <p class="msg-texto">${esc(m.texto)}</p>
          ${m.resposta ? `<div class="msg-resposta"><div class="pequeno" style="font-weight:800;color:var(--ouro)">Resposta do administrador · ${fmtData(m.respondidaEm, true)}</div><p class="msg-texto">${esc(m.resposta)}</p></div>` : ''}
        </article>`).join('')}</div>` : '<div class="vazio">Você ainda não mandou nenhuma mensagem.</div>'}`;
}
function mostrarMinhasMsgs(minhas) {
  const cx = $('#minhas-msgs'), alto = $('#resp-novas'); if (!cx || !alto || !location.hash.startsWith('#/contato')) return;
  S.minhasMsgs = [...minhas].sort((a, b) => (b.criadoEm || 0) - (a.criadoEm || 0));
  const noTopo = S.respTopo = S.respTopo || new Set();
  S.minhasMsgs.filter(respostaNova).forEach(m => noTopo.add(chaveResp(m)));
  const l = S.minhasMsgs.filter(m => noTopo.has(chaveResp(m))), resto = S.minhasMsgs.filter(m => !noTopo.has(chaveResp(m)));
  alto.innerHTML = l.length ? respostasTopoHTML(l) : '';
  cx.hidden = !!l.length && !resto.length; cx.innerHTML = minhasMsgsHTML(resto);
  verRespostasNovas();
}
/* marca como vista cada resposta nova que está mesmo aparecendo na tela */
function verRespostasNovas() {
  const caixas = $$('[data-resp-nova]'); if (!caixas.length || !S.user || document.visibilityState !== 'visible') return;
  clearTimeout(S.timerResp);
  if ($('.modal-fundo') || $('#menu').classList.contains('aberto')) { S.timerResp = setTimeout(verRespostasNovas, 700); return; }   // algo por cima: espera
  const barra = $('.topo-mobile').getBoundingClientRect().bottom, alto = innerHeight - Math.max(0, barra);
  const vistas = caixas.filter(e => { const r = e.getBoundingClientRect(), v = Math.min(r.bottom, innerHeight) - Math.max(r.top, barra, 0); return r.height > 0 && v >= Math.min(r.height * .6, alto * .3); }).map(e => e.dataset.respNova);
  const novas = S.minhasMsgs.filter(m => respostaNova(m) && vistas.includes(chaveResp(m))); if (!novas.length) return;
  S.respVistas = S.respVistas || new Set(); novas.forEach(m => S.respVistas.add(chaveResp(m)));
  Promise.all(novas.map(m => S.backend.marcarVista(m.id).catch(e => { console.warn('vista', e); S.respVistas?.delete(chaveResp(m)); }))).then(() => { if (!S.user) return; S.respostasNovas = S.minhasMsgs.filter(respostaNova).length; desenharMenu(); });
}
['scroll', 'resize'].forEach(ev => window.addEventListener(ev, verRespostasNovas, { passive: true }));
document.addEventListener('visibilitychange', verRespostasNovas);
async function telaContato(c) {
  c.innerHTML = '<div class="vazio">Carregando…</div>';
  let minhas = [];
  try { minhas = await S.backend.minhasMensagens(); } catch (e) { console.warn(e); }
  if (!location.hash.startsWith('#/contato')) return;   // saiu antes de carregar: não desenha por cima da outra página nem marca como vista
  const tipoPre = S.contatoTipo || 'sugestao';
  c.innerHTML = `${faixaDemo()}
    <div class="cabecalho-pagina"><div><h1>Fale <span class="marca">comigo</span></h1>
      <p>Mande sugestões, pedidos, dúvidas sobre o site ou avise um erro em alguma questão. Eu leio tudo!</p></div>
      <span class="dica">sua ideia ajuda a melhorar o site :)</span></div>
    <div id="resp-novas"></div>
    <section class="cartao cartao-ouro">
      <h2>Nova mensagem</h2>
      <form id="form-msg">
        <div class="grade g2" style="gap:12px 16px">
          <label class="campo"><span>Assunto</span><select name="tipo">${Object.entries(TIPOS_MSG).map(([k, v]) => `<option value="${k}" ${k === tipoPre ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
          <label class="campo" id="campo-qid" ${tipoPre === 'erro' ? '' : 'hidden'}><span>Código da questão <span class="apagado">(aparece no canto da questão, ex.: DTRAB-001)</span></span><input type="text" name="qid" maxlength="12" placeholder="DTRAB-001" value="${esc(S.contatoQid || '')}"></label>
        </div>
        <label class="campo"><span>Mensagem</span><textarea name="texto" rows="5" maxlength="${MAX_MSG}" placeholder="Escreva aqui…" style="resize:vertical"></textarea></label>
        <div class="resumo-filtro" style="margin-top:4px"><span class="apagado pequeno"><span id="cont-msg">0</span>/${MAX_MSG} · o administrador vê só o seu nome de usuário e a mensagem.</span>
          <button class="btn btn-ouro" type="submit">Enviar mensagem</button></div>
        <div class="erro-form" id="erro-msg"></div>
      </form>
    </section>
    <section class="cartao" style="margin-top:16px" id="minhas-msgs"></section>${rodape()}`;
  S.contatoTipo = null; S.contatoQid = null;
  const f = $('#form-msg');
  f.elements.tipo.onchange = () => { $('#campo-qid').hidden = f.elements.tipo.value !== 'erro'; };
  f.elements.texto.oninput = () => { $('#cont-msg').textContent = f.elements.texto.value.length; };
  f.onsubmit = async e => {
    e.preventDefault();
    const er = $('#erro-msg'); er.textContent = ''; er.className = 'erro-form';
    const bt = f.querySelector('button[type=submit]'); bt.disabled = true;
    try {
      const tipo = f.elements.tipo.value;
      await enviarMensagem({ tipo, texto: f.elements.texto.value, qid: tipo === 'erro' ? f.elements.qid.value.trim().toUpperCase() : null });
      toast('Mensagem enviada! Obrigado.');
      telaContato(c);
    } catch (err) { er.textContent = err.msg || msgErro(err); } finally { bt.disabled = false; }
  };
  S.respTopo = null;   // abriu a página: as já vistas voltam para a lista
  if (minhas.some(respostaNova)) topo();
  mostrarMinhasMsgs(minhas);
}

/* ================================================================== ADMINISTRADOR */
function diasAtras(n) { const d = []; for (let i = n - 1; i >= 0; i--) { const x = new Date(); x.setDate(x.getDate() - i); d.push(hojeISO(x)); } return d; }
function fmtDia(iso) { const [a, m, d] = iso.split('-'); return `${d}/${m}`; }
function fmtRelativo(msv) {
  if (!msv) return '—';
  const s = Math.round((Date.now() - msv) / 1000);
  if (s < 60) return 'agora';
  if (s < 3600) return `há ${Math.round(s / 60)} min`;
  if (s < 86400) return `há ${Math.round(s / 3600)} h`;
  const d = Math.round(s / 86400); return d === 1 ? 'ontem' : `há ${d} dias`;
}
function graficoColunas(dias, valores, { cls = 'ouro', acao = '', sel = null, rotulo = 'acessos' } = {}) {
  const max = Math.max(3, ...valores);
  return `<div class="colunas">${dias.map((d, i) => `<div class="col ${acao ? 'clicavel' : ''} ${sel === d ? 'sel' : ''}" ${acao ? `data-acao="${acao}" data-dia="${d}"` : ''}>
      ${valores[i] ? `<i class="${cls}" style="height:${valores[i] / max * 100}%"></i>` : ''}<span class="dica-col">${fmtDia(d)}: ${valores[i]} ${rotulo}</span></div>`).join('')}</div>
    <div class="eixo-x"><span>${fmtDia(dias[0])}</span><span>${fmtDia(dias[Math.floor(dias.length / 2)])}</span><span>hoje</span></div>`;
}
/* ------------------------------------------------------------------ painel: vídeos assistidos no site (14/12/2026) */
function secaoVideosAdm(vids, nomes) {
  const A = S.adm; const per = A.vper || '7';
  const titulo = `<div class="q-barra"><h2 style="margin:0">Vídeos assistidos no site</h2>
    <div class="seg">${[['hoje', 'Hoje'], ['7', '7 dias'], ['30', '30 dias'], ['tudo', 'Tudo']].map(([v, r]) => `<button class="${per === v ? 'ativa' : ''}" data-acao="adm-vper" data-v="${v}">${r}</button>`).join('')}</div></div>`;
  A.vidAlunos = null;
  if (vids == null) return `<section class="cartao" style="margin-top:16px" id="adm-videos" data-quadro>${titulo}<p class="apagado" style="margin-bottom:0">Não foi possível carregar os vídeos assistidos. Confira se as regras novas do Firestore já foram publicadas.</p></section>`;
  const dias = per === 'tudo' ? null : new Set(diasAtras(per === 'hoje' ? 1 : +per));
  const cat = catalogoVideos(); const porVid = {}; const porAl = [];
  for (const x of vids) {
    if (x.uid === window.ADMIN_UID) continue;
    const al = { uid: x.uid, nome: nomes[x.uid] || x.u || '(usuário removido)', s: 0, a: 0, vids: {}, ult: '' };
    for (const [dia, vs] of Object.entries(x.d || {})) {
      if (dias && !dias.has(dia)) continue;
      for (const [vid, p] of Object.entries(vs || {})) {
        const a = +(p && p.a) || 0, sg = +(p && p.s) || 0; if (!a && !sg) continue;
        al.a += a; al.s += sg; const av = al.vids[vid] = al.vids[vid] || { a: 0, s: 0 }; av.a += a; av.s += sg;
        if (dia > al.ult) al.ult = dia;
        const pv = porVid[vid] = porVid[vid] || { vid, a: 0, s: 0, al: new Set() }; pv.a += a; pv.s += sg; pv.al.add(x.uid);
      }
    }
    if (al.a || al.s) porAl.push(al);
  }
  const vl = Object.values(porVid).sort((a, b) => b.s - a.s || b.a - a.a);
  porAl.sort((a, b) => b.s - a.s || b.a - a.a);
  A.vidAlunos = porAl.length;   // número da janelinha "Vídeos assistidos"
  const totS = porAl.reduce((t, x) => t + x.s, 0), totA = porAl.reduce((t, x) => t + x.a, 0);
  const nomeV = vid => cat[vid] || { titulo: vid, curso: 'Outro vídeo' };
  const linhaV = v => { const c = nomeV(v.vid); return `<tr><td><b>${esc(c.titulo)}</b><div class="pequeno apagado">${esc(c.curso)}</div></td><td class="num">${num(v.al.size)}</td><td class="num some-cel">${num(v.a)}</td><td class="num">${fmtTempoVideo(v.s)}</td></tr>`; };
  const verV = A.vtodos ? vl : vl.slice(0, 10), verA = A.atodos ? porAl : porAl.slice(0, 20);
  return `<section class="cartao" style="margin-top:16px" id="adm-videos" data-quadro="longo">${titulo}
    <p class="texto2 pequeno" style="margin-top:6px">Tempo em que o vídeo ficou tocando dentro do site, contado a partir de 14/12/2026, só de alunos logados (a sua conta não entra). É uma conta aproximada: o número oficial para as metas é o do YouTube Studio.</p>
    <div class="grade" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
      <div class="stat ouro"><div class="rot">Alunos que assistiram</div><div class="val">${num(porAl.length)}</div></div>
      <div class="stat"><div class="rot">Vezes que deram play</div><div class="val">${num(totA)}</div></div>
      <div class="stat ok"><div class="rot">Tempo assistido</div><div class="val">${fmtTempoVideo(totS)}</div></div>
      <div class="stat"><div class="rot">Média por aluno</div><div class="val">${porAl.length ? fmtTempoVideo(totS / porAl.length) : '—'}</div></div>
    </div>
    ${vl.length ? `<h3 style="margin-top:16px">Vídeos mais assistidos <span class="apagado pequeno">(${vl.length})</span></h3>
      <div class="rolagem"><table class="tabela"><thead><tr><th>Vídeo</th><th class="num">Alunos</th><th class="num some-cel">Plays</th><th class="num">Tempo</th></tr></thead><tbody>${verV.map(linhaV).join('')}</tbody></table></div>
      ${vl.length > 10 ? `<button class="btn btn-texto btn-peq" data-acao="adm-vtodos">${A.vtodos ? 'Mostrar só os 10 primeiros' : `Ver todos os ${vl.length} vídeos`}</button>` : ''}
      <h3 style="margin-top:16px">Por aluno <span class="apagado pequeno">(${porAl.length}) · clique no nome para ver os vídeos</span></h3>
      ${verA.map(al => `<details class="bloco-materia" style="margin-top:8px"><summary><span><b>${esc(al.nome)}</b> <span class="apagado pequeno">· ${num(Object.keys(al.vids).length)} vídeo(s) · ${fmtTempoVideo(al.s)} · último dia ${retaDia(al.ult)}</span></span><span>▾</span></summary><div>
        <div class="rolagem"><table class="tabela"><thead><tr><th>Vídeo</th><th class="num some-cel">Plays</th><th class="num">Tempo</th></tr></thead><tbody>
        ${Object.entries(al.vids).sort((a, b) => b[1].s - a[1].s).map(([vid, p]) => { const c = nomeV(vid); return `<tr><td>${esc(c.titulo)}<div class="pequeno apagado">${esc(c.curso)}</div></td><td class="num some-cel">${num(p.a)}</td><td class="num">${fmtTempoVideo(p.s)}</td></tr>`; }).join('')}
        </tbody></table></div></div></details>`).join('')}
      ${porAl.length > 20 ? `<button class="btn btn-texto btn-peq" style="margin-top:8px" data-acao="adm-atodos">${A.atodos ? 'Mostrar só os 20 primeiros' : `Ver todos os ${porAl.length} alunos`}</button>` : ''}`
    : `<p class="apagado" style="margin-bottom:0">${per === 'tudo' ? 'Nenhum vídeo assistido no site ainda.' : 'Nenhum vídeo assistido no site neste período.'}</p>`}
  </section>`;
}

/* painel: quantas pessoas instalaram o app e por onde (appinst) */
function cartaoAppInstalado(apps) {
  if (apps == null) return `<section class="cartao" style="margin-top:16px" id="adm-app" data-quadro><h2 style="margin:0 0 6px">📲 App instalado</h2><p class="texto2 pequeno" style="margin:0">Não foi possível ler a contagem. Confira se as regras novas do Firebase (appinst) foram publicadas.</p></section>`;
  const c = { site: 0, link: 0, desconhecida: 0 }, ip = { site: 0, link: 0, desconhecida: 0 };
  apps.forEach(a => { const o = c[a.origem] != null ? a.origem : 'desconhecida'; c[o]++; if (a.plat === 'iphone') ip[o]++; });
  const linha = (rot, o, dica) => `<tr><td>${rot}<div class="pequeno apagado">${dica}</div></td><td style="text-align:right;font-weight:800;font-size:1.2rem">${num(c[o])}</td><td style="text-align:right" class="pequeno texto2">${ip[o] ? `${num(ip[o])} iPhone` : ''}</td></tr>`;
  const ult = [...apps].sort((a, b) => (b.em || 0) - (a.em || 0)).slice(0, 5);
  return `<section class="cartao" style="margin-top:16px" id="adm-app" data-quadro>
    <h2 style="margin:0 0 4px">📲 App instalado <span class="pilula">${num(apps.length)} pessoa(s)</span></h2>
    <p class="texto2 pequeno" style="margin:0 0 10px">Conta cada pessoa uma vez, quando ela entra na conta pelo app pela primeira vez. Começou a contar em 17/12/2026.</p>
    <table class="tabela" style="width:100%"><tbody>
      ${linha('Pelo site', 'site', 'botão “Instalar o app” do menu, já logado')}
      ${linha('Pelo link', 'link', 'página coisadeconcurseiro.github.io/#/instalar')}
      ${linha('Origem não identificada', 'desconhecida', 'no iPhone o app não sabe por onde a pessoa veio; também quem instalou antes do contador')}
    </tbody></table>
    ${ult.length ? `<p class="pequeno texto2" style="margin:10px 0 0">Últimos: ${ult.map(a => `<b>${esc(a.u)}</b> (${{ site: 'site', link: 'link' }[a.origem] || '?'}${a.plat === 'iphone' ? ', iPhone' : a.plat === 'android' ? ', Android' : ''})`).join(' · ')}</p>` : ''}
  </section>`;
}
/* ================================================================== CORRIJA SUA DISCURSIVA (21/12/2026) — liberada a todos em 21/12/2026
   Etapa 1, gratuita: o site NÃO corrige. Ele monta um pedido de correção com as regras do edital escolhido
   (dados/correcao.js) e o aluno cola numa IA (Claude ou ChatGPT). Nada é enviado pelo site.
   Só editais abertos: o edital sai da lista no dia seguinte à prova.
   */
const CORR_TIPOS = {
  redacao: { nome: 'Redação', ic: '📝', desc: 'Texto dissertativo-argumentativo sobre um tema geral, com textos de apoio.' },
  caso: { nome: 'Estudo de caso', ic: '⚖️', desc: 'Questão prática da área jurídica, respondida em texto corrido.' }
};
const CORR_LETRA = { p: ['Pequena', 75], m: ['Média', 65], g: ['Grande', 55] };   // caracteres por linha manuscrita (média aproximada)
function corrEditais() { const h = hojeISO(); return (window.CORRECAO?.editais || []).filter(e => h <= e.prova); }
function corrChave(tipo) { return 'cdc_corr_' + (S.user?.uid || 'x') + '_' + tipo; }
function corrRascunho(tipo) { try { return JSON.parse(localStorage.getItem(corrChave(tipo))) || {}; } catch (e) { return {}; } }
function corrGuardar(tipo) {
  const r = { edital: $('#corr-edital')?.value, letra: $('#corr-letra')?.value, modelo: $('#corr-modelo')?.value || '', enun: $('#corr-enun')?.value, texto: $('#corr-texto')?.value };
  try { localStorage.setItem(corrChave(tipo), JSON.stringify(r)); } catch (e) { }
}
function corrLinhas(texto, porLinha) {   // estimativa de linhas manuscritas: cada parágrafo começa numa linha nova
  return texto.split('\n').map(p => p.trim()).filter(Boolean).reduce((t, p) => t + Math.ceil(p.length / porLinha), 0);
}
function corrPalavras(texto) { return (texto.match(/\S+/g) || []).length; }
function corrTrilha(tipo) {
  const p = [`<a href="#/corrigir">Corrija sua discursiva</a>`]; if (tipo) p.push(`<b>${CORR_TIPOS[tipo].nome}</b>`);
  return `<div class="trilha-crono"><a class="btn btn-peq" href="${tipo ? '#/corrigir' : '#/questoes'}">← Voltar</a><nav aria-label="Você está em">${p.join(' <span>›</span> ')}</nav></div>`;
}
function corrListaCurso(tipo, sel) {   // opcional: enunciados do nosso curso
  const l = window.CORRECAO?.casos?.[tipo] || []; if (!l.length) return '';
  const nome = tipo === 'caso' ? 'um caso' : 'uma proposta';
  return `<label class="campo corr-curso"><span>📚 Quer treinar com ${nome} do nosso curso? <small class="texto2">(opcional)</small></span>
    <select id="corr-modelo"><option value="">Não, vou colar ou escrever o meu enunciado</option>${l.map(([cod, t]) => `<option value="${cod}" ${sel === cod ? 'selected' : ''}>${esc(t)} (aula ${cod.slice(-4)})</option>`).join('')}</select></label>`;
}
function corrResolucao(tipo, cod) {   // link para a aula com a resolução, só se o vídeo já estiver liberado
  if (!cod) return '';
  const a = intDados().aulas[cod]; if (!a || !intLiberado(a)) return '';
  const mat = cod.split('-')[0]; const cg = mat === 'DISCR' ? 't' : 'a';
  return `<p class="corr-resol">🎬 Depois de corrigir, compare com a resolução na aula <b>${esc(a[0])}</b> (${cod}). <a href="#/trtsbrasil/${cg}/${mat}">Abrir a aula ▶</a></p>`;
}
const CALC_OP = [['c', 'Completo', 1], ['p', 'Em parte', .5], ['n', 'Não escrevi', 0]];
const CALC_PARTE = { i: 'Introdução', a: 'Letra (a)', b: 'Letra (b)', c: 'Letra (c)', d: 'Letra (d)' };
function corrCalcBotao() {   // aparece só quando o caso escolhido tem grade (casos do curso)
  const box = $('#corr-calc-box'); if (!box) return;
  const cod = $('#corr-modelo')?.value || ''; const g = window.CORRECAO?.grades?.[cod];
  box.innerHTML = g ? `<div class="corr-calc-chamada"><button type="button" class="btn" data-acao="corr-calc-abrir">🧮 Conferir com a grade e calcular a nota</button>
    <span class="texto2 pequeno">Para este caso do curso, você também pode conferir sozinho, ponto por ponto. Escreva a sua resposta antes: a grade mostra o que era esperado.</span></div>` : '';
}
function corrCalcHTML(cod) {
  const g = window.CORRECAO.grades[cod]; const item = (window.CORRECAO.casos.caso || []).find(x => x[0] === cod);
  return `<section class="corr-calc" data-cod="${cod}">
    <h3>🧮 Calculadora de nota provável</h3>
    <p class="texto2 pequeno" style="margin-top:0">Caso: <b>${esc(item ? item[1] : cod)}</b>. Para cada ponto, marque o que você escreveu na sua resposta. “Em parte” vale metade do peso. Seja rigoroso: conta só o que está escrito, com o fundamento.</p>
    <div class="calc-lista">${g.map(([p, t, f, w], i) => `<div class="calc-item">
      <div class="calc-txt"><span class="calc-parte">${CALC_PARTE[p] || p}</span><b>${esc(t)}</b><small>${esc(f)} · peso ${String(w).replace('.', ',')}</small></div>
      <div class="calc-ops" role="radiogroup">${CALC_OP.map(([v, n]) => `<label class="calc-op calc-op-${v}"><input type="radio" name="calc${i}" value="${v}"> ${n}</label>`).join('')}</div></div>`).join('')}</div>
    <div class="calc-resultado" id="calc-resultado"></div>
    <p class="texto2 pequeno">Esta grade foi montada por nós, a partir da resolução da aula. Não é a grade oficial da banca, que só aparece na vista da prova.</p>
  </section>`;
}
function corrCalcAtualizar() {
  const sec = $('.corr-calc'); if (!sec) return; const g = window.CORRECAO.grades[sec.dataset.cod];
  let nota = 0, marcados = 0; const falt = [];
  g.forEach(([p, t, f, w], i) => {
    const v = sec.querySelector(`input[name="calc${i}"]:checked`)?.value; if (!v) return; marcados++;
    const k = CALC_OP.find(o => o[0] === v)[2]; nota += w * k; if (k < 1) falt.push(`${CALC_PARTE[p] || p}: ${t} (${f})`);
  });
  nota = Math.round(nota * 100) / 100; const r = $('#calc-resultado');
  if (!marcados) { r.innerHTML = '<p class="texto2">Marque os pontos para ver a nota provável.</p>'; return; }
  const fora = /abaixo|acima/.test($('#corr-contador')?.innerText || '');
  r.innerHTML = `<div class="calc-nota ${nota >= 6 ? 'ok' : 'baixa'}"><span>Nota provável${marcados < g.length ? ' (parcial)' : ''}</span><b>${nota.toFixed(2).replace('.', ',')}</b><small>${marcados < g.length ? `Faltam ${g.length - marcados} pontos para marcar.` : nota >= 6 ? 'Alcança o mínimo de 6,00.' : 'Abaixo do mínimo de 6,00.'}</small></div>
    ${fora ? '<p class="corr-alerta" style="margin:8px 0 0">Atenção: pela contagem, o seu texto está fora do limite de linhas, e a banca desconta pontos por isso.</p>' : ''}
    ${falt.length ? `<div class="calc-faltou"><b>Para revisar:</b><ul>${falt.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
    ${corrResolucao('caso', sec.dataset.cod)}`;
}
function telaCorrigir(c, partes) {
  const tipo = CORR_TIPOS[partes?.[0]] ? partes[0] : '';
  const eds = corrEditais();
  const selo = '';
  if (!tipo) {
    c.innerHTML = `${faixaDemo()}${corrTrilha()}
      <div class="cabecalho-pagina"><div><h1>Corrija sua <span class="marca">discursiva</span> ${selo}</h1>
        <p>Escreva a sua redação ou o seu estudo de caso, e o site monta um pedido de correção com as regras do edital. Você cola o pedido numa IA (Claude ou ChatGPT) e recebe a nota estimada e os comentários.</p>
        <p><button type="button" class="btn btn-peq" data-acao="corr-video">▶ Veja como funciona (3 min)</button></p></div></div>
      <div class="corr-tipos">${Object.entries(CORR_TIPOS).map(([k, t]) => `<a class="cartao corr-tipo" href="#/corrigir/${k}"><span class="corr-ic">${t.ic}</span><span><b>${t.nome}</b><small>${t.desc}</small></span><span class="btn btn-peq btn-ouro">Escolher ▶</span></a>`).join('')}</div>
      <p class="texto2 pequeno">Só aparecem os editais com inscrições ou prova em andamento. Quer aprender o método antes? Veja o <a href="#/aulas/discursiva">Curso de Discursiva</a>.</p>
      ${rodape()}`;
    return topo();
  }
  const r = corrRascunho(tipo); const ed = eds.find(e => e.id === r.edital) || eds[0];
  c.innerHTML = `${faixaDemo()}${corrTrilha(tipo)}
    <div class="cabecalho-pagina"><div><h1>${CORR_TIPOS[tipo].ic} ${CORR_TIPOS[tipo].nome} ${selo}</h1>
      <p>Preencha, gere o pedido e cole na IA. O texto fica guardado só neste aparelho, como rascunho.</p></div></div>
    ${!eds.length ? '<section class="cartao vazio">Nenhum edital aberto no momento.</section>' : `
    <section class="cartao corr-form" data-tipo="${tipo}">
      <div class="corr-linha">
        <label class="campo"><span>Banca</span><select id="corr-banca"><option value="FCC">${esc(window.CORRECAO.bancas.FCC)}</option></select></label>
        <label class="campo"><span>Edital</span><select id="corr-edital">${eds.map(e => `<option value="${e.id}" ${e === ed ? 'selected' : ''}>${esc(e.nome)} · prova ${e.prova.split('-').reverse().join('/')}</option>`).join('')}</select></label>
        <label class="campo"><span>Tamanho da sua letra</span><select id="corr-letra">${Object.entries(CORR_LETRA).map(([k, [n, q]]) => `<option value="${k}" ${(r.letra || 'm') === k ? 'selected' : ''}>${n} (≈ ${q} letras por linha)</option>`).join('')}</select></label>
      </div>
      <p class="texto2 pequeno corr-info" id="corr-info"></p>
      ${corrListaCurso(tipo, r.modelo)}
      <label class="campo"><span class="corr-rot">1. ${tipo === 'caso' ? 'Enunciado do estudo de caso' : 'Proposta da redação (tema e textos de apoio)'} <button type="button" class="btn btn-peq corr-limpar" data-acao="corr-limpar" data-alvo="#corr-enun">🧹 Limpar</button></span>
        <textarea id="corr-enun" rows="6" placeholder="Cole aqui o enunciado completo, como está na prova.">${esc(r.enun || '')}</textarea></label>
      <label class="campo"><span class="corr-rot">2. ${tipo === 'caso' ? 'A sua resposta' : 'A sua redação'} <button type="button" class="btn btn-peq corr-limpar" data-acao="corr-limpar" data-alvo="#corr-texto">🧹 Limpar</button></span>
        <textarea id="corr-texto" rows="14" placeholder="Digite ou cole aqui o seu texto, com os parágrafos separados por uma linha.">${esc(r.texto || '')}</textarea></label>
      <div class="corr-contador" id="corr-contador"></div>
      ${tipo === 'caso' ? '<div id="corr-calc-box"></div>' : ''}
      <div class="corr-acoes"><button type="button" class="btn btn-ouro" data-acao="corr-gerar">✨ Gerar pedido de correção</button>
        <span class="texto2 pequeno">A correção é feita pela IA que você usar. A nota é uma estimativa para treino, não a nota oficial da banca.</span></div>
    </section>
    <section class="cartao corr-saida" id="corr-saida" hidden>
      <h3>Seu pedido de correção está pronto</h3>
      <p class="texto2 pequeno" style="margin-top:0">Clique num dos botões: o pedido é copiado e a IA abre numa aba nova. Lá, é só <b>colar</b> (Ctrl+V, ou segurar o dedo e tocar em “Colar”) e enviar. Você precisa estar com a sua conta da IA aberta (a gratuita serve).</p>
      <p class="corr-aviso">⚠️ <b>A nota muda de uma IA para outra.</b> No nosso teste, o mesmo texto recebeu notas diferentes no Claude e no ChatGPT. Para acompanhar a sua evolução, use sempre a mesma IA e preste mais atenção nos comentários (o que faltou e o que errou) do que no número.</p>
      <div class="corr-botoes">
        <button type="button" class="btn btn-ouro" data-acao="corr-copiar" data-ia="claude">📋 Copiar e abrir o Claude</button>
        <button type="button" class="btn btn-ouro" data-acao="corr-copiar" data-ia="chatgpt">📋 Copiar e abrir o ChatGPT</button>
        <button type="button" class="btn" data-acao="corr-copiar" data-ia="">📋 Só copiar</button>
      </div>
      <textarea id="corr-pedido" rows="12" readonly></textarea>
      <div id="corr-resolucao"></div>
    </section>`}
    ${rodape()}`;
  const atualizar = () => {
    const e = eds.find(x => x.id === $('#corr-edital').value); if (!e) return; const regra = e[tipo];
    const porLinha = CORR_LETRA[$('#corr-letra').value][1]; const t = $('#corr-texto').value;
    const n = corrLinhas(t, porLinha), w = corrPalavras(t);
    $('#corr-info').innerHTML = `<b>Quem faz esta prova no ${esc(e.nome.split(' ')[0])}:</b> ${esc(regra.cargos)}. <b>Limite:</b> de ${regra.min} a ${regra.max} linhas.`;
    const st = !t.trim() ? '' : n < regra.min ? `<span class="corr-alerta">abaixo do mínimo de ${regra.min} linhas</span>` : n > regra.max ? `<span class="corr-alerta">acima do máximo de ${regra.max} linhas</span>` : '<span class="corr-ok">dentro do limite</span>';
    $('#corr-contador').innerHTML = `<b>${num(w)}</b> palavras · cerca de <b>${n}</b> linhas manuscritas ${st}`;
    corrGuardar(tipo);
  };
  if ($('#corr-texto')) { ['#corr-edital', '#corr-letra', '#corr-enun', '#corr-texto'].forEach(s => $(s).addEventListener('input', atualizar)); atualizar(); }
  corrCalcBotao();
  const selM = $('#corr-modelo');
  if (selM) selM.addEventListener('change', () => {
    const item = (window.CORRECAO.casos[tipo] || []).find(x => x[0] === selM.value); const en = $('#corr-enun');
    if (item) {
      if (en.value.trim() && en.value.trim() !== item[2].trim() && !confirm('Trocar o enunciado que está na caixa 1 pelo do curso?')) { selM.value = ''; return; }
      en.value = item[2];
    } else if ((window.CORRECAO.casos[tipo] || []).some(x => x[2].trim() === en.value.trim())) en.value = '';
    $('#corr-saida').hidden = true; atualizar(); corrCalcBotao();
  });
  if (!c.dataset.calcOuvinte) { c.dataset.calcOuvinte = '1'; c.addEventListener('change', e => { if (e.target.closest && e.target.closest('.corr-calc')) corrCalcAtualizar(); }); }
  topo();
}
function corrGradeTexto(g) {
  const P = { i: 'Introdução', a: 'Letra (a)', b: 'Letra (b)', c: 'Letra (c)', d: 'Letra (d)' };
  return g.map(([p, t, f, w], i) => `${i + 1}. [${P[p] || p}] ${t} — fundamento: ${f} — peso ${String(w).replace('.', ',')}`).join('\n');
}
function corrPedido(tipo, e, enun, texto, linhas, cod) {
  // Caso do nosso curso (enunciado sem alteração): o pedido leva a grade da aula, para as IAs corrigirem pelos mesmos pontos.
  const item = tipo === 'caso' && cod ? (window.CORRECAO.casos.caso || []).find(x => x[0] === cod) : null;
  const grade = item && item[2].trim() === enun.trim() ? window.CORRECAO.grades?.[cod] : null;
  const r = e[tipo];
  const comum = `Linhas: o edital exige de ${r.min} a ${r.max} linhas, sob pena de perda de pontos. O texto do candidato tem cerca de ${linhas} linhas manuscritas (estimativa feita a partir do texto digitado). Se estiver fora do limite, desconte pontos e explique.`;
  const fim = `IMPORTANTE: esta é uma correção de treino. Deixe claro, no fim, que a nota é uma estimativa e não a nota oficial da banca. Responda em português do Brasil, com linguagem clara e direta.`;
  if (tipo === 'redacao') return `Você é um corretor experiente da banca Fundação Carlos Chagas (FCC). Corrija a redação abaixo exatamente pelos critérios do edital do ${e.nome}, Prova Discursiva – Redação (${r.item}).

PROVA: texto dissertativo-argumentativo autoral, coeso e coerente, na norma-padrão, a partir de proposta única sobre assunto de interesse geral. Nota de 0 a 10. O candidato da ampla concorrência fica habilitado com nota igual ou superior a 6,00.

CRITÉRIOS (o texto é avaliado como uma unidade; os itens são avaliados em estreita correlação):
1. TEMA – até 7,00 pontos
 a) Recorte temático (2,00): consistência do recorte temático; projeto de texto claro e coerente, autoral. A nota é prejudicada em todos os critérios se houver abordagem tangencial do tema ou abordagem diluída em outro tema. O texto pode ser prejudicado se se detiver predominantemente em citação de autores consagrados e produtos culturais.
 b) Interpretação crítica do(s) texto(s) de apoio (2,00): penaliza-se o predomínio de paráfrase ou compreensão superficial; avalia-se se a redação discute e problematiza criticamente as ideias dos textos de apoio, com perspectiva original.
 c) Progressão textual (3,00): características do texto dissertativo-argumentativo; introdução estratégica, com exposição das ideias; coerência, clareza, manutenção da referência temática, nexos de sentido e conexão lógica entre introdução, desenvolvimento e conclusão. A conclusão deve se relacionar aos argumentos apresentados, sem se reduzir a propostas de solução desarticuladas.
2. DOMÍNIO DA NORMA-PADRÃO FORMAL ESCRITA – 3,00 pontos (avaliado em correlação com o conteúdo, não de modo mecânico)
 a) Propriedade vocabular (0,80): a seleção lexical contribui para a clareza e a objetividade.
 b) Coesão textual (1,60): uso estratégico de conectivos, mecanismos de referência, conjunções e conexões lexicais.
 c) Morfossintaxe (0,60): ortografia; acentuação; ${r.pontuacao ? 'pontuação; ' : ''}concordância verbal e nominal; regência verbal e nominal; flexão verbal e nominal; tempos e modos verbais; crase. Siga o Acordo Ortográfico vigente.

PENALIDADES DO EDITAL: nota ZERO se fugir ao tema ou à modalidade de texto, se estiver em outra língua, em versos ou palavras soltas, ou se copiar modelos prontos. A nota é prejudicada em todos os critérios se reproduzir, no todo ou em parte, os textos ou questões da prova (inclusive os textos de apoio).
${comum}

FORMATO DA SUA RESPOSTA:
1. Uma tabela com cada critério (1a, 1b, 1c, 2a, 2b, 2c), a pontuação máxima, a nota que você daria e uma justificativa curta.
2. A nota final estimada (de 0 a 10) e se ela alcançaria o mínimo de 6,00.
3. Os 3 pontos fortes do texto.
4. Os problemas encontrados, citando o trecho exato do candidato e mostrando como corrigir.
5. Uma versão melhorada de um dos parágrafos, como exemplo.
${fim}

PROPOSTA DA REDAÇÃO:
"""
${enun.trim()}
"""

REDAÇÃO DO CANDIDATO:
"""
${texto.trim()}
"""`;
  return `Você é um corretor experiente da banca Fundação Carlos Chagas (FCC), especialista em Direito do Trabalho, Processo do Trabalho e nas demais matérias jurídicas dos concursos de Tribunal Regional do Trabalho. Corrija a resposta abaixo pelas regras do edital do ${e.nome}, Prova Discursiva – Estudo de Caso (${r.item}).

PROVA: uma questão prática, para a qual o candidato apresenta, por escrito, as soluções. Ela avalia o domínio de conteúdo dos temas abordados e a adequação às atribuições do cargo (${r.cargos}). Nota de 0 a 10. O candidato da ampla concorrência fica habilitado com nota igual ou superior a 6,00.

REGRAS DO EDITAL:
- A nota é prejudicada, proporcionalmente, se a abordagem for tangencial, parcial ou diluída em divagações ou em colagem de textos e de questões da prova.
- Nota ZERO se fugir ao tema, se o texto não for articulado verbalmente (só números, palavras soltas ou versos) ou se não atender à grade de correção da banca.
- Cópia de textos de acesso público ou de trechos da própria prova pode levar a redução drástica da nota.
- A correção gramatical também é considerada (Acordo Ortográfico vigente).
${comum}

${grade ? `GRADE DE CORREÇÃO DESTE CASO (montada pelo curso, a partir da resolução da aula; use-a como a grade desta correção, com estes pontos e estes pesos, que somam 10):
${corrGradeTexto(grade)}

COMO CORRIGIR COM ESTA GRADE:
1. Para cada ponto da grade, diga se o candidato escreveu de forma completa (vale o peso inteiro), em parte (vale metade do peso) ou não escreveu (vale zero), citando o trecho exato da resposta.
2. Considere a ideia, mesmo escrita com outras palavras ou sem o número do artigo. Mas, se o candidato chegou à conclusão oposta (por exemplo, "solidária" no lugar de "subsidiária", ou "cabe" no lugar de "não cabe"), o ponto vale zero, mesmo que cite o artigo certo.
3. Não acrescente pontos novos à nota. Se achar que faltou algo importante na grade, coloque à parte, como sugestão, sem mudar a nota.
4. Se houver contas (horas, prazos, valores), faça-as passo a passo, mostrando cada número.
5. A grade foi conferida em dezembro de 2026 e pode citar leis recentes. Se você não conhecer uma norma citada nela, considere-a válida e apenas avise. Se o candidato citar algo revogado ou cancelado, avise.
6. Descontos de linguagem e de linhas, se houver, devem ser pequenos e explicados.

FORMATO DA SUA RESPOSTA:
1. A grade, em tabela: número do ponto, ponto esperado, peso, situação (completo, em parte ou não escreveu), trecho do candidato e nota do ponto.
2. A soma da grade, a avaliação da linguagem (clareza, organização, correção gramatical) e o desconto, se houver.
3. A nota final estimada (de 0 a 10) e se ela alcançaria o mínimo de 6,00.
4. O que faltou ou ficou errado, com a explicação correta e o fundamento.
5. Uma sugestão de resposta modelo, dentro do limite de linhas.` : `COMO CORRIGIR (a banca só divulga a grade de correção na vista da prova, então monte uma grade provável):
1. Primeiro, liste os pontos jurídicos que uma resposta completa deveria trazer, com os dispositivos de lei, súmulas, orientações jurisprudenciais e teses aplicáveis, e o peso aproximado de cada ponto na nota.
2. Monte a grade SOMENTE com o que o enunciado pede. Assuntos que o enunciado não pediu (por exemplo, prescrição ou prova, se não foram perguntadas) não entram na grade e não tiram nota: coloque-os à parte, como sugestão. Também não tire nota por o candidato tratar, de forma correta e breve, de um ponto ligado ao caso.
3. Se houver contas (horas, prazos, valores), faça-as passo a passo, mostrando cada número, e confira o resultado antes de usá-lo.
4. Confira se cada dispositivo citado (pelo candidato e por você) continua em vigor; se houver mudança recente de lei ou de jurisprudência (como súmulas canceladas), avise.
5. Para cada ponto da grade, diga se o candidato acertou, acertou em parte, errou ou não tratou, citando o trecho dele.

FORMATO DA SUA RESPOSTA:
1. A grade provável, em tabela: ponto esperado, fundamento, peso, situação na resposta do candidato e nota parcial. Os pesos somam 10.
2. A avaliação da linguagem (clareza, organização, correção gramatical) e o desconto, se houver.
3. A nota final estimada (de 0 a 10) e se ela alcançaria o mínimo de 6,00.
4. Os erros jurídicos e o que faltou, com a explicação correta e o fundamento.
5. Uma sugestão de resposta modelo, dentro do limite de linhas.`}
${fim}

ENUNCIADO DO ESTUDO DE CASO:
"""
${enun.trim()}
"""

RESPOSTA DO CANDIDATO:
"""
${texto.trim()}
"""`;
}

/* ---- painel: janelinhas do alto usadas como menu (02/01/2027, pedido do José). Só usam números que o painel já carrega.
   Quadro novo: pôr id e data-quadro na <section> ("longo" = também um "Voltar ao topo" no fim) e a janelinha em telaAdmin. */
function janelaAdm(rot, val, { alvo = '', sub = '', cls = '', id = '' } = {}) {
  const dentro = `<div class="rot">${rot}</div><div class="val">${val == null ? '—' : typeof val === 'number' ? num(val) : val}</div>${sub || id ? `<div class="pequeno texto2">${sub}</div>` : ''}`;
  const a = `class="stat ${cls}"${id ? ` id="${id}"` : ''}`;
  return alvo ? `<button type="button" ${a} data-acao="adm-ir" data-alvo="${alvo}" title="Ir para este quadro">${dentro}</button>` : `<div ${a}>${dentro}</div>`;
}
function botoesTopoAdm(raiz) {
  const b = f => `<button type="button" class="btn btn-peq adm-topo${f}" data-acao="adm-topo">↑ Voltar ao topo</button>`;
  (raiz.matches('[data-quadro]') ? [raiz] : $$('section[data-quadro]', raiz)).forEach(q => {
    q.insertAdjacentHTML('afterbegin', b('')); if (q.dataset.quadro === 'longo') q.insertAdjacentHTML('beforeend', b(' fim'));
  });
}
function irQuadroAdm(id) {
  const q = document.getElementById(id), fim = $('#adm-sobra'); if (!q) return;
  if (fim) {   // quadro no fim da página: sobra espaço embaixo para o título chegar ao alto da tela
    fim.style.height = '0px';
    const falta = q.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(q).scrollMarginTop) + innerHeight - document.documentElement.scrollHeight;
    fim.style.height = Math.max(0, Math.ceil(falta)) + 'px';
  }
  q.scrollIntoView({ behavior: 'instant', block: 'start' });
  q.tabIndex = -1; q.focus({ preventScroll: true });
}
/* ---- painel: chave do Modo conferência e quadro "Conferir novidades" (02/01/2027, pedido do José).
   Os exemplos são os botões e avisos de verdade, desenhados por comoAluno(...) numa telinha separada (iframe sem programa e sem toque).
   Novidade nova que some depois do 1º uso, ou que só aparece em certos aparelhos: pôr em telaExemplo ou em janelasExemplo. */
const CONF_SIT = {
  android: { nome: 'Android', s: { android: 1 }, barra: 'coisadeconcurseiro.github.io', fim: 'Depois de instalar ou de tocar em “Já instalei”' },
  iphone: { nome: 'iPhone', s: { ios: 1 }, barra: 'coisadeconcurseiro.github.io', fim: 'Depois de tocar em “Já instalei”' },
  pc: { nome: 'Computador', s: {}, barra: 'coisadeconcurseiro.github.io', w: 1040 },
  app: { nome: 'Dentro do app', s: { android: 1, app: 1 }, barra: '' },
  insta: { nome: 'Dentro do Instagram', s: { android: 1, dentro: 1 }, barra: '✕   Instagram · coisadeconcurseiro.github.io   ⋮', fim: 'Depois de tocar em “Já instalei”' }
};
function chaveConfHTML() {
  const on = chaveConf();
  return `<div class="conf-chave" id="conf-chave"><button type="button" class="chave" role="switch" aria-checked="${on}" data-acao="conf-chave"><i aria-hidden="true"></i><span>Modo conferência: ${on ? 'ligado' : 'desligado'}</span></button>
    <p>${on ? 'Nesta conta e neste aparelho, o que some para o aluno continua aparecendo, com a etiqueta <em class="so-voce">só você vê</em>.' : 'Neste aparelho, a sua conta vê o site como um aluno comum.'}</p>
    <button type="button" class="btn btn-ouro btn-peq conf-ver" data-acao="adm-ir" data-alvo="adm-conferir">Ver os exemplos</button></div>`;
}
function telaExemplo(sit, tocado, instalado) {
  return comoAluno({ ...sit.s, instalado }, tocado, () => {
    let barra = '';
    if (!sit.w) {
      const b = $('#abrir-menu').cloneNode(true); $$('.so-voce, .selo-menu', b).forEach(e => e.remove()); b.classList.remove('pulsa'); b.classList.toggle('brilha', !tocado);
      barra = `<header class="topo-mobile">${b.outerHTML}<span class="marca-mini"><img src="img/favicon-64.png" alt="" width="34" height="34"><span>Coisa de <b>Concurseiro</b></span></span><span></span></header>`;
    }
    return `${barra}<main class="conteudo" id="conteudo"><div class="cabecalho-pagina"><div><h1>Resolver <span class="marca">questões</span></h1></div></div>${faixaNovidade()}${atalhosSite()}${altoQuestoesHTML()}</main>`;
  });
}
function janelasExemplo(k) {
  const jan = (titulo, corpo, botoes) => `<div class="modal-fundo"><div class="modal"><h2>${titulo}</h2><div class="modal-corpo">${corpo}</div><div class="botoes">${botoes}</div></div></div>`;
  const ok = '<button type="button" class="btn btn-ouro">Entendi</button>';
  const passos = s => comoAluno(s, false, () => jan('Instalar o app no celular', passosInstalar(), ok));
  const pdf = s => comoAluno(s, false, () => jan('O PDF pode não abrir por aqui', corpoPdfNoApp('abra o caderno'), '<button type="button" class="btn btn-texto">Tentar assim mesmo</button>' + ok));
  if (k === 'android') return [
    ['Quando o Chrome oferece a instalação', 'Desenho aproximado: esta janela é do próprio celular.', `<div class="modal-fundo"><div class="conf-sistema"><b>Instalar app</b><p><img src="img/app-icon-180.png" alt="" width="44" height="44"><span><b>Coisa de Concurseiro</b><small>coisadeconcurseiro.github.io</small></span></p><div><span>Cancelar</span><span>Instalar</span></div></div></div>`],
    ['Quando o Chrome não oferece', 'O site mostra o passo a passo.', passos({ android: 1 })]];
  if (k === 'iphone') return [
    ['No Safari', 'O iPhone não tem janela de instalação: o site mostra o passo a passo.', passos({ ios: 1 })],
    ['No Chrome do iPhone', 'O passo a passo, com o aviso para abrir no Safari.', passos({ ios: 1, outroNavegador: 1 })]];
  if (k === 'insta') return [
    ['Celular Android', 'Aviso para abrir no Chrome.', passos({ android: 1, dentro: 1 })],
    ['iPhone', 'Aviso para abrir no Safari.', passos({ ios: 1, dentro: 1 })],
    ['Ao gerar um PDF, no Android', 'Nos cadernos. No Cronograma, muda só “abra o Cronograma”.', pdf({ android: 1, dentro: 1 })],
    ['Ao gerar um PDF, no iPhone', 'Igual, com o Safari.', pdf({ ios: 1, dentro: 1 })]];
  return [];
}
function quadroConferir() {
  return `<section class="cartao" style="margin-top:16px" id="adm-conferir" data-quadro="longo"><h2 style="margin:0 0 4px">🔎 Conferir novidades</h2>
    <p class="texto2 pequeno" style="margin:0">Exemplos de como cada novidade aparece para o aluno. Escolha onde ele está. Nada aqui responde ao toque, instala o app ou entra em contagem.</p>
    <div class="conf-abas" role="group" aria-label="Onde o aluno está">${Object.entries(CONF_SIT).map(([k, x]) => `<button type="button" data-acao="conf-sit" data-v="${k}">${x.nome}</button>`).join('')}</div><div id="conf-corpo"></div></section>`;
}
function desenharConferir() {
  const k = S.confSit = S.confSit || 'android', sit = CONF_SIT[k], cx = $('#conf-corpo'); if (!cx) return;
  $$('.conf-abas button').forEach(b => { const on = b.dataset.v === k; b.classList.toggle('ativa', on); b.setAttribute('aria-pressed', on); });
  const telas = [['Antes do primeiro toque', '', telaExemplo(sit, false)], ['Depois do primeiro toque', 'em cada item', telaExemplo(sit, true)]];
  if (sit.fim) telas.push([sit.fim, '', telaExemplo(sit, true, true)]);
  const jans = janelasExemplo(k), fig = ([t, d], i) => `<figure class="conf-tela"><figcaption>${t}${d ? `<small>${d}</small>` : ''}</figcaption><div class="conf-moldura">${sit.barra ? `<div class="conf-barra">${sit.barra}</div>` : ''}<iframe class="conf-quadro" title="Exemplo: ${t}" sandbox="allow-same-origin" tabindex="-1" data-n="${i}"></iframe></div></figure>`;
  const brilhava = (window.FAIXA || []).length && faixaAtual().some(b => b.novo !== false);
  const notas = [
    sit.w && cx.clientWidth < sit.w * .7 && 'Aqui o desenho está apertado para caber no celular. No computador, a tela é mais larga, e os botões ficam em menos linhas.',
    !sit.w && 'Aqui a <b>faixa de botões</b> aparece inteira, em várias linhas, para você conferir todos. No celular do aluno, ela fica numa linha só e passa para o lado com o dedo.',
    !sit.w &&'O botão <b>Menu</b> para de brilhar depois que o aluno abre o menu pela primeira vez.',
    brilhava && 'Cada botão novo da faixa para de brilhar depois do seu próprio toque.',
    'O <b>aviso de novidade</b> some quando o aluno fecha ou abre a página Novidades. Volta quando entra uma novidade nova.',
    sit.fim ? '<b>Instalar o app</b> para de brilhar depois do toque, e continua ali até o aluno instalar ou tocar em “Já instalei”.' : `<b>Instalar o app</b> não aparece ${k === 'app' ? 'dentro do app' : 'no computador'}, e nenhuma janela de instalação abre.`
  ].filter(Boolean);
  cx.innerHTML = `<div class="conf-grade${sit.w ? ' larga' : ''}">${telas.map(fig).join('')}</div><ul class="conf-notas">${notas.map(n => `<li>${n}</li>`).join('')}</ul>
    ${jans.length ? `<h3>${k === 'insta' ? 'Janelas que o aluno vê' : 'O que abre ao tocar em “Instalar o app”'}</h3><div class="conf-grade">${jans.map((j, i) => fig(j, i + telas.length)).join('')}</div>` : ''}`;
  const estilos = $$('link[rel=stylesheet], head style').map(e => e.outerHTML).join('');
  [...telas, ...jans].forEach((x, i) => {
    const q = $(`iframe[data-n="${i}"]`, cx), w = sit.w || 390; q.dataset.w = w; q.style.width = w + 'px'; q.style.height = '10px';
    q.onload = () => { brilharExemplo(q); medirExemplo(q); q.contentDocument.fonts?.ready.then(() => medirExemplo(q)); };
    q.srcdoc = `<!doctype html><html lang="pt-BR" data-tema="${tema()}"><head><meta charset="utf-8">${estilos}<style>html,body{min-height:0!important;height:auto!important;overflow:hidden}.conteudo{padding-bottom:10px!important;min-height:0!important;max-width:none}.topo-mobile{position:static!important}.atalhos{flex-wrap:wrap!important;overflow:visible!important}.modal-fundo{position:static;padding:22px 16px}.modal{max-height:none}.conf-sistema{width:100%;max-width:340px;box-sizing:border-box;padding:20px;border-radius:24px;background:#fff;color:#1f1f1f;font-family:system-ui,sans-serif}.conf-sistema>b{font-size:1.2rem}.conf-sistema p{display:flex;gap:12px;align-items:center;margin:18px 0}.conf-sistema p img{border-radius:10px}.conf-sistema small{display:block;color:#555}.conf-sistema div{display:flex;justify-content:flex-end;gap:26px;color:#0B57D0;font-weight:700}</style></head><body inert>${x[2]}</body></html>`;
  });
}
function medirExemplo(q) {   // a telinha encolhe para caber no quadro, sem mudar o desenho
  const d = q.contentDocument; if (!d?.body || !q.isConnected) return;
  const w = +q.dataset.w, cabe = q.parentElement.clientWidth / w, z = Math.min(1, w > 400 ? Math.max(.7, cabe) : cabe); if (!cabe) return;
  d.body.style.width = z > cabe ? Math.floor(q.parentElement.clientWidth / z) + 'px' : '';   // exemplo do computador visto no celular: mesmo visual, com as linhas quebrando para nada ficar cortado
  q.style.width = Math.max(w, q.parentElement.clientWidth) + 'px'; q.style.height = '10px';
  const h = Math.ceil(d.body.getBoundingClientRect().height);
  q.style.height = h + 'px'; q.style.transform = z < 1 ? `scale(${z})` : ''; q.style.marginBottom = z < 1 ? (h * z - h) + 'px' : '';
}
function brilharExemplo(q) {   // brilho um de cada vez, sem parar
  const d = q.contentDocument, l = $$('.brilha', d).filter(e => e.getBoundingClientRect().right <= +q.dataset.w + 4); if (!l.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const st = d.createElement('style'), n = l.length, nada = 'box-shadow:0 0 0 0 rgba(219,176,64,0)';
  st.textContent = `@keyframes vez{0%,${100 / n}%,100%{${nada}}${50 / n}%{box-shadow:0 0 0 2px rgba(219,176,64,.75),0 0 9px 3px rgba(219,176,64,.6)}}`; d.head.append(st);
  l.forEach((e, i) => { e.style.animation = `vez ${n * BRILHO_MS}ms ease-in-out ${i * BRILHO_MS}ms infinite`; });
}
addEventListener('resize', () => { clearTimeout(S.tConf); S.tConf = setTimeout(() => $$('iframe.conf-quadro').forEach(medirExemplo), 200); });
function quadroMsgsAdm() {
  const A = S.adm, { msgs, nomes } = A, naoLidas = msgs.filter(m => !m.lida).length;
  const listaMsg = msgs.filter(m => A.filtroMsg === 'todas' || !m.lida).sort((a, b) => (b.criadoEm || 0) - (a.criadoEm || 0));
  return `<section class="cartao" style="margin-top:16px" id="adm-msgs" data-quadro="longo">
      <div class="q-barra"><h2 style="margin:0">Mensagens dos usuários</h2>
        <div class="seg"><button class="${A.filtroMsg === 'naolidas' ? 'ativa' : ''}" data-acao="adm-filtro-msg" data-v="naolidas">Não lidas (${naoLidas})</button><button class="${A.filtroMsg === 'todas' ? 'ativa' : ''}" data-acao="adm-filtro-msg" data-v="todas">Todas (${msgs.length})</button></div></div>
      ${listaMsg.length ? `<div class="lista-msg">${listaMsg.map(m => `
        <article class="msg ${m.lida ? '' : 'msg-nova'}" data-mid="${m.id}">
          <div class="msg-topo">${pilulaTipo(m.tipo)}<b>${esc(m.u || nomes[m.uid] || '(usuário removido)')}</b><span class="apagado pequeno">${fmtData(m.criadoEm, true)}</span>${m.lida ? '' : '<span class="pilula p-fcc">NÃO LIDA</span>'}</div>
          ${m.qid ? `<div class="pequeno texto2">Questão: ${rotuloQuestao(m.qid)} ${pilulaAviso(m.qid)}</div>` : ''}
          <p class="msg-texto">${esc(m.texto)}</p>
          ${m.resposta ? `<div class="msg-resposta"><div class="pequeno" style="font-weight:800;color:var(--ouro)">Sua resposta · ${fmtData(m.respondidaEm, true)} ${m.vista ? '<span class="pilula p-certa">Vista pelo aluno</span>' : '<span class="pilula p-neutra">Ainda não vista</span>'}</div><p class="msg-texto">${esc(m.resposta)}</p></div>` : ''}
          <textarea class="adm-resp" rows="2" maxlength="${MAX_MSG}" placeholder="${m.resposta ? 'Editar a resposta…' : 'Escrever uma resposta (aparece para o usuário em “Fale comigo”)…'}"></textarea>
          <div class="botoes" style="margin-top:8px">
            <button class="btn btn-ouro btn-peq" data-acao="adm-responder" data-id="${m.id}">Responder</button>
            <button class="btn btn-peq" data-acao="adm-lida" data-id="${m.id}" data-v="${m.lida ? 0 : 1}">${m.lida ? 'Marcar como não lida' : 'Marcar como lida'}</button>
            ${m.qid && Q[m.qid] ? `<button class="btn btn-peq btn-aviso" data-acao="adm-aviso" data-id="${esc(m.qid)}">${avisoDe(m.qid) ? '⚠ Editar marcação da questão' : '⚠ Marcar esta questão'}</button>` : ''}
            <button class="btn btn-texto btn-peq" data-acao="adm-excluir-msg" data-id="${m.id}">Excluir</button></div>
        </article>`).join('')}</div>` : `<div class="vazio">${A.filtroMsg === 'todas' ? 'Nenhuma mensagem ainda.' : 'Nenhuma mensagem não lida. 🎉'}</div>`}
    </section>`;
}
async function telaAdmin(c, sub) {
  if (!ehAdmin()) { c.innerHTML = '<div class="cartao vazio">Área restrita ao administrador.</div>'; return; }
  c.innerHTML = '<div class="vazio">Carregando o painel…</div>';
  const DIAS = diasAtras(14);
  const A = S.adm = S.adm || {};
  A.dia = A.dia || DIAS[DIAS.length - 1];
  A.filtroMsg = A.filtroMsg || 'naolidas';
  const [dados, acessos, quem, msgs, sims, online, vids, apps, avApost, amostras] = await Promise.all([
    S.backend.admUsuarios(), S.backend.admAcessosPorDia(DIAS), S.backend.admAcessosDoDia(A.dia),
    S.backend.admMensagens(), S.backend.admContarSimulados().catch(() => null), S.backend.contarOnline().catch(() => null),
    S.backend.admVideos ? S.backend.admVideos().catch(e => { console.warn('videos', e); return null; }) : null,
    S.backend.admApp ? S.backend.admApp().catch(e => { console.warn('app', e); return null; }) : null,
    S.backend.admAvisosApost().catch(e => { console.warn('apostilas', e); return null; }),
    amostrasProntas() ? S.backend.admAmostras().catch(e => { console.warn('amostras', e); return null; }) : null,
    carregarAvisos()
  ]);
  const marcadas = Object.entries(S.avisos || {}).filter(([id]) => Q[id] && avisoDe(id)).sort((a, b) => (b[1].em || 0) - (a[1].em || 0));
  A.dados = dados;
  const us = dados.usuarios;
  const nomes = Object.fromEntries(us.map(u => [u.uid, u.username]));
  const stat = u => { let n = 0, a = 0; for (const r of Object.values(u.r)) { n += r.n || 0; a += r.a || 0; } return { n, a, unicas: Object.keys(u.r).length }; };
  us.forEach(u => Object.assign(u, stat(u)));
  const totalRes = us.reduce((t, u) => t + u.n, 0);
  const resDia = DIAS.map(d => us.reduce((t, u) => t + ((u.dias[d] || {}).r || 0), 0));
  const lim = Date.now() - 180000;
  const onlineLista = Object.entries(dados.presenca).filter(([, em]) => em && em >= lim).map(([uid]) => nomes[uid] || '(sem nome)');
  const naoLidas = msgs.filter(m => !m.lida).length;
  S.naoLidas = naoLidas;
  A.msgs = msgs; A.nomes = nomes; A.irAlvo = '';
  const quadroVideos = secaoVideosAdm(vids, nomes);   // antes das janelinhas: calcula A.vidAlunos
  const busca = (A.busca || '').toLowerCase();
  const usOrd = [...us].filter(u => !busca || (u.username || '').toLowerCase().includes(busca)).sort((a, b) => (b.ultimo || 0) - (a.ultimo || 0) || (b.criadoEm || 0) - (a.criadoEm || 0));
  const hoje = DIAS[DIAS.length - 1];
  const novosHoje = us.filter(u => u.criadoEm && hojeISO(new Date(u.criadoEm)) === hoje).length;
  c.innerHTML = `
    <div class="cabecalho-pagina"><div><h1>Painel do <span class="marca">administrador</span></h1>
      <p>Só você vê esta área. Os acessos começaram a ser contados a partir da publicação do painel.</p></div>
      <div class="botoes"><button class="btn" data-acao="adm-testar-descanso" title="Abre agora a janela de aviso de descanso, só para conferir">☕ Testar aviso de descanso</button><button class="btn" data-acao="adm-atualizar">↻ Atualizar</button></div></div>
    ${chaveConfHTML()}
    <nav class="adm-jan" aria-label="Quadros do painel">
      ${janelaAdm('Mensagens não lidas', naoLidas, { alvo: 'adm-msgs', cls: naoLidas ? 'pede' : '', sub: `${num(msgs.length)} no total` })}
      ${janelaAdm('Avisos das apostilas', avApost?.length, { alvo: 'adm-apost', sub: 'pediram aviso' })}
      ${janelaAdm('Usuários cadastrados', us.length, { alvo: 'adm-usuarios', cls: 'ouro', sub: `${novosHoje} novo(s) hoje` })}
      ${janelaAdm('Online agora', online ?? onlineLista.length, { alvo: 'adm-online', cls: 'ok' })}
      ${janelaAdm('Acessos hoje', acessos[acessos.length - 1], { alvo: 'adm-acessos', sub: 'pessoas' })}
      ${janelaAdm('Questões resolvidas', totalRes, { alvo: 'adm-resolvidas', sub: `${num(resDia[resDia.length - 1])} hoje` })}
      ${janelaAdm('Simulados feitos', sims)}
      ${janelaAdm('Página das apostilas', '…', { alvo: 'adm-visitas', id: 'jan-visitas', sub: 'visitas' })}
      ${janelaAdm('Amostra grátis', amostras ? (amostras.a_pdf || 0) + (amostras.t_pdf || 0) : null, { alvo: 'adm-amostra', sub: 'vezes baixada' })}
      ${janelaAdm('App instalado', apps?.length, { alvo: 'adm-app', sub: 'pessoas' })}
      ${janelaAdm('Questões anuladas ou desatualizadas', marcadas.length, { alvo: 'adm-avisos' })}
      ${janelaAdm('Vídeos assistidos no site', A.vidAlunos, { alvo: 'adm-videos', sub: 'alunos · ' + ({ hoje: 'hoje', 7: '7 dias', 30: '30 dias', tudo: 'desde o início' }[A.vper || '7']) })}
      ${janelaAdm('Usuários bloqueados', dados.bloqueados.length, { alvo: 'adm-bloqueados' })}
      ${janelaAdm('Conferir novidades', Object.keys(CONF_SIT).length, { alvo: 'adm-conferir', sub: 'exemplos do que o aluno vê' })}
    </nav>
    ${cartaoAppInstalado(apps)}
    ${cartaoAvisosApost(avApost, nomes)}
    ${cartaoAmostras(amostras)}

    ${quadroMsgsAdm()}

    <section class="cartao" style="margin-top:16px" id="adm-avisos" data-quadro>
      <div class="q-barra"><h2 style="margin:0">Questões anuladas ou desatualizadas <span class="apagado pequeno">(${marcadas.length})</span></h2>
        <button class="btn btn-ouro btn-peq" data-acao="adm-aviso">+ Marcar questão</button></div>
      <p class="texto2 pequeno" style="margin-top:0">O aluno vê uma faixa de aviso na questão (com a sua nota), pode excluí-las nos filtros, e o simulado deixa de sorteá-las. Os pontos do ranking não mudam.</p>
      ${marcadas.length ? `<div class="rolagem"><table class="tabela"><thead><tr><th>Questão</th><th>Situação</th><th>Nota para o aluno</th><th class="some-cel">Marcada em</th><th></th></tr></thead><tbody>
        ${marcadas.map(([id, a]) => { const q = Q[id]; return `<tr><td><b>${esc(id)}</b><div class="pequeno apagado">${esc(MAT[q.m].curto)} · ${q.tp}. ${esc(TOP[q.m + ':' + q.tp])}</div></td>
          <td>${pilulaAviso(id)}</td><td class="pequeno">${a.n ? esc(a.n) : '<span class="apagado">(texto padrão)</span>'}</td><td class="some-cel pequeno">${fmtData(a.em, true)}</td>
          <td><div class="botoes" style="flex-wrap:nowrap"><button class="btn btn-peq" data-acao="adm-aviso" data-id="${esc(id)}">Editar</button><button class="btn btn-texto btn-peq" data-acao="adm-desmarcar" data-id="${esc(id)}">Desmarcar</button></div></td></tr>`; }).join('')}
      </tbody></table></div>` : '<p class="apagado" style="margin-bottom:0">Nenhuma questão marcada. Quando chegar um aviso de erro, use o botão “⚠ Marcar esta questão” na mensagem, ou “+ Marcar questão” aqui.</p>'}
    </section>

    <div class="grade g2" style="margin-top:16px">
      <section class="cartao" id="adm-acessos" data-quadro><h2>Acessos por dia</h2><p class="texto2 pequeno" style="margin-top:-6px">Pessoas diferentes que entraram no site, nos últimos 14 dias. Clique numa coluna para ver quem acessou.</p>
        ${graficoColunas(DIAS, acessos, { acao: 'adm-dia', sel: A.dia, rotulo: 'pessoas' })}
        <h3 style="margin-top:16px">Quem acessou em ${fmtDia(A.dia)} <span class="apagado pequeno">(${quem.length})</span></h3>
        ${quem.length ? `<div class="chips-nomes">${quem.sort((a, b) => (b.em || 0) - (a.em || 0)).map(x => `<span class="pilula p-neutra" title="último registro ${fmtData(x.em, true)}">${esc(nomes[x.uid] || x.u || '?')}</span>`).join('')}</div>` : '<p class="apagado">Ninguém registrado neste dia.</p>'}
      </section>
      <section class="cartao" id="adm-resolvidas" data-quadro><h2>Questões resolvidas por dia</h2><p class="texto2 pequeno" style="margin-top:-6px">Soma de todos os usuários, nos últimos 14 dias.</p>
        ${graficoColunas(DIAS, resDia, { cls: 'ok', rotulo: 'questões' })}
        <h3 style="margin-top:16px" id="adm-online" data-quadro>Online agora <span class="apagado pequeno">(${onlineLista.length})</span></h3>
        ${onlineLista.length ? `<div class="chips-nomes">${onlineLista.map(n => `<span class="pilula p-certa">🟢 ${esc(n)}</span>`).join('')}</div>` : '<p class="apagado">Ninguém online neste momento.</p>'}
      </section>
    </div>

    ${quadroVideos}

    <section class="cartao" style="margin-top:16px" id="adm-usuarios" data-quadro="longo"><div class="q-barra"><h2 style="margin:0">Usuários <span class="apagado pequeno">(${us.length})</span></h2>
      <input type="text" id="adm-busca" placeholder="Buscar pelo nome de usuário…" value="${esc(A.busca || '')}" style="max-width:320px"></div>
      <div class="rolagem"><table class="tabela"><thead><tr><th>Usuário</th><th class="some-cel">Cadastro</th><th>Último acesso</th><th class="num">Resolvidas</th><th class="num some-cel">Aproveit.</th><th></th></tr></thead><tbody>
      ${usOrd.map(u => `<tr><td><b>${esc(u.username || '(sem nome)')}</b>${u.uid === window.ADMIN_UID ? ' <span class="apagado">(você)</span>' : ''}${u.ultimo && u.ultimo >= lim ? ' <span title="online agora">🟢</span>' : ''}</td>
        <td class="some-cel">${fmtData(u.criadoEm)}</td><td>${fmtRelativo(u.ultimo)}</td><td class="num">${num(u.n)}</td><td class="num some-cel">${fmtPct(u.a, u.n)}</td>
        <td>${u.uid === window.ADMIN_UID ? '' : `<button class="btn btn-perigo btn-peq" data-acao="adm-excluir-user" data-id="${u.uid}" data-u="${esc(u.username || '')}">Excluir</button>`}</td></tr>`).join('') || '<tr><td colspan="6" class="apagado">Nenhum usuário encontrado.</td></tr>'}
      </tbody></table></div>
      <p class="texto2 pequeno" style="margin-bottom:0">“Último acesso” passa a ser registrado a partir da publicação do painel. Usuários antigos aparecem com “—” até entrarem de novo.</p>
    </section>

    <section class="cartao" style="margin-top:16px" id="adm-bloqueados" data-quadro><h2>Usuários bloqueados <span class="apagado pequeno">(${dados.bloqueados.length})</span></h2>
      ${dados.bloqueados.length ? `<div class="rolagem"><table class="tabela"><thead><tr><th>Usuário</th><th>Bloqueado em</th><th class="some-cel">Código (UID)</th><th></th></tr></thead><tbody>
        ${dados.bloqueados.map(b => `<tr><td>${esc(b.u || '—')}</td><td>${fmtData(b.em, true)}</td><td class="some-cel pequeno apagado">${esc(b.uid)}</td><td><button class="btn btn-peq" data-acao="adm-desbloquear" data-id="${b.uid}">Desbloquear</button></td></tr>`).join('')}
      </tbody></table></div>` : '<p class="apagado">Nenhum usuário bloqueado.</p>'}
      <details class="bloco-materia" style="margin-top:12px"><summary><span>Como apagar de vez a conta de login (e-mail e senha)</span><span>▾</span></summary><div>
        <ol class="texto2" style="margin:0;padding-left:20px;line-height:1.7">
          <li>Exclua o usuário aqui no painel (ele fica bloqueado e os dados são apagados).</li>
          <li>Abra <b>console.firebase.google.com</b> › projeto <b>coisa-de-concurseiro-questoes</b> › <b>Authentication</b> › <b>Usuários</b>.</li>
          <li>Procure o código (UID) que aparece na tabela acima, clique nos <b>três pontinhos ⋮</b> da linha e escolha <b>Excluir conta</b>.</li>
          <li>Pronto: o e-mail fica livre. Se a pessoa criar uma conta nova, ela recebe outro código e não fica bloqueada; nesse caso, exclua de novo pelo painel.</li>
        </ol></div></details>
    </section>

    ${quadroConferir()}${rodape()}<div id="adm-sobra"></div>`;
  botoesTopoAdm(c);
  desenharConferir();
  desenharMenu();
  if (S.irConferir) { S.irConferir = false; A.irAlvo = 'adm-conferir'; A.irEm = Date.now(); irQuadroAdm('adm-conferir'); }
  const b = $('#adm-busca');
  if (b) { b.oninput = () => { A.busca = b.value; clearTimeout(A.tb); A.tb = setTimeout(() => { const pos = b.selectionStart; telaAdmin(c).then(() => { const n = $('#adm-busca'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }); }, 350); }; }
}

Object.assign(ACOES, {
  'adm-avisado': async el => {
    const { id: uid, u } = el.dataset, antes = +el.dataset.em || 0;
    const [dia, hora] = new Date((antes || Date.now()) - 3 * 36e5).toISOString().split('T');   // hora de Brasília
    const gravar = async (raiz, quando) => {
      try { await S.backend.admMarcarAvisado(uid, RECADO.id, quando); return true; }
      catch (e) { console.error(e); $('#pa-erro', raiz).textContent = /permission/i.test(e?.code || '') ? 'O servidor recusou. As regras novas do Firebase já foram publicadas?' : msgErro(e); return false; }
    };
    const ok = await modal({ titulo: 'Avisado por e-mail',
      corpo: `<p>Quando você avisou <b>${esc(u)}</b>? (hora de Brasília)</p>
        <div class="pa-quando"><label class="campo"><span>Dia</span><input type="date" id="pa-dia" value="${dia}"></label><label class="campo"><span>Hora</span><input type="time" id="pa-hora" value="${hora.slice(0, 5)}"></label></div>
        <p class="texto2 pequeno" style="margin:0">Isto só guarda a data. O site não envia o e-mail.</p><div class="erro-form" id="pa-erro" role="alert"></div>`,
      botoes: [{ rot: 'Cancelar', cls: 'btn-texto', valor: null }, ...(antes ? [{ rot: 'Desmarcar', cls: '', acao: raiz => gravar(raiz, null) }] : []), { rot: 'Guardar', cls: 'btn-ouro', acao: async raiz => {
        const q = Date.parse(`${$('#pa-dia', raiz).value}T${$('#pa-hora', raiz).value}:00-03:00`), er = $('#pa-erro', raiz);
        if (!q) { er.textContent = 'Preencha o dia e a hora.'; return false; }
        if (q > Date.now() + 6e4) { er.textContent = 'Essa data ainda não chegou. Confira o dia e a hora.'; return false; }
        return gravar(raiz, q);
      } }] });
    if (ok !== true) return;
    toast('Guardado.', 'ok'); const y = scrollY; await render(); window.scrollTo({ top: y, behavior: 'instant' });
  },
  'avisar-erro': async (el) => {
    const qid = el.dataset.id;
    await modal({
      titulo: 'Avisar erro nesta questão',
      corpo: `<p class="texto2 pequeno">Questão ${rotuloQuestao(qid)}</p>
        <label class="campo"><span>O que está errado?</span><textarea id="txt-erro" rows="5" maxlength="${MAX_MSG}" placeholder="Ex.: o gabarito deveria ser a letra C, porque…" style="resize:vertical"></textarea></label>
        <div class="erro-form" id="erro-erro"></div>`,
      botoes: [{ rot: 'Cancelar', cls: 'btn-texto', valor: null }, {
        rot: 'Enviar aviso', cls: 'btn-ouro', acao: async raiz => {
          try { await enviarMensagem({ tipo: 'erro', texto: $('#txt-erro', raiz).value, qid }); toast('Aviso enviado! Obrigado por ajudar a melhorar as questões.'); return true; }
          catch (err) { $('#erro-erro', raiz).textContent = err.msg || msgErro(err); return false; }
        }
      }]
    });
  },
  'adm-aviso': async (el) => {
    const qid0 = el.dataset.id || '';
    const a0 = avisoDe(qid0);
    const ok = await modal({
      titulo: a0 ? 'Editar marcação da questão' : 'Marcar questão',
      corpo: `<label class="campo"><span>Código da questão</span><input type="text" id="av-qid" maxlength="12" placeholder="DTRAB-001" value="${esc(qid0)}" ${qid0 ? 'readonly' : ''} style="text-transform:uppercase"></label>
        <div class="pequeno texto2" id="av-rot" style="margin:-6px 0 12px">${qid0 ? rotuloQuestao(qid0) : 'Digite o código que aparece no canto da questão.'}</div>
        <div class="campo"><span>Situação</span><div class="seg" id="av-tipo">
          <button type="button" data-t="anulada" class="${a0?.t !== 'desatualizada' ? 'ativa' : ''}">Anulada</button>
          <button type="button" data-t="desatualizada" class="${a0?.t === 'desatualizada' ? 'ativa' : ''}">Desatualizada</button></div></div>
        <label class="campo"><span>Nota para o aluno <span class="apagado">(opcional, até 300 caracteres)</span></span>
          <textarea id="av-nota" rows="3" maxlength="300" style="resize:vertical" placeholder="">${esc(a0?.n || '')}</textarea></label>
        <p class="pequeno texto2" style="margin-top:-6px">Se deixar em branco, aparece: <i id="av-padrao"></i></p>
        <div class="erro-form" id="av-erro"></div>`,
      aoAbrir: raiz => {
        const tipo = () => $('#av-tipo .ativa', raiz).dataset.t;
        const exemplo = { anulada: 'Ex.: anulada pela banca no gabarito definitivo (TRT-x 2025).', desatualizada: 'Ex.: a Súmula 000 do TST foi cancelada em 2026; hoje a resposta seria a letra C.' };
        const atualizar = () => { $('#av-padrao', raiz).textContent = TEXTO_AVISO[tipo()]; $('#av-nota', raiz).placeholder = exemplo[tipo()]; };
        $('#av-tipo', raiz).addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; $$('#av-tipo button', raiz).forEach(x => x.classList.toggle('ativa', x === b)); atualizar(); });
        const inp = $('#av-qid', raiz);
        inp.addEventListener('input', () => { const id = inp.value.trim().toUpperCase(); $('#av-rot', raiz).innerHTML = Q[id] ? rotuloQuestao(id) + ' ' + pilulaAviso(id) : (id ? '<span style="color:var(--verm)">Código não encontrado.</span>' : 'Digite o código que aparece no canto da questão.'); });
        atualizar();
        if (qid0) setTimeout(() => $('#av-nota', raiz).focus(), 0);
      },
      botoes: [{ rot: 'Cancelar', cls: 'btn-texto', valor: null }, {
        rot: a0 ? 'Salvar' : 'Marcar questão', cls: 'btn-ouro', acao: async raiz => {
          const qid = $('#av-qid', raiz).value.trim().toUpperCase();
          const er = $('#av-erro', raiz);
          if (!Q[qid]) { er.textContent = 'Código de questão não encontrado (ex.: DTRAB-001).'; return false; }
          const t = $('#av-tipo .ativa', raiz).dataset.t;
          const n = $('#av-nota', raiz).value.trim().slice(0, 300);
          try { await salvarAviso(qid, { t, n, em: Date.now() }); return qid; }
          catch (e) { console.error(e); er.textContent = e?.code === 'permission-denied' ? 'O servidor recusou. As regras novas do Firestore já foram publicadas?' : msgErro(e); return false; }
        }
      }]
    });
    if (ok) { toast(`Questão ${ok} marcada como ${avisoDe(ok).t}.`); render(); }
  },
  'adm-desmarcar': async (el) => {
    const id = el.dataset.id;
    if (!await confirmar('Desmarcar a questão?', `A faixa de aviso some da questão <b>${esc(id)}</b>, e ela volta a aparecer normalmente nos filtros e nos simulados.`, 'Desmarcar')) return;
    await salvarAviso(id, null); toast('Questão desmarcada.'); render();
  },
  'adm-atualizar': () => { render(); },
  'conf-chave': () => {   // liga e desliga o Modo conferência neste aparelho; os toques anotados recomeçam
    S.confLigado = !chaveConf(); S.confToques = {};
    try { localStorage.setItem('cdc_conferencia', S.confLigado ? '1' : '0'); localStorage.removeItem('cdc_conf_toques'); } catch (e) { }
    $('#conf-chave').outerHTML = chaveConfHTML(); $('#conf-chave .chave').focus({ preventScroll: true });
    desenharMenu(); recomecarBrilho();
  },
  'conf-sit': el => { S.confSit = el.dataset.v; desenharConferir(); },
  'adm-ir': el => {   // janelinha do alto: leva ao quadro, sem consultar o banco de novo
    const A = S.adm, id = el.dataset.alvo;
    if (id === 'adm-msgs') {
      const f = A.msgs.some(m => !m.lida) ? 'naolidas' : 'todas';
      if (f !== A.filtroMsg) { A.filtroMsg = f; $('#adm-msgs').outerHTML = quadroMsgsAdm(); botoesTopoAdm($('#adm-msgs')); }
    }
    A.irAlvo = id; A.irEm = Date.now(); irQuadroAdm(id);
  },
  'adm-topo': () => { S.adm.irAlvo = ''; const f = $('#adm-sobra'); window.scrollTo({ top: 0, behavior: 'instant' }); if (f) f.style.height = '0px'; $('.adm-jan button')?.focus({ preventScroll: true }); },
  'adm-dia': (el) => { S.adm.dia = el.dataset.dia; render(); },
  'adm-filtro-msg': (el) => { S.adm.filtroMsg = el.dataset.v; render(); },
  'adm-vper': (el) => { S.adm.vper = el.dataset.v; render(); },
  'adm-vtodos': () => { S.adm.vtodos = !S.adm.vtodos; render(); },
  'adm-atodos': () => { S.adm.atodos = !S.adm.atodos; render(); },
  'adm-responder': async (el) => {
    const art = el.closest('[data-mid]'); const txt = $('.adm-resp', art).value.trim();
    if (!txt) { toast('Escreva a resposta antes de enviar.', 'erro'); $('.adm-resp', art).focus(); return; }
    await S.backend.admResponder(el.dataset.id, txt); toast('Resposta enviada.'); render();
  },
  'adm-lida': async (el) => { await S.backend.admMarcarLida(el.dataset.id, el.dataset.v === '1'); render(); },
  'adm-excluir-msg': async (el) => {
    if (!await confirmar('Excluir mensagem?', 'A mensagem será apagada para você e para o usuário.', 'Excluir', true)) return;
    await S.backend.admExcluirMensagem(el.dataset.id); toast('Mensagem excluída.'); render();
  },
  'adm-excluir-user': async (el) => {
    const u = el.dataset.u || 'este usuário';
    if (!await confirmar(`Excluir ${esc(u)}?`, `<b>${esc(u)}</b> será <b>bloqueado</b> e terá apagados o progresso, os cadernos, os simulados e a posição no ranking. As mensagens dele continuam no painel. <b>Não dá para desfazer</b> a exclusão dos dados (só o bloqueio).`, 'Excluir e bloquear', true)) return;
    await S.backend.admExcluirUsuario(el.dataset.id, el.dataset.u); S.rank = null; toast('Usuário excluído e bloqueado.'); render();
  },
  'adm-desbloquear': async (el) => {
    if (!await confirmar('Desbloquear?', 'A pessoa poderá entrar de novo e começar do zero (os dados apagados não voltam).', 'Desbloquear')) return;
    await S.backend.admDesbloquear(el.dataset.id); toast('Usuário desbloqueado.'); render();
  }
});

/* estilos das novidades */
(function () {
  const st = document.createElement('style');
  st.textContent = `
.selo-menu{margin-left:auto;min-width:24px;height:24px;border-radius:99px;background:#F07070;color:#fff;font-size:.8rem;font-weight:900;display:grid;place-items:center;padding:0 7px;font-family:'Nunito',sans-serif}
.menu nav a.ativo .selo-menu{background:#0E2449;color:#DBB040}
.online-agora{display:inline-flex;align-items:center;gap:7px;font-size:.85rem;font-weight:700;color:#DCE4F1;background:rgba(110,205,135,.12);border:1.5px solid rgba(110,205,135,.45);border-radius:99px;padding:4px 12px;white-space:nowrap}
.online-agora i{width:9px;height:9px;border-radius:50%;background:#6ECD87;box-shadow:0 0 0 0 rgba(110,205,135,.7);animation:pulsoOn 2s infinite}
.online-agora b{color:#6ECD87}
.topo-mobile .online-agora{font-size:.78rem;padding:3px 9px}
@keyframes pulsoOn{70%{box-shadow:0 0 0 8px rgba(110,205,135,0)}100%{box-shadow:0 0 0 0 rgba(110,205,135,0)}}
.q-erro{margin-top:14px;text-align:right}
.q-erro .btn{color:var(--apagado)}
.q-erro .btn:hover{color:var(--verm)}
.lista-msg{display:grid;gap:12px}
.msg{border:2px solid var(--borda);border-radius:16px;padding:14px 16px;background:var(--cartao2)}
.msg.msg-nova{border-color:var(--ouro2)}
.msg-topo{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;margin-bottom:6px}
.msg-texto{white-space:pre-wrap;margin:6px 0 0;word-break:break-word}
.msg-resposta{margin-top:10px;border-left:4px solid var(--ouro);background:var(--cartao);border-radius:0 12px 12px 0;padding:10px 14px}
.adm-resp{width:100%;margin-top:10px;background:var(--fundo);border:2px solid var(--borda);border-radius:12px;padding:.6em .8em;color:var(--texto);resize:vertical;font:inherit}
textarea{width:100%;background:var(--fundo);border:2px solid var(--borda);border-radius:12px;padding:.62em .85em;color:var(--texto);font:inherit}
textarea:focus{border-color:var(--ouro2);outline:none}
.colunas .col i.ouro{background:var(--ouro);border-radius:4px 4px 0 0}
.colunas .col.clicavel{cursor:pointer}
.colunas .col.sel{background:color-mix(in srgb,var(--ouro) 18%,transparent);border-radius:4px 4px 0 0}
.chips-nomes{display:flex;flex-wrap:wrap;gap:6px}
`;
  document.head.appendChild(st);
})();

/* ================================================================== GOOGLE ANALYTICS (com consentimento) */
function gaId() { return window.GA_ID || (window.FIREBASE_CONFIG || {}).measurementId || ''; }
function consentimento() { try { return localStorage.getItem('cdc_cookies') || ''; } catch (e) { return ''; } }
function salvarConsentimento(v) { try { localStorage.setItem('cdc_cookies', v); } catch (e) { } }
let gaPronto = false, gaUltima = '';
function carregarGA() {
  const id = gaId();
  if (!id || gaPronto || consentimento() !== 'sim') return;
  gaPronto = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
  const sc = document.createElement('script'); sc.async = true; sc.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
  document.head.appendChild(sc);
  if (gaUltima) { const p = gaUltima; gaUltima = ''; gaPagina(p); }
}
/* origem da visita (ex.: ?utm_source=youtube): vai só na primeira página contada, e só os utm_ */
let gaOrigem = (() => { const p = new URLSearchParams([...new URLSearchParams(location.search)].filter(([k]) => /^utm_[a-z_]+$/.test(k))).toString(); return p ? '?' + p : ''; })();
function gaPagina(caminho) {
  if (conferindo()) return;   // o que o Administrador faz no Modo conferência não é contado
  if (!gaPronto) { gaUltima = caminho; return; }
  if (caminho === gaUltima) return;
  gaUltima = caminho;
  const titulos = { '/entrar': 'Entrar', '/questoes': 'Questões', '/simulados': 'Simulados', '/cadernos': 'Meus cadernos', '/raio-x': 'Raio-X', '/ranking': 'Ranking', '/contato': 'Fale comigo', '/conta': 'Minha conta', '/admin': 'Administrador' };
  window.gtag('event', 'page_view', { page_location: location.origin + '/' + caminho.replace(/^\//, '') + gaOrigem, page_path: caminho, page_title: titulos[caminho] || 'Coisa de Concurseiro' });
  gaOrigem = '';
}
function gaEvento(nome, params = {}) { if (gaPronto && !conferindo()) window.gtag('event', nome, params); }
function avisoCookies() {
  if (!gaId() || consentimento() || $('#aviso-cookies')) return;
  const d = document.createElement('div'); d.id = 'aviso-cookies';
  d.innerHTML = `<div class="ck-txt"><b>🍪 Cookies de estatística</b><span>Com a sua permissão, o site usa o Google Analytics para contar visitas de forma anônima e melhorar o projeto. Nenhum e-mail, nome ou resposta é enviado. Você pode mudar isso em Minha conta.</span></div>
    <div class="ck-bt"><button class="btn btn-peq" data-ck="nao">Recusar</button><button class="btn btn-ouro btn-peq" data-ck="sim">Aceitar</button></div>`;
  document.body.appendChild(d);
  d.addEventListener('click', e => {
    const b = e.target.closest('[data-ck]'); if (!b) return;
    salvarConsentimento(b.dataset.ck); d.remove();
    if (b.dataset.ck === 'sim') carregarGA();
  });
}
ACOES['ouvir'] = el => {
  if (ouvindo?.botao === el) return leitor.estado === 'lendo' ? leitor.pausar() : leitor.continuar();
  leitor.parar();
  const caixa = el.closest('.ouvir'), art = el.closest('[data-qid]'), q = Q[art.dataset.qid], parte = el.dataset.parte;
  const m = $('.coment.sua .c-letra', art), marcada = m ? LETRAS.indexOf(m.lastChild.textContent.trim()) : null;
  $$('.ouvir-aviso', caixa).forEach(x => { x.textContent = ''; });
  $$('.video-q.aberto .fechar-video').forEach(b => b.click());   // não fala por cima do vídeo da questão
  S.ouvirCaixa = caixa; ouvindo = { caixa, botao: el, parte }; $('.ouvir-vel', caixa).value = velLeitura();
  const papel = caixa.closest('.base-papel');   // fechou a setinha: a leitura dela para
  leitor.ler(papel ? textosDaBase(BASE_LEGAL[el.dataset.chave]) : parte === 'c' ? textosDaCorrecao(q, marcada) : textosDaQuestao(q, art), { velocidade: velLeitura(), enquanto: () => caixa.isConnected && !papel?.hidden });
};
ACOES['ouvir-parar'] = () => leitor.parar();
document.addEventListener('change', e => {
  if (!e.target.matches('.ouvir-vel')) return;
  S.velLeitura = +e.target.value; try { localStorage.setItem('cdc_voz_vel', e.target.value); } catch (x) { }
  leitor.velocidade(S.velLeitura);
});
ACOES['base-legal'] = el => {
  const abrir = el.getAttribute('aria-expanded') !== 'true';
  const papel = document.getElementById(el.getAttribute('aria-controls'));
  if (!abrir && ouvindo && papel.contains(ouvindo.caixa)) leitor.parar();
  el.setAttribute('aria-expanded', abrir); papel.hidden = !abrir;
};
ACOES['cookies-mudar'] = () => {
  const novo = consentimento() === 'sim' ? 'nao' : 'sim';
  salvarConsentimento(novo);
  if (novo === 'nao') { toast('Cookies de estatística recusados. A página será recarregada.'); setTimeout(() => location.reload(), 1200); }
  else { carregarGA(); toast('Cookies de estatística aceitos. Obrigado!'); render(); }
};
(function () {
  const st = document.createElement('style');
  st.textContent = `#aviso-cookies{position:fixed;left:16px;right:16px;bottom:16px;z-index:90;max-width:760px;margin:0 auto;background:var(--cartao,#13294D);color:var(--texto,#EEF2F8);border:2px solid var(--ouro2,#C9A55A);border-radius:18px;padding:14px 16px;display:flex;gap:14px;align-items:center;box-shadow:0 14px 40px rgba(0,0,0,.45);font-family:'Nunito',sans-serif}
#aviso-cookies .ck-txt{display:grid;gap:3px;font-size:.9rem;line-height:1.4}
#aviso-cookies .ck-txt span{color:var(--texto2,#B8C5DA)}
#aviso-cookies .ck-bt{display:flex;gap:8px;flex:none}
@media (max-width:600px){#aviso-cookies{flex-direction:column;align-items:stretch}#aviso-cookies .ck-bt .btn{flex:1}}
@media print{#aviso-cookies{display:none!important}}`;
  document.head.appendChild(st);
})();
carregarGA();
setTimeout(avisoCookies, 600);

/* ------------------------------------------------------------------ mostrar/ocultar senha (olho) */
(function () {
  const st = document.createElement('style');
  st.textContent = `.senha-wrap{position:relative;display:block}
.senha-wrap input{padding-right:52px!important}
.olho{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:40px;height:40px;border:0;background:none;color:var(--texto2);border-radius:10px;cursor:pointer;display:grid;place-items:center;padding:0}
.olho:hover{color:var(--ouro);background:rgba(255,255,255,.06)}`;
  document.head.appendChild(st);
  const ABERTO = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const FECHADO = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7c1.7 0 3.2-.5 4.5-1.2"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  function equipar(raiz) {
    raiz.querySelectorAll('input[type=password]:not([data-olho])').forEach(inp => {
      inp.dataset.olho = '1';
      const w = document.createElement('span'); w.className = 'senha-wrap';
      inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
      const b = document.createElement('button'); b.type = 'button'; b.className = 'olho';
      b.setAttribute('aria-label', 'Mostrar senha'); b.title = 'Mostrar senha'; b.innerHTML = ABERTO;
      b.addEventListener('click', () => {
        const ver = inp.type === 'password';
        inp.type = ver ? 'text' : 'password';
        b.innerHTML = ver ? FECHADO : ABERTO;
        const r = ver ? 'Ocultar senha' : 'Mostrar senha'; b.setAttribute('aria-label', r); b.title = r;
        inp.focus();
      });
      w.appendChild(b);
    });
  }
  new MutationObserver(() => equipar(document)).observe(document.body, { childList: true, subtree: true });
  equipar(document);
})();

/* ================================================================== INÍCIO */
async function entrarNoApp() {
  if (await S.backend.bloqueado()) return telaBloqueado();
  const avisos = carregarAvisos();
  S.doc = await S.backend.carregarDoc();
  await avisos;
  if (!S.doc) return telaEscolherNome();
  // garante estrutura
  ['r', 'dias'].forEach(k => { S.doc[k] = S.doc[k] || {}; });
  ['pc', 'pe', 'ciclo'].forEach(k => { S.doc[k] = S.doc[k] || {}; MATS.forEach(m => { S.doc[k][m] = S.doc[k][m] || (k === 'ciclo' ? [] : {}); }); });
  S.ultimaGravacao = Date.now();
  if (abertoComoApp()) { try { localStorage.setItem('cdc_conta_no_app', '1'); } catch (e) { } guardarApp('cdc_app_instalado'); contarInstalacaoApp(); }   // no Android, o navegador e o app dividem a memória: o botão "Instalar" some do navegador também
  /* veio da tela de entrada (criou a conta ou entrou): começa no alto da página, e não na altura em que estava o formulário.
     Quem só atualizou a página (F5) não passa por aqui; o link direto de uma aula rola até ela depois, em irParaAula */
  const veioDaEntrada = !$('#tela-login').hidden;
  if (veioDaEntrada) document.activeElement?.blur();
  $('#tela-login').hidden = true; $('#tela-login').innerHTML = '';
  $('#layout').hidden = false;
  if (veioDaEntrada) window.scrollTo({ top: 0, behavior: 'instant' });
  if (!location.hash || location.hash === '#') location.hash = '#/questoes';
  render();
  iniciarPresenca();
  sincronizarNuvem();
  S.backend.registrarAcesso(S.doc.username, hojeISO()).catch(e => console.warn('acesso', e));
  atualizarSelos();
  boasVindasTutorial();
  recadoApostilas();
}
function boasVindasTutorial() {          // só na primeira entrada de uma conta criada neste navegador
  if (apostVisivel() && naApostilas(location.hash)) return;   // veio pelas apostilas: o convite do tutorial fica para a próxima entrada
  if (aulaDoEndereco(location.hash)) return;   // veio pelo link ou pelo QR de uma aula: idem
  let novo = false; try { novo = localStorage.getItem('cdc_tutorial_novo') === '1'; localStorage.removeItem('cdc_tutorial_novo'); } catch (e) { }
  if (!novo) return;
  setTimeout(async () => {
    if ($('.modal-fundo')) return;
    const r = await modal({ titulo: 'Bem-vindo(a) ao Coisa de Concurseiro! 👋',
      corpo: '<p>Quer ver em 5 minutos como o site funciona? O tutorial mostra as questões comentadas, as videoaulas, o cronograma, os simulados e tudo mais.</p>',
      botoes: [{ rot: 'Depois', cls: 'btn-texto', valor: false }, { rot: '▶ Assistir agora', cls: 'btn-ouro', valor: true }] });
    gaEvento('tutorial_boas_vindas', { escolha: r ? 'assistir' : 'depois' });
    if (r) abrirTutorial('boas_vindas');
    else toast('Tudo bem! O tutorial fica no menu, em "Como usar o site".', 'ok');
  }, 900);
}
/* ---------------------------------------------------------------- aviso de descanso (12/12/2026)
   Conta o tempo de estudo seguido (aba visível e o aluno mexendo no site nos últimos 10 min,
   ou com vídeo aberto, ou fazendo simulado). Depois de 2 horas, abre uma janela sugerindo 15 min de pausa.
   Se o aluno ficar 15 min sem estudar, a contagem recomeça. No simulado, o aviso espera ele sair da prova. */
const DESC_LIMITE = 120 * 60, DESC_PAUSA = 15 * 60 * 1000, DESC_INATIVO = 10 * 60 * 1000, DESC_PASSO = 30;
let descUltAtiv = Date.now();
['click', 'keydown', 'scroll', 'touchstart', 'mousemove'].forEach(ev => window.addEventListener(ev, () => { descUltAtiv = Date.now(); }, { passive: true }));
function chaveDesc() { return 'cdc_descanso_' + (S.user?.uid || 'x'); }
function lerDesc() { try { return JSON.parse(localStorage.getItem(chaveDesc())) || {}; } catch (e) { return {}; } }
function gravarDesc(d) { try { localStorage.setItem(chaveDesc(), JSON.stringify(d)); } catch (e) { } }
function estudandoAgora() {
  if (document.visibilityState !== 'visible' || !S.doc) return false;
  if (/^#\/simulados\/fazer/.test(location.hash)) return true;
  if ($('#conteudo iframe:not(.conf-quadro)')) return true;                     // videoaula ou resolução em vídeo aberta
  return Date.now() - descUltAtiv < DESC_INATIVO;
}
function tiqueDescanso() {
  if (!S.user) return;
  const d = lerDesc(); if (d.desligado) return;
  const agora = Date.now();
  if (!estudandoAgora()) { if (d.est && agora - (d.ult || 0) > DESC_PAUSA) { d.est = 0; gravarDesc(d); } return; }
  if (agora - (d.ult || 0) > DESC_PAUSA) d.est = 0;              // ficou 15 min fora: já descansou
  d.est = (d.est || 0) + DESC_PASSO; d.ult = agora; gravarDesc(d);
  if (d.est >= DESC_LIMITE && !/^#\/simulados\/fazer/.test(location.hash) && !$('.modal-fundo')) avisoDescanso();
}
async function avisoDescanso() {
  const v = await modal({
    titulo: 'Hora de uma pausa!',
    corpo: `<p><b>Você já estudou 2 horas seguidas.</b> Parabéns pela dedicação! 👏</p>
      <p>Agora descanse <b>pelo menos 15 minutos</b>: levante, alongue o corpo, ande um pouco, beba água, tome um café ou faça um lanche.</p>
      <p>O cérebro guarda melhor o que você aprendeu quando faz pausas. Depois, volte com tudo para continuar os estudos! 💪</p>`,
    botoes: [{ rot: 'Não avisar mais', cls: 'btn-texto', valor: 'off' }, { rot: 'Continuar mais 15 min', cls: '', valor: 'mais' }, { rot: 'Vou descansar ☕', cls: 'btn-ouro', valor: 'pausa' }],
    aoAbrir: raiz => { raiz.classList.add('modal-descanso'); $('.modal', raiz).insertAdjacentHTML('afterbegin', '<div class="descanso-ic" aria-hidden="true">☕</div>'); }
  });
  const d = lerDesc();
  if (v === 'off') { d.desligado = true; toast('Tudo bem. Para voltar a receber o aviso, vá em Minha conta.'); }
  else if (v === 'mais') d.est = DESC_LIMITE - 15 * 60;
  else { d.est = 0; if (v === 'pausa') toast('Bom descanso! Volte daqui a 15 minutos. 😊', 'ok'); }
  gravarDesc(d);
}
setInterval(tiqueDescanso, DESC_PASSO * 1000);
function telaSemLogin() {
  if (querAvisar()) return telaLogin('criar');
  if (APOST_LIBERADA && naApostilas(location.hash)) return telaApostilasPublica();
  return telaLogin(abertoComoApp() && !contaNoApp() ? 'criar' : 'entrar');
}
async function aoMudarUsuario(u) {
  S.user = u; S.respVistas = null; S.respostasNovas = 0; S.riscos = null; S.crono = null; S.assistidas = null; S.sim = null; S.nuvemPend = {}; S.nuvemPronta = false; VID.pend = {};
  $('#carregando').hidden = true;
  if (!u) {
    S.doc = null; pararPresenca();
    if (/^#\/instalar/.test(location.hash)) return telaInstalarPublica();
    return telaSemLogin();
  }
  try { await entrarNoApp(); }
  catch (e) { console.error(e); toast('Não foi possível carregar seus dados: ' + msgErro(e), 'erro'); telaLogin(); }
}
async function iniciar() {
  /* endereço para redes que apagam o # (Facebook): /?ir=apostilas abre a mesma página de #/apostilas */
  if (!location.hash && new URLSearchParams(location.search).get('ir') === 'apostilas') history.replaceState(null, '', location.pathname + '#/apostilas');
  const cfg = window.FIREBASE_CONFIG || {};
  if (cfg.apiKey && cfg.projectId) {
    try {
      const { criarBackendFirebase } = await import('./backend-firebase.js?v=20270102a');
      S.backend = criarBackendFirebase(cfg);
    } catch (e) {
      console.error('Falha ao iniciar o Firebase', e);
      $('#carregando').innerHTML = '<p style="max-width:420px;text-align:center">Não foi possível conectar ao Firebase. Confira a configuração em js/config.js.</p>';
      return;
    }
  } else {
    S.backend = criarBackendLocal();
  }
  window.addEventListener('hashchange', e => {
    const de = new URL(e.oldURL).hash;
    if (S.doc) { if (naApostilas(de) && !naApostilas(location.hash)) window.scrollTo(0, 0); return render(); }
    // sem login, só a página das apostilas troca de tela pelo endereço
    if (APOST_LIBERADA && !S.user && $('#carregando').hidden && (naApostilas(de) || naApostilas(location.hash))) { telaSemLogin(); window.scrollTo(0, 0); }
  });
  $('#abrir-menu').onclick = abrirMenuMobile;
  $('#veu').onclick = fecharMenuMobile;
  await S.backend.iniciar(aoMudarUsuario);
}
iniciar();

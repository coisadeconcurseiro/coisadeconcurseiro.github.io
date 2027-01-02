/* =====================================================================
   MODO DEMONSTRAÇÃO (sem Firebase)
   Tudo fica no localStorage deste navegador. Serve para testar o site
   antes de configurar o Firebase. Não use em produção: os dados não
   saem deste aparelho. A senha nunca é guardada: só um hash PBKDF2
   com sal, apenas para simular o login.
   ===================================================================== */
const CHAVE = 'cdc_demo_v1';
const MATS = ['DTRAB', 'PTRAB', 'DCIV', 'PCIV', 'DADM', 'DCONST', 'ADMPUB', 'NLEG', 'DHUM', 'DPCD', 'LPORT', 'MATRL', 'INFO', 'DPREV'];   // igual a mats() do firestore.rules

function ler() {
  const vazio = () => ({ contas: {}, docs: {}, nomes: {}, ranking: {}, cadernos: {}, simulados: {}, sessao: null });
  let db; try { db = JSON.parse(localStorage.getItem(CHAVE)) || vazio(); } catch (e) { db = vazio(); }
  db.presenca = db.presenca || {}; db.acessos = db.acessos || {}; db.mensagens = db.mensagens || {}; db.bloqueios = db.bloqueios || {}; db.videos = db.videos || {}; db.appinst = db.appinst || {}; db.avisoapost = db.avisoapost || {};
  return db;
}
function gravar(db) { try { localStorage.setItem(CHAVE, JSON.stringify(db)); } catch (e) { console.warn('localStorage indisponível', e); } }
function id() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }
function erro(code, msg) { const e = new Error(msg || code); e.code = code; return e; }

async function hash(senha, sal) {
  const enc = new TextEncoder();
  const chave = await crypto.subtle.importKey('raw', enc.encode(senha), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(sal), iterations: 120000, hash: 'SHA-256' }, chave, 256);
  return Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export function docInicial(username) {
  const pc = {}, pe = {}, ciclo = {};
  MATS.forEach(m => { pc[m] = {}; pe[m] = {}; ciclo[m] = []; });
  return { username, criadoEm: Date.now(), r: {}, dias: {}, pc, pe, ciclo, em: Date.now(), zeradoEm: null };
}

export function criarBackendLocal() {
  let ouvinte = null;
  let atual = null;
  const avisar = () => ouvinte && ouvinte(atual);

  return {
    modo: 'demo',
    async iniciar(cb) {
      ouvinte = cb;
      const db = ler();
      if (db.sessao && db.contas[db.sessao]) atual = { uid: db.sessao, email: db.contas[db.sessao].email };
      avisar();
    },
    async nomeDisponivel(username) {
      return !ler().nomes[username.toLowerCase()];
    },
    async cadastrar({ username, email, senha }) {
      const db = ler();
      email = email.trim().toLowerCase();
      if (Object.values(db.contas).some(c => c.email === email)) throw erro('auth/email-already-in-use');
      if (db.nomes[username.toLowerCase()]) throw erro('nome-em-uso');
      if (senha.length < 6) throw erro('auth/weak-password');
      const uid = 'demo-' + id();
      const sal = id();
      db.contas[uid] = { email, sal, h: await hash(senha, sal) };
      db.nomes[username.toLowerCase()] = uid;
      db.docs[uid] = docInicial(username);
      db.ranking[uid] = { u: username, pts: {}, resp: {}, total: 0, totalResp: 0, em: Date.now() };
      db.sessao = uid;
      gravar(db);
      atual = { uid, email };
      avisar();
    },
    async entrar(email, senha) {
      const db = ler();
      email = email.trim().toLowerCase();
      const uid = Object.keys(db.contas).find(k => db.contas[k].email === email);
      if (!uid) throw erro('auth/invalid-credential');
      const c = db.contas[uid];
      if (await hash(senha, c.sal) !== c.h) throw erro('auth/invalid-credential');
      db.sessao = uid; gravar(db);
      atual = { uid, email };
      avisar();
    },
    async sair() { const db = ler(); db.sessao = null; gravar(db); atual = null; avisar(); },
    async redefinirSenha(email) {
      // No modo demonstração não há envio de e-mail.
      throw erro('demo/sem-email');
    },
    async carregarDoc() {
      const db = ler();
      return db.docs[atual.uid] || null;
    },
    async definirUsername(username) {
      const db = ler();
      if (db.nomes[username.toLowerCase()]) throw erro('nome-em-uso');
      db.nomes[username.toLowerCase()] = atual.uid;
      db.docs[atual.uid] = docInicial(username);
      db.ranking[atual.uid] = { u: username, pts: {}, resp: {}, total: 0, totalResp: 0, em: Date.now() };
      gravar(db);
    },
    /* patch: { r:{id:obj}, dias:{data:obj}, pcAdd:{M:[ids]}, peAdd:{M:[ids]}, ciclo:{M:[ids]}|null }, rank: objeto do ranking */
    async salvarProgresso(patch, rank) {
      const db = ler();
      const d = db.docs[atual.uid];
      Object.assign(d.r, patch.r || {});
      Object.assign(d.dias, patch.dias || {});
      for (const m of MATS) {
        (patch.pcAdd?.[m] || []).forEach(q => { if (!d.pe[m][q]) d.pc[m][q] = true; });
        (patch.peAdd?.[m] || []).forEach(q => { if (!d.pc[m][q]) d.pe[m][q] = true; });
      }
      if (patch.ciclo) Object.assign(d.ciclo, patch.ciclo);
      d.em = Date.now();
      if (rank) db.ranking[atual.uid] = { ...rank, em: Date.now() };
      gravar(db);
    },
    async zerar() {
      const db = ler();
      const d = db.docs[atual.uid];
      d.r = {}; d.dias = {}; MATS.forEach(m => d.ciclo[m] = []); d.zeradoEm = Date.now(); d.em = Date.now();
      delete db.simulados[atual.uid];
      gravar(db);
    },
    async listarCadernos() {
      const db = ler();
      return Object.entries(db.cadernos[atual.uid] || {}).map(([k, v]) => ({ id: k, ...v }));
    },
    async salvarCaderno(cid, dados) {
      const db = ler();
      db.cadernos[atual.uid] = db.cadernos[atual.uid] || {};
      const k = cid || id();
      const antigo = db.cadernos[atual.uid][k];
      db.cadernos[atual.uid][k] = { ...dados, criadoEm: antigo?.criadoEm || Date.now(), atualizadoEm: Date.now() };
      gravar(db);
      return k;
    },
    async excluirCaderno(cid) {
      const db = ler();
      if (db.cadernos[atual.uid]) delete db.cadernos[atual.uid][cid];
      gravar(db);
    },
    async lerDado(k) {
      const d = (ler().dados || {})[atual.uid + '/' + k];
      return d ? { v: d.v, em: d.em } : null;
    },
    async salvarDado(k, v, em) { const db = ler(); db.dados = db.dados || {}; db.dados[atual.uid + '/' + k] = { v, em }; gravar(db); },
    async listarSimulados() {
      const db = ler();
      return Object.entries(db.simulados[atual.uid] || {}).map(([k, v]) => ({ id: k, ...v }));
    },
    async salvarSimulado(dados) {
      const db = ler();
      db.simulados[atual.uid] = db.simulados[atual.uid] || {};
      const k = id();
      db.simulados[atual.uid][k] = { ...dados, criadoEm: Date.now() };
      gravar(db);
      return k;
    },
    async excluirSimulado(sid) {
      const db = ler();
      if (db.simulados[atual.uid]) delete db.simulados[atual.uid][sid];
      gravar(db);
    },
    async ranking() {
      const db = ler();
      return Object.entries(db.ranking).map(([uid, v]) => ({ uid, ...v }));
    },
    async bloqueado() { return !!ler().bloqueios[atual.uid]; },
    async pulso(u) { const db = ler(); db.presenca[atual.uid] = { u, em: Date.now() }; gravar(db); },
    async sairPresenca() { const db = ler(); delete db.presenca[atual.uid]; gravar(db); },
    async contarOnline() { const lim = Date.now() - 180000; return Object.values(ler().presenca).filter(p => p.em >= lim).length; },
    async registrarAcesso(u, dia) { const db = ler(); db.acessos[dia + '_' + atual.uid] = { dia, uid: atual.uid, u, em: Date.now() }; gravar(db); },
    async registrarVideos(u, lote) {
      const db = ler(); const v = db.videos[atual.uid] = db.videos[atual.uid] || { u, d: {} }; v.u = u; v.em = Date.now();
      for (const [dia, vs] of Object.entries(lote)) for (const [vid, p] of Object.entries(vs)) {
        const x = ((v.d[dia] = v.d[dia] || {})[vid] = v.d[dia][vid] || { a: 0, s: 0 }); x.a += p.a || 0; x.s += p.s || 0;
      }
      gravar(db);
    },
    async registrarApp(u, origem, plat) { const db = ler(); if (db.appinst[atual.uid]) throw erro('permission-denied'); db.appinst[atual.uid] = { u, origem, plat, em: Date.now() }; gravar(db); },
    async admApp() { return Object.entries(ler().appinst).map(([uid, v]) => ({ uid, ...v })); },
    async contarAmostra(k) { const db = ler(); db.amostras = db.amostras || {}; db.amostras[k] = (db.amostras[k] || 0) + 1; gravar(db); },
    async admAmostras() { return ler().amostras || {}; },
    async contarApost(dia, k) { const db = ler(); const t = db.apost = db.apost || {}; const d = t[dia] = t[dia] || {}; d[k] = (d[k] || 0) + 1; gravar(db); },
    async admApost(de, ate) { return Object.fromEntries(Object.entries(ler().apost || {}).filter(([d]) => d >= de && d <= ate)); },
    async lerAvisoApost() { const v = ler().avisoapost[atual.uid]; return v ? { cargo: v.cargo, em: v.em, visto: v.visto?.id || '' } : null; },
    async salvarAvisoApost(u, cargo) { const db = ler(); const v = db.avisoapost[atual.uid]; db.avisoapost[atual.uid] = v ? { ...v, u, cargo } : { u, cargo, aceite: true, em: Date.now() }; gravar(db); },
    async marcarRecadoVisto(id) { const db = ler(); if (!db.avisoapost[atual.uid]) throw erro('not-found'); db.avisoapost[atual.uid].visto = { id, em: Date.now() }; gravar(db); },
    async admMarcarAvisado(uid, id, quando) { const db = ler(); const v = db.avisoapost[uid]; if (quando) v.avisado = { id, em: quando }; else delete v.avisado; gravar(db); },
    async cancelarAvisoApost() { const db = ler(); delete db.avisoapost[atual.uid]; gravar(db); },
    async admAvisosApost() { return Object.entries(ler().avisoapost).map(([uid, v]) => ({ uid, ...v })); },
    async admVideos() { return Object.entries(ler().videos).map(([uid, v]) => ({ uid, u: v.u || '', d: v.d || {}, em: v.em || null })); },
    async enviarMensagem({ u, tipo, texto, qid }) {
      const db = ler(); db.mensagens[id()] = { uid: atual.uid, u, tipo, texto, qid: qid || null, criadoEm: Date.now(), lida: false, resposta: null, respondidaEm: null, vista: false }; gravar(db);
    },
    async minhasMensagens() { return Object.entries(ler().mensagens).filter(([, m]) => m.uid === atual.uid).map(([k, v]) => ({ id: k, ...v })); },
    async marcarVista(mid) { const db = ler(); if (db.mensagens[mid]) db.mensagens[mid].vista = true; gravar(db); },
    async admUsuarios() {
      const db = ler(); const pres = {}; Object.entries(db.presenca).forEach(([k, v]) => { pres[k] = v.em; });
      const usuarios = Object.entries(db.docs).map(([uid, v]) => ({ uid, username: v.username, criadoEm: v.criadoEm, r: v.r || {}, dias: v.dias || {}, ultimo: pres[uid] || null }));
      const bloqueados = Object.entries(db.bloqueios).map(([uid, v]) => ({ uid, ...v }));
      return { usuarios, bloqueados, presenca: pres };
    },
    async admAcessosPorDia(dias) { const a = Object.values(ler().acessos); return dias.map(d => a.filter(x => x.dia === d).length); },
    async admAcessosDoDia(dia) { return Object.values(ler().acessos).filter(x => x.dia === dia); },
    async admContarSimulados() { return Object.values(ler().simulados).reduce((t, m) => t + Object.keys(m).length, 0); },
    async admContarNaoLidas() { return Object.values(ler().mensagens).filter(m => !m.lida).length; },
    async admMensagens() { return Object.entries(ler().mensagens).map(([k, v]) => ({ id: k, ...v })); },
    async admMarcarLida(mid, lida) { const db = ler(); db.mensagens[mid].lida = lida; gravar(db); },
    async admResponder(mid, resposta) { const db = ler(); Object.assign(db.mensagens[mid], { resposta, respondidaEm: Date.now(), lida: true, vista: false }); gravar(db); },
    async admExcluirMensagem(mid) { const db = ler(); delete db.mensagens[mid]; gravar(db); },
    async admExcluirUsuario(uid, username) {
      const db = ler(); db.bloqueios[uid] = { u: username || '', em: Date.now() };
      delete db.docs[uid]; delete db.ranking[uid]; delete db.cadernos[uid]; delete db.simulados[uid]; delete db.presenca[uid]; delete db.videos[uid]; delete db.avisoapost[uid];
      if (username) delete db.nomes[username.toLowerCase()];
      gravar(db);
    },
    async admDesbloquear(uid) { const db = ler(); delete db.bloqueios[uid]; gravar(db); },
    async avisosQuestoes() { return ler().avisos || {}; },
    async admSalvarAvisos(q) { const db = ler(); db.avisos = q; gravar(db); },
    async excluirConta(senha) {
      const db = ler();
      const c = db.contas[atual.uid];
      if (await hash(senha, c.sal) !== c.h) throw erro('auth/invalid-credential');
      const u = db.docs[atual.uid]?.username;
      if (u) delete db.nomes[u.toLowerCase()];
      delete db.contas[atual.uid]; delete db.docs[atual.uid]; delete db.ranking[atual.uid];
      delete db.cadernos[atual.uid]; delete db.simulados[atual.uid]; delete db.videos[atual.uid]; delete db.avisoapost[atual.uid];
      Object.keys(db.dados || {}).filter(k => k.startsWith(atual.uid + '/')).forEach(k => delete db.dados[k]);
      db.sessao = null; gravar(db);
      atual = null; avisar();
    }
  };
}

/* Junta um lote de "texto da lei no comentário" ao site (02/01/2027).
   Uso, na pasta principal do site:  node ferramentas/juntar_base_legal.js caminho/do/Base_legal_lote_NN.txt
   O lote é um JSON com:
     base     { chave: { tipo: lei|sumula|tese|tese_tst|doutrina, titulo, texto: [parágrafos], fonte, conferido } }
              título que começa com "OJ": a setinha diz "Ver o texto da OJ", qualquer que seja o tipo
              texto que já está no site: vale o endereço (fonte) do site, e a ferramenta avisa se o do lote for outro
              mesmo dispositivo e mesmo texto com outra chave: não duplica; as questões passam a usar a chave do site
              fonte que é arquivo PDF: fica o texto na setinha e sai o link "Conferir na fonte" (regra do José, 02/01/2027)
     antigas  [ { id, c, b, (ai, bi, a) } ]   troca só os campos informados; código, enunciado e gabarito ficam
     novas    [ questão completa + b (e bi) ]  o código precisa estar livre
     aulas_q  { código da questão: [códigos das aulas] }   só para as novas
   O que muda: dados/base-legal.js (os textos, um por dispositivo), dados/questoes.js e, no fim de dados/aulas.js, AULAS_Q.
   Se algo não bater, a ferramenta para ANTES de gravar qualquer arquivo. Depois: trocar o ?v= dos três no index.html. */
const fs = require('fs'), vm = require('vm');
const lote = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const ARQ = { q: 'dados/questoes.js', b: 'dados/base-legal.js', a: 'dados/aulas.js', i: 'dados/intensivos.js' };
const ler = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
const abrir = (...fs_) => { const w = {}; const c = vm.createContext({ window: w }); fs_.forEach(f => vm.runInContext(ler(f), c)); return JSON.parse(JSON.stringify(w)); };
const erros = [], avisos = [], igual = (x, y) => JSON.stringify(x) === JSON.stringify(y);
const w = abrir(ARQ.q, ARQ.b, ARQ.a), banco = w.BANCO, base = w.BASE_LEGAL || {}, aulasQ = w.AULAS_Q || {};
const cru = ler(ARQ.q), ini = cru.indexOf('window.BANCO = ') + 'window.BANCO = '.length;
if (cru !== cru.slice(0, ini) + JSON.stringify(banco) + ';\n') erros.push('dados/questoes.js não está no formato esperado: regravar mudaria outras partes');
const intens = ler(ARQ.i), troca = {};
const ehPdf = u => /\.pdf($|[?#])/i.test(u || '');

/* textos oficiais: cada dispositivo uma vez; o mesmo dispositivo não pode ter dois textos */
for (const [k, d] of Object.entries(lote.base || {})) {
  if (!['lei', 'sumula', 'tese', 'tese_tst', 'doutrina'].includes(d.tipo)) erros.push(`${k}: tipo desconhecido (${d.tipo})`);
  if (!d.titulo || !Array.isArray(d.texto) || !d.texto.length) erros.push(`${k}: sem título ou sem texto`);
  if (d.fonte && !/^https:\/\//.test(d.fonte)) erros.push(`${k}: endereço da fonte inválido`);
  if (ehPdf(d.fonte)) { avisos.push(`${k}: a fonte é um arquivo PDF; fica o texto e sai o link`); delete d.fonte; }
  else if (!d.fonte) avisos.push(`${k}: sem fonte (fica sem o link "Conferir na fonte")`);
  if (d.tipo === 'tese' && !/^(STF|OJ)\b/.test(d.titulo)) avisos.push(`${k}: decisão que não é do STF (a setinha dirá só "Ver a decisão")`);
  const ant = base[k];
  if (ant && !(ant.titulo === d.titulo && igual(ant.texto, d.texto) && ant.tipo === d.tipo)) erros.push(`${k}: já existe no site com outro texto, título ou tipo`);
  const gemeo = Object.keys(base).find(x => x !== k && base[x].titulo === d.titulo);
  if (gemeo && igual(base[gemeo].texto, d.texto) && base[gemeo].tipo === d.tipo) { troca[k] = gemeo; avisos.push(`${k}: é o mesmo texto de ${gemeo}, que já está no arquivo; as questões do lote usam ${gemeo}`); continue; }
  if (gemeo) erros.push(`${k}: mesmo título de ${gemeo}, que já está no arquivo, com outro texto ou tipo`);
  if (ant?.fonte && d.fonte !== ant.fonte) avisos.push(`${k}: o lote traz outro endereço da fonte; ficou o do site (${ant.fonte})`);
  base[k] = ant ? { ...ant, ...d, fonte: ant.fonte || d.fonte } : d;
  if (!base[k].fonte) delete base[k].fonte;
}
Object.keys(base).forEach(k => { if (ehPdf(base[k].fonte)) erros.push(`${k}: o site tem link para arquivo PDF; tirar a fonte em dados/base-legal.js`); });
[...(lote.antigas || []), ...(lote.novas || [])].forEach(q => ['b', 'bi'].forEach(c => { if (q[c]) q[c] = q[c].map(l => l.map(k => troca[k] || k)); }));
const conferir = q => {
  if (q.a.length !== 5 || q.c.length !== 5 || !(q.g >= 0 && q.g < 5)) erros.push(`${q.id}: alternativas, comentários ou gabarito fora do padrão`);
  if (!Array.isArray(q.b) || q.b.length !== 5) erros.push(`${q.id}: "b" precisa ter 5 listas`);
  if (q.bi && q.bi.length !== (q.ai || []).length) erros.push(`${q.id}: "bi" não acompanha os itens`);
  [...(q.b || []), ...(q.bi || [])].flat().forEach(k => { if (!base[k]) erros.push(`${q.id}: falta o texto ${k}`); });
  q.c.forEach((c, k) => {
    if (/^Correta/.test(c[1]) !== (k === q.g)) erros.push(`${q.id}: o comentário da ${'ABCDE'[k]} não combina com o gabarito`);
    const t = (q.b?.[k] || []).map(x => base[x]?.titulo).join(' · ');
    if (t && c[0] !== t + '.') avisos.push(`${q.id} ${'ABCDE'[k]}: a referência não é igual aos títulos dos textos`);
  });
};
const Q = Object.fromEntries(banco.questoes.map(q => [q.id, q]));
for (const n of lote.antigas || []) {
  const q = Q[n.id]; if (!q) { erros.push(`${n.id}: não existe no banco`); continue; }
  const fora = Object.keys(n).filter(k => !['id', 'c', 'b', 'ai', 'bi', 'a'].includes(k)); if (fora.length) erros.push(`${n.id}: campo que esta ferramenta não troca (${fora})`);
  if (n.a) n.a.forEach((t, k) => { if (t !== q.a[k]) avisos.push(`${n.id} ${'ABCDE'[k]}: "${q.a[k]}" → "${t}"`); });
  const { id, ...campos } = n; Object.assign(q, campos); conferir(q);
}
const linhas = [];
for (const n of lote.novas || []) {
  if (Q[n.id]) { erros.push(`${n.id}: código já usado`); continue; }
  const m = banco.materias.find(x => x.id === n.m);
  if (!m || !n.id.startsWith(n.m + '-') || !m.topicos.some(t => t.n === n.tp)) erros.push(`${n.id}: matéria ou tópico não existe`);
  const { m: mat, tp, o, r, e, a, g, c, id, ...resto } = n;
  const q = { m: mat, tp, o, r, e, a, g, c, ...resto, id }; conferir(q); Q[q.id] = q; banco.questoes.push(q);
  const au = (lote.aulas_q || {})[n.id];
  if (!au) avisos.push(`${n.id}: sem aula`);
  else { au.forEach(x => { if (!intens.includes(`"${x}":["`)) erros.push(`${n.id}: a aula ${x} não existe`); }); if (aulasQ[n.id]) erros.push(`${n.id}: já tem aula`); linhas.push(`  '${n.id}': [${au.map(x => `'${x}'`).join(', ')}],`); }
}
/* ordem do banco: matéria › tópico do edital › código */
const om = banco.materias.map(x => x.id), num = q => +q.id.split('-').pop();
const antes = banco.questoes.slice(0, banco.questoes.length - (lote.novas || []).length).map(q => q.id);
banco.questoes.sort((x, y) => om.indexOf(x.m) - om.indexOf(y.m) || x.tp - y.tp || num(x) - num(y));
if (!igual(antes, banco.questoes.map(q => q.id).filter(i => antes.includes(i)))) erros.push('a ordem das questões antigas mudaria');

const txtA = ler(ARQ.a), marca = 'window.AULAS_Q = {'; let novoA = txtA;
if (linhas.length) { const p = txtA.indexOf(marca); if (p < 0 || txtA.indexOf(marca, p + 1) > 0) erros.push('não achei o começo de AULAS_Q em dados/aulas.js'); else novoA = txtA.slice(0, p + marca.length) + '\n' + linhas.join('\n') + txtA.slice(p + marca.length); }

avisos.forEach(x => console.log('aviso:', x));
if (erros.length) { erros.forEach(x => console.log('ERRO:', x)); console.log('Nada foi gravado.'); process.exit(1); }
fs.writeFileSync(ARQ.b, `/* Textos oficiais mostrados na setinha dos comentários: um por dispositivo, usados por várias questões.
   As questões apontam para cá em dados/questoes.js: b = a base de cada alternativa (A a E); bi = a de cada item (I, II...).
   Não mude nenhuma palavra dos textos. Para acrescentar um lote: ferramentas/juntar_base_legal.js (veja ATUALIZAR_BANCO.md). */
window.BASE_LEGAL = {\n${Object.entries(base).map(([k, d]) => ` ${JSON.stringify(k)}: ${JSON.stringify(d)}`).join(',\n')}\n};\n`);
fs.writeFileSync(ARQ.q, cru.slice(0, ini) + JSON.stringify(banco) + ';\n');
if (linhas.length) fs.writeFileSync(ARQ.a, novoA);
console.log(`Textos no arquivo: ${Object.keys(base).length}. Questões antigas trocadas: ${(lote.antigas || []).length}. Novas: ${(lote.novas || []).length}. Total no banco: ${banco.questoes.length}.`);

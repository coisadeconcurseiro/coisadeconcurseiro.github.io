/* =====================================================================
   "Ouvir a questão" (02/01/2027, pedido do José)
   paraFala(texto): escreve por extenso artigos, parágrafos, incisos, siglas e valores, para a voz ler de forma compreensível.
   criarLeitor(...): lê com a voz do próprio aparelho (speechSynthesis). Sem serviço pago; nada é enviado pelo site.
   ===================================================================== */

/* ------------------------------------------------------------------ números */
const UNI = ['', 'primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'sétimo', 'oitavo', 'nono'];
const DEZ = ['', 'décimo', 'vigésimo', 'trigésimo', 'quadragésimo', 'quinquagésimo', 'sexagésimo', 'septuagésimo', 'octogésimo', 'nonagésimo'];
export function ordinal(n, fem) {
  n = +n; if (!(n >= 1 && n <= 199)) return String(n);
  const p = []; if (n >= 100) { p.push('centésimo'); n -= 100; }
  if (n >= 10) p.push(DEZ[Math.floor(n / 10)]); if (n % 10) p.push(UNI[n % 10]);
  return p.map(x => fem ? x.replace(/o$/, 'a') : x).join(' ');
}
const RV = { I: 1, V: 5, X: 10, L: 50, C: 100 };
const ROM = 'C?(?:XC|XL|L?X{0,3})(?:IX|IV|V?I{0,3})';
const RE_ROM = new RegExp(`^${ROM}$`);
export function romano(s) {   // só algarismos válidos até 149; CC, LC, CV, CL e letras soltas C e L não são número aqui
  if (!s || !RE_ROM.test(s) || /^(C|L|CC|LC|CV|CL|CI|CX)$/.test(s)) return 0;
  let t = 0; for (let i = 0; i < s.length; i++) t += RV[s[i]] < (RV[s[i + 1]] || 0) ? -RV[s[i]] : RV[s[i]];
  return t;
}

/* ------------------------------------------------------------------ siglas
   Por extenso: as que se confundem na voz. Soletradas: as que todo mundo fala letra por letra. O resto com vogal é lido como palavra. */
const EXTENSO = {
  CF: 'Constituição Federal', CC: 'Código Civil', CP: 'Código Penal', CPP: 'Código de Processo Penal', CPM: 'Código Penal Militar', CDC: 'Código de Defesa do Consumidor',
  ADCT: 'Ato das Disposições Constitucionais Transitórias', LINDB: 'Lei de Introdução às Normas do Direito Brasileiro', LBI: 'Lei Brasileira de Inclusão', LAI: 'Lei de Acesso à Informação',
  EC: 'Emenda Constitucional', LC: 'Lei Complementar', DL: 'Decreto-Lei', IN: 'Instrução Normativa', OJ: 'Orientação Jurisprudencial', OJs: 'Orientações Jurisprudenciais', SV: 'Súmula Vinculante',
  RE: 'Recurso Extraordinário', REsp: 'Recurso Especial', ARE: 'Recurso Extraordinário com Agravo', ADI: 'Ação Direta de Inconstitucionalidade', ADIs: 'Ações Diretas de Inconstitucionalidade',
  ADC: 'Ação Declaratória de Constitucionalidade', ADPF: 'Arguição de Descumprimento de Preceito Fundamental', HC: 'Habeas Corpus', HD: 'Habeas Data', MS: 'Mandado de Segurança', MI: 'Mandado de Injunção',
  ACP: 'Ação Civil Pública', TAC: 'Termo de Ajuste de Conduta', IRDR: 'Incidente de Resolução de Demandas Repetitivas', IRR: 'Incidente de Recursos Repetitivos', IAC: 'Incidente de Assunção de Competência',
  IDPJ: 'Incidente de Desconsideração da Personalidade Jurídica', RPV: 'Requisição de Pequeno Valor', PAD: 'Processo Administrativo Disciplinar', PGR: 'Procurador-Geral da República', DF: 'Distrito Federal',
  CIJ: 'Corte Interamericana de Justiça', MPT: 'Ministério Público do Trabalho', MPU: 'Ministério Público da União', MPF: 'Ministério Público Federal', DUDH: 'Declaração Universal dos Direitos Humanos',
  PLR: 'Participação nos Lucros e Resultados', NR: 'Norma Regulamentadora', JT: 'Justiça do Trabalho', BPC: 'Benefício de Prestação Continuada', PPP: 'Parceria Público-Privada', PIDCP: 'Pacto Internacional dos Direitos Civis e Políticos',
  PIDESC: 'Pacto Internacional dos Direitos Econômicos, Sociais e Culturais'
};
delete EXTENSO.CIJ;   // sentido varia nas questões: melhor soletrar
const SOLETRA = new Set('CLT CPC TST STF STJ TSE TRT TRF TJ CNJ CSJT CJF FGTS INSS RGPS RPPS LGPD OIT OAB TCU AGU CTPS CNPJ CPF SBDI SDI SDC CNMP MPDFT IPTU IPCA MEI EPP CPI IP TI RH UAC IE USB URL HTTP HTTPS HTML PDF CPU SSD HD RAM DHCP DNS VPN LAN WAN OCDE CIDH CADH CIJ ECA EPI EPC LGBTQIAP PDCA BSC OKR PMBOK ABNT CD DVD PJ MP TEA GAE QVT IA PC SMS SQL XML CSV HIV ABC ETP OSC MTE LDO TPI IDS PMI APM AR IPI ISS IR CAT ITR'.split(' '));
const MATERIAS_EXATAS = ['INFO', 'MATRL'];   // Informática e Matemática: as siglas de Direito não valem (MS, IN, HD, DL…)
const MES = 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' ');
const soletrar = s => s.split('').join(' ');

function sigla(s, exatas) {
  if (!exatas && Object.hasOwn(EXTENSO, s)) return EXTENSO[s];
  if (SOLETRA.has(s)) return soletrar(s);
  if (!/[AEIOUÀ-Ý]/.test(s)) return s.length > 1 ? soletrar(s) : s;
  return s.length >= 4 || /^(OU|SE|EM|NO|NA|DO|DA|UM|AO|SÓ|NÃO|QUE|POR|COM)$/.test(s) ? s.toLowerCase() : s;   // palavra em maiúsculas (APENAS, NÃO): minúscula, para a voz não soletrar
}

/* ------------------------------------------------------------------ texto para a fala */
const L = 'A-Za-zÀ-ÖØ-öø-ÿ';
const reP = (s, f = 'g') => new RegExp(s.replace(/«/g, `(?<![${L}0-9])`).replace(/»/g, `(?![${L}0-9])`), f);
const listaRom = `(?:${ROM}(?:-[A-Z])?)`;
const RE_VALOR = /R\$\s?(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?(?!\d)(\s(?:milhão|milhões|bilhão|bilhões|mil)(?![A-Za-zà-ÿ]))?/g;
const romSeq = r => r === 'L' ? 50 : romano(r);   // em lista de incisos, o L é 50
const romLido = s => { const [r, l] = s.split('-'); const n = romSeq(r); return n ? n + (l ? ' ' + l : '') : s; };

export function paraFala(texto, { mat = '' } = {}) {
  const exatas = MATERIAS_EXATAS.includes(mat);
  let t = ' ' + String(texto ?? '').replace(/\s+/g, ' ') + ' ';
  t = t.replace(/\[\.\.\.\]|\(\.\.\.\)|\[…\]|\(…\)/g, ' ... ').replace(/_{2,}|□/g, ' lacuna ').replace(/[“”"*]/g, '');
  /* dinheiro e números */
  t = t.replace(RE_VALOR, (x, r, c, esc) => {
    const n = r.replace(/\./g, ''); if (esc) return `${n}${c ? ',' + c : ''}${esc}${/mil$/.test(esc) ? '' : ' de'} reais`;
    const ce = +(c || 0); return `${n} ${+n === 1 ? 'real' : 'reais'}${ce ? ` e ${ce} ${ce === 1 ? 'centavo' : 'centavos'}` : ''}`;
  });
  t = t.replace(/(?<![\d.,])\d{1,3}(?:\.\d{3})+(?!\d|\.\d)/g, x => x.replace(/\./g, ''));
  t = t.replace(/(?<![\d/])(\d{1,2})\/(\d{1,2})\/(\d{4})(?![\d/])/g, (x, d, m, a) => MES[m - 1] ? `${+d === 1 ? 'primeiro' : +d} de ${MES[m - 1]} de ${a}` : x);
  /* leis: 13874/2019, Lei 8.906/1994, CF/88 */
  if (!exatas) t = t.replace(/(?<![\d/])(\d{1,6})\/((?:19|20)\d{2}|\d{2})(?![\d/])/g, (x, n, a) => a.length === 4 || +n > 31 ? `${n} de ${a.length === 2 ? (+a > 30 ? '19' : '20') + a : a}` : x)
    .replace(reP('«CF\\/(?:19)?88»'), 'Constituição Federal de 1988').replace(reP('«(CPC|CC)\\/((?:19|20)\\d{2})»'), '$1 de $2');
  /* artigos, parágrafos, incisos, números e abreviações */
  t = t.replace(reP('«arts\\.?(?=\\s?\\d)', 'gi'), 'artigos ').replace(reP('«art\\.?(?=\\s?\\d)', 'gi'), 'artigo ').replace(reP('«arts\\.', 'gi'), 'artigos').replace(reP('«art\\.', 'gi'), 'artigo')
    .replace(/§§\s?/g, 'parágrafos ').replace(/§\s?único/gi, 'parágrafo único').replace(/§\s?/g, 'parágrafo ')
    .replace(reP('«(?:nº|n°|n\\.º|n\\.)\\s?(?=\\d)', 'gi'), 'número ').replace(reP('«(?:nºs|n\\.ºs|nos)\\s(?=\\d{2,}[,\\s]+(?:e\\s)?\\d)', 'g'), 'números ')
    .replace(reP('«inc\\.\\s?', 'gi'), 'inciso ').replace(reP('«incs\\.\\s?', 'gi'), 'incisos ').replace(reP('«al\\.\\s(?=[a-z]»)'), 'alínea ')
    .replace(reP('«Súms\\.'), 'Súmulas').replace(reP('«Súm\\.'), 'Súmula').replace(reP('«c\\/c»', 'gi'), 'combinado com').replace(reP('«e\\/ou»', 'gi'), 'ou')
    .replace(reP('«p\\. ?ex\\.', 'gi'), 'por exemplo').replace(reP('«Ltda\\.'), 'Limitada').replace(reP('«S\\/A»|«S\\.A\\.'), 'S A').replace(reP('«Res\\.'), 'Resolução').replace(reP('«Min\\.'), 'Ministro').replace(reP('«Rel\\.'), 'Relator')
    .replace(reP('«Dr\\.'), 'Doutor').replace(reP('«Dra\\.'), 'Doutora').replace(reP('«Sr\\.'), 'Senhor').replace(reP('«Sra\\.'), 'Senhora').replace(reP('«etc\\.'), 'etcétera.')
    .replace(/(\d)x(\d)/g, exatas ? '$1 vezes $2' : '$1 por $2').replace(/m²/g, 'metros quadrados').replace(/\s?×\s?/g, ' vezes ').replace(/ = /g, ' igual a ').replace(/ \+ /g, ' mais ').replace(/ [−-] (?=\d)/g, exatas ? ' menos ' : ', ');
  /* § 2o e 1o, como aparecem nos textos do Planalto; depois, º e ª */
  t = t.replace(/(?<![\d.,])(\d{1,3})(?:º|°|o)(?=-?[A-Z]?(?![A-Za-zà-ÿ0-9]))/g, (x, n, p, s) => x.endsWith('°') && / ?[CF]/.test(s.slice(p + x.length, p + x.length + 1)) ? n + ' graus ' : ordinal(n))
    .replace(/(?<![\d.,])(\d{1,3})ª/g, (x, n) => ordinal(n, true)).replace(/º|ª/g, '');
  /* algarismos romanos: incisos depois de artigo ou parágrafo; itens nos outros casos */
  const seq = `${listaRom}(?:(?:, | e | a | ou )${listaRom}(?![${L}]))*`;
  t = t.replace(reP(`(artigos? [^.;()·]{1,24}?|parágrafos? [^.;()·]{1,18}?|caput), (${seq})»`), (x, a, r) => r && /[IVXLC]/.test(r) && r.split(/, | e | a | ou /).every(y => romSeq(y.split('-')[0])) ? `${a}, ${/, | e | a | ou /.test(r) ? 'incisos' : 'inciso'} ${r.split(/(, | e | a | ou )/).map(romLido).join('')}` : x);
  t = t.replace(reP(`(Súmula(?: Vinculante)? (?:número )?\\d+|OJ (?:número )?\\d+), (${seq})»`), (x, a, r) => romano(r.split(/, | e | a | ou /)[0]) ? `${a}, ${/, | e | a | ou /.test(r) ? 'itens' : 'item'} ${r}` : x);
  t = t.replace(reP(`«([IVXLC]+(?:-[A-Z])?)»`), (x, r, p, s) => {
    const n = romano(r.split('-')[0]); if (!n) return x;
    if (r.length > 1) return romLido(r);
    const antes = s.slice(0, p), depois = s.slice(p + r.length);   // I, V e X sozinhos: só viram número perto de outro romano, de "item/inciso" ou no começo
    return /(?:incisos?|itens|item|afirmativas?|assertivas?|afirmaç(?:ão|ões)|proposiç(?:ão|ões)|alternativas?|Título|Capítulo|Anexo|Seção|Livro|Tomo) $/i.test(antes) || /(?:\d|[IVX]),? (?:e |a |ou )?$/.test(antes) || /^(?:, | e | a | ou )[IVX]+(?![A-Za-zà-ÿ])/.test(depois) || (/\($/.test(antes) && /^\)/.test(depois)) || (/^\s*$/.test(antes) && /^\s?[-–.:,)]/.test(depois)) ? romLido(r) : x;
  });
  t = t.replace(/(\d)-([A-Z])(?![A-Za-z])/g, '$1 $2');
  /* MP: Medida Provisória com número; senão, Ministério Público */
  if (!exatas) t = t.replace(reP('«MP»(?=\\s(?:número )?\\d)'), 'Medida Provisória').replace(reP('«MP»'), 'Ministério Público');
  t = t.replace(reP('«(SBDI|SDI|NR|TRT)-?(\\d+)»'), (x, a, n) => `${a} ${a === 'TRT' ? ordinal(n, true) + ' Região' : n}`);
  t = t.replace(reP('«(OJs|ADIs|REsp)»'), x => sigla(x, exatas)).replace(reP('«[A-ZÀ-Ý]{2,}»'), x => sigla(x, exatas));
  /* sinais */
  if (exatas) t = t.replace(/−/g, ' menos ').replace(/(?<=[\s\d)a-z])\+(?=[\s\d(a-z])/g, ' mais ').replace(/≠/g, ' diferente de ').replace(/≈/g, ' aproximadamente ').replace(/=/g, ' igual a ').replace(/×/g, ' vezes ').replace(/÷/g, ' dividido por ')
    .replace(/²/g, ' ao quadrado ').replace(/³/g, ' ao cubo ').replace(/√/g, ' raiz quadrada de ').replace(/ > /g, ' maior que ').replace(/ < /g, ' menor que ').replace(/(\d)\s?\/\s?(\d)/g, '$1 sobre $2');
  t = t.replace(/→/g, ', ').replace(/ [·|] /g, '. ').replace(/\s[–—-]\s/g, ', ').replace(/[–—]/g, ' a ').replace(/([A-Za-zà-ÿ])\/([A-Za-zà-ÿ])/g, '$1 $2');
  return t.replace(/\s+([.,;:!?])/g, '$1').replace(/,\s*,/g, ',').replace(/\.\s*\.(?!\.)/g, '.').replace(/\s+/g, ' ').trim();
}

/* ------------------------------------------------------------------ partes curtas: o Chrome corta falas longas */
export function emPartes(t, max = 190) {
  const r = [];
  for (const f of t.match(/[^.!?;:]+(?:[.!?;:]+(?=\s|$)|[.!?;:]+|$)/g)?.reduce((a, x) => { if (a.length && !/[.!?;:]$/.test(a[a.length - 1])) a[a.length - 1] += x; else if (a.length && !/^\s/.test(x)) a[a.length - 1] += x; else a.push(x); return a; }, []) || []) {
    let s = f.trim();
    while (s.length > max) { let c = s.lastIndexOf(', ', max); if (c < 60) c = s.lastIndexOf(' ', max); if (c < 1) c = max; r.push(s.slice(0, c + 1).trim()); s = s.slice(c + 1).trim(); }
    if (!s) continue;
    if (r.length && r[r.length - 1].length + s.length < 90) r[r.length - 1] += ' ' + s; else r.push(s);
  }
  return r;
}

/* ------------------------------------------------------------------ voz do aparelho */
const sintese = () => (typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined') ? speechSynthesis : null;
function vozPt() {
  let l = []; try { l = sintese().getVoices() || []; } catch (e) { }
  const pt = l.filter(v => /^pt([-_]|$)/i.test(v.lang || ''));
  const nota = v => (/^pt[-_]BR/i.test(v.lang) ? 4 : 0) + (v.localService ? 2 : 0) + (v.default ? 1 : 0);   // primeiro a brasileira; entre elas, a do próprio aparelho
  return { voz: pt.sort((a, b) => nota(b) - nota(a))[0] || null, total: l.length };
}
if (sintese()) { try { speechSynthesis.getVoices(); } catch (e) { } }   // alguns navegadores só carregam a lista depois do primeiro pedido

/* estado: 'lendo' | 'pausado' | 'parado'; aviso: 'sem-suporte' | 'sem-voz' | 'falhou'.
   Pausar cancela e guarda a parte em que estava: em muitos celulares Android, a pausa do navegador não funciona. */
export function criarLeitor({ aoMudar, aoAvisar }) {
  let partes = [], i = 0, vez = 0, estado = 'parado', vel = 1, relogio = null, vivo = () => true;
  const muda = e => { estado = e; clearInterval(relogio); if (e === 'lendo') relogio = setInterval(() => { if (!vivo()) parar(); }, 300); aoMudar(e); };
  const calar = () => { vez++; try { sintese()?.cancel(); } catch (e) { } };
  function falar() {
    const minha = ++vez, { voz } = vozPt(); if (i >= partes.length) return parar();
    const u = new SpeechSynthesisUtterance(partes[i]); let comecou = false;
    u.lang = voz ? voz.lang.replace('_', '-') : 'pt-BR'; if (voz) u.voice = voz; u.rate = vel;
    u.onstart = () => { comecou = true; };
    u.onend = () => { if (minha !== vez || estado !== 'lendo') return; i++; falar(); };
    u.onerror = ev => { if (minha !== vez || estado !== 'lendo' || /interrupted|canceled/.test(ev.error || '')) return; parar(); aoAvisar(/language|voice/.test(ev.error || '') ? 'sem-voz' : 'falhou'); };
    criarLeitor._u = u;   // sem esta referência, alguns navegadores descartam a fala antes do fim
    sintese().speak(u);
    setTimeout(() => { if (minha === vez && estado === 'lendo' && !comecou && !sintese().speaking) { parar(); aoAvisar('falhou'); } }, 6000);
  }
  function parar() { calar(); partes = []; i = 0; if (estado !== 'parado') muda('parado'); }
  async function ler(textos, { velocidade = 1, enquanto } = {}) {
    parar(); if (!sintese()) return aoAvisar('sem-suporte');
    vel = velocidade; vivo = enquanto || (() => true); partes = textos.flatMap(t => emPartes(t)).filter(Boolean); i = 0;
    const minha = vez;
    if (!vozPt().voz) {   // a lista de vozes pode demorar: espera até 2 segundos
      for (let k = 0; k < 20 && !vozPt().voz; k++) await new Promise(r => setTimeout(r, 100));
      if (minha !== vez) return;
      if (!vozPt().voz) { partes = []; return aoAvisar('sem-voz'); }
    }
    muda('lendo'); falar();
  }
  return {
    ler, parar,
    pausar() { if (estado !== 'lendo') return; calar(); muda('pausado'); },
    continuar() { if (estado !== 'pausado') return; muda('lendo'); falar(); },
    velocidade(v) { vel = v; if (estado === 'lendo') { calar(); falar(); } },   // recomeça a frase atual na velocidade nova
    get estado() { return estado; }
  };
}
window.addEventListener?.('pagehide', () => { try { sintese()?.cancel(); } catch (e) { } });

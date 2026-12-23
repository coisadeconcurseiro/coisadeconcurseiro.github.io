/* =====================================================================
   SERVICE WORKER do Coisa de Concurseiro (deixa o site instalável como app)
   ---------------------------------------------------------------------
   Regra: SEMPRE busca primeiro na internet. A cópia guardada só é usada
   quando o celular está sem internet. Assim, toda atualização do site
   chega na hora, igual ao site no navegador.
   - Só cuida dos arquivos do próprio site (mesmo endereço). Firebase,
     YouTube, Google Fonts e Analytics passam direto, sem interferência.
   - Arquivos com ?v= : ao guardar a versão nova, a antiga é apagada.
   - Para forçar a troca deste arquivo, mude o número da VERSAO.
   ===================================================================== */
const VERSAO = 'cdc-app-1';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSAO) await caches.delete(k);
    await self.clients.claim();
  })());
});

async function guardar(req, resp) {
  try {
    const cache = await caches.open(VERSAO);
    const url = new URL(req.url);
    // apaga as versões antigas do mesmo arquivo (mesmo caminho, outro ?v=)
    for (const r of await cache.keys()) {
      const u = new URL(r.url);
      if (u.pathname === url.pathname && u.search !== url.search) await cache.delete(r);
    }
    await cache.put(req, resp);
  } catch (e) { /* sem espaço ou modo privado: segue sem guardar */ }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;          // Firebase, YouTube, fontes: direto pela internet
  if (url.pathname === '/sw.js') return;

  const pagina = req.mode === 'navigate';
  // só a página do site usa a cópia do index.html; outra página (ex.: amostras/, caderno interativo) tem a cópia dela
  const doSite = url.pathname === '/' || url.pathname === '/index.html';
  const chave = pagina ? new Request(url.origin + (doSite ? '/' : url.pathname)) : req;
  e.respondWith((async () => {
    try {
      // página: confere com o servidor sempre (nunca usa cópia velha se houver internet)
      const resp = await fetch(pagina ? new Request(req, { cache: 'no-cache' }) : req);
      if (resp.ok && resp.type === 'basic') {
        e.waitUntil(guardar(chave, resp.clone()));
      }
      return resp;
    } catch (erro) {
      const cache = await caches.open(VERSAO);
      const guardado = await cache.match(chave);
      if (guardado) return guardado;
      if (pagina) {
        return new Response(
          '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
          '<title>Sem internet</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0E2449;color:#F4F1E9;font-family:sans-serif;text-align:center;padding:24px">' +
          '<div><img src="/img/logo-192.png" width="96" height="96" alt=""><h1 style="color:#DBB040">Sem internet</h1>' +
          '<p>O Coisa de Concurseiro precisa de internet para abrir.<br>Confira a conexão e toque no botão.</p>' +
          '<button onclick="location.reload()" style="font-size:1.1rem;padding:12px 22px;border:0;border-radius:12px;background:#DBB040;color:#0E2449;font-weight:700">Tentar de novo</button></div></body></html>',
          { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }
      throw erro;
    }
  })());
});

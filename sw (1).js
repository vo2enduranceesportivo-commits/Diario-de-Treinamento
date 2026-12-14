/* Diário de Treinamento: guarda o app no aparelho para abrir na hora, mesmo sem internet.
   Troque VERSAO a cada publicação para os celulares descartarem a cópia antiga. */
const VERSAO = 'diario-2026-12-14-2';
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return; // chamadas ao servidor (POST) passam direto
  const url = new URL(req.url);
  const proprio = url.origin === self.location.origin;
  const fonte = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!proprio && !fonte) return;
  // Mostra a cópia guardada na hora e busca a versão nova por trás (vale na próxima abertura).
  e.respondWith(caches.open(VERSAO).then(async cache => {
    const chave = req.mode === 'navigate' ? 'index.html' : req;
    const guardado = await cache.match(chave, { ignoreSearch: req.mode === 'navigate' });
    const rede = fetch(req).then(r => {
      if (r && (r.ok || r.type === 'opaque')) cache.put(chave, r.clone());
      return r;
    }).catch(() => guardado);
    return guardado || rede;
  }));
});

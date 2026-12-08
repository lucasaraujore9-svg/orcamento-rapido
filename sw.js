// Aumente a versão quando mudar a lista de arquivos abaixo.
const PREFIXO = 'orcamento-rapido-';
const CACHE = PREFIXO + 'v1';
const ARQUIVOS = [
  './',
  './manifest.webmanifest',
  './icones/icone-192.png',
  './icones/icone-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(nomes => Promise.all(nomes
        .filter(n => n.startsWith(PREFIXO) && n !== CACHE)
        .map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// Rede primeiro (para as atualizações chegarem); sem internet, usa o cache.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const resposta = await fetch(req);
      if (resposta.ok) e.waitUntil(cache.put(req, resposta.clone()));
      return resposta;
    } catch (erro) {
      const salvo = await cache.match(req, { ignoreSearch: true })
        || (req.mode === 'navigate' && await cache.match('./'));
      if (salvo) return salvo;
      throw erro;
    }
  })());
});

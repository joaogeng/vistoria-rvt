// Vistoria RVT · LL Ambiental — funciona offline.
// Ao alterar o app, troque a versão abaixo para forçar a atualização.
const CACHE = 'vistoria-rvt-v13';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './logo.png', './logo-dark.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Abre na hora pelo que está guardado e, se houver internet, busca a versão nova para a próxima abertura.
// Recebe arquivos compartilhados pelo Android (WhatsApp → Compartilhar → Vistoria RVT)
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method === 'POST' && u.origin === location.origin && u.pathname.endsWith('/receber')) {
    e.respondWith((async () => {
      try {
        const fd = await e.request.formData(), c = await caches.open('rvt-recebidos');
        let i = 0;
        for (const f of fd.getAll('arquivo')) if (f && f.size) await c.put('./recebido-' + Date.now() + '-' + (i++), new Response(f, {headers: {'x-nome': encodeURIComponent(f.name || 'arquivo')}}));
      } catch (err) {}
      return Response.redirect('./?recebido=1', 303);
    })());
    return;
  }
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, {ignoreSearch: true});
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});

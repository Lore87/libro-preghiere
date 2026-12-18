// Fa funzionare l'app anche senza internet: risponde subito con la copia salvata
// e intanto scarica la versione nuova, che si vedrà alla prossima apertura.
var CACHE='libro-v1';
var FILE=['./','index.html','manifest.webmanifest','icona-192.png','icona-512.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILE);}));
  self.skipWaiting();
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(k){
    return Promise.all(k.filter(function(n){return n!=CACHE;}).map(function(n){return caches.delete(n);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  if(e.request.method!='GET') return;
  e.respondWith(caches.open(CACHE).then(function(c){
    return c.match(e.request,{ignoreSearch:true}).then(function(salvata){
      var nuova=fetch(e.request).then(function(r){
        if(r.ok) c.put(e.request,r.clone());
        return r;
      }).catch(function(){return salvata;});
      return salvata||nuova;
    });
  }));
});

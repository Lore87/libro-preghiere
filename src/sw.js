// Fa funzionare l'app anche senza internet: risponde subito con la copia salvata
// e intanto scarica la versione nuova, che si vedrà alla prossima apertura.
var CACHE='libro-v3';
var FILE=['./','index.html','manifest.webmanifest','icona-192.png','icona-512.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILE);}));
  self.skipWaiting();
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(k){
    return Promise.all(k.filter(function(n){return n!=CACHE&&n!=DATI;}).map(function(n){return caches.delete(n);}));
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

// ---- Promemoria ----
// GitHub manda un segnale ogni ora (push): qui si decide quali promemoria mostrare.
// Impostazioni e stato di oggi stanno nella cache 'libro-dati', condivisa con la pagina.
var DATI='libro-dati', CHIAVE='./promemoria-dati', ORA=3600000;
var SERIE=['gloriosi','gaudiosi','dolorosi','gloriosi','luminosi','dolorosi','gaudiosi'];
var NOMI={gaudiosi:'Misteri gaudiosi',luminosi:'Misteri della luce',dolorosi:'Misteri dolorosi',gloriosi:'Misteri gloriosi'};
// per ogni promemoria: titolo e, per la data d, testo e pagina da aprire (null = oggi non serve)
var PROMEMORIA={
  rosario:{titolo:'Santo Rosario',oggi:function(d){var s=SERIE[d.getDay()];return {corpo:'Oggi: '+NOMI[s],url:'#'+s};}},
  novena:{titolo:'Novena di Natale',oggi:function(d){
    var g=d.getDate(); if(d.getMonth()!=11||g<15||g>25) return null;
    if(g==15) return {corpo:'Domani inizia la Novena di Natale',url:'#novena'};
    return g==25?{corpo:'Oggi è Natale',url:'#natale'}:{corpo:'Giorno '+(g-15)+' · '+g+' dicembre',url:'#g'+(g-15)};}},
  brigida:{titolo:'Preghiere di Santa Brigida',oggi:function(){return {corpo:'Le sette orazioni di oggi',url:'#brigida'};}},
  gregorio:{titolo:'Orazione di San Gregorio Papa',oggi:function(){return {corpo:"L'orazione di oggi per le anime del Purgatorio",url:'#gregorio'};}},
  giuseppe:{titolo:'Rosario di San Giuseppe',oggi:function(d){
    return d.getDay()==3&&d.getDate()<=7?{corpo:'Oggi è il primo mercoledì del mese',url:'#giuseppe'}:null;}}
};
function giorno(d){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function leggi(){
  return caches.open(DATI).then(function(c){return c.match(CHIAVE);})
    .then(function(r){return r?r.json():{};})
    .then(function(d){
      d.conf=d.conf||{};
      if(!d.stato||d.stato.data!=giorno(new Date())) d.stato={data:giorno(new Date()),fatti:{},posticipa:{}};
      return d;
    });
}
function scrivi(d){
  return caches.open(DATI).then(function(c){
    return c.put(CHIAVE,new Response(JSON.stringify(d),{headers:{'Content-Type':'application/json'}}));});
}
// i promemoria che in questo momento devono essere visibili: {id: {corpo, url}}
function daMostrare(d,ora){
  var r={};
  Object.keys(PROMEMORIA).forEach(function(id){
    var c=d.conf[id], p=PROMEMORIA[id].oggi(ora);
    if(!c||!c.on||!p||ora.getHours()<c.ora) return;
    // 15 minuti di margine: il segnale arriva una volta l'ora, non al minuto esatto
    if(d.stato.fatti[id]||(d.stato.posticipa[id]||0)-15*60000>ora.getTime()) return;
    r[id]=p;
  });
  return r;
}
function mostra(id,p,silenzioso){
  return self.registration.getNotifications({tag:id}).then(function(n){
    if(n.length) return; // è già lì
    return self.registration.showNotification(PROMEMORIA[id].titolo,{
      body:p.corpo, tag:id, icon:'icona-192.png', requireInteraction:true, silent:!!silenzioso,
      actions:[{action:'fatto',title:'Completato'},{action:'scegli',title:'Posticipa…'}],
      data:{id:id,url:p.url}});
  });
}
// Android permette 2 pulsanti: "Posticipa…" trasforma la notifica nella scelta del tempo
function scelta(n){
  return self.registration.showNotification('Posticipa: '+n.title,{
    body:'Scegli dopo quanto, o tocca qui per altre scelte', tag:n.tag, icon:'icona-192.png',
    requireInteraction:true, silent:true,
    actions:[{action:'p1',title:'1 ora'},{action:'p3',title:'3 ore'}],
    data:{id:n.data.id,url:n.data.url,scegli:true}});
}
function controlla(daPush){
  return leggi().then(function(d){
    var m=daMostrare(d,new Date());
    return Promise.all(Object.keys(m).map(function(id){return mostra(id,m[id]);}));
  }).then(function(){
    if(!daPush) return;
    // Chrome vuole una notifica per ogni segnale: se non c'è niente da ricordare
    // ne mostra una silenziosa e la chiude subito
    return self.registration.getNotifications().then(function(n){
      if(n.length) return;
      return self.registration.showNotification('Libro di preghiere',{tag:'controllo',silent:true})
        .then(function(){return self.registration.getNotifications({tag:'controllo'});})
        .then(function(n){n.forEach(function(x){x.close();});});
    });
  });
}
self.addEventListener('push',function(e){
  // un segnale con testo (invia_promemoria.py --prova "...") si mostra così com'è
  var m=null; try{m=e.data&&e.data.json();}catch(x){}
  if(m&&m.titolo){
    e.waitUntil(self.registration.showNotification(m.titolo,{body:m.corpo,tag:'messaggio',icon:'icona-192.png'}));
    return;
  }
  e.waitUntil(controlla(true));
});
self.addEventListener('message',function(e){if(e.data=='controlla') e.waitUntil(controlla(false));});
self.addEventListener('notificationclick',function(e){
  var n=e.notification, id=n.data&&n.data.id;
  if(!id){n.close();return;}
  if(e.action=='scegli'){e.waitUntil(scelta(n));return;}
  // 'posticipa' è il pulsante delle notifiche create dalla versione precedente (1 ora)
  if(e.action=='fatto'||e.action=='p1'||e.action=='p3'||e.action=='posticipa'){
    n.close();
    e.waitUntil(leggi().then(function(d){
      if(e.action=='fatto') d.stato.fatti[id]=true;
      else d.stato.posticipa[id]=Date.now()+(e.action=='p3'?3:1)*ORA;
      return scrivi(d);
    }));
    return;
  }
  // tocco sulla notifica: apre la preghiera (o la scelta del posticipo);
  // la notifica resta finché non si preme Completato o Posticipa
  var msg=n.data.scegli?{posticipa:id}:{apri:n.data.url};
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cl){
    if(cl.length) return cl[0].focus().then(function(c){c.postMessage(msg);});
    return self.clients.openWindow(n.data.scegli?'./?posticipa='+id:'./'+n.data.url);
  }));
});
// se la notifica viene tolta col dito senza scegliere, ritorna (senza suono)
self.addEventListener('notificationclose',function(e){
  var id=e.notification.data&&e.notification.data.id; if(!id) return;
  e.waitUntil(leggi().then(function(d){
    var m=daMostrare(d,new Date());
    if(m[id]) return mostra(id,m[id],true);
  }));
});

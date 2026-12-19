// Fa funzionare l'app anche senza internet. La pagina si prende dal sito quando c'è
// internet (così si vede subito la versione nuova), altrimenti dalla copia salvata.
// VERSIONE va cambiata insieme a quella in libro-preghiere.html a ogni pubblicazione.
var VERSIONE='17';
var CACHE='libro-v'+VERSIONE;
var FILE=['./','index.html','manifest.webmanifest','icona-192.png','icona-512.png'];
self.addEventListener('install',function(e){
  // cache 'reload': non usare copie vecchie rimaste nella memoria di Chrome
  e.waitUntil(caches.open(CACHE).then(function(c){
    return c.addAll(FILE.map(function(f){return new Request(f,{cache:'reload'});}));}));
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
      var nuova=fetch(e.request.url,{cache:'no-cache'}).then(function(r){
        if(r.ok) c.put(e.request.mode=='navigate'?'./':e.request,r.clone());
        return r;
      }).catch(function(){return salvata;});
      // la pagina: prima il sito; icone e altri file: subito la copia salvata
      return e.request.mode=='navigate'?nuova:(salvata||nuova);
    });
  }));
});

// ---- Promemoria ----
// GitHub manda un segnale ogni ora (push): qui si decide quali promemoria mostrare.
// Impostazioni e stato di oggi stanno nella cache 'libro-dati', condivisa con la pagina.
var DATI='libro-dati', CHIAVE='./promemoria-dati', ORA=3600000;
var SERIE=['gloriosi','gaudiosi','dolorosi','gloriosi','luminosi','dolorosi','gaudiosi'];
var NOMI={gaudiosi:'Misteri gaudiosi',luminosi:'Misteri della luce',dolorosi:'Misteri dolorosi',gloriosi:'Misteri gloriosi'};
function addG(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);}
function diffG(a,b){return Math.round((new Date(a.getFullYear(),a.getMonth(),a.getDate())-new Date(b.getFullYear(),b.getMonth(),b.getDate()))/864e5);}
// data di Pasqua (calendario gregoriano), uguale a quella in libro-preghiere.html
function pasqua(y){
  var a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),
    h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;
  return new Date(y,Math.floor(n/31)-1,n%31+1);
}
// le altre novene: nome e giorno della festa (la novena sono i nove giorni prima)
var NOVENE={'nov-immacolata':["Novena dell'Immacolata",function(y){return new Date(y,11,8);}],
  'nov-giuseppe':['Novena di San Giuseppe',function(y){return new Date(y,2,19);}],
  'nov-pentecoste':['Novena di Pentecoste',function(y){return addG(pasqua(y),49);}],
  'nov-sacrocuore':['Novena del Sacro Cuore',function(y){return addG(pasqua(y),68);}],
  'nov-antonio':["Novena di Sant'Antonio",function(y){return new Date(y,5,13);}],
  'nov-rita':['Novena di Santa Rita',function(y){return new Date(y,4,22);}],
  'nov-pompei':['Novena alla Madonna di Pompei',function(y){return new Date(y,4,8);}]};
// San Gregorio: giorni recitati di fila (fino a oggi se già recitata, altrimenti fino a ieri);
// saltato = un mese iniziato e interrotto prima dei 30 giorni. Uguale in sw.js
function serieGregorio(fatti,oggi){
  var s={}; (fatti||[]).forEach(function(k){s[k]=1;});
  var o=new Date(oggi.getFullYear(),oggi.getMonth(),oggi.getDate()), fatto=!!s[giorno(o)], g=fatto?o:addG(o,-1), n=0, m=0, k=0;
  while(s[giorno(g)]){n++; g=addG(g,-1);}
  var u=addG(o,-1); while(!s[giorno(u)]&&k<60){u=addG(u,-1); k++;}
  while(s[giorno(u)]){m++; u=addG(u,-1);}
  return {n:n,fatto:fatto,saltato:!n&&m%30!=0};
}
// per ogni promemoria: titolo e, per la data d (e i dati salvati), testo e pagina da aprire (null = oggi non serve)
var PROMEMORIA={
  rosario:{titolo:'Santo Rosario',oggi:function(d){var s=SERIE[d.getDay()];return {corpo:'Oggi: '+NOMI[s],url:'#'+s};}},
  novena:{titolo:'Novena di Natale',oggi:function(d){
    var g=d.getDate(); if(d.getMonth()!=11||g<15||g>25) return null;
    if(g==15) return {corpo:'Domani inizia la Novena di Natale',url:'#novena'};
    // sez: la pagina del giorno, che si segna come completata da sola ('2026-g3' in d.novena)
    return g==25?{corpo:'Oggi è Natale',url:'#natale',sez:'natale'}:{corpo:'Giorno '+(g-15)+' · '+g+' dicembre',url:'#g'+(g-15),sez:'g'+(g-15)};}},
  brigida:{titolo:'Preghiere di Santa Brigida',oggi:function(){return {corpo:'Le sette orazioni di oggi',url:'#brigida'};}},
  gregorio:{titolo:'Orazione di San Gregorio Papa',oggi:function(d,dati){
    var s=serieGregorio(dati&&dati.gregorio,d);
    return {corpo:s.saltato?"Ieri non l'hai recitata: si riparte dal giorno 1":'Giorno '+(s.n%30+1)+' di 30',url:'#gregorio'};}},
  giuseppe:{titolo:'Rosario di San Giuseppe',oggi:function(d){
    return d.getDay()==3&&d.getDate()<=7?{corpo:'Oggi è il primo mercoledì del mese',url:'#giuseppe'}:null;}},
  addolorata:{titolo:"Coroncina dell'Addolorata",oggi:function(d){return d.getDay()==5?{corpo:'I sette dolori di Maria',url:'#addolorata'}:null;}},
  coroncina:{titolo:'Coroncina della Divina Misericordia',oggi:function(){return {corpo:"È l'ora della Misericordia",url:'#coroncina'};}},
  viacrucis:{titolo:'Via Crucis',oggi:function(d){
    var q=diffG(d,pasqua(d.getFullYear()));
    return d.getDay()==5&&q>=-46&&q<0?{corpo:'Venerdì di Quaresima',url:'#viacrucis'}:null;}}
};
// ogni altra novena ha il suo promemoria (id = pagina della novena)
Object.keys(NOVENE).forEach(function(id){
  PROMEMORIA[id]={titolo:NOVENE[id][0],oggi:function(d){
    var n=10-diffG(NOVENE[id][1](d.getFullYear()),d);
    if(n==0) return {corpo:'Domani inizia la novena',url:'#'+id};
    return n>=1&&n<=9?{corpo:'Giorno '+n,url:'#'+id,sez:id+'-'+n}:null;}};
});
// le versioni precedenti avevano un solo promemoria "novene" per tutte le altre novene
function migra(d){
  if(!d.conf.novene) return;
  ['nov-immacolata','nov-giuseppe','nov-pentecoste','nov-sacrocuore'].forEach(function(k){
    if(!d.conf[k]) d.conf[k]={on:d.conf.novene.on,ora:d.conf.novene.ora};});
  delete d.conf.novene;
}
function giorno(d){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function leggi(){
  return caches.open(DATI).then(function(c){return c.match(CHIAVE);})
    .then(function(r){return r?r.json():{};})
    .then(function(d){
      d.conf=d.conf||{}; d.novena=d.novena||{}; migra(d);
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
    var c=d.conf[id], p=PROMEMORIA[id].oggi(ora,d);
    if(!c||!c.on||c.prega===false||!p||ora.getHours()<c.ora) return;
    // 15 minuti di margine: il segnale arriva una volta l'ora, non al minuto esatto
    if(d.stato.fatti[id]||(d.stato.posticipa[id]||0)-15*60000>ora.getTime()) return;
    if(p.sez&&d.novena[ora.getFullYear()+'-'+p.sez]) return;
    r[id]=p;
  });
  return r;
}
function mostra(id,p,silenzioso){
  return self.registration.getNotifications({tag:id}).then(function(n){
    if(n.length) return; // è già lì
    return self.registration.showNotification(p.titolo||PROMEMORIA[id].titolo,{
      body:p.corpo, tag:id, icon:'icona-192.png', requireInteraction:true, silent:!!silenzioso,
      actions:[{action:'fatto',title:'Completato'},{action:'scegli',title:'Posticipa…'}],
      data:{id:id,url:p.url,sez:p.sez}});
  });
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
self.addEventListener('message',function(e){
  if(e.data=='controlla') e.waitUntil(controlla(false));
  if(e.data=='versione') e.source.postMessage({versione:VERSIONE});
});
self.addEventListener('notificationclick',function(e){
  var n=e.notification, id=n.data&&n.data.id;
  if(!id){n.close();return;}
  // 'posticipa', 'p1' e 'p3' sono pulsanti di notifiche create da versioni precedenti
  if(e.action=='fatto'||e.action=='p1'||e.action=='p3'||e.action=='posticipa'){
    n.close();
    e.waitUntil(leggi().then(function(d){
      if(e.action=='fatto'&&n.data.sez) d.novena[new Date().getFullYear()+'-'+n.data.sez]=true;
      else if(e.action=='fatto') d.stato.fatti[id]=true;
      // San Gregorio: il giorno recitato entra nel conteggio dei 30 giorni
      if(e.action=='fatto'&&id=='gregorio'){d.gregorio=d.gregorio||[]; if(d.gregorio.indexOf(d.stato.data)<0) d.gregorio=d.gregorio.concat(d.stato.data).slice(-70);}
      else d.stato.posticipa[id]=Date.now()+(e.action=='p3'?3:1)*ORA;
      return scrivi(d);
    }));
    return;
  }
  // "Posticipa…" apre l'app sulla scelta del tempo (Android chiude la tendina a ogni pulsante,
  // quindi la scelta non può stare in un'altra notifica); il tocco sulla notifica apre la preghiera.
  // La notifica resta finché non si preme Completato o si sceglie il posticipo.
  var scegli=e.action=='scegli'||n.data.scegli;
  var msg=scegli?{posticipa:id}:{apri:n.data.url};
  var url=scegli?'./?posticipa='+id:'./'+n.data.url;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cl){
    if(!cl.length) return self.clients.openWindow(url);
    // se Android non lascia riportare davanti l'app aperta in sottofondo, la riapre
    cl[0].postMessage(msg);
    return cl[0].focus().catch(function(){return self.clients.openWindow(url);});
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

// Fa funzionare l'app anche senza internet e mostra i promemoria.
// Il blocco "REGOLE COMUNI" qui sotto è identico a quello in libro-preghiere.html: si cambia in tutti e due.
// ==== REGOLE COMUNI: identiche in libro-preghiere.html e sw.js (un test controlla che lo siano) ====
// Versione mostrata nelle impostazioni: va aumentata a ogni modifica
var VERSIONE='26';
var MESI=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
function addG(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);}
function soloG(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate());}
function diffG(a,b){return Math.round((soloG(a)-soloG(b))/864e5);}
function fmtG(d){return d.getDate()+' '+MESI[d.getMonth()];}
function giorno(d){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
// data di Pasqua (calendario gregoriano)
function pasqua(y){
  var a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),
    h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;
  return new Date(y,Math.floor(n/31)-1,n%31+1);
}
// Novene: la novena sono i nove giorni prima della festa (giorno 0 = vigilia, «domani inizia»).
// pm: la voce in "Le mie preghiere", se diversa dall'id. La Novena di Natale ha una pagina per giorno
// (pagina) e un giorno 10, Natale; le altre novene stanno tutte in una pagina.
var NOVENE={
  natale:{titolo:'Novena di Natale',pm:'novena',ultimo:10,festa:function(y){return new Date(y,11,25);},
    pagina:function(n){return n==0?'novena':n==10?'natale':'g'+n;}},
  'nov-immacolata':{titolo:"Novena dell'Immacolata",festa:function(y){return new Date(y,11,8);}},
  'nov-giuseppe':{titolo:'Novena di San Giuseppe',festa:function(y){return new Date(y,2,19);}},
  'nov-pompei':{titolo:'Novena alla Madonna di Pompei',festa:function(y){return new Date(y,4,8);}},
  'nov-rita':{titolo:'Novena di Santa Rita',festa:function(y){return new Date(y,4,22);}},
  'nov-antonio':{titolo:"Novena di Sant'Antonio",festa:function(y){return new Date(y,5,13);}},
  'nov-pentecoste':{titolo:'Novena di Pentecoste',festa:function(y){return addG(pasqua(y),49);}},
  'nov-sacrocuore':{titolo:'Novena del Sacro Cuore',festa:function(y){return addG(pasqua(y),68);}},
  'nov-lourdes':{titolo:'Novena alla Madonna di Lourdes',festa:function(y){return new Date(y,1,11);}},
  'nov-misericordia':{titolo:'Novena alla Divina Misericordia',festa:function(y){return addG(pasqua(y),7);}},
  'nov-assunta':{titolo:"Novena dell'Assunta",festa:function(y){return new Date(y,7,15);}},
  'nov-defunti':{titolo:'Novena dei defunti',festa:function(y){return new Date(y,10,2);}}
};
function novPm(id){return NOVENE[id].pm||id;}
function novPagina(id,n){var v=NOVENE[id]; return v.pagina?v.pagina(n):id;}
// chiave del giorno n completato, senza l'anno: 'g3' o 'natale' per Natale, 'nov-rita-3' per le altre
function novSez(id,n){return NOVENE[id].pagina?novPagina(id,n):id+'-'+n;}
// novene in corso il giorno d (possono essere più d'una, es. Santa Rita e Pentecoste)
function noveneDi(d){
  var r=[];
  Object.keys(NOVENE).forEach(function(id){
    var f=NOVENE[id].festa(d.getFullYear()), n=10-diffG(f,d);
    if(n>=0&&n<=(NOVENE[id].ultimo||9)) r.push({id:id,giorno:n,festa:f});
  });
  return r;
}
// la prossima festa: quest'anno o, se la novena è già finita, l'anno prossimo
function prossimaFesta(id,d){
  var v=NOVENE[id], f=v.festa(d.getFullYear());
  return diffG(addG(f,(v.ultimo||9)-10),d)<0?v.festa(d.getFullYear()+1):f;
}
var SERIE=['gloriosi','gaudiosi','dolorosi','gloriosi','luminosi','dolorosi','gaudiosi'];
var NOMI_SERIE={gaudiosi:'Misteri gaudiosi',luminosi:'Misteri della luce',dolorosi:'Misteri dolorosi',gloriosi:'Misteri gloriosi'};
// San Gregorio: giorni recitati di fila (fino a oggi se già recitata, altrimenti fino a ieri);
// saltato = un mese iniziato e interrotto prima dei 30 giorni
function serieGregorio(fatti,oggi){
  var s={}; (fatti||[]).forEach(function(k){s[k]=1;});
  var o=soloG(oggi), fatto=!!s[giorno(o)], g=fatto?o:addG(o,-1), n=0, m=0, k=0;
  while(s[giorno(g)]){n++; g=addG(g,-1);}
  var u=addG(o,-1); while(!s[giorno(u)]&&k<60){u=addG(u,-1); k++;}
  while(s[giorno(u)]){m++; u=addG(u,-1);}
  return {n:n,fatto:fatto,saltato:!n&&m%30!=0,giorno:fatto?(n-1)%30+1:n%30+1};
}
// Cosa c'è da pregare il giorno d: {preghiera: {titolo, corpo, url, sez = giorno di novena, fatto}}.
// Lo usano la preghiera del giorno nell'indice e le notifiche.
function daPregare(d,dati){
  var r={}, s=SERIE[d.getDay()], q=diffG(d,pasqua(d.getFullYear())), g=serieGregorio(dati&&dati.gregorio,d);
  noveneDi(d).forEach(function(nv){
    var n=nv.giorno;
    r[novPm(nv.id)]={titolo:NOVENE[nv.id].titolo,url:'#'+novPagina(nv.id,n),sez:n?novSez(nv.id,n):'',
      corpo:n==0?'Domani inizia la novena':n==10?'Oggi è Natale':'Giorno '+n+' · '+fmtG(d)};
  });
  // il giorno della festa, se tutti i nove giorni della novena sono stati segnati: «buona festa!»
  if(dati) Object.keys(NOVENE).forEach(function(id){
    var v=NOVENE[id], tutti=true, pm=novPm(id), prima=r[pm];
    if(diffG(v.festa(d.getFullYear()),d)!=0) return;
    for(var n=1;n<=9;n++) if(!dati.novena[d.getFullYear()+'-'+novSez(id,n)]) tutti=false;
    if(tutti) r[pm]={titolo:v.titolo,corpo:'Hai completato la '+v.titolo+': '+(id=='natale'?'buon Natale!':'buona festa!'),
      url:prima?prima.url:'#'+novPagina(id,0),sez:prima?prima.sez:''};
  });
  r.rosario={titolo:'Santo Rosario',corpo:NOMI_SERIE[s],url:'#'+s};
  if(d.getDay()==3&&d.getDate()<=7) r.giuseppe={titolo:'Rosario di San Giuseppe',corpo:'Primo mercoledì del mese',url:'#giuseppe'};
  if(d.getDay()==5) r.addolorata={titolo:"Coroncina dell'Addolorata",corpo:'I sette dolori di Maria',url:'#addolorata'};
  r.coroncina={titolo:'Coroncina della Divina Misericordia',corpo:'Alle tre del pomeriggio',url:'#coroncina'};
  if(d.getDay()==5&&q>=-46&&q<0) r.viacrucis={titolo:'Via Crucis',corpo:'Venerdì di Quaresima',url:'#viacrucis'};
  r.brigida={titolo:'Preghiere di Santa Brigida',corpo:'Le sette orazioni di oggi',url:'#brigida'};
  r.gregorio={titolo:'Orazione di San Gregorio Papa',url:'#gregorio',fatto:g.fatto,
    corpo:g.saltato?"Ieri non l'hai recitata: si riparte dal giorno 1":'Giorno '+g.giorno+' di 30'};
  return r;
}
// già fatta? (giorno di novena segnato, San Gregorio recitata oggi, o «fatto per oggi»)
function giaFatto(id,p,dati,d){return !!(p.fatto||dati.stato.fatti[id]||p.sez&&dati.novena[d.getFullYear()+'-'+p.sez]);}
// ---- Dati salvati (impostazioni e stato), nella cache 'libro-dati': li usano la pagina e le notifiche ----
var DATI='libro-dati', CHIAVE='./promemoria-dati';
// le versioni precedenti avevano un solo promemoria "novene" per tutte le altre novene
function migra(d){
  if(!d.conf.novene) return;
  ['nov-immacolata','nov-giuseppe','nov-pentecoste','nov-sacrocuore'].forEach(function(k){
    if(!d.conf[k]) d.conf[k]={on:d.conf.novene.on,ora:d.conf.novene.ora};});
  delete d.conf.novene;
}
function leggiDati(){
  return caches.open(DATI).then(function(c){return c.match(CHIAVE);})
    .then(function(r){return r?r.json():{};})
    .then(function(d){
      d.conf=d.conf||{}; d.novena=d.novena||{}; d.gregorio=d.gregorio||[]; migra(d);
      if(!d.stato||d.stato.data!=giorno(new Date())) d.stato={data:giorno(new Date()),fatti:{},posticipa:{}};
      return d;
    });
}
function scriviDati(d){
  return caches.open(DATI).then(function(c){
    return c.put(CHIAVE,new Response(JSON.stringify(d),{headers:{'Content-Type':'application/json'}}));});
}
// ==== FINE REGOLE COMUNI ====
var CACHE='libro-v'+VERSIONE;
var FILE=['./','index.html','manifest.webmanifest','icona-192.png','icona-512.png','notifica-96.png'];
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
      // icone e altri file: la copia salvata (cambia con la versione); la pagina: prima il sito
      if(salvata&&e.request.mode!='navigate') return salvata;
      return fetch(e.request.url,{cache:'no-cache'}).then(function(r){
        if(r.ok) c.put(e.request.mode=='navigate'?'./':e.request,r.clone());
        return r;
      }).catch(function(){return salvata;});
    });
  }));
});

// ---- Promemoria ----
// GitHub manda un segnale ogni ora (push): qui si decide quali promemoria mostrare.
// i promemoria che in questo momento devono essere visibili: {id: {titolo, corpo, url, sez}}
function daMostrare(d,ora){
  var r={}, oggi=daPregare(ora,d);
  Object.keys(oggi).forEach(function(id){
    var c=d.conf[id], p=oggi[id];
    if(!c||!c.on||c.prega===false||ora.getHours()<c.ora) return;
    // 15 minuti di margine: il segnale arriva una volta l'ora, non al minuto esatto
    if(giaFatto(id,p,d,ora)||(d.stato.posticipa[id]||0)-15*60000>ora.getTime()) return;
    r[id]=p;
  });
  return r;
}
function mostra(id,p,silenzioso){
  return self.registration.getNotifications({tag:id}).then(function(n){
    // è già lì, uguale: niente da fare (se è rimasta quella di ieri, la nuova con lo stesso tag la sostituisce)
    if(n.length&&n[0].body==p.corpo&&n[0].data&&n[0].data.url==p.url) return;
    return self.registration.showNotification(p.titolo,{
      body:p.corpo, tag:id, icon:'icona-192.png', badge:'notifica-96.png', requireInteraction:true, silent:!!silenzioso,
      actions:[{action:'fatto',title:'Completato'},{action:'scegli',title:'Posticipa…'}],
      data:{id:id,url:p.url,sez:p.sez}});
  });
}
// chiude la notifica vuota di controllo (anche quelle rimaste da un segnale precedente)
function chiudiControllo(){
  return self.registration.getNotifications({tag:'controllo'}).then(function(n){n.forEach(function(x){x.close();});});
}
function controlla(daPush){
  return chiudiControllo().then(leggiDati).then(function(d){
    var m=daMostrare(d,new Date());
    return Promise.all(Object.keys(m).map(function(id){return mostra(id,m[id]);}));
  }).then(function(){
    if(!daPush) return;
    // Chrome vuole una notifica per ogni segnale: se non c'è niente da ricordare ne mostra una
    // silenziosa e la chiude subito; la richiude dopo un attimo perché a volte, col telefono fermo, resta
    return self.registration.getNotifications().then(function(n){
      if(n.length) return;
      return self.registration.showNotification('Libro di preghiere',{tag:'controllo',silent:true,
          body:'Controllo dei promemoria',icon:'icona-192.png',badge:'notifica-96.png'})
        .then(chiudiControllo)
        .then(function(){return new Promise(function(ok){setTimeout(ok,1500);});})
        .then(chiudiControllo);
    });
  });
}
self.addEventListener('push',function(e){
  // un segnale con testo (invia_promemoria.py --prova "...") si mostra così com'è
  var m=null; try{m=e.data&&e.data.json();}catch(x){}
  if(m&&m.titolo){
    e.waitUntil(self.registration.showNotification(m.titolo,{body:m.corpo,tag:'messaggio',icon:'icona-192.png',badge:'notifica-96.png'}));
    return;
  }
  e.waitUntil(controlla(true));
});
self.addEventListener('message',function(e){
  if(e.data=='controlla') e.waitUntil(controlla(false));
});
self.addEventListener('notificationclick',function(e){
  var n=e.notification, id=n.data&&n.data.id;
  if(!id){n.close();return;}
  if(e.action=='fatto'){
    n.close();
    e.waitUntil(leggiDati().then(function(d){
      if(n.data.sez) d.novena[new Date().getFullYear()+'-'+n.data.sez]=true;
      else{
        d.stato.fatti[id]=true;
        // San Gregorio: il giorno recitato entra nel conteggio dei 30 giorni
        if(id=='gregorio'&&d.gregorio.indexOf(d.stato.data)<0) d.gregorio=d.gregorio.concat(d.stato.data).slice(-70);
      }
      return scriviDati(d);
    }));
    return;
  }
  // "Posticipa…" apre l'app sulla scelta del tempo (Android chiude la tendina a ogni pulsante,
  // quindi la scelta non può stare in un'altra notifica); il tocco sulla notifica apre la preghiera.
  // La notifica resta finché non si preme Completato o si sceglie il posticipo.
  var scegli=e.action=='scegli';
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
  e.waitUntil(leggiDati().then(function(d){
    var m=daMostrare(d,new Date());
    if(m[id]) return mostra(id,m[id],true);
  }));
});

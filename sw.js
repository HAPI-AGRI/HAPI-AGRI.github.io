/* حابي — service worker: بيجيب الصفحة من النت الأول، والكاش للطوارئ بس */
var CACHE='hapi-v2';
var SHELL='./';

self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(function(c){return c.addAll([SHELL])}).catch(function(){})
  );
});

self.addEventListener('activate',function(e){
  e.waitUntil(
    caches.keys().then(function(ks){
      return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}));
    }).then(function(){return self.clients.claim()})
  );
});

self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET')return;
  var u;
  try{u=new URL(r.url)}catch(err){return}
  if(u.origin!==location.origin)return;

  /* صفحة الموقع نفسها: من النت الأول دايمًا — الكاش للطوارئ لو مفيش نت */
  if(r.mode==='navigate'||(u.pathname.slice(-1)==='/'||u.pathname.slice(-5)==='.html')){
    e.respondWith(
      fetch(r,{cache:'no-store'}).then(function(res){
        if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(SHELL,cp)})}
        return res;
      }).catch(function(){
        return caches.match(r).then(function(m){return m||caches.match(SHELL)});
      })
    );
    return;
  }

  /* باقي الملفات: هات من الكاش فورًا وحدّثه في الخلفية */
  e.respondWith(
    caches.match(r).then(function(m){
      var net=fetch(r).then(function(res){
        if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp)})}
        return res;
      }).catch(function(){return m});
      return m||net;
    })
  );
});

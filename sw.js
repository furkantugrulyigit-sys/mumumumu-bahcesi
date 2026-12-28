// Her yayında sürümü artır (C). Yeni ses veya dosya eklenirse listeye de yaz.
const C='mumu-v1.5.1';
const EN=["apple","ball","balon","banana","bee","blue","bunny","bush","bye","car","carrot","cat","cloud","cow","dad","dog","duck","fish","flower","grass","green","h0-0","h0-1","h0-2","h0-3","h0-4","h0-5","h1-0","h1-1","h1-2","h1-3","h1-4","h1-5","h2-0","h2-1","h2-2","h2-3","h2-4","h2-5","h3-0","h3-1","h3-2","h3-3","h3-4","h3-5","h4-0","h4-1","h4-2","h4-3","h4-4","h4-5","horse","house","lion","milk","mom","n1","n10","n2","n3","n4","n5","n6","n7","n8","n9","one","orange","purple","rainbow","red","s0-1","s0-10","s0-2","s0-3","s0-4","s0-5","s0-6","s0-7","s0-8","s0-9","s1-1","s1-10","s1-2","s1-3","s1-4","s1-5","s1-6","s1-7","s1-8","s1-9","s2-1","s2-10","s2-2","s2-3","s2-4","s2-5","s2-6","s2-7","s2-8","s2-9","s3-1","s3-10","s3-2","s3-3","s3-4","s3-5","s3-6","s3-7","s3-8","s3-9","s4-1","s4-10","s4-2","s4-3","s4-4","s4-5","s4-6","s4-7","s4-8","s4-9","sheep","three","tree","two","umbrella","water","yellow"];
const A=['./','index.html','cizim.js','icerik.js','uygulama.js','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png',
 ...['latin-600','latin-700','latin-ext-600','latin-ext-700'].map(x=>'yazi/grandstander-'+x+'-normal.woff2'),
 ...["bee", "cat", "cow", "crunch", "dog", "duck", "horn", "horse", "lion", "sheep", "splash"].map(x=>'ses/'+x+'.mp3'),...EN.map(x=>'ses/en/'+x+'.mp3')];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(A.map(x=>new Request(x,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('mumu-')&&k!==C)await caches.delete(k);await self.clients.claim()})()));
// Sayfa ve kod: önce ağ, 3 saniyede yanıt yoksa kayıtlı kopya. Ses, yazı tipi, resim: önce kayıtlı kopya.
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
 const hit=()=>caches.open(C).then(c=>c.match(q,{ignoreSearch:true}).then(r=>r||(q.mode==='navigate'?c.match('./'):undefined)));
 const put=r=>{if(r.ok&&r.status===200){const k=r.clone();caches.open(C).then(c=>c.put(q,k)).catch(()=>{})}return r};
 if(/\.(mp3|woff2|png)$/.test(u.pathname)){e.respondWith(hit().then(r=>r||fetch(q).then(put)));return}
 const net=fetch(q.url,{cache:'no-cache'}).then(put);net.catch(()=>{});
 e.respondWith(Promise.race([net,new Promise((_,no)=>setTimeout(no,3000))]).catch(()=>hit().then(r=>r||net)))});

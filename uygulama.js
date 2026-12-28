{
const $=i=>document.getElementById(i), tek=k=>k.replace(/\d+$/,''), soz=k=>TUR[tek(k)]||tek(k);
const A={dil:'en',ses:'kadin',hiz:.8,balon:3,sure:10,say:3};
try{Object.assign(A,JSON.parse(localStorage.getItem('mumu-ayar')||'{}'))}catch{}
const sakla=()=>{try{localStorage.setItem('mumu-ayar',JSON.stringify(A))}catch{}};
if(!A.s13){if(A.ses=='buttery')A.ses='kadin';A.s13=1;sakla()}
const SESLER=[['kadin','Kadın sesi'],['buttery','Yumuşak'],['airy','Hafif'],['rounded','Tok'],['telefon','Telefon sesi']];
const DUR=Symbol('dur');
let ekran='ev',no=0,sayfa=0,jeton=0,mesgul=false,sesNo=0,tts=null,ac=null,calan=null,gecen=0,bitti=false;
window.claude?.use?.('tts').then(t=>{tts=t;sesCiz()}).catch(()=>{});

/* ---------- Kayıtlar (yalnızca bu cihazda) ---------- */
const KAY=new Map();
const db=new Promise((ok,no)=>{const r=indexedDB.open('mumu-ses',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const dbIs=(m,f)=>db.then(d=>new Promise((ok,no)=>{const t=d.transaction('k',m),q=f(t.objectStore('k'));t.oncomplete=()=>ok(q.result);t.onerror=()=>no(t.error)}));
(async()=>{try{const [a,b]=[await dbIs('readonly',s=>s.getAllKeys()),await dbIs('readonly',s=>s.getAll())];a.forEach((k,i)=>KAY.set(k,b[i]))}catch{}})();

/* ---------- Ses ---------- */
const bekle=ms=>new Promise(r=>setTimeout(r,ms));
function cin(){try{motor();const t=ac.currentTime;[[523,0],[784,.09]].forEach(([f,d])=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.035,t+d+.06);g.gain.exponentialRampToValueAtTime(.0004,t+d+.7);o.connect(g).connect(ac.destination);o.start(t+d);o.stop(t+d+.75)})}catch{}}
const HAM={};for(const k of new Set(Object.values(CANLI)))HAM[k]=fetch(`ses/${k}.mp3`).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
const COZ={};let canliCalan=null;
async function canliCal(k){const ad=CANLI[k],n=sesNo;if(!ad)return;
  try{motor();const h=await HAM[ad];if(!h)return;const b=COZ[ad]??=await ac.decodeAudioData(h.slice(0));if(n==sesNo)await cal(b,.8)}catch{}}
function motor(){ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();try{navigator.audioSession.type='playback'}catch{}}
const cal=(b,ses,hiz=1)=>new Promise(r=>{const c=canliCalan=ac.createBufferSource(),g=ac.createGain();c.buffer=b;c.playbackRate.value=hiz;g.gain.value=ses;c.connect(g).connect(ac.destination);c.onended=r;c.start();setTimeout(r,b.duration/hiz*1000+500)});
const EN={},enAl=k=>EN[k]??=fetch(`ses/en/${k}.mp3`).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(h=>{motor();return ac.decodeAudioData(h)}).catch(()=>{delete EN[k];return null});
function sus(){sesNo++;try{canliCalan?.stop()}catch{}canliCalan=null;try{window.speechSynthesis?.cancel()}catch{}try{tts?.stop()?.catch?.(()=>{})}catch{}if(calan){calan.pause();calan=null}}
const iyiSes=()=>{const v=(window.speechSynthesis?.getVoices()||[]).filter(v=>v.lang.replace('_','-').toLowerCase().startsWith(A.dil));
  const p=x=>(/natural|enhanced|premium|neural/i.test(x.name)?4:0)+(/samantha|yelda|google|female|aria|jenny|emel/i.test(x.name)?2:0)+(/en-US|tr-TR/i.test(x.lang.replace('_','-'))?1:0);return v.sort((a,b)=>p(b)-p(a))[0]||null};
const telefon=(metin,n)=>new Promise(bit=>{const y=window.speechSynthesis;if(!y||!window.SpeechSynthesisUtterance||n!=sesNo)return bit();
  const u=new SpeechSynthesisUtterance(metin);u.lang=A.dil=='en'?'en-US':'tr-TR';u.voice=iyiSes();u.rate=A.hiz*.86;u.pitch=.96;u.volume=.85;u.onend=u.onerror=()=>bit();telefon.tut=u;setTimeout(bit,6000);y.speak(u)});
async function soyle(parca,kayit,canli,hazir=kayit?.split(':')[1]){ // parca: [kelime, cümle?]; canli: ardından çalan gerçek kayıt
  const s=konus(parca,kayit,hazir),n=sesNo;await s;if(canli&&n==sesNo){await bekle(150);if(n==sesNo)await canliCal(canli)}}
async function konus(parca,kayit,hazir){
  sus();const n=sesNo,b=kayit&&KAY.get(kayit);
  if(b){try{motor();const t=await ac.decodeAudioData(await b.arrayBuffer());if(n==sesNo)await cal(t,1);return}catch{}if(n!=sesNo)return;const u=URL.createObjectURL(b),a=calan=new Audio(u);await new Promise(r=>{a.onended=a.onerror=r;a.onpause=r;a.play().catch(r);setTimeout(r,12000)});URL.revokeObjectURL(u);return}
  const h=A.dil=='en'&&A.ses=='kadin'&&hazir?enAl(hazir):null;cin();await bekle(330);if(n!=sesNo)return;
  if(h){const t=await h;if(n!=sesNo)return;if(t){await cal(t,1,A.hiz<.75?.92:A.hiz>.9?1.09:1);return}}
  if(tts&&A.ses!='telefon'){try{await Promise.race([tts.speak(parca.length>1?parca[0]+'... '+parca[1]:parca[0],{voice:A.ses=='kadin'?'airy':A.ses,rate:A.hiz,language:A.dil}),bekle(12000)]);return}
    catch(e){if(n!=sesNo)return;if(e?.code=='not_granted'){tts=null;sesCiz()}}}
  for(const p of parca){await telefon(p,n);if(n!=sesNo)return;await bekle(260)}
}
const kelime=k=>SOZ[k][A.dil];

/* ---------- Oyuncular ---------- */
const oy=k=>document.querySelector(`.o[data-i="${k}"]`);
const oyuncu=([k,x,y,s,q={}])=>{const t=tek(k),o=D[t];return `<button class="o" data-i="${k}" data-k="${t}" data-p="${q.p||''}" aria-label="${kelime(soz(k))[0]}" style="--x:${x};--y:${y};--s:${s};--h:${q.h||0};--dx:${q.dx||0};--f:${q.f||1};z-index:${q.z??Math.round(90-y)};aspect-ratio:${o.v[0]}/${o.v[1]};${q.sak?'opacity:0':''}"><span>${svg(o)}</span></button>`};
function sahneAraci(){
  const j=jeton,canli=()=>{if(j!=jeton)throw DUR};
  const g={
    async bekle(ms){await bekle(ms);canli()},
    koy(o){$('oyun').insertAdjacentHTML('beforeend',oyuncu(o));oy(o[0]).offsetWidth},
    sil(k){oy(k)?.remove()},poz(k,p){const e=oy(k);if(e)e.dataset.p=p},goster(k){oy(k).style.opacity=1},
    async git(k,x,y,ms,o={}){const e=oy(k);if(!e)return;const s=e.style,ilk=e.dataset.p,yol=o.duz?'linear':'cubic-bezier(.4,.05,.5,1)';
      s.transition=`left ${ms}ms ${yol},bottom ${ms}ms ${yol},opacity 1.6s`;if(o.f)s.setProperty('--f',o.f);if(o.z!=null&&o.z>+s.zIndex)s.zIndex=o.z;
      if(o.p)e.dataset.p=o.p;if(o.a)e.classList.add('a-'+o.a);e.classList.toggle('ters',!!o.ters);
      s.setProperty('--x',x);s.setProperty('--y',y);if(o.h!=null)s.setProperty('--h',o.h);if(o.dx!=null)s.setProperty('--dx',o.dx);
      await bekle(ms);canli();if(o.a)e.classList.remove('a-'+o.a);if(o.p||o.son)e.dataset.p=o.son??ilk;if(o.p=='walk'&&!o.son)e.dataset.p='';if(o.z!=null)s.zIndex=o.z},
    async yap(k,a,ms){const e=oy(k);if(!e)return;e.classList.add('a-'+a);await bekle(ms);canli();e.classList.remove('a-'+a)},
    async sur(l,x,ms){oy(l[0]).classList.add('a-drive');await Promise.all(l.map(k=>g.git(k,x,+oy(k).style.getPropertyValue('--y'),ms)));oy(l[0]).classList.remove('a-drive')},
    async soz(k){const w=kelime(k);yaz(w[0]);await Promise.all([soyle(w,A.dil+':'+k,k),bekle(1200)]);canli()},
    dok:k=>dokun(k)
  };return g;
}
const yaz=t=>{$('yazi').textContent=t;$('yazi').lang=A.dil};
let arac=null,sahne=null;
const TEPKI={cow:'eat',sheep:'eat',cat:'wag',dog:'wag',bush:'shake',grass:'shake',tree:'shake',lion:'wave',bunny:'wave',mom:'wave',dad:'wave',flower:'shake',house:'',pond:'',puddle:'',rainbow:'',car:'shake',fish:'swim',duck:'swim'};
async function dokun(k){const g=arac,t=tek(k),oz=sahne.dokun?.[k];
  if(oz&&await oz(g)!==false)return;
  const u=oy(k)?.dataset.p=='sleep';const a=TEPKI[t]??(TUR[t]=='cat'?'wag':'hop');
  const tap=sahne.tap&&k==sahne.k?sahne.tap(g):null;if(tap)tap.catch(yut);else if(a&&!u)g.yap(k,a,a=='eat'?1800:1600).catch(yut);
  await g.soz(soz(k));}
addEventListener('unhandledrejection',e=>{if(e.reason===DUR)e.preventDefault()});
const yut=e=>{if(e!==DUR)throw e};
const cumle=()=>sahne.t?[sahne.t[A.dil]]:kelime(sahne.k);
const cumleKayit=()=>sahne.t?`${A.dil}:h${no}-${sayfa}`:A.dil+':'+sahne.k;
async function anlat(){const j=jeton;mesgul=true;yaz(cumle()[0]);await soyle(cumle(),cumleKayit(),sahne.t?sahne.ses:sahne.k);if(j==jeton)mesgul=false}

function sahneAc(){
  jeton++;const j=jeton;sus();mesgul=true;$('oyun').classList.add('gec');$('ileri').classList.remove('hazir');
  const liste=ekran=='hikaye'?HIKAYE[no].s:HAYVAN;sahne=liste[sayfa];
  $('nokta').innerHTML=liste.map((_,i)=>`<i class="${i==sayfa?'on':''}"></i>`).join('');
  $('geri').hidden=ekran=='hikaye'&&sayfa==0;yaz(cumle()[0]);
  setTimeout(()=>{if(j!=jeton)return;
    $('sahne').classList.toggle('gece',!!sahne.gece);$('yagmur').hidden=!sahne.yagmur;
    $('oyun').innerHTML=sahne.o.map(oyuncu).join('');$('oyun').offsetWidth;$('oyun').classList.remove('gec');arac=sahneAraci();
    Promise.resolve(sahne.r(arac)).then(()=>{if(j==jeton)$('ileri').classList.add('hazir')}).catch(yut);
    setTimeout(()=>{if(j==jeton)anlat()},900);
  },420);
}
function cevir(y){const n=ekran=='hikaye'?HIKAYE[no].s.length:HAYVAN.length;sayfa+=y;
  if(ekran=='hikaye'&&sayfa>=n)return evAc();sayfa=(sayfa+n)%n;sahneAc()}

/* ---------- Balonlar ---------- */
const YAKIN={orange:['red','yellow'],red:['orange'],yellow:['orange'],blue:['purple'],purple:['blue']};
const YER={2:[[27,14],[73,20]],3:[[18,19],[50,11],[82,22]],4:[[27,11],[73,14],[27,41],[73,44]]},YERG={2:[[33,10],[67,16]],3:[[20,16],[50,9],[80,18]],4:[[14,14],[38,8],[62,13],[86,9]]};
let renkler=[],tur=0;
const balonCiz=(k,i,yeni)=>{const p=YER[A.balon][i],w=YERG[A.balon][i];return `<button class="b${yeni?' yeni':''}" data-n="${i}" data-r="${k}" aria-label="${kelime(k)[0]}" style="--l:${p[0]}%;--t:${p[1]}%;--lw:${w[0]}%;--tw:${w[1]}%">${svg(balloon(RENK[k][0]))}</button>`};
function balonAc(){jeton++;sus();sahne={};mesgul=false;renkler=['yellow','red','blue','green'].slice(0,A.balon);
  $('oyun').classList.remove('gec');$('oyun').innerHTML=renkler.map((k,i)=>balonCiz(k,i)).join('')+oyuncu(['cat',46,8,27])+oyuncu(['flower',84,8,17])+oyuncu(['bee',84,8,14,{h:25,p:'sleep'}]);arac=sahneAraci()}
async function balonDokun(b){
  mesgul=true;const j=jeton,k=b.dataset.r,[c,ink]=RENK[k],w=$('boya'),r=b.getBoundingClientRect(),S=$('sahne');
  w.style.setProperty('--bx',r.left+r.width/2+'px');w.style.setProperty('--by',r.top+r.height*.35+'px');
  w.style.background=ink=='#fff'?`color-mix(in srgb,${c} 84%,#1c1036)`:`color-mix(in srgb,${c} 70%,#fff)`;
  b.classList.remove('yeni');b.classList.add('ac');S.classList.add('mesgul');w.classList.add('ac');
  const y=$('kelime');y.textContent=kelime(k)[0];y.style.color=ink;y.classList.add('ac');
  await Promise.all([soyle(kelime(k),A.dil+':'+k),bekle(2600)]);await bekle(500);if(j!=jeton)return;
  boyaKapat();b.classList.remove('ac');await bekle(1100);if(j!=jeton)return;
  if(++tur%2==0){const i=+b.dataset.n,kalan=renkler.filter((_,n)=>n!=i),hav=Object.keys(RENK).filter(x=>!renkler.includes(x)&&!kalan.some(y=>(YAKIN[x]||[]).includes(y)));
    if(hav.length){renkler[i]=hav[Math.floor(Math.random()*hav.length)];b.outerHTML=balonCiz(renkler[i],i,true)}else tur--}
  mesgul=false}
const boyaKapat=()=>{$('boya').classList.remove('ac');$('kelime').classList.remove('ac');$('sahne').classList.remove('mesgul')};

/* ---------- Sayılar ---------- */
let el_=0,tane=0,hedef=0,cins=null,sonSoz=null;
function sayiAc(){jeton++;const j=jeton;sus();mesgul=true;sahne={};tane=0;hedef=el_%A.say+1;cins=SAYILAN[(el_+Math.floor(el_/A.say))%SAYILAN.length];
  $('oyun').classList.add('gec');$('ileri').classList.remove('hazir');$('rakam').className='';$('nokta').innerHTML='<i></i>'.repeat(hedef);
  setTimeout(()=>{if(j!=jeton)return;const genis=$('sahne').clientWidth>=640,k=hedef<=3?hedef:genis?(hedef<=5?hedef:Math.ceil(hedef/2)):hedef==4?2:hedef<=6?3:4,sira=Math.ceil(hedef/k),s=hedef==1?46:hedef==2?36:hedef==3?28:hedef<=6?(genis?26:25):(genis?24:19);
    const y0=sira==1?18:14,ara=sira==3?18.5:25,oran={bee:.78,carrot:.52,ball:.72,balon:.72}[cins[0][0]]||1;
    $('oyun').innerHTML=Array.from({length:hedef},(_,i)=>{const r=Math.floor(i/k),n=Math.min(k,hedef-r*k),x=(i%k+.5)*(100/n)*(n<k||hedef<3?.8:1)+(n<k||hedef<3?10:0),y=y0+(sira-1-r)*ara,t=cins[0][i%cins[0].length];
      return cins[0][0]=='bee'?oyuncu(['flower'+i,x,y,s*.72]):oyuncu([t+i,x,y,s*oran])}).join('');
    $('oyun').querySelectorAll('.o').forEach((e,i)=>{e.dataset.n=i;e.dataset.s=s;if(cins[0][0]!='bee')e.classList.add('hayal')});
    arac=sahneAraci();sonSoz=null;yaz(A.dil=='en'?'Count with me!':'Haydi sayalım!');$('oyun').offsetWidth;$('oyun').classList.remove('gec');mesgul=false},420)}
async function sayiDokun(o){const g=arac,j=jeton,i=o.dataset.n;
  if(i==null||o.dataset.dolu){g.yap(o.dataset.i,'hop',700).catch(yut);return}
  mesgul=true;o.dataset.dolu=1;const n=++tane;let git;
  if(cins[0][0]=='bee'){const s=+o.dataset.s,p=o.style,k='bee'+i;g.koy([k,-15,70,s*.72,{z:97}]);git=g.git(k,+p.getPropertyValue('--x'),+p.getPropertyValue('--y'),1300,{h:s*.72*1.42})}
  else{o.classList.remove('hayal');git=g.yap(o.dataset.i,'hop',700)}
  git.catch(yut);
  const r=$('rakam');r.textContent=n;r.className='';r.offsetWidth;r.className='ac';$('nokta').children[n-1].className='on';yaz(kelime('n'+n)[0]);
  sonSoz=[kelime('n'+n),A.dil+':n'+n];await Promise.all([soyle(...sonSoz),bekle(1350)]);if(j!=jeton)return;
  if(n==hedef){await bekle(450);if(j!=jeton)return;const t=A.dil=='en'?`${SAYI.en[n-1]} ${n>1?cins[2]:cins[1]}!`:`${SAYI.tr[n-1]} ${cins[3]}!`;yaz(t);
    $('oyun').querySelectorAll('.o').forEach(e=>{if(!cins[0].includes(e.dataset.k))return;g.yap(e.dataset.i,'dance',3900).catch(yut)});
    sonSoz=[[t],A.dil+':n'+n,cins[0][0],`s${SAYILAN.indexOf(cins)}-${n}`];await Promise.all([soyle(...sonSoz),bekle(1500)]);if(j!=jeton)return;$('ileri').classList.add('hazir')}
  mesgul=false}
$('yazi').addEventListener('click',async()=>{if(ekran!='sayi'||mesgul||!sonSoz)return;const j=jeton;mesgul=true;await soyle(...sonSoz);if(j==jeton)mesgul=false});

/* ---------- Ekranlar ---------- */
function kur(e){ekran=e;$('rakam').className='';const o=e!='ev';boyaKapat();$('sahne').classList.remove('gece');$('yagmur').hidden=true;$('nokta').innerHTML='';
  $('ev').hidden=o;$('evb').hidden=!o;const s=e=='hikaye'||e=='hayvan';$('yazi').hidden=$('ileri').hidden=!s&&e!='sayi';$('geri').hidden=!s}
function evAc(){jeton++;sus();mesgul=false;kur('ev');$('oyun').innerHTML='';kartlar()}
function kartlar(){const e=A.dil=='en',k=[['balon',e?'Colors':'Renkler','#ffd04f',[balloon('#d83f38'),balloon('#2f77cf')]],['hayvan',e?'Animals':'Hayvanlar','#7fd0a0',[D.cow,D.bee]],['sayi',e?'Numbers':'Sayılar','#b9a3e3',[RAKAM]],...HIKAYE.map((h,i)=>['h'+i,h.ad[A.dil],`color-mix(in srgb,${h.renk} 62%,#fff)`,h.yuz.map(y=>D[y])])];
  $('kart').innerHTML=k.map(([id,ad,c,s])=>`<button class="kart" data-e="${id}" style="background:${c}"><b lang="${A.dil}">${ad}</b><div>${s.map(svg).join('')}</div></button>`).join('')}
$('kart').addEventListener('click',e=>{const b=e.target.closest('.kart');if(!b)return;const k=b.dataset.e;cin();
  if(k=='balon'){kur('balon');balonAc()}else if(k=='sayi'){kur('sayi');el_=0;sayiAc()}else if(k=='hayvan'){kur('hayvan');sayfa=0;sahneAc()}else{kur('hikaye');no=+k[1];sayfa=0;sahneAc()}});
$('oyun').addEventListener('click',e=>{if(mesgul||bitti)return;const b=e.target.closest('.b');if(b)return balonDokun(b);
  const o=e.target.closest('.o');if(!o)return;const k=o.dataset.i;if(ekran=='sayi')return sayiDokun(o);
  if(ekran=='balon'){if(k!='bee')arac.yap(k,k=='cat'?'hop':'shake',700).catch(yut);return}
  mesgul=true;const j=jeton;dokun(k).catch(yut).finally(()=>{if(j==jeton){mesgul=false;if(sahne.t)yaz(sahne.t[A.dil])}})});
$('yazi').onclick=()=>{if(!mesgul&&ekran!='sayi')anlat()};
$('geri').onclick=()=>cevir(-1);$('ileri').onclick=()=>{if(ekran=='sayi'){el_++;sayiAc()}else cevir(1)};$('evb').onclick=evAc;
// Uzun basınca açılan ekranda, parmak kalkarken oluşan dokunuş altta kalan düğmeye geçmesin
const yutDokunus=()=>{const y=e=>{e.preventDefault();e.stopPropagation()},bit=()=>{['pointerup','pointercancel'].forEach(x=>removeEventListener(x,bit,true));setTimeout(()=>removeEventListener('click',y,true),350)};
  addEventListener('click',y,true);['pointerup','pointercancel'].forEach(x=>addEventListener(x,bit,true))};
const basili=(b,ms,f)=>{let t;const bas=()=>{b.classList.add('bas');clearTimeout(t);t=setTimeout(()=>{birak();yutDokunus();f()},ms)},birak=()=>{clearTimeout(t);b.classList.remove('bas')};
  b.addEventListener('pointerdown',bas);['pointerup','pointerleave','pointercancel'].forEach(x=>b.addEventListener(x,birak));b.addEventListener('contextmenu',e=>e.preventDefault());b.addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();f()}})};

/* ---------- Süre: yalnızca oyun açıkken sayar ---------- */
let gun=new Date().toDateString(); // yeni günde süre baştan başlar
setInterval(()=>{const b=new Date().toDateString();if(b!=gun){gun=b;gecen=0}if(ekran=='ev'||bitti||document.hidden||$('ayar').open)return;gecen++;if(gecen>=A.sure*60&&!mesgul)uyku()},1000);
async function uyku(){jeton++;bitti=true;mesgul=true;kur('uyku');$('evb').hidden=true;$('bit').hidden=false;$('sahne').classList.add('gece');sahne={};
  $('oyun').innerHTML=[['bunny',26,20,28,{p:'sleep'}],['lion',74,20,30,{p:'sleep'}],['cat',50,14,34,{p:'sleep'}],['flower',90,16,16],['bee',90,16,13,{h:23,p:'sleep'}]].map(oyuncu).join('');
  $('yazi').hidden=false;yaz(kelime('bye')[0]);await bekle(1500);soyle(kelime('bye'),A.dil+':bye')}
basili($('uyan'),2000,()=>{gecen=0;bitti=false;$('bit').hidden=true;evAc()});

/* ---------- Ebeveyn köşesi ---------- */
const mesaj=t=>{$('mesaj').textContent=t;$('mesaj').hidden=!t;clearTimeout(mesaj.t);if(t)mesaj.t=setTimeout(()=>mesaj(''),7000)};
function sesCiz(){const l=SESLER.filter(([v])=>v=='telefon'||v=='kadin'&&A.dil=='en'||tts&&v!='kadin');$('sesler').innerHTML=l.map(([v,a])=>`<button data-v="${v}">${a}</button>`).join('');isaret()}
function isaret(){document.querySelectorAll('.sec').forEach(s=>s.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(A[s.dataset.a])==b.dataset.v||s.dataset.a=='ses'&&b==s.lastElementChild&&![...s.children].some(x=>x.dataset.v==A.ses))))}
const mik=!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder);let kayitci=null;
function kayitCiz(){const ac=new Set([...document.querySelectorAll('#kayitlar details[open]')].map(d=>d.dataset.g));
  const hy=['bee','cat','bunny','lion','cow','dog','duck','sheep','horse','fish'],rk=Object.keys(RENK);
  const gr=[['Renkler',rk],['Hayvanlar',hy],['Sayılar',SAYI.en.map((_,i)=>'n'+(i+1))],['Diğer kelimeler',Object.keys(SOZ).filter(k=>!/^n\d/.test(k)&&k!='balon'&&!rk.includes(k)&&!hy.includes(k))],...HIKAYE.map((h,i)=>[h.ad[A.dil],h.s.map((_,n)=>`h${i}-${n}`)])];
  const metin=k=>/^h\d/.test(k)?HIKAYE[+k[1]].s[+k[3]].t[A.dil]:SOZ[k][A.dil].join(' ');
  $('kayitlar').innerHTML=gr.map(([ad,l],i)=>`<details data-g="${i}"${ac.has(''+i)?' open':''}><summary><span>${ad}</span><span>${l.filter(k=>KAY.has(A.dil+':'+k)).length} / ${l.length}</span></summary>${l.map(k=>{const v=KAY.has(A.dil+':'+k);return `<div class="kay" data-c="${A.dil}:${k}"><span lang="${A.dil}">${metin(k)}</span>${mik?'<button class="kaydet">Kaydet</button>':''}<label>Dosya<input type="file" accept="audio/*,.m4a,.mp3,.wav,.ogg"></label>${v?'<button class="dinle var">Dinle</button><button class="sil">Sil</button>':''}</div>`}).join('')}</details>`).join('')}
async function kaydiSakla(c,b){try{await dbIs('readwrite',s=>s.put(b,c));KAY.set(c,b);mesaj('Kaydedildi. “Dinle” ile kontrol edin.')}catch{KAY.set(c,b);mesaj('Bu tarayıcı kalıcı kayda izin vermedi; kayıt sayfa kapanınca silinir.')}kayitCiz()}
/* Kayıt yalnızca düğme basılıyken sürer. kayitci: {iptal, r, akis}. Yarıda kesilen kayıt saklanmaz, eskisinin üstüne yazmaz. */
const oturum=t=>{try{navigator.audioSession.type=t}catch{}}; // iPhone "playback" türündeyken mikrofonu reddeder
async function kaydet(b,c){
  if(kayitci)return;
  const k=kayitci={iptal:false,r:null,akis:null},birak=()=>{k.akis?.getTracks().forEach(t=>t.stop());clearInterval(k.sayac);clearTimeout(k.son);b.classList.remove('on');$('kayitta').hidden=true;oturum('playback');if(kayitci==k)kayitci=null};
  sus();mesaj('');b.classList.add('on');
  try{oturum('play-and-record');k.akis=await navigator.mediaDevices.getUserMedia({audio:true});
    if(k.iptal){birak();if($('ayar').open&&!document.hidden)mesaj('Mikrofon hazır. Şimdi “Kaydet”e basılı tutup söyleyin.');return}
    const r=k.r=new MediaRecorder(k.akis),p=[];r.ondataavailable=e=>p.push(e.data);
    r.onstop=()=>{const sure=performance.now()-k.bas;if(!k.iptal)k.at=true;birak();
      if(k.at){if($('ayar').open)mesaj('Kayıt yarıda kesildi, saklanmadı.')}else if(sure<400)mesaj('Çok kısa oldu. Söylerken düğmeye basılı tutun.');else kaydiSakla(c,new Blob(p,{type:r.mimeType}))};
    r.start();k.bas=performance.now();$('kayitta').hidden=false;const yazSure=()=>$('kayitSure').textContent=Math.floor((performance.now()-k.bas)/1000)+' sn';yazSure();k.sayac=setInterval(yazSure,250);k.son=setTimeout(()=>kayitBitir(),8000)}
  catch{birak();if(!k.iptal||$('ayar').open)mesaj('Mikrofon burada açılamadı. Tarayıcının mikrofon iznine bakın ya da ses kaydedicinizle çekip “Dosya” ile ekleyin.')}}
function kayitBitir(at=false){const k=kayitci;if(!k||k.iptal)return;k.iptal=true;k.at=at;
  if(k.r?.state=='recording'){k.r.stop();k.akis.getTracks().forEach(t=>t.stop());$('kayitta').hidden=true}}
$('kayitlar').addEventListener('pointerdown',e=>{const b=e.target.closest('.kaydet');if(!b||!e.isPrimary||e.button)return;try{b.setPointerCapture(e.pointerId)}catch{}kaydet(b,b.closest('.kay').dataset.c)});
$('kayitlar').addEventListener('keydown',e=>{const b=e.target.closest('.kaydet');if(b&&!e.repeat&&(e.key==' '||e.key=='Enter')){e.preventDefault();kaydet(b,b.closest('.kay').dataset.c)}});
addEventListener('keyup',e=>{if(e.key==' '||e.key=='Enter')kayitBitir()});
addEventListener('pointerup',()=>kayitBitir());['pointercancel','blur','pagehide','resize'].forEach(x=>addEventListener(x,()=>kayitBitir(true)));
$('kayitlar').addEventListener('contextmenu',e=>{if(e.target.closest('.kaydet'))e.preventDefault()});
$('kayitlar').addEventListener('click',async e=>{const r=e.target.closest('.kay'),b=e.target.closest('button');if(!r||!b)return;const c=r.dataset.c;
  if(b.classList.contains('kaydet')||kayitci)return;
  if(b.classList.contains('dinle'))soyle([''],c);else{try{await dbIs('readwrite',s=>s.delete(c))}catch{}KAY.delete(c);kayitCiz()}});
$('kayitlar').addEventListener('change',e=>{const f=e.target.files?.[0];if(f)kaydiSakla(e.target.closest('.kay').dataset.c,f)});
$('ayar').addEventListener('click',e=>{const b=e.target.closest('.sec button');if(!b||kayitci)return;const a=b.parentNode.dataset.a,v=b.dataset.v;A[a]=isNaN(v)?v:+v;sakla();isaret();
  if(a=='dil'){sesCiz();kartlar();if(!kayitci)kayitCiz()}if(['ses','hiz','dil'].includes(a))soyle(kelime('yellow'),null,null,'yellow')});
$('kapat').onclick=()=>$('ayar').close();$('ayar').addEventListener('close',()=>{kayitBitir(true);sus()});
basili($('kose'),1500,()=>{sesCiz();kayitCiz();mesaj('');$('ayar').showModal()});
/* ---------- Karşılama: ilk açılışta bir kez, sonra ayarlardan ---------- */
$('tbahce').innerHTML=['bee','bunny','cat','lion'].map(k=>svg(D[k])).join('');
$('basla').onclick=()=>$('tanit').close();$('tanit').addEventListener('close',()=>{if(!A.tanit){A.tanit=1;sakla()}});
$('nasil').onclick=()=>{if(kayitci)return;sus();$('tanit').showModal();$('tanit').scrollTop=0};
document.addEventListener('visibilitychange',()=>{if(document.hidden){kayitBitir(true);sus()}});

$('gun').innerHTML=arkaplan(0);$('gece').innerHTML=arkaplan(1);document.querySelector('.ari').innerHTML=svg(D.bee);
$('yagmur').innerHTML=Array.from({length:34},(_,i)=>`<i class="damla" style="left:${(i*29.7)%100}%;animation-delay:${-(i*.37%1.7).toFixed(2)}s"></i>`).join('');
window.speechSynthesis?.getVoices();sesCiz();evAc();if(!A.tanit)$('tanit').showModal();
if('serviceWorker' in navigator&&self===top&&/github\.io$|^127\.0\.0\.1$/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{});
}
{
// sayaç: yalnızca "+1" gönderir. Kimlik, çerez, kayıt ya da cihaz bilgisi yollanmaz; cihazda sadece son sayılan gün tutulur.
const say=ilk=>{if(!location.hostname.endsWith('.github.io')||navigator.webdriver)return;const g=new Date(Date.now()+108e5).toISOString().slice(0,10),yolla=k=>fetch(`https://abacus.jasoncameron.dev/hit/mumumumu-bahcesi-web/${k}-${g}`,{mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'}).catch(()=>{});
 let yeni=true;try{yeni=localStorage.getItem('mumu-sayac')!==g;localStorage.setItem('mumu-sayac',g)}catch{}if(ilk||yeni)yolla('giris');if(yeni)yolla('cihaz')};
say(true);document.addEventListener('visibilitychange',()=>{if(!document.hidden)say(false)});
}

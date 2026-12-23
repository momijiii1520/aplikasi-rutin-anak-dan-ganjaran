{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const SES={pagi:['Pagi','Subuh ke tengah hari'],petang:['Petang','Zohor ke Asar'],malam:['Malam','Maghrib ke tidur']},SK=Object.keys(SES);
const svg=(b,v=24)=>`<svg viewBox="0 0 ${v} ${v}" aria-hidden="true">${b}</svg>`;
const IC=['solat','buku','katil','mandi','makan','gigi','beg','mainan','pensil','baju','tidur','bintang'],RI=['tv','game','coklat','taman','aiskrim','hadiah'],AV=['kucing','arnab','beruang','penguin','katak'];
const art=(n,c='')=>`<img src="art/${n}.webp" alt="" draggable="false" ${c&&`class="${c}"`}>`,ic=k=>art(IC.includes(k)?k:'bintang'),ri=k=>art(RI.includes(k)?k:'hadiah');
const TICK=svg('<path d="M4 13l5.500 5.500L20 6" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>'),CROSS=svg('<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round"/>');
const avOf=k=>AV.includes(k?.av)?k.av:'kucing',isPh=p=>typeof p=='string'&&/^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(p);
const face=k=>`<span class="av">${isPh(k.photo)?`<img class="ph" src="${k.photo}" alt="">`:art(avOf(k))}</span>`;
/* ---- level ---- */
const XP=[0,150,400,750,1200,1800,2600,3600,4800,6200],LN=['Permulaan','Rajin','Berani','Pengembara','Wira','Juara','Bintang','Pahlawan','Legenda','Juara Dunia'],PULAU=['Pulau Padang','Pulau Pantai','Pulau Gurun','Pulau Salji','Pulau Gula-gula'];
const HAT=[['parti','Topi parti',2],['reben','Reben',3],['koboi','Topi koboi',5],['mahkota','Mahkota',8]];
const lvAt=x=>XP.filter(v=>x>=v).length,biome=l=>Math.floor((l-1)/2);
const badge=(l,lock)=>`<span class="bd">${art(lock?'lencana-tutup':'lencana-'+biome(l))}${lock?'':`<b>${l}</b>`}</span>`;

/* ---- data ---- */
const D0=()=>{const d=new Date(Date.now()-4*36e5);d.setHours(12,0,0,0);return d}; // hari baru bermula 4 pagi
const key=(o=0)=>{const d=D0();d.setDate(d.getDate()-o);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const START={tasks:[['pagi','Solat Subuh','solat'],['pagi','Mengaji','buku'],['pagi','Kemas tempat tidur','katil'],['pagi','Mandi','mandi'],['pagi','Makan tengah hari','makan'],['petang','Solat Zohor','solat'],['petang','Buat kerja sekolah','pensil'],['petang','Solat Asar','solat'],['petang','Kemas mainan','mainan'],['petang','Mandi petang','mandi'],['malam','Solat Maghrib','solat'],['malam','Makan malam','makan'],['malam','Solat Isyak','solat'],['malam','Siapkan beg sekolah','beg'],['malam','Gosok gigi','gigi'],['malam','Tidur awal','tidur']].map(([ses,name,ic],i)=>['t'+(i+1),{ses,name,ic,order:i+1,kids:[]}]),
rewards:[['Tengok TV','tv'],['Main game','game'],['Makan coklat','coklat']].map(([name,ic],i)=>['r'+(i+1),{name,ic,order:i+1}])};
const COL=['kids','tasks','rewards','days'],raw={},pend={},ok={},busy={};COL.forEach(c=>{raw[c]={};pend[c]={}});
let db=null,mode='wait',dayKey=key();
const all=c=>{const o={...raw[c],...pend[c]};for(const k in o)if(!o[k])delete o[k];return o};
const list=c=>Object.entries(all(c)).map(([id,v])=>({...v,id})).sort((a,b)=>(a.order||0)-(b.order||0)||(a.id<b.id?-1:1));
const strip=o=>{const {id,...r}=o;return r};
let S={kid:null,ses:null,sh:null};
const hot=self.claude?.hot;hot?.snapshot?.(()=>S);
let tt;const toast=m=>{$('toast').textContent=m;clearTimeout(tt);tt=setTimeout(()=>$('toast').textContent='',3500)};
const put=async(c,id,v)=>{ // v null = padam
 pend[c][id]=v;draw();const p=c+'/'+id;
 if(mode=='local'){if(v)raw[c][id]=v;else delete raw[c][id];delete pend[c][id];try{localStorage.setItem('rutin-anak',JSON.stringify(raw))}catch{toast('Tak dapat simpan pada peranti ini')}return draw()}
 if(busy[p])return;busy[p]=1;let tries=0;
 while(id in pend[c]){const x=pend[c][id];
  try{x?await db.doc(p).set(x):await db.doc(p).delete();if(x)raw[c][id]=x;else delete raw[c][id];if(pend[c][id]===x)delete pend[c][id];tries=0}
  catch(e){if(e?.code=='unavailable'&&!tries++){await new Promise(r=>setTimeout(r,700+Math.random()*600));continue}
   delete pend[c][id];toast('Tak dapat simpan. Semak internet, kemudian cuba lagi.')}}
 busy[p]=0;draw()};
let timer,un=[];
const late=()=>$('note').textContent='Rekod belum dapat dihubungi, atau mungkin belum terkini. Semak internet; app akan sambung sendiri.';
const sub=c=>{let q=db.collection(c);if(c=='days')q=q.where('date','>=',key(7));
 return q.onSnapshot(s=>{const o={};s.docs.forEach(d=>o[d.id]=d.data());raw[c]=o;if(!s.metadata.fromCache)ok[c]=1;if(COL.every(c=>ok[c])){clearTimeout(timer);$('note').textContent=''}draw()},
 ()=>{clearTimeout(timer);$('note').textContent='Sambungan ke rekod terputus. Tutup dan buka semula app ini.'})};
const connect=async()=>{timer=setTimeout(late,10000);
 try{db=self.claude?.use?await self.claude.use('db'):null}catch{db=null}
 if(db){mode='db';un=COL.map(sub)}
 else{clearTimeout(timer);mode='local';try{Object.assign(raw,JSON.parse(localStorage.getItem('rutin-anak')||'{}'))}catch{}COL.forEach(c=>ok[c]=1);$('note').textContent=self.claude?'Rekod disimpan pada peranti ini sahaja. Log masuk ke Claude untuk simpan rekod dalam akaun.':'';draw()}};
const ready=()=>COL.every(c=>ok[c]);

/* ---- status ---- */
const mine=(k,s)=>list('tasks').filter(t=>t.ses==s&&(!t.kids?.length||t.kids.includes(k)));
const dayOf=(k,d=dayKey)=>all('days')[d+'_'+k]||{date:d,kid:k,m:{},won:{},star:{},n:{}};
const stat=(k,s)=>{const T=mine(k,s),m=dayOf(k).m||{},n=T.filter(t=>m[t.id]===1).length;return{T,m,n,full:T.length>0&&n==T.length}};
const saveDay=(k,f)=>{const d=structuredClone(dayOf(k));for(const x of['m','won','star','n'])d[x]||={};f(d);SK.forEach(s=>{const T=mine(k,s);d.n[s]=[T.filter(t=>d.m[t.id]===1).length,T.length]});put('days',dayKey+'_'+k,d)};
const auto=()=>{const h=new Date().getHours();return h>=4&&h<14?'pagi':h>=14&&h<19?'petang':'malam'};

const xpOf=k=>k.xp??Object.values(all('days')).filter(d=>d.kid==k.id).reduce((n,d)=>n+10*Object.values(d.m||{}).filter(v=>v===1).length,0);
const lvOf=k=>Math.max(k.lv||1,lvAt(xpOf(k)));
const xpBar=k=>{const l=lvOf(k),x=xpOf(k),a=XP[l-1],b=XP[l];return{l,x,b,p:b?Math.max(0,Math.min(100,(x-a)/(b-a)*100)):100}};
let cel=0;
const addXp=(id,x0,l0,d)=>{const k=all('kids')[id];if(!k)return;const xp=Math.max(0,x0+d),lv=Math.max(l0,lvAt(xp));if(lv>l0)cel=lv;put('kids',id,{...k,xp,lv})};
const celebrate=()=>{if(!cel||S.sh||!ready())return;const lv=cel;cel=0;open({v:'level',lv});beep(523,659,784,1047,1319)};

/* ---- bunyi ---- */
let ac;const beep=(...f)=>{try{ac||=new AudioContext();ac.resume();f.forEach((q,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.1;o.type='triangle';o.frequency.value=q;g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.24)})}catch{}};

/* ---- pulau 3D ---- */
const host=document.createElement('div');host.id='scene';host.setAttribute('role','img');
let world=null,want=null,noGL=false;
const still=()=>{host.innerHTML=art('pulau-'+(want?.biome||0))};
const loadWorld=()=>import('./world.js').then(m=>{const w=m.create(host,()=>beep(620,880));host.querySelector(':scope>img')?.remove();world=w;if(want)world.set(want)}).catch(()=>{noGL=true;still()});
const drawScene=(k,s,st)=>{want={key:k.id+dayKey,av:avOf(k),hat:k.hat||'',ses:s,biome:biome(lvOf(k)),n:st.n,total:st.T.length,full:st.full};
 host.setAttribute('aria-label',`Pulau: ${st.n} daripada ${st.T.length} langkah ke peti hadiah`);
 if(world)world.set(want);else if(noGL||!host.firstChild)still()};
const plus=t=>{const b=document.createElement('b');b.className='plus';b.textContent=t;host.append(b);setTimeout(()=>b.remove(),1200)};

/* ---- paparan utama ---- */
const rwTile=(r,b)=>b?`<button class="toy" data-a="pick" data-id="${esc(r.id)}">${ri(r.ic)}<em>${esc(r.name)}</em></button>`:`<div>${ri(r.ic)}${art('kunci','kc')}<em>${esc(r.name)}</em></div>`;
const prize=(k,s,st)=>{const w=dayOf(k.id).won?.[s],R=list('rewards');
 if(w)return `<div class="shelf"><div class="won">${ri(w.ic)}<div><p>Hadiah ${esc(k.name)}</p><h2>${esc(w.name)}</h2></div><button class="link" id="swap" data-a="gate" data-n="swap">Tukar</button></div></div>`;
 if(!st.T.length)return '';
 if(!R.length)return '<div class="shelf"><p>Belum ada hadiah. Tambah hadiah di bahagian Ibu bapa.</p></div>';
 if(st.full)return `<div class="shelf">${art('peti-buka','pt')}<h2>Hebat, ${esc(k.name)}!</h2><p>Semua dah siap. Peti dah terbuka!</p><button class="toy gold wide" id="play" data-a="play">Tangkap bintang</button></div>`;
 return `<div class="shelf"><h3>Rak hadiah</h3><p>${st.T.length-st.n} lagi untuk buka kunci</p><div class="rw">${R.map(r=>rwTile(r)).join('')}</div></div>`};
const DN=['Ahd','Isn','Sel','Rab','Kha','Jum','Sab'];
const week=k=>`<section class="panel"><h3>Bintang minggu ini</h3><p class="key">Satu bintang bila siap semua: pagi, petang, malam</p><div class="days">${[6,5,4,3,2,1,0].map(o=>{const d=D0();d.setDate(d.getDate()-o);const n=dayOf(k.id,key(o)).n||{};return `<div class="${o?'':'now'}">${SK.map(s=>{const [a,b]=o?n[s]||[0,0]:[stat(k.id,s).n,mine(k.id,s).length],y=b>0&&a>=b;return `<img src="art/bintang.webp" class="${y?'':'o'}" alt="${SES[s][0]}: ${a} daripada ${b}">`}).join('')}${DN[d.getDay()]}</div>`}).join('')}</div></section>`;
const wardrobe=k=>{const l=lvOf(k);return `<section class="panel"><h3>Koleksi topi</h3><div class="hats"><button class="toy" id="h-0" data-a="hat" data-id="" aria-pressed="${!k.hat}">${art(avOf(k))}Tiada</button>${HAT.map(([h,n,q])=>`<button class="toy" id="h-${h}" data-a="hat" data-id="${h}" aria-pressed="${k.hat==h}" ${l<q?'disabled':''}>${art('topi-'+h)}${l<q?'Level '+q:n}</button>`).join('')}</div></section>`};
const hud=k=>{const q=xpBar(k);return `<button class="hud toy" id="hud" data-a="map" aria-label="Level ${q.l}, ${LN[q.l-1]}. Buka peta level">${badge(q.l)}<span><span class="lv">${LN[q.l-1]}<small>${q.b?`${q.x} / ${q.b}`:q.x} bintang</small></span><span class="bar"><i style="width:${q.p}%"></i></span></span>${art('pulau-'+biome(q.l))}</button>`};
let shown='';
const draw=()=>{
 const n=key();if(n!=dayKey){dayKey=n;S.ses=null}
 if(!ready())return; const K=list('kids');
 S.ses||=auto();document.body.dataset.s=S.ses;
 if(!K.length){if(shown!='hi'){shown='hi';$('view').innerHTML=`<div class="hi"><div class="stage"></div><div class="panel"><h2>Siapa nak mula dulu?</h2><p style="margin:8px 0 14px">Tambah nama anak dan umur. Rutin dari Subuh sampai tidur sudah disediakan, dan boleh diubah bila-bila masa.</p><button class="toy vio wide" data-a="kid">Tambah anak</button></div></div>`;$('view').querySelector('.stage').append(host)}
  drawScene({id:'hi',av:'kucing'},S.ses,{n:2,T:[1,2,3,4,5],full:false})}
 else{const k=K.find(x=>x.id==S.kid)||K[0];S.kid=k.id;const s=S.ses,st=stat(k.id,s),f=document.activeElement?.id;
  if(shown!='main'){shown='main';$('view').innerHTML='<div class="who"><nav class="kids" id="kids" aria-label="Pilih anak"></nav><button class="toy" id="parent" data-a="gate">Ibu bapa</button></div><div class="bars"><div id="hudbox"></div><nav class="ses" id="ses" aria-label="Pilih masa"></nav></div><div class="main"><div class="stage"></div><section id="list"></section><div id="wk"></div></div>';$('view').querySelector('.stage').append(host)}
  const sl=$('kids').scrollLeft;
  $('kids').innerHTML=K.map(x=>`<button id="k-${esc(x.id)}" data-a="sel" data-id="${esc(x.id)}" aria-pressed="${x.id==k.id}">${face(x)}<span>${esc(x.name)}</span>${x.age!=null?`<small>${esc(x.age)} tahun</small>`:''}</button>`).join('');$('kids').scrollLeft=sl;
  $('hudbox').innerHTML=hud(k);
  $('ses').innerHTML=SK.map(x=>{const q=stat(k.id,x);return `<button class="toy" id="s-${x}" data-a="ses" data-id="${x}" aria-pressed="${x==s}">${art(x)}<span>${SES[x][0]}</span><small>${q.full?'Siap':q.n+'/'+q.T.length}</small></button>`}).join('');
  $('list').innerHTML=`<div class="head"><div><h2>Rutin ${SES[s][0].toLowerCase()}</h2><span>${SES[s][1]}</span></div><b>${st.n} / ${st.T.length}</b></div>${st.T.length?`<ul>${st.T.map(t=>{const v=st.m[t.id],i=esc(t.id);return `<li class="task ${v===1?'y':''}">${ic(t.ic)}<strong>${esc(t.name)}${v===1?'<small>Siap!</small>':''}</strong><div class="yn">${[1,0].map(b=>`<button class="toy" id="b${b}-${i}" data-a="mark" data-id="${i}" data-v="${b}" aria-pressed="${v===b}" aria-label="${esc(t.name)}: ${b?'sudah buat':'belum buat'}">${b?TICK:CROSS}</button>`).join('')}</div></li>`}).join('')}</ul>`:'<p class="empty">Belum ada rutin untuk masa ini. Tambah di bahagian Ibu bapa.</p>'}${prize(k,s,st)}`;
  $('wk').innerHTML=week(k)+wardrobe(k);drawScene(k,s,st);if(f&&!$('sheet').open&&!$('game').open)$(f)?.focus({preventScroll:true})}
 if(S.sh?.v=='menu')sheet()};

/* ---- ibu bapa ---- */
const inner=$('sheet').firstElementChild;
const top=(h,b)=>`<div class="top">${b?`<button class="toy" type="button" data-a="back">Kembali</button>`:''}<h2>${h}</h2><button class="toy" type="button" data-a="close">Tutup</button></div>`;
const radios=(n,o,v,c)=>`<div class="opts ${c}">${o.map(([k,h,l])=>`<label><input type="radio" name="${n}" id="f-${n}-${k}" value="${k}" ${k==v?'checked':''} aria-label="${l||k}">${h}</label>`).join('')}</div>`;
const foto=f=>`<fieldset><legend>Gambar anak</legend>${S.sh.crop?`<canvas id="crop" width="480" height="480" tabindex="0" aria-label="Seret untuk laras gambar"></canvas><p class="key" style="text-align:center;margin-top:12px">Seret gambar supaya muka di tengah</p><label>Zum<input type="range" id="f-zoom" min="1" max="4" step=".02" value="${S.sh.crop.z}"></label>`:`<div class="foto">${face(f)}<label class="toy pick">${isPh(f.photo)?'Tukar gambar':'Pilih gambar'}<input type="file" id="f-photo" accept="image/*"></label>${isPh(f.photo)?'<button type="button" class="del" data-a="nophoto">Buang gambar</button>':''}</div>`}</fieldset>`;
let pic=null;
const paint=(c=$('crop'),n=480)=>{const q=S.sh?.crop;if(!c||!q||!pic)return;const b=Math.max(n/pic.width,n/pic.height)*q.z,w=pic.width*b,h=pic.height*b,mx=(w-n)/2,my=(h-n)/2;q.x=Math.max(-mx/n,Math.min(mx/n,q.x));q.y=Math.max(-my/n,Math.min(my/n,q.y));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,n,n);g.imageSmoothingQuality='high';g.drawImage(pic,(n-w)/2+q.x*n,(n-h)/2+q.y*n,w,h)};
const snap=()=>{if(!S.sh?.crop||!pic)return S.sh?.f?.photo;const c=document.createElement('canvas');c.width=c.height=200;paint(c,200);return c.toDataURL('image/jpeg',.82)};
const loadPic=async file=>{const u=URL.createObjectURL(file),i=new Image();try{i.src=u;await i.decode();if(S.sh?.v!='kid')return;const m=Math.min(1,1600/Math.max(i.naturalWidth,i.naturalHeight));pic=document.createElement('canvas');pic.width=Math.max(1,i.naturalWidth*m|0);pic.height=Math.max(1,i.naturalHeight*m|0);pic.getContext('2d').drawImage(i,0,0,pic.width,pic.height);S.sh.crop={z:1,x:0,y:0};sheet()}catch{const e=inner.querySelector('.err');if(e)e.textContent='Gambar ini tak dapat dibuka. Cuba gambar JPG atau PNG.'}finally{URL.revokeObjectURL(u)}};
const sheet=()=>{const h=S.sh;if(!h||h.v=='game')return;const f=h.f||{};let H='';const sc=$('sheet').scrollTop;
 if(h.v=='gate')H=top('Untuk ibu bapa')+`<form data-f="gate"><label>Berapa ${h.a} × ${h.b}?<input type="number" inputmode="numeric" id="f-ans" name="ans" autocomplete="off"></label><p class="err" role="alert"></p><button class="toy vio wide">Masuk</button></form>`;
 if(h.v=='swap')H=top('Tukar hadiah')+`<div class="sw"><div class="rw" style="gap:14px">${list('rewards').map(r=>rwTile(r,1)).join('')}</div></div>`;
 if(h.v=='menu'){const t=h.t||='kids',ed=(a,x)=>`<button data-a="${a}" data-id="${esc(x.id)}" aria-label="Ubah ${esc(x.name)}">Ubah</button>`;
  H=top('Ibu bapa')+`<div class="tabs">${[['kids','Anak'],['tasks','Rutin'],['rewards','Hadiah']].map(([k,l])=>`<button class="toy" data-a="tab" data-id="${k}" aria-pressed="${k==t}">${l}</button>`).join('')}</div>`;
  if(t=='kids')H+=list('kids').map(k=>`<div class="row">${face(k)}<strong>${esc(k.name)}<small>${k.age!=null?esc(k.age)+' tahun':'Umur belum diisi'}, level ${lvOf(k)}</small></strong><span>${ed('kid',k)}</span></div>`).join('')+'<button class="toy vio wide" style="margin-top:14px" data-a="kid">Tambah anak</button>';
  if(t=='tasks'){const N=Object.fromEntries(list('kids').map(k=>[k.id,k.name]));H+=SK.map(s=>{const T=list('tasks').filter(t=>t.ses==s);return `<h3 style="margin-top:14px">${SES[s][0]}</h3>`+T.map((t,i)=>`<div class="row">${ic(t.ic)}<strong>${esc(t.name)}${t.kids?.length?`<small>${esc(t.kids.map(i=>N[i]).filter(Boolean).join(', '))} sahaja</small>`:''}</strong><span>${i?`<button data-a="up" data-id="${esc(t.id)}" aria-label="Naikkan ${esc(t.name)}">↑</button>`:''}${ed('task',t)}</span></div>`).join('')+`<button class="link" data-a="task" data-s="${s}">Tambah rutin ${SES[s][0].toLowerCase()}</button>`}).join('')}
  if(t=='rewards')H+=list('rewards').map(r=>`<div class="row">${ri(r.ic)}<strong>${esc(r.name)}</strong><span>${ed('rew',r)}</span></div>`).join('')+'<button class="toy vio wide" style="margin-top:14px" data-a="rew">Tambah hadiah</button>'}
 if(h.v=='map'||h.v=='level'){const k={id:S.kid,...all('kids')[S.kid]},q=xpBar(k);
  if(h.v=='map')H=top('Peta level')+`<div>${[4,3,2,1,0].map(b=>`<div class="isle ${q.l<b*2+1?'no':''}">${art('pulau-'+b)}<h3>${PULAU[b]}</h3>${[[b*2+1,27,66],[b*2+2,68,44]].map(([l,x,y])=>`<div class="node" style="left:${x}%;top:${y}%" ${l==q.l?'id="here"':''}>${l==q.l?face(k):''}${badge(l,l>q.l)}<span class="nm">${LN[l-1]}</span></div>`).join('')}</div>`).join('')}</div>`;
  else{const l=h.lv,g=HAT.find(x=>x[2]==l),nb=l%2==1&&l>1;H=`<div class="up"><h2>Tahniah!</h2><p style="font-size:20px">${esc(k.name)} naik ke Level ${l}</p><div class="trio">${badge(l-1)}${badge(l)}${l<10?badge(l+1,1):'<span></span>'}</div><h2 style="font-size:28px">${LN[l-1]}</h2><span class="bar"><i style="width:${q.p}%"></i></span><p class="key">${q.b?`${Math.max(0,q.b-q.x)} bintang lagi ke Level ${q.l+1}`:'Level tertinggi dicapai'}</p>${nb?`<div class="gift">${art('pulau-'+biome(l))}<div>${PULAU[biome(l)]} dibuka</div></div>`:''}${g?`<div class="gift">${art('topi-'+g[0])}<div>${g[1]} dibuka</div><button class="toy gold" data-a="wear" data-id="${g[0]}">Pakai</button></div>`:''}<button class="toy vio wide" data-a="close">Teruskan</button></div>`}}
 $('sheet').classList.toggle('wide-map',h.v=='map');
 const del=h.id?`<button type="button" class="del" data-a="del">${h.sure?'Tekan sekali lagi untuk padam':'Padam'}</button>`:'',end=`<p class="err" role="alert"></p><button class="toy vio wide">Simpan</button>${del}</form>`;
 const nm=(l,p)=>`<label>${l}<input type="text" id="f-name" name="name" maxlength="40" autocomplete="off" placeholder="${p}" value="${esc(f.name)}"></label>`;
 if(h.v=='kid')H=top(h.id?'Ubah anak':'Tambah anak',list('kids').length)+`<form data-f="kid">${nm('Nama anak','Nama panggilan')}<label>Umur<input type="number" id="f-age" name="age" min="1" max="18" inputmode="numeric" value="${esc(f.age)}"></label>${foto(f)}<fieldset><legend>Pilih watak</legend>${radios('av',AV.map(k=>[k,art(k)]),f.av||'kucing','p k')}</fieldset>`+end;
 if(h.v=='task')H=top(h.id?'Ubah rutin':'Tambah rutin',1)+`<form data-f="task">${nm('Nama rutin','Contoh: Siram pokok')}<fieldset><legend>Masa</legend>${radios('ses',SK.map(s=>[s,SES[s][0]]),f.ses,'')}</fieldset><fieldset><legend>Gambar</legend>${radios('ic',IC.map(k=>[k,art(k)]),f.ic||'bintang','p')}</fieldset><fieldset><legend>Untuk siapa</legend><p class="key">Kosongkan jika untuk semua anak</p><div class="opts">${list('kids').map(k=>`<label><input type="checkbox" name="kids" id="f-kid-${esc(k.id)}" value="${esc(k.id)}" ${f.kids?.includes(k.id)?'checked':''}>${esc(k.name)}</label>`).join('')}</div></fieldset>`+end;
 if(h.v=='rew')H=top(h.id?'Ubah hadiah':'Tambah hadiah',1)+`<form data-f="rew">${nm('Nama hadiah','Contoh: Main game 30 minit')}<fieldset><legend>Gambar</legend>${radios('ic',RI.map(k=>[k,art(k)]),f.ic||'hadiah','p')}</fieldset>`+end;
 if(inner.innerHTML!=H)inner.innerHTML=H;if(!$('sheet').open)$('sheet').showModal();$('sheet').scrollTop=['menu','kid'].includes(h.v)?sc:0;if(h.v=='map')$('here')?.scrollIntoView({block:'center'});if(h.crop)paint()};
const open=h=>{S.sh=h;sheet();inner.querySelector('input[type=text],#f-ans')?.focus()};
const close=()=>{S.sh=null;pic=null;$('sheet').close();draw()};
$('sheet').addEventListener('cancel',e=>{e.preventDefault();close()});
const grab=()=>{const F=inner.querySelector('form');if(!F||!S.sh)return{};const d=new FormData(F);return S.sh.f={...S.sh.f,name:d.get('name')??undefined,age:d.get('age')??undefined,av:d.get('av')??undefined,ses:d.get('ses')??undefined,ic:d.get('ic')??undefined,kids:d.getAll('kids')}};
inner.addEventListener('input',e=>{if(!S.sh||S.sh.v=='gate')return;if(e.target.id=='f-zoom'){S.sh.crop.z=+e.target.value;return paint()}if(e.target.id=='f-photo')return;grab()});
inner.addEventListener('change',e=>{if(e.target.id=='f-photo'&&e.target.files[0]){grab();loadPic(e.target.files[0])}});
let drag=null;
inner.addEventListener('pointerdown',e=>{if(e.target.id=='crop'){drag=[e.clientX,e.clientY];e.target.setPointerCapture(e.pointerId)}});
inner.addEventListener('pointermove',e=>{if(!drag||!S.sh?.crop)return;const w=e.target.clientWidth||240;S.sh.crop.x+=(e.clientX-drag[0])/w;S.sh.crop.y+=(e.clientY-drag[1])/w;drag=[e.clientX,e.clientY];paint()});
for(const x of['pointerup','pointercancel'])inner.addEventListener(x,()=>drag=null);
inner.addEventListener('keydown',e=>{const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(e.target.id=='crop'&&m){e.preventDefault();S.sh.crop.x+=m[0]*.03;S.sh.crop.y+=m[1]*.03;paint()}});
const CV={kid:'kids',task:'tasks',rew:'rewards'},uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
inner.addEventListener('submit',e=>{e.preventDefault();const h=S.sh,err=m=>inner.querySelector('.err').textContent=m;
 if(h.v=='gate'){if(+$('f-ans').value!=h.a*h.b||!$('f-ans').value){$('f-ans').value='';return err('Belum betul. Cuba lagi.')}return open({v:h.n})}
 const f=grab(),name=(f.name||'').trim();if(!name)return err('Isi nama dahulu.');
 const c=CV[h.v],id=h.id||uid(),old=all(c)[id],order=old?.order??1+Math.max(0,...list(c).map(x=>x.order||0));
 if(h.v=='kid'){const a=f.age===''||f.age==null?null:+f.age;if(a!=null&&!(a>=1&&a<=18))return err('Umur mesti antara 1 hingga 18.');
  const first=!list('kids').length;if(first){if(!list('tasks').length)START.tasks.forEach(([i,t])=>put('tasks',i,t));if(!list('rewards').length)START.rewards.forEach(([i,t])=>put('rewards',i,t))}
  if(!h.id)S.kid=id;const ph=snap(),v={...old,name,age:a,av:f.av||'kucing',order};if(isPh(ph))v.photo=ph;else delete v.photo;pic=null;put(c,id,v);if(first)return close()}
 if(h.v=='task')put(c,id,{name,ses:f.ses||'pagi',ic:f.ic||'bintang',kids:f.kids||[],order});
 if(h.v=='rew')put(c,id,{name,ic:f.ic||'hadiah',order});
 open({v:'menu',t:c})});

/* ---- permainan ---- */
const gi=$('game').firstElementChild;let gt=[],score=0;
const stop=()=>{gt.forEach(clearInterval);gt=[]};
const endGame=()=>{if($('sky').querySelector('.mid'))return;stop();$('skip').hidden=true;$('gb').style.visibility='hidden';$('sky').innerHTML=`<div class="mid"><h2>${score?score+' bintang ditangkap!':'Peti dah terbuka!'}</h2><p>Sekarang pilih satu hadiah.</p><div class="rw">${list('rewards').map(r=>rwTile(r,1)).join('')}</div></div>`;beep(523,659,784,1047);$('sky').querySelector('button')?.focus()};
const play=()=>{stop();score=0;S.sh={v:'game'};gi.innerHTML=`<div class="top"><h2 id="sc">0 bintang</h2><button class="toy" id="skip" data-a="skip">Langkau</button><button class="toy" data-a="gclose">Tutup</button></div><div id="gb"><i id="bar"></i></div><div id="sky"></div>`;
 if(!$('game').open)$('game').showModal();const T=12000,t0=performance.now(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const add=()=>{const b=document.createElement('button');b.setAttribute('aria-label','Bintang');b.dataset.star=1;b.style.left=Math.random()*(Math.max(80,$('sky').clientWidth)-82)+'px';if(calm){b.style.top=Math.random()*(Math.max(80,$('sky').clientHeight)-82)+'px';setTimeout(()=>b.remove(),2500)}b.innerHTML=art('bintang');b.addEventListener('animationend',()=>b.remove());$('sky').append(b)};
 add();gt=[setInterval(add,420),setInterval(()=>{const p=1-(performance.now()-t0)/T;$('bar').style.transform=`scaleX(${Math.max(0,p)})`;if(p<=0)endGame()},100)]};
const hit=b=>{if(b.classList.contains('hit'))return;b.style.top=b.offsetTop+'px';b.classList.add('hit');setTimeout(()=>b.remove(),260);score++;$('sc').textContent=score+' bintang';beep(700+score%8*60)};
gi.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-star]');if(b)hit(b)});
const gclose=()=>{stop();S.sh=null;$('game').close();gi.innerHTML='';draw();celebrate()};
$('game').addEventListener('cancel',e=>{e.preventDefault();gclose()});

/* ---- klik ---- */
const ACT={
 sel:b=>{S.kid=b.dataset.id;draw()},ses:b=>{S.ses=b.dataset.id;draw()},
 mark:b=>{const was=stat(S.kid,S.ses).full,i=b.dataset.id,v=+b.dataset.v,k={id:S.kid,...all('kids')[S.kid]},x0=xpOf(k),l0=lvOf(k),had=dayOf(S.kid).m?.[i]===1;saveDay(S.kid,d=>{if(d.m[i]===v)delete d.m[i];else d.m[i]=v});const now=stat(S.kid,S.ses);if(now.full&&!was)beep(523,659,784,1047);else if(now.m[i]===1)beep(523,784);else beep(300);
  const got=now.m[i]===1;if(got!=had){addXp(S.kid,x0,l0,got?10:-10);if(got)plus('+10')}setTimeout(celebrate,1500)},
 map:()=>open({v:'map'}),
 hat:b=>{put('kids',S.kid,{...all('kids')[S.kid],hat:b.dataset.id});beep(620,880)},wear:b=>{put('kids',S.kid,{...all('kids')[S.kid],hat:b.dataset.id});close();beep(620,880)},
 nophoto:()=>{grab();delete S.sh.f.photo;sheet()},
 play,skip:endGame,gclose,
 pick:b=>{const r=all('rewards')[b.dataset.id];if(!r)return;const g=$('game').open,s=S.ses;if(!S.sh||(g&&!stat(S.kid,s).full))return gclose();const k={id:S.kid,...all('kids')[S.kid]},x0=xpOf(k),l0=lvOf(k),first=!dayOf(S.kid).won?.[s];saveDay(S.kid,d=>{d.won[s]={name:r.name,ic:r.ic};if(g)d.star[s]=score});if(g&&first&&score)addXp(S.kid,x0,l0,Math.min(score,30));g?gclose():close();beep(659,880);toast('Hadiah dipilih: '+r.name)},
 gate:b=>open({v:'gate',n:b.dataset.n||'menu',a:6+Math.random()*4|0,b:3+Math.random()*7|0}),
 close,back:()=>open({v:'menu',t:CV[S.sh.v]}),tab:b=>{S.sh.t=b.dataset.id;sheet();$('sheet').scrollTop=0},
 kid:b=>edit('kid',b),task:b=>edit('task',b),rew:b=>edit('rew',b),
 up:b=>{const t=all('tasks')[b.dataset.id],T=list('tasks').filter(x=>x.ses==t.ses),i=T.findIndex(x=>x.id==b.dataset.id);if(i<1)return;const p=T[i-1],m=strip(T[i]),n=strip(p);[m.order,n.order]=[n.order,m.order];if(m.order==n.order)n.order+=.5;put('tasks',T[i].id,m);put('tasks',p.id,n)},
 del:()=>{const h=S.sh;if(!h.sure){grab();h.sure=1;return sheet()}const c=CV[h.v];if(c=='kids')Object.entries(all('days')).forEach(([i,d])=>{if(d.kid==h.id)put('days',i,null)});put(c,h.id,null);list('kids').length?open({v:'menu',t:c}):close()}};
const edit=(v,b)=>{const id=b.dataset.id,o=id?all(CV[v])[id]:null;open({v,id,f:o?{...o}:{ses:b.dataset.s||'pagi',kids:[]}})};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.star&&e.detail===0)return hit(b);ACT[b.dataset.a]?.(b)});
setInterval(()=>{if(key()!=dayKey)draw()},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()});
const boot=d=>{if(d&&'ses'in d){S={...S,...d};if(S.sh?.crop)delete S.sh.crop;if(S.sh?.v=='game')S.sh=null;else if(S.sh){const w=setInterval(()=>{if(ready()){clearInterval(w);if(S.sh)sheet()}},100)}}connect();loadWorld()};
hot?.ready?hot.ready(boot):boot(hot?.data);
// PWA: hanya di luar Claude
if(!self.claude&&'serviceWorker' in navigator&&location.protocol!='file:'){navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.storage?.persist?.().catch(()=>{})}
}

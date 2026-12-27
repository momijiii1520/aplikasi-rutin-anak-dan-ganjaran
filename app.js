{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const SES={pagi:['Pagi','Subuh ke tengah hari'],petang:['Petang','Zohor ke Asar'],malam:['Malam','Maghrib ke tidur']},SK=Object.keys(SES);
const svg=(b,v=24)=>`<svg viewBox="0 0 ${v} ${v}" aria-hidden="true">${b}</svg>`;
const IC=['solat','buku','katil','mandi','makan','gigi','beg','mainan','pensil','baju','tidur','bintang'],RI=['tv','game','coklat','taman','aiskrim','hadiah','roda','basikal','kek','piala'],AV=['kucing','arnab','beruang','penguin','katak'];
const art=(n,c='')=>`<img src="art/${n}.webp" alt="" draggable="false" ${c&&`class="${c}"`}>`,ic=k=>art(IC.includes(k)?k:'bintang'),ri=k=>art(RI.includes(k)?k:'hadiah');
const TICK=svg('<path d="M4 13l5.500 5.500L20 6" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>'),CROSS=svg('<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round"/>');
const avOf=k=>AV.includes(k?.av)?k.av:'kucing',isPh=p=>typeof p=='string'&&/^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(p);
const face=k=>`<span class="av">${isPh(k.photo)?`<img class="ph" src="${k.photo}" alt="">`:art(avOf(k))}</span>`;
/* ---- level ---- */
const XP=[0,150,400,750,1200,1800,2600,3600,4800,6200],LN=['Permulaan','Rajin','Berani','Pengembara','Wira','Juara','Bintang','Pahlawan','Legenda','Juara Dunia'],PULAU=['Pulau Padang','Pulau Pantai','Pulau Gurun','Pulau Salji','Pulau Gula-gula'];
const HAT=[['parti','Topi parti',2],['reben','Reben',3],['koboi','Topi koboi',5],['mahkota','Mahkota',8],['antena','Topi bintang',0]];
const lvAt=x=>XP.filter(v=>x>=v).length,biome=l=>Math.floor((l-1)/2);
const badge=(l,lock)=>`<span class="bd">${art(lock?'lencana-tutup':'lencana-'+biome(l))}${lock?'':`<b>${l}</b>`}</span>`;

/* ---- data ---- */
const D0=()=>{const d=new Date(Date.now()-4*36e5);d.setHours(12,0,0,0);return d}; // hari baru bermula 4 pagi
const key=(o=0)=>{const d=D0();d.setDate(d.getDate()-o);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const START={tasks:[['pagi','Solat Subuh','solat'],['pagi','Mengaji','buku'],['pagi','Kemas tempat tidur','katil'],['pagi','Mandi','mandi'],['pagi','Makan tengah hari','makan'],['petang','Solat Zohor','solat'],['petang','Buat kerja sekolah','pensil'],['petang','Solat Asar','solat'],['petang','Kemas mainan','mainan'],['petang','Mandi petang','mandi'],['malam','Solat Maghrib','solat'],['malam','Makan malam','makan'],['malam','Solat Isyak','solat'],['malam','Siapkan beg sekolah','beg'],['malam','Gosok gigi','gigi'],['malam','Tidur awal','tidur']].map(([ses,name,ic],i)=>['t'+(i+1),{ses,name,ic,order:i+1,kids:[]}]),
rewards:[['Tengok TV','tv'],['Main game','game'],['Makan coklat','coklat']].map(([name,ic],i)=>['r'+(i+1),{name,ic,order:i+1}])};
const COL=['kids','tasks','rewards','days','goals','settings','exams'],raw={},pend={},ok={},busy={};COL.forEach(c=>{raw[c]={};pend[c]={}});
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
const sub=c=>{let q=db.collection(c);if(c=='days')q=q.where('date','>=',key(400));
 return q.onSnapshot(s=>{const o={};s.docs.forEach(d=>o[d.id]=d.data());raw[c]=o;if(!s.metadata.fromCache)ok[c]=1;if(COL.every(c=>ok[c])){clearTimeout(timer);$('note').textContent=''}draw()},
 ()=>{clearTimeout(timer);$('note').textContent='Sambungan ke rekod terputus. Tutup dan buka semula app ini.'})};
const connect=async()=>{timer=setTimeout(late,10000);
 try{db=self.claude?.use?await self.claude.use('db'):null}catch{db=null}
 if(db){mode='db';un=COL.map(sub)}
 else{clearTimeout(timer);mode='local';try{Object.assign(raw,JSON.parse(localStorage.getItem('rutin-anak')||'{}'))}catch{}COL.forEach(c=>ok[c]=1);$('note').textContent=self.claude?'Rekod disimpan pada peranti ini sahaja. Log masuk ke Claude untuk simpan rekod dalam akaun.':'';draw()}};
const ready=()=>COL.every(c=>ok[c]);

/* ---- waktu solat (JAKIM, melalui waktusolat.app; hanya di luar Claude) ---- */
const SOLAT=[['Subuh','fajr',/\bsubuh\b/i],['Zohor','dhuhr',/\b(zohor|zuhur|jumaat)\b/i],['Asar','asr',/\basar\b/i],['Maghrib','maghrib',/\bmaghrib\b/i],['Isyak','isha',/\bisya(k|')?/i]];
const KL=(t,o)=>new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kuala_Lumpur',...o}).formatToParts(t).reduce((a,p)=>(a[p.type]=p.value,a),{});
const jam=t=>{const p=KL(t*1000,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),h=+p.hour;return `${h%12||12}:${p.minute} ${h<12?'pagi':h<14?'tengah hari':h<19?'petang':'malam'}`};
const zone=()=>{const z=all('settings').main?.zon;return typeof z=='string'&&Object.values(ZON).some(v=>v.some(x=>x[0]==z))?z:''};
const WK={},getting={};let wFail=0;
const month=(z,y,m)=>{const k=`waktu-${z}-${y}-${m}`;if(WK[k])return WK[k];
 try{const c=JSON.parse(localStorage.getItem(k));if(c?.length)return WK[k]=c}catch{}
 if(!getting[k]&&Date.now()>wFail){getting[k]=1;fetch(`https://api.waktusolat.app/v2/solat/${z}?year=${y}&month=${m}`,{signal:AbortSignal.timeout?.(15000)}).then(q=>q.ok?q.json():Promise.reject()).then(j=>{const d=j.prayers.map(p=>[p.day,...SOLAT.map(x=>+p[x[1]]),+p.syuruk]);if(j.zone!=z||!d.length||d.flat().some(v=>!(v>0)))throw 0;WK[k]=d;try{Object.keys(localStorage).filter(x=>x.startsWith('waktu-')&&!x.startsWith(`waktu-${z}-`)).forEach(x=>localStorage.removeItem(x));localStorage.setItem(k,JSON.stringify(d))}catch{}}).catch(()=>{wFail=Date.now()+6e4}).finally(()=>{getting[k]=0;draw()})}
 return null};
const waktu=()=>{const z=zone();if(!z||self.claude)return null;const [y,m,d]=dayKey.split('-').map(Number),M=month(z,y,m);if(d>24)month(z,m==12?y+1:y,m==12?1:m+1);
 const row=M?.find(x=>x[0]==d);if(!row)return null;const now=Date.now()/1000,end=[row[6],row[3],row[4],row[5],row[1]+86400];
 return SOLAT.map((x,i)=>({n:x[0],t:row[i+1],re:x[2],now:now>=row[i+1]&&now<end[i],late:now>=end[i]}))};
const nextSolat=W=>{const c=W.find(x=>x.now),n=W.find(x=>x.t>Date.now()/1000);return c?`Sekarang waktu ${c.n}`:n?`Seterusnya ${n.n}, ${jam(n.t)}`:''};

/* ---- status ---- */
const mine=(k,s)=>list('tasks').filter(t=>t.ses==s&&(!t.kids?.length||t.kids.includes(k)));
const dayOf=(k,d=dayKey)=>all('days')[d+'_'+k]||{date:d,kid:k,m:{},won:{},star:{},n:{}};
const stat=(k,s)=>{const T=mine(k,s),m=dayOf(k).m||{},n=T.filter(t=>m[t.id]===1).length;return{T,m,n,full:T.length>0&&n==T.length}};
// Hadiah harian: sekali sehari, bila semua rutin bertanda siap. Asal: semua rutin pagi, Zohor dan makan tengah hari.
const kira=t=>t.hh??(t.ses=='pagi'||/zohor|zuhur|makan\s*tengah\s*hari/i.test(t.name||''));
const harian=k=>{const d=dayOf(k),T=SK.flatMap(s=>mine(k,s)).filter(kira),L=T.filter(t=>d.m?.[t.id]!==1);return{T,L,ok:T.length>0&&!L.length,won:d.won?.hari||SK.map(s=>d.won?.[s]).find(Boolean)}};
const saveDay=(k,f)=>{const d=structuredClone(dayOf(k));for(const x of['m','won','star','n'])d[x]||={};f(d);SK.forEach(s=>{const T=mine(k,s);d.n[s]=[T.filter(t=>d.m[t.id]===1).length,T.length]});put('days',dayKey+'_'+k,d)};
const auto=()=>{const h=new Date().getHours();return h>=4&&h<14?'pagi':h>=14&&h<19?'petang':'malam'};

const xpOf=k=>k.xp??Object.values(all('days')).filter(d=>d.kid==k.id).reduce((n,d)=>n+10*Object.values(d.m||{}).filter(v=>v===1).length,0);
const lvOf=k=>Math.max(k.lv||1,lvAt(xpOf(k)));
const xpBar=k=>{const l=lvOf(k),x=xpOf(k),a=XP[l-1],b=XP[l];return{l,x,b,p:b?Math.max(0,Math.min(100,(x-a)/(b-a)*100)):100}};
// Hari penuh = semua bahagian yang ada rutin sudah siap.
const fullDay=(k,o)=>{const v=o?Object.values(dayOf(k,key(o)).n||{}).filter(x=>x?.[1]>0):SK.map(s=>stat(k,s)).filter(x=>x.T.length).map(x=>[x.n,x.T.length]);return v.length>0&&v.every(([a,b])=>a>=b)};
const streak=k=>{let c=fullDay(k,0)?1:0;for(let o=1;o<400&&fullDay(k,o);o++)c++;return c};
const bank=k=>Math.max(0,xpOf(k)-(k.spent||0));
let cel=0,stk=0;
const addXp=(id,x0,l0,d,more)=>{const k=all('kids')[id];if(!k)return;const xp=Math.max(0,x0+d),lv=Math.max(l0,lvAt(xp));if(lv>l0)cel=lv;put('kids',id,{...k,xp,lv,...more})};
const celebrate=()=>{if(S.sh||!ready())return;if(stk){const n=stk;stk=0;open({v:'api',n});return beep(523,659,784,1047,1319)}if(!cel)return;const lv=cel;cel=0;open({v:'level',lv});beep(523,659,784,1047,1319)};

/* ---- peperiksaan ---- */
const sekOf=k=>k?.sek??(k?.age>=7?'rendah':'tadika'),jenis=g=>g.kind=='exam'?'exam':'star';
const SUB=['Bahasa Melayu','Bahasa Inggeris','Matematik','Sains','Pendidikan Islam'],BLN=['Januari','Februari','Mac','April','Mei','Jun','Julai','Ogos','September','Oktober','November','Disember'];
const bln=m=>{const [y,n]=String(m).split('-');return `${BLN[n-1]||''} ${y}`};
const purata=x=>{const M=(x?.marks||[]).filter(q=>q.m!=null);return M.length?Math.floor(M.reduce((a,q)=>a+q.m,0)/M.length*10+1e-6)/10:null};
const exams=k=>list('exams').filter(x=>x.kid==k).sort((a,b)=>a.month<b.month?1:-1); // terbaru dahulu
const layak=(k,g)=>exams(k).find(x=>!x.won&&purata(x)!=null&&purata(x)>=g.avg);
const bar=(v,c='')=>`<span class="bar ${c}"><i style="width:${Math.max(0,Math.min(100,v))}%"></i></span>`;

/* ---- bunyi ---- */
let ac;const beep=(...f)=>{try{ac||=new AudioContext();ac.resume();f.forEach((q,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.1;o.type='triangle';o.frequency.value=q;g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.24)})}catch{}};

/* ---- pulau 3D ---- */
const host=document.createElement('div');host.id='scene';host.setAttribute('role','img');
let world=null,want=null,noGL=false;
const still=()=>{host.innerHTML=art('pulau-'+(want?.biome||0))};
const loadWorld=()=>import('./world.js').then(m=>{const w=m.create(host,()=>beep(620,880));host.querySelector(':scope>img')?.remove();world=w;if(want)world.set(want)}).catch(()=>{noGL=true;still()});
const drawScene=(k,s,st)=>{want={key:k.id+dayKey,av:avOf(k),hat:k.hat||'',ses:s,biome:biome(lvOf(k)),n:st.n,total:st.T.length,full:st.full,box:k.id=='hi'?1:(h=>h.won||!h.T.length||(s=='malam'&&!h.ok)?0:h.ok?2:1)(harian(k.id))};
 host.setAttribute('aria-label',`Pulau: ${st.n} daripada ${st.T.length} rutin siap`);
 if(world)world.set(want);else if(noGL||!host.firstChild)still()};
const plus=t=>{const b=document.createElement('b');b.className='plus';b.textContent=t;host.append(b);setTimeout(()=>b.remove(),1200)};

/* ---- paparan utama ---- */
const rwTile=(r,b)=>b?`<button class="toy" data-a="pick" data-id="${esc(r.id)}">${ri(r.ic)}<em>${esc(r.name)}</em></button>`:`<div>${ri(r.ic)}${art('kunci','kc')}<em>${esc(r.name)}</em></div>`;
const prize=(k,s)=>{const H=harian(k.id),R=list('rewards');
 if(H.won||!H.T.length||(s=='malam'&&!H.ok))return '';
 if(!R.length)return '<div class="shelf"><p>Belum ada hadiah. Tambah di menu, Ubah hadiah.</p></div>';
 if(H.ok)return `<div class="shelf">${art('peti-buka','pt')}<h2>Hebat, ${esc(k.name)}!</h2><p>Peti hadiah hari ini dah terbuka!</p><button class="toy gold wide" id="play" data-a="play">Pilih permainan</button></div>`;
 return `<div class="shelf"><h3>${H.L.length} lagi untuk buka hadiah</h3>${H.L.length<4?`<p>Tinggal ${H.L.map(t=>esc(t.name)).join(', ')}</p>`:''}<div class="rw">${R.map(r=>rwTile(r)).join('')}</div></div>`};
const DN=['Ahd','Isn','Sel','Rab','Kha','Jum','Sab'];
const week=k=>`<section class="panel"><h3>Bintang minggu ini</h3><p class="key">Satu bintang bila siap semua: pagi, petang, malam</p><div class="days">${[6,5,4,3,2,1,0].map(o=>{const d=D0();d.setDate(d.getDate()-o);const n=dayOf(k.id,key(o)).n||{};return `<div class="${o?'':'now'}">${SK.map(s=>{const [a,b]=o?n[s]||[0,0]:[stat(k.id,s).n,mine(k.id,s).length],y=b>0&&a>=b;return `<img src="art/bintang.webp" class="${y?'':'o'}" alt="${SES[s][0]}: ${a} daripada ${b}">`}).join('')}${DN[d.getDay()]}</div>`}).join('')}</div></section>`;
const apiCard=k=>{const n=streak(k.id),p=n&&(n%7||7);return `<section class="panel"><div class="tajuk">${art('api')}<div><strong>${n} hari</strong><p class="key">${p==7?'100 bintang bonus dah dapat!':`Siapkan semua rutin ${7-p} hari lagi untuk 100 bintang bonus`}</p></div></div><div class="run">${[1,2,3,4,5,6,7].map(i=>`<span class="${i<=p?'on':''}">${art(i==7?'hadiah':'api')}${i}</span>`).join('')}</div></section>`};
const goalCard=k=>{const ex=sekOf(k)=='rendah',b=bank(k),G=list('goals').filter(g=>jenis(g)==(ex?'exam':'star')),got=(k.got||[]).slice(-3).reverse(),E=ex&&exams(k.id)[0],p=ex?purata(E):null;
 return `<section class="panel"><div class="tajuk">${art(ex?'periksa':'roda')}<div>${ex?`<strong>${p==null?'Belum ada markah':'Purata '+p+'%'}</strong><p class="key">${E?bln(E.month):'Catat keputusan peperiksaan dahulu'}</p>`:`<strong>${b} bintang</strong><p class="key">Dalam tabung ${esc(k.name)}</p>`}</div></div>${G.map(g=>{const L=ex&&layak(k.id,g),c=+g.cost||1,y=ex?!!L:b>=c;return `<div class="goal">${ri(g.ic)}<div><strong>${esc(g.name)}</strong>${ex?bar(y?100:(E?.won?0:(p||0)/g.avg*100)):bar(b/c*100)}<small>${ex?(y?`Sasaran ${g.avg}% dicapai, ${bln(L.month)}`:`Sasaran purata ${g.avg}%`):y?'Bintang dah cukup!':`${c-b} bintang lagi`}</small></div>${y?`<button class="toy gold" id="g-${esc(g.id)}" data-a="gate" data-n="tebus" data-g="${esc(g.id)}">Tebus</button>`:''}</div>`}).join('')||`<p style="margin:12px 0">${ex?'Tetapkan hadiah untuk purata markah yang baik setiap bulan.':'Kumpul bintang untuk ganjaran istimewa, contohnya pergi taman tema.'}</p><button class="toy vio wide" id="g-new" data-a="gate" data-n="goal" data-g="${ex?'exam':'star'}">Tetapkan hadiah besar</button>`}${ex&&G.length?`<p class="key" style="margin-top:14px">Satu hadiah untuk setiap bulan yang capai sasaran.${E?.won?` Hadiah ${bln(E.month)} dah ditebus: ${esc(E.won.name)}.`:''}</p>`:''}${got.length?`<p class="key" style="margin-top:10px">Sudah dapat: ${got.map(g=>esc(g.name)).join(', ')}</p>`:''}</section>`};
const examCard=k=>{if(sekOf(k)!='rendah')return `<p>${esc(k.name)} masih tadika, jadi hadiah besar dikumpul dengan bintang.</p><p class="key" style="margin-top:8px">Kalau dah masuk sekolah rendah, tukar peringkat di Anak dan gambar.</p><button class="toy vio wide" style="margin-top:16px" data-a="gate" data-n="kids">Tukar peringkat</button>`;
 const X=exams(k.id),E=X[0],add=`<button class="toy vio wide" style="margin-top:16px" data-a="gate" data-n="exam">Catat keputusan</button>`;
 if(!E)return `<div class="up">${art('periksa').replace('<img','<img width="130"')}<p>Belum ada keputusan untuk ${esc(k.name)}. Catat markah setiap bulan untuk dapatkan hadiah besar.</p></div>${add}`;
 const p=purata(E),q=purata(X[1]),d=q==null||p==null?null:Math.round((p-q)*10)/10,L=list('goals').some(g=>jenis(g)=='exam'&&layak(k.id,g));
 return `<div class="tajuk">${art('periksa')}<div><strong>Purata ${p}%</strong><p class="key">${bln(E.month)}${d==null?'':d>0?`, naik ${d}`:d<0?`, turun ${-d}`:', sama macam sebelum'}</p></div></div>${L?`<button class="toy gold wide" style="margin-top:14px" data-a="lihat" data-id="besar">Sasaran dicapai! Tebus hadiah</button>`:''}<div class="marks">${E.marks.filter(m=>m.m!=null).map(m=>`<div><span>${esc(m.n)}</span><b>${esc(m.m)}</b>${bar(+m.m)}</div>`).join('')}</div>${add}<h4>Setiap bulan</h4>${X.map(x=>`<div class="bulan"><span>${bln(x.month)}${x.won?`<small>Hadiah: ${esc(x.won.name)}</small>`:''}</span><b>${purata(x)}%</b><button class="link" data-a="gate" data-n="exam" data-g="${esc(x.month)}" aria-label="Ubah ${bln(x.month)}">Ubah</button></div>`).join('')}`};
const buka=(k,h)=>h[2]?lvOf(k)>=h[2]:!!k.s7;
const wardrobe=k=>{return `<section class="panel"><h3>Koleksi topi</h3><div class="hats"><button class="toy" id="h-0" data-a="hat" data-id="" aria-pressed="${!k.hat}">${art(avOf(k))}Tiada</button>${HAT.map(x=>{const [h,n,q]=x,y=buka(k,x);return `<button class="toy" id="h-${h}" data-a="hat" data-id="${h}" aria-pressed="${k.hat==h}" ${y?'':'disabled'}>${art('topi-'+h)}${y?n:q?'Level '+q:'7 hari api'}</button>`}).join('')}</div></section>`};
const hud=k=>{const q=xpBar(k);return `<button class="hud toy" id="hud" data-a="map" aria-label="Level ${q.l}, ${LN[q.l-1]}. Buka peta level">${badge(q.l)}<span><span class="lv">${LN[q.l-1]}<small>${q.b?`${q.x} / ${q.b}`:q.x}</small></span><span class="bar"><i style="width:${q.p}%"></i></span></span><span class="fl">${art('api')}<b>${streak(k.id)}</b><span class="sr"> hari berturut-turut</span></span></button>`};
let shown='';
const draw=()=>{
 const n=key();if(n!=dayKey){dayKey=n;S.ses=null}
 if(!ready())return; const K=list('kids');
 $('nav').hidden=!K.length;S.ses||=auto();document.body.dataset.s=S.ses;
 if(!K.length){if(shown!='hi'){shown='hi';$('view').innerHTML=`<div class="hi"><div class="stage"></div><div class="panel"><h2>Siapa nak mula dulu?</h2><p style="margin:8px 0 14px">Tambah nama anak dan umur. Rutin dari Subuh sampai tidur sudah disediakan, dan boleh diubah bila-bila masa.</p><button class="toy vio wide" data-a="kid">Tambah anak</button>${self.claude?'':'<button class="link" style="margin-top:12px" data-a="mula">Ada backup? Pulihkan di sini</button>'}</div></div>`;$('view').querySelector('.stage').append(host)}
  drawScene({id:'hi',av:'kucing'},S.ses,{n:2,T:[1,2,3,4,5],full:false})}
 else{const k=K.find(x=>x.id==S.kid)||K[0];S.kid=k.id;const s=S.ses,st=stat(k.id,s),W=waktu(),f=document.activeElement?.id;
  if(shown!='main'){shown='main';$('view').innerHTML='<div class="who"><nav class="kids" id="kids" aria-label="Pilih anak"></nav></div><div class="bars"><div id="hudbox"></div><nav class="ses" id="ses" aria-label="Pilih masa"></nav></div><div class="main"><div class="stage"></div><section id="list"></section></div>';$('view').querySelector('.stage').append(host)}
  const sl=$('kids').scrollLeft;
  $('kids').innerHTML=K.map(x=>`<button id="k-${esc(x.id)}" data-a="sel" data-id="${esc(x.id)}" aria-pressed="${x.id==k.id}">${face(x)}<span>${esc(x.name)}</span></button>`).join('');$('kids').scrollLeft=sl;
  $('hudbox').innerHTML=hud(k);
  $('ses').innerHTML=SK.map(x=>{const q=stat(k.id,x);return `<button class="toy" id="s-${x}" data-a="ses" data-id="${x}" aria-pressed="${x==s}">${art(x)}<span>${SES[x][0]}</span>${q.full?`<i>${TICK}<span class="sr">siap</span></i>`:''}</button>`}).join('');
  $('list').innerHTML=`<div class="head"><div><h2>Rutin ${SES[s][0].toLowerCase()}</h2>${W?`<span>${nextSolat(W)}</span>`:zone()&&!self.claude?'<span>Waktu solat belum dapat dimuat</span>':''}</div><b>${st.n}/${st.T.length}</b></div>${st.T.length?`<ul>${st.T.map(t=>{const v=st.m[t.id],i=esc(t.id),w=W?.find(x=>x.re.test(t.name));return `<li class="task ${v===1?'y':''}">${ic(t.ic)}<strong>${esc(t.name)}${w&&v!==1?`<small class="wk ${w.now?'now':''}">${w.now?`Sekarang (${jam(w.t).split(' ')[0]})`:jam(w.t)}</small>`:''}</strong><div class="yn">${[1,0].map(b=>`<button class="toy" id="b${b}-${i}" data-a="mark" data-id="${i}" data-v="${b}" aria-pressed="${v===b}" aria-label="${esc(t.name)}: ${b?'sudah buat':'belum buat'}">${b?TICK:CROSS}</button>`).join('')}</div></li>`}).join('')}</ul>`:'<p class="empty">Belum ada rutin untuk masa ini. Tambah di menu, Ubah rutin.</p>'}${prize(k,s)}`;
  drawScene(k,s,st);if(f&&!$('sheet').open&&!$('game').open)$(f)?.focus({preventScroll:true})}
 if(['menu','bintang','topi','waktu','api7','besar','periksa'].includes(S.sh?.v))sheet()};

/* ---- ibu bapa ---- */
const inner=$('sheet').firstElementChild;
const top=(h,b)=>`<div class="top">${b?`<button class="toy" type="button" data-a="back">Kembali</button>`:''}<h2>${h}</h2><button class="toy" type="button" data-a="close">Tutup</button></div>`;
const cekHadiah=f=>`<fieldset><legend>Hadiah harian</legend><div class="opts"><label><input type="checkbox" name="hh" id="f-hh" ${kira({...f,ses:f.ses||'pagi'})?'checked':''}>Wajib siap untuk dapat hadiah</label></div></fieldset>`;
const radios=(n,o,v,c)=>`<div class="opts ${c}">${o.map(([k,h,l])=>`<label><input type="radio" name="${n}" id="f-${n}-${k}" value="${k}" ${k==v?'checked':''} aria-label="${l||k}">${h}</label>`).join('')}</div>`;
const foto=f=>`<fieldset><legend>Gambar anak</legend>${S.sh.crop?`<canvas id="crop" width="480" height="480" tabindex="0" aria-label="Seret untuk laras gambar"></canvas><p class="key" style="text-align:center;margin-top:12px">Seret gambar supaya muka di tengah</p><label>Zum<input type="range" id="f-zoom" min="1" max="4" step=".02" value="${S.sh.crop.z}"></label>`:`<div class="foto">${face(f)}<label class="toy pick">${isPh(f.photo)?'Tukar gambar':'Pilih gambar'}<input type="file" id="f-photo" accept="image/*"></label>${isPh(f.photo)?'<button type="button" class="del" data-a="nophoto">Buang gambar</button>':''}</div>`}</fieldset>`;
let pic=null;
const paint=(c=$('crop'),n=480)=>{const q=S.sh?.crop;if(!c||!q||!pic)return;const b=Math.max(n/pic.width,n/pic.height)*q.z,w=pic.width*b,h=pic.height*b,mx=(w-n)/2,my=(h-n)/2;q.x=Math.max(-mx/n,Math.min(mx/n,q.x));q.y=Math.max(-my/n,Math.min(my/n,q.y));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,n,n);g.imageSmoothingQuality='high';g.drawImage(pic,(n-w)/2+q.x*n,(n-h)/2+q.y*n,w,h)};
const snap=()=>{if(!S.sh?.crop||!pic)return S.sh?.f?.photo;const c=document.createElement('canvas');c.width=c.height=200;paint(c,200);return c.toDataURL('image/jpeg',.82)};
const loadPic=async file=>{const u=URL.createObjectURL(file),i=new Image();try{i.src=u;await i.decode();if(S.sh?.v!='kid')return;const m=Math.min(1,1600/Math.max(i.naturalWidth,i.naturalHeight));pic=document.createElement('canvas');pic.width=Math.max(1,i.naturalWidth*m|0);pic.height=Math.max(1,i.naturalHeight*m|0);pic.getContext('2d').drawImage(i,0,0,pic.width,pic.height);S.sh.crop={z:1,x:0,y:0};sheet()}catch{const e=inner.querySelector('.err');if(e)e.textContent='Gambar ini tak dapat dibuka. Cuba gambar JPG atau PNG.'}finally{URL.revokeObjectURL(u)}};
const jadual=W=>`<div class="jadual">${W.map(x=>`<div class="${x.now?'now':''}"><span>${x.n}</span><b>${jam(x.t)}</b></div>`).join('')}</div>`;
const sheet=()=>{const h=S.sh;if(!h||h.v=='game')return;const f=h.f||{};let H='';const sc=$('sheet').scrollTop;
 if(h.v=='gate')H=top('Untuk ibu bapa')+`<form data-f="gate"><label>Berapa ${h.a} × ${h.b}?<input type="number" inputmode="numeric" id="f-ans" name="ans" autocomplete="off"></label><p class="err" role="alert"></p><button class="toy vio wide">Masuk</button></form>`;
 if(h.v=='swap')H=top('Tukar hadiah')+`<div class="sw"><div class="rw" style="gap:14px">${list('rewards').map(r=>rwTile(r,1)).join('')}</div></div>`;
 if(h.v=='menu'){const t=h.t||='kids',ed=(a,x)=>`<button data-a="${a}" data-id="${esc(x.id)}" aria-label="Ubah ${esc(x.name)}">Ubah</button>`;
  H=top('Ibu bapa')+`<div class="tabs">${[['kids','Anak'],['tasks','Rutin'],['rewards','Hadiah'],['solat','Solat'],...(self.claude?[]:[['backup','Backup']])].map(([k,l])=>`<button class="toy" data-a="tab" data-id="${k}" aria-pressed="${k==t}">${l}</button>`).join('')}</div>`;
  if(t=='kids')H+=list('kids').map(k=>`<div class="row">${face(k)}<strong>${esc(k.name)}<small>${k.age!=null?esc(k.age)+' tahun':'Umur belum diisi'}, ${sekOf(k)=='rendah'?'sekolah rendah':'tadika'}</small></strong><span>${ed('kid',k)}</span></div>`).join('')+'<button class="toy vio wide" style="margin-top:14px" data-a="kid">Tambah anak</button>';
  if(t=='tasks'){const N=Object.fromEntries(list('kids').map(k=>[k.id,k.name]));H+=SK.map(s=>{const T=list('tasks').filter(t=>t.ses==s);return `<h3 style="margin-top:14px">${SES[s][0]}</h3>`+T.map((t,i)=>`<div class="row">${ic(t.ic)}<strong>${esc(t.name)}${t.kids?.length?`<small>${esc(t.kids.map(i=>N[i]).filter(Boolean).join(', '))} sahaja</small>`:''}</strong><span>${i?`<button data-a="up" data-id="${esc(t.id)}" aria-label="Naikkan ${esc(t.name)}">↑</button>`:''}${ed('task',t)}</span></div>`).join('')+`<button class="link" data-a="task" data-s="${s}">Tambah rutin ${SES[s][0].toLowerCase()}</button>`}).join('')}
  if(t=='rewards')H+=`<h3>Hadiah harian</h3><p class="key" style="margin-bottom:8px">Sekali sehari, bila rutin yang bertanda hadiah siap. Tandanya boleh diubah di Rutin.</p>${list('kids').map(k=>[k,harian(k.id).won]).filter(x=>x[1]).map(([k,w])=>`<div class="row">${ri(w.ic)}<strong>${esc(w.name)}<small>Hadiah ${esc(k.name)} hari ini</small></strong><span><button data-a="tukar" data-id="${esc(k.id)}" aria-label="Tukar hadiah ${esc(k.name)}">Tukar</button></span></div>`).join('')}`+list('rewards').map(r=>`<div class="row">${ri(r.ic)}<strong>${esc(r.name)}</strong><span>${ed('rew',r)}</span></div>`).join('')+'<button class="toy vio wide" style="margin-top:14px" data-a="rew">Tambah hadiah</button><h3 style="margin-top:26px">Hadiah besar</h3><p class="key" style="margin-bottom:8px">Anak tadika guna bintang, anak sekolah rendah guna purata peperiksaan.</p>'+list('goals').map(g=>`<div class="row">${ri(g.ic)}<strong>${esc(g.name)}<small>${jenis(g)=='exam'?`Sekolah rendah, purata ${esc(g.avg)}%`:`Tadika, ${esc(g.cost)} bintang`}</small></strong><span>${ed('goal',g)}</span></div>`).join('')+'<button class="toy vio wide" style="margin-top:14px" data-a="goal">Tambah hadiah besar</button>';
  if(t=='backup')H+=backupTab(h);
  if(t=='solat'){const z=zone(),W=waktu();H+=self.claude?'<p>Waktu solat hanya boleh dipaparkan dalam app yang dipasang dari GitHub, bukan dalam Claude.</p>':`<label for="f-zon">Kawasan</label><select id="f-zon"><option value="">Pilih kawasan</option>${Object.entries(ZON).map(([n,v])=>`<optgroup label="${n}">${v.map(([c,d])=>`<option value="${c}" ${c==z?'selected':''}>${d}</option>`).join('')}</optgroup>`).join('')}</select>${W?jadual(W):z?'<p style="margin-top:14px">Waktu solat sedang dimuat. Pastikan ada internet.</p>':''}<p class="key" style="margin-top:14px">Waktu rasmi JAKIM melalui waktusolat.app. Hanya kod kawasan dihantar, bukan data anak. Rutin yang ada nama solat akan tunjuk waktunya.</p>`}}
 if(['bintang','topi','waktu','api7','besar','periksa'].includes(h.v)){const k={id:S.kid,...all('kids')[S.kid]},W=h.v=='waktu'&&waktu();H=top({bintang:'Bintang '+esc(k.name),topi:'Topi '+esc(k.name),waktu:'Waktu solat',api7:'Hari berturut-turut',besar:'Hadiah besar',periksa:'Peperiksaan'}[h.v])+(h.v=='bintang'?week(k):h.v=='topi'?wardrobe(k):h.v=='api7'?apiCard(k):h.v=='besar'?goalCard(k):h.v=='periksa'?examCard(k):W?jadual(W):`<p>${zone()?'Waktu solat sedang dimuat. Pastikan ada internet.':'Pilih kawasan dahulu supaya waktu solat boleh dipaparkan.'}</p>${zone()?'':'<button class="toy vio wide" style="margin-top:14px" data-a="gate" data-n="solat">Pilih kawasan</button>'}`)}
 if(h.v=='tebus'){const k={id:S.kid,...all('kids')[S.kid]},g=all('goals')[h.id],L=g&&jenis(g)=='exam'?layak(S.kid,g):null;H=top('Tebus hadiah')+(g&&jenis(g)=='exam'?`<div class="up">${ri(g.ic).replace('<img','<img width="150"')}<h2>${esc(g.name)}</h2><p>${L?`Purata ${esc(k.name)} ${purata(L)}% untuk ${bln(L.month)}. Sasaran ${g.avg}% dicapai.`:'Belum capai sasaran.'}</p>${L?'<button class="toy gold wide" data-a="tebus">Ya, tebus</button>':''}</div>`:g?`<div class="up">${ri(g.ic).replace('<img','<img width="150"')}<h2 style="font-size:28px">${esc(g.name)}</h2><p>${bank(k)>=g.cost?`Tukar ${esc(g.cost)} bintang ${esc(k.name)}? Baki nanti ${bank(k)-g.cost} bintang.`:'Bintang belum cukup.'}</p>${bank(k)>=g.cost?'<button class="toy gold wide" data-a="tebus">Ya, tebus</button>':''}</div>`:'')}
 if(h.v=='dapat')H=`<div class="up"><h2>Tahniah!</h2>${ri(h.g.ic).replace('<img','<img width="190"')}<p style="font-size:20px">${esc(all('kids')[S.kid]?.name)} dapat</p><h2 style="font-size:28px">${esc(h.g.name)}</h2><button class="toy vio wide" data-a="close">Yeay!</button></div>`;
 if(h.v=='api')H=`<div class="up"><h2>Hebat!</h2>${art('api').replace('<img','<img width="190"')}<h2 style="font-size:28px">${h.n} hari berturut-turut</h2><div class="gift">${art('bintang')}<div>100 bintang bonus</div></div>${h.n==7?`<div class="gift">${art('topi-antena')}<div>Topi bintang dibuka</div><button class="toy gold" data-a="wear" data-id="antena">Pakai</button></div>`:''}<button class="toy vio wide" data-a="close">Teruskan</button></div>`;
 if(h.v=='map'||h.v=='level'){const k={id:S.kid,...all('kids')[S.kid]},q=xpBar(k);
  if(h.v=='map')H=top('Peta level')+`<div>${[4,3,2,1,0].map(b=>`<div class="isle ${q.l<b*2+1?'no':''}">${art('pulau-'+b)}<h3>${PULAU[b]}</h3>${[[b*2+1,27,66],[b*2+2,68,44]].map(([l,x,y])=>`<div class="node" style="left:${x}%;top:${y}%" ${l==q.l?'id="here"':''}>${l==q.l?face(k):''}${badge(l,l>q.l)}<span class="nm">${LN[l-1]}</span></div>`).join('')}</div>`).join('')}</div>`;
  else{const l=h.lv,g=HAT.find(x=>x[2]==l),nb=l%2==1&&l>1;H=`<div class="up"><h2>Tahniah!</h2><p style="font-size:20px">${esc(k.name)} naik ke Level ${l}</p><div class="trio">${badge(l-1)}${badge(l)}${l<10?badge(l+1,1):'<span></span>'}</div><h2 style="font-size:28px">${LN[l-1]}</h2><span class="bar"><i style="width:${q.p}%"></i></span><p class="key">${q.b?`${Math.max(0,q.b-q.x)} bintang lagi ke Level ${q.l+1}`:'Level tertinggi dicapai'}</p>${nb?`<div class="gift">${art('pulau-'+biome(l))}<div>${PULAU[biome(l)]} dibuka</div></div>`:''}${g?`<div class="gift">${art('topi-'+g[0])}<div>${g[1]} dibuka</div><button class="toy gold" data-a="wear" data-id="${g[0]}">Pakai</button></div>`:''}<button class="toy vio wide" data-a="close">Teruskan</button></div>`}}
 $('sheet').classList.toggle('wide-map',h.v=='map');
 const del=h.id?`<button type="button" class="del" data-a="del">${h.sure?'Tekan sekali lagi untuk padam':'Padam'}</button>`:'',end=`<p class="err" role="alert"></p><button class="toy vio wide">Simpan</button>${del}</form>`;
 const nm=(l,p)=>`<label>${l}<input type="text" id="f-name" name="name" maxlength="40" autocomplete="off" placeholder="${p}" value="${esc(f.name)}"></label>`;
 if(h.v=='kid')H=top(h.id?'Ubah anak':'Tambah anak',list('kids').length)+`<form data-f="kid">${nm('Nama anak','Nama panggilan')}<label>Umur<input type="number" id="f-age" name="age" min="1" max="18" inputmode="numeric" value="${esc(f.age)}"></label><fieldset><legend>Peringkat</legend>${radios('sek',[['tadika','Tadika'],['rendah','Sekolah rendah']],f.sek??sekOf({age:f.age===''?null:f.age}),'')}<p class="key" style="margin-top:8px">Hadiah besar: tadika kumpul bintang, sekolah rendah ikut peperiksaan.</p></fieldset>${foto(f)}<fieldset><legend>Pilih watak</legend>${radios('av',AV.map(k=>[k,art(k)]),f.av||'kucing','p k')}</fieldset>`+end;
 if(h.v=='task')H=top(h.id?'Ubah rutin':'Tambah rutin',1)+`<form data-f="task">${nm('Nama rutin','Contoh: Siram pokok')}<fieldset><legend>Masa</legend>${radios('ses',SK.map(s=>[s,SES[s][0]]),f.ses,'')}</fieldset><fieldset><legend>Gambar</legend>${radios('ic',IC.map(k=>[k,art(k)]),f.ic||'bintang','p')}</fieldset><fieldset><legend>Untuk siapa</legend><p class="key">Kosongkan jika untuk semua anak</p><div class="opts">${list('kids').map(k=>`<label><input type="checkbox" name="kids" id="f-kid-${esc(k.id)}" value="${esc(k.id)}" ${f.kids?.includes(k.id)?'checked':''}>${esc(k.name)}</label>`).join('')}</div></fieldset>${cekHadiah(f)}`+end;
 if(h.v=='rew')H=top(h.id?'Ubah hadiah':'Tambah hadiah',1)+`<form data-f="rew">${nm('Nama hadiah','Contoh: Main game 30 minit')}<fieldset><legend>Gambar</legend>${radios('ic',RI.map(k=>[k,art(k)]),f.ic||'hadiah','p')}</fieldset>`+end;
 if(h.v=='goal'){const d=Math.max(0,...list('kids').map(k=>10*SK.reduce((n,s)=>n+mine(k.id,s).length,0)));H=top(h.id?'Ubah hadiah besar':'Hadiah besar',1)+`<form data-f="goal">${nm('Nama hadiah','Contoh: Pergi taman tema')}<fieldset><legend>Cara dapat</legend>${radios('kind',[['star','Kumpul bintang'],['exam','Peperiksaan']],jenis(f),'')}<p class="key" style="margin-top:8px">${jenis(f)=='exam'?'Untuk anak sekolah rendah.':'Untuk anak tadika.'}</p></fieldset>${jenis(f)=='exam'?`<label>Sasaran purata (%)<input type="number" id="f-avg" name="avg" min="1" max="100" inputmode="numeric" value="${esc(f.avg??80)}"></label><p class="key" style="margin-top:-8px">Anak boleh tebus satu hadiah bagi setiap bulan yang capai sasaran.</p>`:`<label>Berapa bintang<input type="number" id="f-cost" name="cost" min="10" max="100000" inputmode="numeric" value="${esc(f.cost??500)}"></label><p class="key" style="margin-top:-8px">Jika semua rutin siap, anak dapat kira-kira ${d} bintang sehari, tak termasuk game dan bonus.</p>`}<fieldset><legend>Gambar</legend>${radios('ic',RI.map(k=>[k,art(k)]),f.ic||(jenis(f)=='exam'?'piala':'roda'),'p')}</fieldset>`+end}
 if(h.v=='exam'){const k=all('kids')[S.kid],now=dayKey.slice(0,7).split('-').map(Number),O=[...Array(12)].map((_,i)=>{const d=new Date(now[0],now[1]-1-i,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')});if(!O.includes(f.month))O.push(f.month);
  H=top('Markah '+esc(k?.name),1)+`<form data-f="exam"><label for="f-month">Bulan</label><select id="f-month" style="margin-top:-12px">${O.map(m=>`<option value="${esc(m)}" ${m==f.month?'selected':''}>${bln(m)}</option>`).join('')}</select><div><b>Subjek dan markah</b><p class="key">Kosongkan markah kalau subjek itu tak diuji.</p>${f.marks.map((q,i)=>`<div class="mk"><input type="text" id="f-n${i}" maxlength="40" autocomplete="off" aria-label="Nama subjek ${i+1}" value="${esc(q.n)}"><input type="number" id="f-m${i}" min="0" max="100" step="any" inputmode="decimal" aria-label="Markah ${esc(q.n)||'subjek '+(i+1)}" placeholder="%" value="${esc(q.m)}"><button type="button" data-a="mkdel" data-id="${i}" aria-label="Buang ${esc(q.n)||'subjek'}">${CROSS}</button></div>`).join('')}<button type="button" class="link" data-a="mkadd">Tambah subjek</button></div><p class="err" role="alert"></p><button class="toy vio wide">Simpan</button>${h.had?`<button type="button" class="del" data-a="exdel">${h.sure?'Tekan sekali lagi untuk padam':'Padam bulan ini'}</button>`:''}</form>`}
 if(inner.innerHTML!=H)inner.innerHTML=H;if(!$('sheet').open)$('sheet').showModal();$('sheet').scrollTop=['menu','kid','goal','exam'].includes(h.v)?sc:0;if(h.v=='map')$('here')?.scrollIntoView({block:'center'});if(h.crop)paint()};
const open=h=>{S.sh=h;sheet();if(h.v!='exam')inner.querySelector('input[type=text],#f-ans')?.focus()};
const close=()=>{S.sh=null;pic=null;$('sheet').close();draw();if(cel||stk)setTimeout(celebrate,400)};
$('sheet').addEventListener('cancel',e=>{e.preventDefault();close()});
const grab=()=>{const F=inner.querySelector('form');if(!F||!S.sh)return{};if(S.sh.v=='exam')return S.sh.f={month:$('f-month').value,marks:[...F.querySelectorAll('.mk')].map(e=>({n:e.querySelector('[type=text]').value,m:e.querySelector('[type=number]').value}))};const d=new FormData(F);return S.sh.f={...S.sh.f,name:d.get('name')??undefined,age:d.get('age')??undefined,cost:d.get('cost')??undefined,avg:d.get('avg')??undefined,kind:d.get('kind')??S.sh.f?.kind,...(S.sh.v=='kid'&&S.sh.sek?{sek:d.get('sek')}:{}),hh:S.sh.v=='task'&&S.sh.hh?d.has('hh'):S.sh.f?.hh,av:d.get('av')??undefined,ses:d.get('ses')??undefined,ic:d.get('ic')??undefined,kids:d.getAll('kids')}};
inner.addEventListener('input',e=>{if(!S.sh||S.sh.v=='gate')return;if(e.target.id=='f-zoom'){S.sh.crop.z=+e.target.value;return paint()}if(['f-photo','f-zon','f-bak'].includes(e.target.id))return;if(S.sh.v=='kid'){if(e.target.name=='sek')S.sh.sek=1;else if(e.target.id=='f-age'&&!S.sh.sek&&S.sh.f?.sek==null){const q=$('f-sek-'+sekOf({age:e.target.value}));if(q)q.checked=true}}if(e.target.id=='f-month')return;if(e.target.name=='hh')S.sh.hh=1;grab();if(S.sh.v=='task'&&S.sh.f.hh==null)$('f-hh').checked=kira(S.sh.f);if(e.target.name=='kind')sheet()});
inner.addEventListener('change',e=>{if(e.target.id=='f-bak')return e.target.files[0]&&loadBak(e.target.files[0]);if(e.target.id=='f-month')return open(examForm(e.target.value));if(e.target.id=='f-zon'){wFail=0;return put('settings','main',{...all('settings').main,zon:e.target.value})}if(e.target.id=='f-photo'&&e.target.files[0]){grab();loadPic(e.target.files[0])}});
let drag=null;
inner.addEventListener('pointerdown',e=>{if(e.target.id=='crop'){drag=[e.clientX,e.clientY];e.target.setPointerCapture(e.pointerId)}});
inner.addEventListener('pointermove',e=>{if(!drag||!S.sh?.crop)return;const w=e.target.clientWidth||240;S.sh.crop.x+=(e.clientX-drag[0])/w;S.sh.crop.y+=(e.clientY-drag[1])/w;drag=[e.clientX,e.clientY];paint()});
for(const x of['pointerup','pointercancel'])inner.addEventListener(x,()=>drag=null);
inner.addEventListener('keydown',e=>{const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(e.target.id=='crop'&&m){e.preventDefault();S.sh.crop.x+=m[0]*.03;S.sh.crop.y+=m[1]*.03;paint()}});
/* ---- backup dan CSV (app GitHub sahaja) ---- */
const tgl=s=>{const d=new Date(s);return isNaN(d)?'':`${d.getDate()} ${BLN[d.getMonth()]} ${d.getFullYear()}`};
const nm=o=>Object.values(o||{}).filter(Boolean).map(k=>k.name).join(', ');
const give=async(name,type,text)=>{const f=new File([text],name,{type});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return 1}catch(e){if(e?.name=='AbortError')return 0}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);return 1};
const saveBak=async()=>{if(!await give(`backup-rutin-anak-${key()}.txt`,'text/plain',JSON.stringify({app:'rutin-anak',v:1,at:new Date().toISOString(),data:raw})))return;
 try{localStorage.setItem('backup-tarikh',new Date().toISOString())}catch{}if(S.sh?.t=='backup'){S.sh.msg='Fail backup dah disediakan. Pastikan ia ada dalam Files atau iCloud.';sheet()}};
const sel=v=>{v=String(v??'');if(/^[=+\-@\t\r]/.test(v))v="'"+v;return /[",\r\n]/.test(v)?`"${v.replace(/"/g,'""')}"`:v};
const saveCsv=async w=>{const K=all('kids'),T=all('tasks'),R=[];
 if(w=='markah'){R.push(['Bulan','Anak','Subjek','Markah','Purata bulan']);list('exams').filter(x=>K[x.kid]).sort((a,b)=>a.month<b.month?-1:1).forEach(x=>x.marks.filter(q=>q.m!=null).forEach(q=>R.push([x.month,K[x.kid].name,q.n,q.m,purata(x)])))}
 else{R.push(['Tarikh','Anak','Masa','Rutin','Status']);list('days').filter(d=>K[d.kid]).sort((a,b)=>a.date<b.date?-1:1).forEach(d=>Object.entries(d.m||{}).filter(([,v])=>v===1||v===0).sort(([a],[b])=>(T[a]?.order||0)-(T[b]?.order||0)).forEach(([t,v])=>R.push([d.date,K[d.kid].name,SES[T[t]?.ses]?.[0]||'',T[t]?.name||'Rutin yang dah dipadam',v?'Siap':'Belum'])))}
 if(R.length<2){S.sh.msg=w=='markah'?'Belum ada markah untuk disimpan.':'Belum ada rekod rutin untuk disimpan.';return sheet()}
 await give(`${w}-anak-${key()}.csv`,'text/csv','\ufeff'+R.map(r=>r.map(sel).join(',')).join('\r\n')+'\r\n')};
const NUM=['age','order','xp','lv','spent','cost','avg'],isO=o=>o&&typeof o=='object'&&!Array.isArray(o);
const readBak=t=>{const j=JSON.parse(t);if(j?.app!='rutin-anak'||j.v!==1||!isO(j.data))throw 0;const out={};
 for(const c of COL){const s=j.data[c]??{};if(!isO(s))throw 0;out[c]={};for(const [id,v] of Object.entries(s)){if(!v)continue;if(!/^[\w-]+$/.test(id)||!isO(v))throw 0;
  for(const n of NUM)if(v[n]!=null&&!Number.isFinite(v[n]))throw 0;for(const n of['ic','av','hat','month','kid','date','ses','zon','kind','sek'])if(v[n]!=null&&!/^[\w-]*$/.test(v[n]))throw 0;
  if(['kids','tasks','rewards','goals'].includes(c)&&typeof v.name!='string')throw 0;
  if(c=='tasks'&&!SES[v.ses])throw 0;if(c=='days'&&!isO(v.m))throw 0;
  if(c=='exams'&&!(Array.isArray(v.marks)&&v.marks.every(q=>isO(q)&&typeof q.n=='string'&&(q.m==null||Number.isFinite(q.m)))))throw 0;out[c][id]=v}}
 if(!Object.keys(out.kids).length)throw 0;return{at:j.at,data:out}};
const loadBak=async f=>{const h=S.sh;h.msg='';h.bak=null;try{if(f.size>3e7)throw 0;h.bak=readBak(await f.text())}catch{h.msg='Fail ini bukan backup app ini, atau ia rosak. Rekod sekarang tak berubah.'}if(S.sh==h){sheet();$('sheet').scrollTop=0}};
let lama=null;
const swap=d=>{const s=JSON.stringify(d);try{localStorage.setItem('rutin-anak',s)}catch{return 0}const n=JSON.parse(s);COL.forEach(c=>{raw[c]=n[c]||{};pend[c]={}});S.kid=null;return 1};
const doBak=()=>{const h=S.sh;if(!h.bak)return;const old=JSON.parse(JSON.stringify(raw)),ok=swap(h.bak.data);if(ok)lama=Object.keys(old.kids).length?old:null;h.bak=null;h.msg=ok?'Rekod dah dipulihkan.':'Ruang phone tak cukup. Rekod sekarang tak berubah.';draw();sheet()};
const undoBak=()=>{if(lama&&swap(lama)){lama=null;S.sh.msg='Rekod sebelum ini dah dikembalikan.'}else S.sh.msg='Tak dapat dikembalikan.';draw();sheet()};
const backupTab=h=>{let t='';try{t=localStorage.getItem('backup-tarikh')||''}catch{}const has=Object.keys(all('kids')).length,msg=`<p class="msg" role="status">${esc(h.msg||'')}</p>`;
 if(h.bak)return `<h3>Pulihkan backup ini?</h3><p style="margin-top:8px">Backup ${esc(tgl(h.bak.at)||'tanpa tarikh')}: ${esc(nm(h.bak.data.kids))}.</p>${has?`<p style="margin-top:8px">Semua rekod sekarang (${esc(nm(all('kids')))}) akan diganti.</p>`:''}<button class="toy vio wide" style="margin-top:16px" data-a="pulih">Ya, pulihkan</button><button class="toy wide" style="--c:var(--soft);margin-top:14px" data-a="batal">Batal</button>`;
 return msg+(lama?'<button class="toy wide" style="--c:var(--soft);margin-bottom:20px" data-a="undo">Kembalikan rekod sebelum ini</button>':'')+(has?`<section class="bk"><h3>Backup penuh</h3><p class="key">Semua anak, gambar, bintang, rutin dan markah. Backup terakhir: ${esc(tgl(t)||'belum pernah')}.</p><button class="toy vio wide" data-a="bak">Simpan backup</button></section>`:'')+`<section class="bk"><h3>Pulihkan</h3><p class="key">Pilih fail backup yang pernah disimpan.</p><label class="toy pick wide">Pilih fail backup<input type="file" id="f-bak"></label></section>`+(has?`<section class="bk"><h3>CSV untuk Excel</h3><p class="key">Untuk dibaca atau dicetak. CSV tak boleh digunakan untuk pulihkan app.</p><div class="dua"><button class="toy" data-a="csv" data-id="rutin">Rutin</button><button class="toy" data-a="csv" data-id="markah">Markah</button></div></section><p class="key">Fail ini ada nama dan gambar anak. Simpan di tempat peribadi sahaja.</p>`:'')};
const examForm=m=>{const X=exams(S.kid),E=X.find(x=>x.month==m),T=E?.marks||X[0]?.marks?.map(q=>({n:q.n,m:null}))||SUB.map(n=>({n,m:null}));return{v:'exam',had:!!E,f:{month:m,marks:T.map(q=>({n:q.n,m:q.m??''}))}}};
const CV={kid:'kids',task:'tasks',rew:'rewards',goal:'goals'},TAB={goals:'rewards'},uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
inner.addEventListener('submit',e=>{e.preventDefault();const h=S.sh,err=m=>inner.querySelector('.err').textContent=m;
 if(h.v=='gate'){if(+$('f-ans').value!=h.a*h.b||!$('f-ans').value){$('f-ans').value='';return err('Belum betul. Cuba lagi.')}return ['kids','tasks','rewards','solat','backup'].includes(h.n)?open({v:'menu',t:h.n}):h.n=='goal'?open({v:'goal',f:{kind:h.g||'star'}}):h.n=='exam'?(sekOf(all('kids')[S.kid])=='rendah'?open(examForm(h.g||dayKey.slice(0,7))):open({v:'periksa'})):open({v:h.n,id:h.g})}
 if(h.v=='exam'){const f=grab(),M=[],seen=new Set();for(const q of f.marks){const n=q.n.trim(),m=String(q.m).trim();if(!n&&m==='')continue;if(!n)return err('Ada markah tanpa nama subjek.');if(seen.has(n.toLowerCase()))return err(`Subjek ${n} ada dua kali.`);seen.add(n.toLowerCase());const v=m===''?null:+m;if(v!=null&&!(v>=0&&v<=100))return err(`Markah ${n} mesti antara 0 hingga 100.`);M.push({n,m:v})}
  if(!M.some(q=>q.m!=null))return err('Isi sekurang-kurangnya satu markah.');const id=S.kid+'_'+f.month,o=all('exams')[id];put('exams',id,{...o,kid:S.kid,month:f.month,marks:M});beep(523,784);return open({v:'periksa'})}
 const f=grab(),name=(f.name||'').trim();if(!name)return err('Isi nama dahulu.');
 const c=CV[h.v],id=h.id||uid(),old=all(c)[id],order=old?.order??1+Math.max(0,...list(c).map(x=>x.order||0));
 if(h.v=='kid'){const a=f.age===''||f.age==null?null:+f.age;if(a!=null&&!(a>=1&&a<=18))return err('Umur mesti antara 1 hingga 18.');
  const first=!list('kids').length;if(first){if(!list('tasks').length)START.tasks.forEach(([i,t])=>put('tasks',i,t));if(!list('rewards').length)START.rewards.forEach(([i,t])=>put('rewards',i,t))}
  if(!h.id)S.kid=id;const ph=snap(),v={...old,name,age:a,av:f.av||'kucing',order,sek:f.sek??inner.querySelector('[name=sek]:checked')?.value??sekOf({age:a})};if(isPh(ph))v.photo=ph;else delete v.photo;pic=null;put(c,id,v);if(first)return close()}
 if(h.v=='task')put(c,id,{name,ses:f.ses||'pagi',ic:f.ic||'bintang',kids:f.kids||[],order,...(f.hh!=null?{hh:f.hh}:{})});
 if(h.v=='rew')put(c,id,{name,ic:f.ic||'hadiah',order});
 if(h.v=='goal'){if(f.kind=='exam'){const a=+f.avg;if(!(a>=1&&a<=100))return err('Purata mesti antara 1 hingga 100.');put(c,id,{name,ic:f.ic||'piala',kind:'exam',avg:a,order});return open({v:'menu',t:'rewards'})}const n=Math.round(+f.cost);if(!(n>=10&&n<=100000))return err('Bintang mesti antara 10 hingga 100000.');put(c,id,{name,ic:f.ic||'roda',kind:'star',cost:n,order})}
 open({v:'menu',t:TAB[c]||c})});

/* ---- permainan ---- */
const gi=$('game').firstElementChild;let gt=[],score=0;
const stop=()=>{gt.forEach(clearInterval);gt=[]};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const endGame=()=>{if($('sky').querySelector('.rw'))return;stop();$('skip').hidden=true;$('gb').style.visibility='hidden';$('sc').textContent=score+' bintang';$('sky').innerHTML=`<div class="mid"><h2>${score?`Dapat ${score} bintang!`:'Peti dah terbuka!'}</h2><p>Sekarang pilih satu hadiah.</p><div class="rw">${list('rewards').map(r=>rwTile(r,1)).join('')}</div></div>`;beep(523,659,784,1047);$('sky').querySelector('button')?.focus()};
const GAMES={bintang:['Tangkap bintang','bintang'],padan:['Padan gambar','kad'],kira:['Kira buah','epal'],hijaiyah:['Susun hijaiyah','']};
const play=()=>{['epal','oren','pisang','strawberi','bintang'].forEach(n=>new Image().src=`art/${n}.webp`);stop();score=0;S.sh={v:'game'};gi.innerHTML=`<div class="top"><h2 id="sc">Pilih game</h2><button class="toy" id="skip" data-a="skip">Langkau</button><button class="toy" data-a="gclose">Tutup</button></div><div id="gb" style="visibility:hidden"><i id="bar"></i></div><div id="sky"><div class="mid"><div class="gm">${Object.entries(GAMES).map(([g,[n,a]])=>`<button class="toy" data-a="game" data-id="${g}">${a?art(a):'<b lang="ar" class="ar">ا ب ت</b>'}${n}</button>`).join('')}</div></div></div>`;
 if(!$('game').open)$('game').showModal();document.fonts?.load('700 40px "Noto Naskh Arabic"','ا').catch(()=>{})};
// Tahap ikut umur: 0 = 4 tahun ke bawah, 1 = 5-7 tahun, 2 = 8 tahun ke atas
const tahap=()=>{const a=all('kids')[S.kid]?.age;return a==null?1:a<=4?0:a<=7?1:2};
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a},rnd=(a,b)=>a+Math.random()*(b-a+1)|0;
const prog=p=>{$('gb').style.visibility='';$('bar').style.transform=`scaleX(${p})`},later=(f,t)=>{const s=$('sky').firstElementChild;setTimeout(()=>{if(s?.isConnected)f()},t)};
const shake=b=>{b.classList.remove('no');void b.offsetWidth;b.classList.add('no');beep(220)};
const RUN={
bintang(){const T=12000,t0=performance.now();$('sc').textContent='0 bintang';$('sky').innerHTML='';
 const add=()=>{const b=document.createElement('button');b.setAttribute('aria-label','Bintang');b.dataset.star=1;b.style.left=Math.random()*(Math.max(80,$('sky').clientWidth)-82)+'px';if(calm){b.style.top=Math.random()*(Math.max(80,$('sky').clientHeight)-82)+'px';setTimeout(()=>b.remove(),2500)}b.innerHTML=art('bintang');b.addEventListener('animationend',()=>b.remove());$('sky').append(b)};
 add();gt=[setInterval(add,420),setInterval(()=>{const p=1-(performance.now()-t0)/T;prog(Math.max(0,p));if(p<=0)endGame()},100)]},
padan(){const N=[3,6,8][tahap()],P=mix([...AV,...RI,...IC,'epal','oren','pisang','strawberi','roda']).filter((x,i,a)=>a.indexOf(x)==i).slice(0,N),C=mix([...P,...P]);let a=null,lock=0,done=0,miss=0;$('sc').textContent='Cari pasangan';prog(0);
 $('sky').innerHTML=`<div class="mid"><div class="cards" style="--n:${N==8?4:3}">${C.map((c,i)=>`<button class="toy" data-i="${i}" aria-label="Kad ${i+1}, tertutup">${art(c)}<i>?</i></button>`).join('')}</div></div>`;
 const show=(b,y)=>{b.classList.toggle('open',y);b.setAttribute('aria-label',`Kad ${+b.dataset.i+1}, ${y?C[b.dataset.i]:'tertutup'}`)};
 $('sky').querySelector('.cards').onclick=e=>{const b=e.target.closest('button');if(!b||lock||b.classList.contains('open'))return;show(b,true);beep(560);if(!a){a=b;return}const o=a;a=null;
  if(C[o.dataset.i]==C[b.dataset.i]){o.classList.add('ok');b.classList.add('ok');prog(++done/N);beep(659,988);if(done==N){score=Math.max(10,30-2*Math.max(0,miss-N));lock=1;later(endGame,800)}}
  else{miss++;lock=1;later(()=>{show(o,false);show(b,false);lock=0},850)}}},
kira(){const L=tahap(),R=5;let i=0,miss=0;const F=mix(['epal','oren','strawberi','pisang']);
 const ask=()=>{const a=L?L>1?rnd(3,9):rnd(3,10):rnd(1,5),b=L>1?rnd(2,8):0,n=a+b,f=F[i%4],O=new Set([n]);while(O.size<3){const x=n+rnd(-3,3);if(x>0)O.add(x)}$('sc').textContent=`Soalan ${i+1} / ${R}`;prog(i/R);
  const pile=(q,x)=>`<div class="buah">${art(x).repeat(q)}</div>`;$('sky').innerHTML=`<div class="mid"><h2>${b?'Berapa semuanya?':'Ada berapa?'}</h2><div class="kira">${pile(a,f)}${b?`<b>+</b>${pile(b,F[(i+1)%4])}`:''}</div><div class="ans">${mix([...O]).map(x=>`<button class="toy" data-x="${x}">${x}</button>`).join('')}</div></div>`;
  $('sky').querySelector('.ans').onclick=e=>{const q=e.target.closest('button');if(!q||q.disabled)return;if(+q.dataset.x!=n){miss++;q.disabled=true;return shake(q)}q.classList.add('ok');e.currentTarget.onclick=null;beep(659,880);prog(++i/R);later(()=>{if(i<R)ask();else{score=Math.max(10,30-3*miss);endGame()}},750)}};ask()},
hijaiyah(){const H='ا Alif,ب Ba,ت Ta,ث Tsa,ج Jim,ح Ha,خ Kho,د Dal,ذ Dzal,ر Ra,ز Zai,س Sin,ش Syin,ص Shod,ض Dhod,ط Tho,ظ Zho,ع Ain,غ Ghain,ف Fa,ق Qaf,ك Kaf,ل Lam,م Mim,ن Nun,و Wau,ه Ha,ي Ya'.split(',').map(x=>x.split(' ')),N=[3,4,6][tahap()],R=3;let q=0,miss=0;
 const ask=()=>{const s=q?rnd(0,28-N):0,A=H.slice(s,s+N);let i=0;$('sc').textContent=`Pusingan ${q+1} / ${R}`;prog(q/R);
  $('sky').innerHTML=`<div class="mid"><h2>Susun ikut turutan</h2><p>Mula dengan ${A[0][1]}, dari kanan ke kiri</p><div class="slot" dir="rtl">${A.map(()=>'<span></span>').join('')}</div><div class="huruf">${mix(A).map(x=>`<button class="toy ar" lang="ar" data-h="${x[0]}" aria-label="${x[1]}">${x[0]}</button>`).join('')}</div></div>`;
  $('sky').querySelector('.huruf').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.h!=A[i][0]){miss++;return shake(b)}b.disabled=true;const z=$('sky').querySelectorAll('.slot span')[i];z.innerHTML=`<b class="ar" lang="ar">${A[i][0]}</b><small dir="ltr">${A[i][1]}</small>`;z.className='ok';i++;beep(520+i*70);if(i==N){prog(++q/R);beep(659,880,1047);later(()=>{if(q<R)ask();else{score=Math.max(10,30-3*miss);endGame()}},1100)}}};ask()}};
const hit=b=>{if(b.classList.contains('hit'))return;b.style.top=b.offsetTop+'px';b.classList.add('hit');setTimeout(()=>b.remove(),260);score++;$('sc').textContent=score+' bintang';beep(700+score%8*60)};
gi.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-star]');if(b)hit(b)});
const gclose=()=>{stop();S.sh=null;$('game').close();gi.innerHTML='';draw();celebrate()};
$('game').addEventListener('cancel',e=>{e.preventDefault();gclose()});

/* ---- menu kiri ---- */
const dr=$('drawer'),shut=()=>dr.open&&dr.close();
const drawer=()=>{const k=all('kids')[S.kid];if(!k)return;dr.firstElementChild.innerHTML=`<div class="top">${face(k)}<h2>${esc(k.name)}</h2><button class="toy" data-a="shut">Tutup</button></div><nav aria-label="Menu utama">${[['home','','Rutin hari ini','katil'],['map','','Peta level','pulau-'+biome(lvOf({id:S.kid,...k}))],['lihat','api7','Hari berturut-turut','api'],['lihat','besar','Hadiah besar','roda'],['lihat','periksa','Peperiksaan','periksa'],['lihat','bintang','Bintang minggu ini','bintang'],['lihat','topi','Koleksi topi','topi-parti'],...(self.claude?[]:[['lihat','waktu','Waktu solat','solat']]),0,['gate','kids','Anak dan gambar',avOf(k)],['gate','tasks','Ubah rutin','pensil'],['gate','rewards','Ubah hadiah','hadiah'],...(self.claude?[]:[['gate','solat','Kawasan solat','solat'],['gate','backup','Backup dan CSV','simpan']])].map(x=>x?`<button class="toy" data-a="${x[0]}" data-id="${x[1]}" ${x[0]=='gate'?`data-n="${x[1]}"`:''}>${art(x[3])}${x[2]}</button>`:`<h3>${art('kunci')}Untuk ibu bapa</h3>`).join('')}</nav>`;dr.showModal()};
dr.addEventListener('click',e=>{if(e.target==dr)shut()});

/* ---- klik ---- */
const ACT={
 sel:b=>{S.kid=b.dataset.id;draw()},ses:b=>{S.ses=b.dataset.id;draw()},
 mark:b=>{const h0=harian(S.kid),was=stat(S.kid,S.ses).full,i=b.dataset.id,v=+b.dataset.v,k={id:S.kid,...all('kids')[S.kid]},x0=xpOf(k),l0=lvOf(k),had=dayOf(S.kid).m?.[i]===1;saveDay(S.kid,d=>{if(d.m[i]===v)delete d.m[i];else d.m[i]=v});const now=stat(S.kid,S.ses);const h1=harian(S.kid),buka1=h1.ok&&!h0.ok&&!h1.won&&list('rewards').length;if(buka1)toast('Peti hadiah dah terbuka!');if((now.full&&!was)||buka1)beep(523,659,784,1047);else if(now.m[i]===1)beep(523,784);else beep(300);
  const got=now.m[i]===1;if(got!=had){const r=got?streak(S.kid):0,win=r>0&&r%7==0&&k.s7!=dayKey;if(win)stk=r;addXp(S.kid,x0,l0,win?110:got?10:-10,win&&{s7:dayKey});if(got)plus('+10')}setTimeout(celebrate,1500)},
 menu:drawer,shut,home:()=>scrollTo({top:0,behavior:calm?'auto':'smooth'}),lihat:b=>open({v:b.dataset.id}),
 map:()=>open({v:'map'}),
 hat:b=>{put('kids',S.kid,{...all('kids')[S.kid],hat:b.dataset.id});beep(620,880)},wear:b=>{put('kids',S.kid,{...all('kids')[S.kid],hat:b.dataset.id});close();beep(620,880)},
 nophoto:()=>{grab();delete S.sh.f.photo;sheet()},
 tukar:b=>{S.kid=b.dataset.id;draw();open({v:'swap'})},play,skip:()=>{score=0;endGame()},gclose,game:b=>{RUN[b.dataset.id]?.();$('sky').querySelector('button')?.focus()},
 pick:b=>{const r=all('rewards')[b.dataset.id];if(!r)return;const g=$('game').open,H=harian(S.kid);if(!S.sh||(g?!H.ok||H.won:!H.won))return g?gclose():close();const k={id:S.kid,...all('kids')[S.kid]},x0=xpOf(k),l0=lvOf(k),s='hari';saveDay(S.kid,d=>{d.won={[s]:{name:r.name,ic:r.ic}};if(g)d.star[s]=score});if(g&&score)addXp(S.kid,x0,l0,Math.min(score,30));g?gclose():close();beep(659,880);toast('Hadiah dipilih: '+r.name)},
 gate:b=>open({v:'gate',n:b.dataset.n||'menu',g:b.dataset.g,a:6+Math.random()*4|0,b:3+Math.random()*7|0}),
 close,back:()=>S.sh.v=='exam'?open({v:'periksa'}):open({v:'menu',t:TAB[CV[S.sh.v]]||CV[S.sh.v]}),tab:b=>{S.sh.t=b.dataset.id;sheet();$('sheet').scrollTop=0},
 kid:b=>edit('kid',b),task:b=>edit('task',b),rew:b=>edit('rew',b),
 up:b=>{const t=all('tasks')[b.dataset.id],T=list('tasks').filter(x=>x.ses==t.ses),i=T.findIndex(x=>x.id==b.dataset.id);if(i<1)return;const p=T[i-1],m=strip(T[i]),n=strip(p);[m.order,n.order]=[n.order,m.order];if(m.order==n.order)n.order+=.5;put('tasks',T[i].id,m);put('tasks',p.id,n)},
 del:()=>{const h=S.sh;if(!h.sure){grab();h.sure=1;return sheet()}const c=CV[h.v];if(c=='kids')exams(h.id).forEach(x=>put('exams',x.id,null));if(c=='kids')Object.entries(all('days')).forEach(([i,d])=>{if(d.kid!=h.id)return;if(mode=='local')delete raw.days[i];else put('days',i,null)});put(c,h.id,null);list('kids').length?open({v:'menu',t:TAB[c]||c}):close()},
 goal:b=>edit('goal',b),bak:saveBak,csv:b=>saveCsv(b.dataset.id),pulih:doBak,batal:()=>{S.sh.bak=null;S.sh.msg='';sheet()},undo:undoBak,mula:()=>open({v:'menu',t:'backup'}),
 mkadd:()=>{grab();S.sh.f.marks.push({n:'',m:''});sheet();$('f-n'+(S.sh.f.marks.length-1))?.focus()},mkdel:b=>{grab();S.sh.f.marks.splice(+b.dataset.id,1);sheet()},
 exdel:()=>{grab();if(!S.sh.sure){S.sh.sure=1;return sheet()}put('exams',S.kid+'_'+S.sh.f.month,null);open({v:'periksa'})},
 tebus:()=>{const id=S.kid,k=all('kids')[id],g=all('goals')[S.sh.id];if(!k||!g)return close();const ex=jenis(g)=='exam',L=ex&&layak(id,g);if(ex?!L:bank({id,...k})<g.cost)return close();if(ex)put('exams',L.id,{...strip(L),won:{name:g.name,ic:g.ic,date:dayKey}});put('kids',id,{...k,...(ex?{}:{spent:(k.spent||0)+g.cost}),got:[...(k.got||[]),{name:g.name,ic:g.ic,date:dayKey}].slice(-30)});open({v:'dapat',g:{name:g.name,ic:g.ic}});beep(523,659,784,1047,1319)}};
const edit=(v,b)=>{const id=b.dataset.id,o=id?all(CV[v])[id]:null;open({v,id,f:o?{...o}:{ses:b.dataset.s||'pagi',kids:[]}})};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.star&&e.detail===0)return hit(b);if(dr.contains(b))shut();ACT[b.dataset.a]?.(b)});
let lastW='';setInterval(()=>{if(!ready())return;const W=waktu(),n=W?nextSolat(W):'';if(key()!=dayKey||n!=lastW){lastW=n;if(!$('game').open&&!dr.open)draw()}},30000);addEventListener('online',()=>{wFail=0;if(ready())draw()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()});
const boot=d=>{if(d&&'ses'in d){S={...S,...d};if(S.sh?.crop)delete S.sh.crop;if(S.sh?.v=='game')S.sh=null;else if(S.sh){const w=setInterval(()=>{if(ready()){clearInterval(w);if(S.sh)sheet()}},100)}}connect();loadWorld()};
hot?.ready?hot.ready(boot):boot(hot?.data);
// PWA: hanya di luar Claude
if(!self.claude&&'serviceWorker' in navigator&&location.protocol!='file:'){const had=navigator.serviceWorker.controller;let re=0;
 const fresh=()=>{if(S.sh||dr.open)return setTimeout(fresh,2000);if(!re++)location.reload()};
 if(had)navigator.serviceWorker.addEventListener('controllerchange',fresh);
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(g=>{if(had)g.update().catch(()=>{});document.addEventListener('visibilitychange',()=>{if(!document.hidden)g.update().catch(()=>{})})}).catch(()=>{});navigator.storage?.persist?.().catch(()=>{})}
}

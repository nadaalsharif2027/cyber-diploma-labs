/* متابعة أنشطة المتدربات: ينضم المتدربة لجلسة المدربة برمز، ويُرسل كل نشاط تنجزه مع نقاطه */
(function(){
const CFG=window.TRACK_CFG||{};if(!CFG.url||!CFG.key)return;
const KEY='trk1',TTL=2*3600e3,$=s=>document.querySelector(s);
/* الحالة مشتركة بين كل التبويبات المفتوحة: تُقرأ من التخزين في كل مرة، فلا يبقى تبويب قديم على جلسة منتهية */
const load=()=>{let s=null;try{s=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}return s&&Date.now()-s.ts<=TTL?s:null};
let st=load();
const save=()=>{try{if(st)localStorage.setItem(KEY,JSON.stringify(st));else{const o=load();if(!o||!st0||o.code===st0)localStorage.removeItem(KEY)}}catch(e){}};
let st0=st&&st.code;const sync=()=>{st=load();st0=st&&st.code;drawChip()};
const rpc=(fn,body)=>fetch(CFG.url.replace(/\/+$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:Object.assign({'Content-Type':'application/json',apikey:CFG.key},/^eyJ/.test(CFG.key)?{Authorization:'Bearer '+CFG.key}:{}),body:JSON.stringify(body)}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const css=document.createElement('style');css.textContent=`
.trk-dock{position:fixed;bottom:16px;inset-inline-start:16px;z-index:60;display:flex;gap:8px;align-items:center;flex-wrap:wrap;max-width:calc(100% - 140px)}
.trk-chip{display:flex;align-items:center;gap:8px;padding:10px 16px;border-radius:999px;border:0;background:#fff;color:#142f50;font:700 14px/1.2 inherit;box-shadow:0 6px 20px rgba(20,38,60,.18);cursor:pointer;font-family:inherit}
.trk-chip.on{background:#1c416e;color:#fff}.trk-chip .pt{background:rgba(255,255,255,.22);padding:2px 8px;border-radius:999px}
.trk-bg{position:fixed;inset:0;z-index:70;background:rgba(15,26,40,.55);display:flex;align-items:center;justify-content:center;padding:16px}
.trk-box{background:#fff;color:#142f50;border-radius:18px;padding:22px;width:min(380px,100%);box-shadow:0 20px 60px rgba(0,0,0,.3);font-family:inherit}
.trk-box h3{margin:0 0 6px;font-size:20px}.trk-box p{margin:0 0 14px;color:#555;font-size:14px;line-height:1.7}
.trk-box label{display:block;font-weight:700;font-size:14px;margin:10px 0 4px}
.trk-box input{width:100%;box-sizing:border-box;padding:11px 12px;border:2px solid #d6e1ee;border-radius:12px;font:inherit;font-size:16px}
.trk-box input:focus{outline:none;border-color:#4e8ad3}.trk-box input.code{letter-spacing:4px;text-transform:uppercase;direction:ltr;text-align:center;font-weight:800}
.trk-row{display:flex;gap:8px;margin-top:16px}.trk-row button{flex:1;padding:11px;border-radius:12px;border:0;font:inherit;font-weight:800;cursor:pointer}
.trk-go{background:#4e8ad3;color:#fff}.trk-no{background:#ecf1f8;color:#142f50}.trk-err{color:#c12d35;font-size:14px;min-height:1.4em;margin-top:8px}
.trk-toast{position:fixed;bottom:76px;inset-inline-start:16px;z-index:61;background:#142f50;color:#fff;padding:8px 14px;border-radius:12px;font-weight:700;font-size:14px;opacity:0;transform:translateY(8px);transition:.3s;pointer-events:none}
.trk-toast.show{opacity:1;transform:none}
.trk-chip.trk-nudge{animation:trkn .4s 3}@keyframes trkn{50%{transform:scale(1.08)}}
@media (prefers-reduced-motion:reduce){.trk-chip.trk-nudge{animation:none;outline:3px solid #c12d35}}
@media print{.trk-dock,.trk-toast{display:none}}
.trk-me{display:flex;align-items:center;gap:6px;padding:10px 14px;border-radius:999px;border:0;background:#142f50;color:#fff;font:700 14px/1.2 inherit;font-family:inherit;box-shadow:0 6px 20px rgba(20,38,60,.18);cursor:pointer}
.trk-chip:focus-visible,.trk-me:focus-visible,.trk-pan button:focus-visible{outline:3px solid #a3c2e8;outline-offset:2px}
.trk-pan{background:#fff;color:#142f50;border-radius:20px;width:min(760px,100%);max-height:90vh;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.3);font-family:inherit;line-height:1.7}
.trk-pan header{position:sticky;top:0;background:#fff;padding:16px 20px 10px;border-bottom:1px solid #e4ecf5;display:flex;gap:10px;align-items:center;flex-wrap:wrap;z-index:1}
.trk-pan header h3{margin:0;font-size:20px;flex:1;min-width:180px;color:#142f50}.trk-pan h4,.trk-pan p,.trk-pan .t{color:#142f50}.trk-pan .w,.trk-pan small,.trk-note{color:#666}.trk-s{background:#fff}
.trk-pan .x{background:#ecf1f8;border:0;border-radius:10px;padding:6px 12px;font:inherit;font-weight:800;cursor:pointer;color:#142f50}
.trk-sw{display:flex;gap:6px}.trk-sw button{border:2px solid #dee8f5;background:#fff;color:#142f50;border-radius:999px;padding:4px 12px;font:inherit;font-size:13px;font-weight:800;cursor:pointer}.trk-sw button[aria-pressed=true]{background:#142f50;border-color:#142f50;color:#fff}
.trk-in{padding:16px 20px 22px}
.trk-hd{display:grid;grid-template-columns:auto 1fr;gap:16px;align-items:center}
.trk-ring{--v:0;width:112px;height:112px;border-radius:50%;background:conic-gradient(var(--c,#1c416e) calc(var(--v)*1%),#ebf0f6 0);display:grid;place-items:center}
.trk-ring div{width:86px;height:86px;border-radius:50%;background:#fff;display:grid;place-items:center;text-align:center;line-height:1.1}.trk-ring b{font-size:24px}.trk-ring span{font-size:11px;color:#666}
.trk-hd p{margin:0;font-size:15px}
.trk-k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:14px 0}.trk-k div{background:#f6f5fc;border-radius:12px;padding:8px;text-align:center}.trk-k b{display:block;font-size:20px;color:#4e8ad3}.trk-k span{font-size:12px;color:#555}
.trk-s{border:1px solid #e4ecf5;border-inline-start:6px solid #4e8ad3;border-radius:14px;padding:12px 14px;margin-top:12px}
.trk-s h4{margin:0 0 6px;font-size:17px}.trk-s .w{margin:0 0 8px;color:#666;font-size:13px}
.trk-s.trk-sg{border-inline-start-color:#1c416e}.trk-s.trk-sr{border-inline-start-color:#2e6dba}.trk-s.trk-sn{border-inline-start-color:#2d69b3}
.trk-it{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:7px 0;border-top:1px dashed #e8eff7}.trk-it:first-of-type{border-top:0}
.trk-it .t{font-weight:700}.trk-it small{display:block;color:#666;font-weight:400;font-size:12.5px}
.trk-it button,.trk-btn{flex:none;background:#4e8ad3;color:#fff;border:0;border-radius:10px;padding:7px 12px;font:inherit;font-size:13px;font-weight:800;cursor:pointer;text-decoration:none;display:inline-block}
.trk-bar{height:9px;border-radius:6px;background:#ebf0f6;overflow:hidden;margin-top:4px}.trk-bar i{display:block;height:100%;border-radius:6px;background:#4e8ad3}
.trk-tags{display:flex;flex-wrap:wrap;gap:6px}.trk-tags span{background:#e6edf5;color:#153154;border-radius:999px;padding:3px 10px;font-size:13.5px;font-weight:700}
.trk-up{color:#1c416e;font-weight:800}
.trk-note{color:#777;font-size:12.5px;margin-top:14px}
@media (max-width:700px){.trk-dock{flex-direction:column;align-items:flex-start;bottom:12px}}
@media (max-width:560px){.trk-hd{grid-template-columns:1fr;justify-items:center;text-align:center}.trk-k{grid-template-columns:repeat(2,minmax(0,1fr))}.trk-it{flex-wrap:wrap}.trk-dock{max-width:calc(100% - 32px)}}`;
document.head.appendChild(css);

const dock=document.createElement('div');dock.className='trk-dock';document.body.appendChild(dock);
const chip=document.createElement('button');chip.type='button';chip.className='trk-chip';dock.appendChild(chip);
const me=document.createElement('button');me.type='button';me.className='trk-me';me.innerHTML='<span aria-hidden="true">📈</span> تقدّمي';dock.appendChild(me);
const tst=document.createElement('div');tst.className='trk-toast';tst.setAttribute('role','status');document.body.appendChild(tst);
const toast=t=>{tst.textContent=t;tst.classList.add('show');clearTimeout(tst._t);tst._t=setTimeout(()=>tst.classList.remove('show'),3200)};
const total=()=>st?Object.values(st.sent||{}).reduce((a,b)=>a+b,0):0;
function drawChip(){if(st){chip.classList.add('on');chip.innerHTML=`<span aria-hidden="true">📡</span> ${esc(st.name)} <span class="pt">⭐ ${total()}</span>`;chip.setAttribute('aria-label','متصلة بجلسة '+st.code+'، نقاطك '+total())}
 else{chip.classList.remove('on');chip.innerHTML='<span aria-hidden="true">📡</span> انضمي لجلسة المدربة';chip.removeAttribute('aria-label')}}

function modal(pre){sync();const bg=document.createElement('div');bg.className='trk-bg';
 if(st&&(!pre||pre===st.code)){bg.innerHTML=`<div class="trk-box" role="dialog" aria-modal="true" aria-labelledby="trkh"><h3 id="trkh">أنتِ في جلسة ${esc(st.trainer||'')}</h3><p>الاسم: <b>${esc(st.name)}</b><br>رمز الجلسة: <b dir="ltr">${esc(st.code)}</b><br>نقاطك حتى الآن: <b>${total()}</b></p><div class="trk-row"><button class="trk-no" data-x>إغلاق</button><button class="trk-go" style="background:#c12d35" data-out>الخروج من الجلسة</button></div></div>`;
  document.body.appendChild(bg);bg.querySelector('[data-x]').onclick=()=>bg.remove();bg.querySelector('[data-out]').onclick=()=>{st0=st&&st.code;st=null;save();drawChip();bg.remove()};bg.onclick=e=>{if(e.target===bg)bg.remove()};return}
 let nm='';try{nm=localStorage.getItem('trk-name')||''}catch(e){}
 bg.innerHTML=`<div class="trk-box" role="dialog" aria-modal="true" aria-labelledby="trkh"><h3 id="trkh">📡 الانضمام لجلسة المدربة</h3><p>اكتبي اسمك والرمز الذي على السبورة؛ ستصل أنشطتك المنجزة للمدربة. تُحذف البيانات بعد ساعتين.</p>
  <label for="trkn">اسمك</label><input id="trkn" maxlength="30" autocomplete="given-name" value="${esc(nm)}">
  <label for="trkc">رمز الجلسة</label><input id="trkc" class="code" maxlength="5" autocomplete="off" value="${esc(pre||'')}">
  <div class="trk-err" id="trke" role="alert"></div><div class="trk-row"><button class="trk-no" data-x>ليس الآن</button><button class="trk-go" data-go>انضمام</button></div></div>`;
 document.body.appendChild(bg);const n=bg.querySelector('#trkn'),c=bg.querySelector('#trkc'),er=bg.querySelector('#trke'),go=bg.querySelector('[data-go]');
 (nm?c:n).focus();bg.querySelector('[data-x]').onclick=()=>bg.remove();bg.onclick=e=>{if(e.target===bg)bg.remove()};
 const join=()=>{const name=n.value.trim(),code=c.value.trim().toUpperCase();if(!name){er.textContent='اكتبي اسمك أولًا.';n.focus();return}if(code.length!==5){er.textContent='الرمز 5 خانات.';c.focus();return}
  go.disabled=true;er.textContent='جارٍ التحقق…';rpc('trk_join',{p_code:code}).then(tr=>{if(!tr){er.textContent='الرمز غير صحيح أو انتهت الجلسة.';go.disabled=false;return}
   st0=code;st={code,name,trainer:tr,sid:Math.random().toString(36).slice(2,12)+Date.now().toString(36),ts:Date.now(),sent:{},pend:[]};try{localStorage.setItem('trk-name',name)}catch(e){}save();drawChip();bg.remove();toast('تم الانضمام لجلسة '+tr+' ✓')})
  .catch(()=>{er.textContent='تعذّر الاتصال، تأكدي من الإنترنت.';go.disabled=false})};
 go.onclick=join;[n,c].forEach(x=>x.onkeydown=e=>{if(e.key==='Enter')join()})}

/* ===== تقدّمي: تحليل شخصي للمتدربة من نتائجها المحفوظة على جهازها ===== */
const HK='trk-hist-v1',LK='trk-labs-v1';
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const labInfo=()=>{const X=window.__LAB;return X&&X.missions?{key:X.key,t:X.title,ms:X.missions,go:X.open}:null};
const LI=labInfo();
if(LI){const L=rd(LK)||{};L[LI.key]={t:LI.t,u:location.pathname.split('/').pop()||'index.html',ms:LI.ms.map(m=>({id:m.id,t:m.title,s:m.stages.map(x=>x.n)}))};wr(LK,L)}
function record(b){if(!LI)return;const h=b.querySelector('h3'),title=h?h.textContent.replace(/✓\s*تم|✓/g,'').trim():'نشاط';
 const mid=decodeURIComponent(location.hash.slice(1))||'',on=$('#steps button.on'),si=on?+on.dataset.i:0,m=LI.ms.find(x=>x.id===mid);if(!m)return;
 const pts=Math.max(4,10-2*(b._err||0)),H=rd(HK)||{},k=[LI.key,mid,si,title].join('|'),o=H[k];
 H[k]=o?Object.assign(o,{l:pts,n:o.n+1,at:Date.now()}):{lab:LI.key,mid,si,t:title,f:pts,l:pts,n:1,at:Date.now()};
 const ks=Object.keys(H);if(ks.length>2500)ks.sort((a,c)=>H[a].at-H[c].at).slice(0,ks.length-2500).forEach(x=>delete H[x]);wr(HK,H)}
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,P=x=>Math.round(x)+'%';
function labStat(key){const L=rd(LK)||{},meta=L[key];if(!meta)return null;const sd=(rd(key)||{}).done||{};
 const H=Object.values(rd(HK)||{}).filter(h=>h.lab===key);
 const ms=meta.ms.map(m=>({id:m.id,t:m.t,s:m.s,d:(sd[m.id]||[]).filter(i=>i<m.s.length).length}));
 const tot=ms.reduce((a,m)=>a+m.s.length,0),dn=ms.reduce((a,m)=>a+m.d,0);
 return {key,meta,ms,H,tot,dn,acc:H.length?mean(H.map(h=>h.f))*10:null,clean:H.length?H.filter(h=>h.f>=10).length/H.length*100:null}}
function goTo(mid,si){const close=()=>{const p=document.querySelector('.trk-bg.me');if(p)p.remove()};close();
 try{if(LI&&LI.go)LI.go(mid);else location.hash=mid}catch(e){location.hash=mid}
 setTimeout(()=>{const b=$('#steps button[data-i="'+si+'"]');if(b&&!b.disabled)b.click();const s=$('#stage');if(s)s.scrollIntoView({behavior:'smooth',block:'start'})},80)}
function lvlTxt(acc,pr){if(acc===null)return 'ابدئي أول نشاط، وسيظهر هنا تحليل لنقاط قوتك وما تحتاجين مراجعته.';
 const a=acc>=90?'دقتك ممتازة':acc>=75?'دقتك جيدة جدًا':acc>=60?'دقتك جيدة، وهناك نقاط تستحق المراجعة':'تحتاجين مراجعة بعض النقاط قبل المتابعة';
 const b=pr>=100?'وأكملتِ المختبر كله، ما شاء الله!':pr>=60?'وقطعتِ أكثر من نصف المختبر.':pr>0?'وأنتِ في بداية الطريق، استمري.':'';return a+'، '+b}
function viewLab(S){const st=Object.create(null);S.H.forEach(h=>{const k=h.mid+'|'+h.si;(st[k]=st[k]||{mid:h.mid,si:h.si,v:[]}).v.push(h.f)});
 const mT=id=>(S.ms.find(m=>m.id===id)||{}).t||'',sT=(id,i)=>((S.ms.find(m=>m.id===id)||{s:[]}).s[i])||'';
 const strong=Object.values(st).filter(x=>mean(x.v)>=9).sort((a,b)=>mean(b.v)-mean(a.v)||b.v.length-a.v.length).slice(0,8);
 const rev=S.H.filter(h=>h.f<=6).sort((a,b)=>a.f-b.f||b.at-a.at).slice(0,8);
 let nx=null;for(const m of S.ms){if(m.d<m.s.length){nx={id:m.id,t:m.t,i:m.d,n:m.s[m.d]};break}}
 const pr=S.tot?S.dn/S.tot*100:0,c=S.acc===null?'#4e8ad3':S.acc>=85?'#1c416e':S.acc>=65?'#2d69b3':'#2e6dba';
 return `<div class="trk-hd"><div class="trk-ring" style="--v:${Math.round(pr)};--c:${c}"><div><b>${P(pr)}</b><span>من المختبر</span></div></div><div><p><b>${esc(lvlTxt(S.acc,pr))}</b></p></div></div>
 <div class="trk-k"><div><b>${S.dn}/${S.tot}</b><span>مرحلة منجزة</span></div><div><b>${S.H.length}</b><span>نشاطًا حللتِه</span></div><div><b>${S.acc===null?'—':P(S.acc)}</b><span>دقتك</span></div><div><b>${S.clean===null?'—':P(S.clean)}</b><span>من أول محاولة</span></div></div>
 ${nx?`<div class="trk-s trk-sn"><h4>➡ خطوتك التالية</h4><div class="trk-it"><span class="t">${esc(nx.n)}<small>${esc(nx.t)} · المرحلة ${nx.i+1}</small></span><button data-go="${esc(nx.id)}|${nx.i}">أكملي من هنا</button></div></div>`:''}
 <div class="trk-s trk-sr"><h4>📌 تحتاجين مراجعة</h4><p class="w">أنشطة احتجتِ فيها أكثر من محاولة. أعيدي حلّها، واقرئي تفسير كل خيار.</p>
  ${rev.length?rev.map(h=>`<div class="trk-it"><span class="t">${esc(h.t)}<small>${esc(sT(h.mid,h.si))} · ${esc(mT(h.mid))} · أول نتيجة ${h.f}/10${h.l>h.f?` · <span class="trk-up">تحسّنتِ إلى ${h.l}/10 ✓</span>`:''}</small></span><button data-go="${esc(h.mid)}|${h.si}">راجعي</button></div>`).join(''):`<p class="w" style="margin:0">${S.H.length?'لا شيء الآن، كل أنشطتك من المحاولة الأولى أو الثانية 👏':'—'}</p>`}</div>
 <div class="trk-s trk-sg"><h4>💪 نقاط قوتك</h4><p class="w">مراحل حللتِ أنشطتها دون أخطاء تقريبًا.</p>${strong.length?`<div class="trk-tags">${strong.map(x=>`<span>${esc(sT(x.mid,x.si))}</span>`).join('')}</div>`:'<p class="w" style="margin:0">تظهر هنا بعد أن تحلّي بعض الأنشطة.</p>'}</div>
 <div class="trk-s"><h4>🗺 مهماتك</h4>${S.ms.map(m=>`<div class="trk-it" style="display:block"><span class="t">${esc(m.t)}</span> <small style="display:inline">${m.d} من ${m.s.length} مراحل</small><div class="trk-bar"><i style="width:${m.s.length?m.d/m.s.length*100:0}%"></i></div></div>`).join('')}</div>`}
function viewAll(){const L=rd(LK)||{},rows=Object.keys(L).map(labStat).filter(Boolean).filter(S=>S.dn||S.H.length).sort((a,b)=>b.dn/b.tot-a.dn/a.tot);
 if(!rows.length)return '<p>افتحي أي مختبر وحلّي أول نشاط، ويظهر تقدّمك هنا.</p>';
 const all=rows.flatMap(S=>S.H),acc=all.length?mean(all.map(h=>h.f))*10:null;
 const weak=rows.filter(S=>S.acc!==null).sort((a,b)=>a.acc-b.acc)[0],best=rows.filter(S=>S.acc!==null).sort((a,b)=>b.acc-a.acc)[0];
 return `<div class="trk-k"><div><b>${rows.length}</b><span>مختبرًا بدأتِه</span></div><div><b>${rows.filter(S=>S.dn>=S.tot).length}</b><span>مختبرًا أكملتِه</span></div><div><b>${all.length}</b><span>نشاطًا حللتِه</span></div><div><b>${acc===null?'—':P(acc)}</b><span>دقتك العامة</span></div></div>
 ${best&&weak&&best!==weak?`<div class="trk-s"><h4>🔎 نظرة سريعة</h4><p style="margin:0">أقوى مختبراتك: <b>${esc(best.meta.t)}</b> (${P(best.acc)}). وأكثر ما يحتاج مراجعة: <b>${esc(weak.meta.t)}</b> (${P(weak.acc)}).</p></div>`:''}
 <div class="trk-s">${rows.map(S=>`<div class="trk-it" style="flex-wrap:wrap"><span class="t" style="flex:1;min-width:180px">${esc(S.meta.t)}<small>${S.dn} من ${S.tot} مراحل · ${S.H.length} نشاطًا${S.acc===null?'':' · دقة '+P(S.acc)}</small><div class="trk-bar"><i style="width:${S.tot?S.dn/S.tot*100:0}%"></i></div></span><a class="trk-btn" href="${esc(S.meta.u)}">افتحي</a></div>`).join('')}</div>`}
function meModal(){const bg=document.createElement('div');bg.className='trk-bg me';let mode=LI?'lab':'all';
 const draw=()=>{const S=LI?labStat(LI.key):null;
  bg.innerHTML=`<div class="trk-pan" role="dialog" aria-modal="true" aria-labelledby="trkmh"><header><h3 id="trkmh">📈 ${mode==='lab'&&LI?'تقدّمي في '+esc(LI.t):'تقدّمي في كل المختبرات'}</h3>${LI?`<div class="trk-sw"><button data-m="lab" aria-pressed="${mode==='lab'}">هذا المختبر</button><button data-m="all" aria-pressed="${mode==='all'}">كل المختبرات</button></div>`:''}<button class="x" data-x aria-label="إغلاق">✕</button></header>
  <div class="trk-in">${mode==='lab'&&S?viewLab(S):viewAll()}<p class="trk-note">🔒 يُحفظ تقدّمك على هذا الجهاز وهذا المتصفح فقط، ولا يراه أحد غيرك. دقتك محسوبة من أول محاولة لكل نشاط: 10 بلا أخطاء، وتنقص 2 لكل محاولة خاطئة.</p></div></div>`;
  bg.querySelector('[data-x]').onclick=()=>bg.remove();bg.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;draw()});
  bg.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const [m,i]=b.dataset.go.split('|');goTo(m,+i)})};
 draw();bg.onclick=e=>{if(e.target===bg)bg.remove()};document.addEventListener('keydown',function k(e){if(e.key==='Escape'){bg.remove();document.removeEventListener('keydown',k)}});document.body.appendChild(bg);bg.querySelector('[data-x]').focus()}
me.onclick=meModal;
chip.onclick=()=>modal();drawChip();
const q=new URLSearchParams(location.search).get('s');if(q&&(!st||st.code!==q.toUpperCase()))setTimeout(()=>modal(q.toUpperCase()),400);
window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null)sync()});
const wake=()=>{if(document.visibilityState!=='hidden'){sync();flush()}};
document.addEventListener('visibilitychange',wake);window.addEventListener('focus',wake);window.addEventListener('pageshow',wake);

/* which activities count: a card the trainee interacted with; points drop with mistakes */
const blkOf=el=>el&&el.closest&&el.closest('.blk');
['pointerdown','input','change','keydown'].forEach(ev=>document.addEventListener(ev,e=>{const b=blkOf(e.target);if(b)b._act=1},true));
const miss=el=>{const b=blkOf(el);if(!b)return;const t=Date.now();if(t-(b._mt||0)<500)return;b._mt=t;b._err=(b._err||0)+1};
const txt=s=>{const e=$(s);return e?e.textContent.replace(/\s+/g,' ').trim():''};
function flush(){st=load()||st;if(!st||!st.pend||!st.pend.length)return;const p=st.pend[0];rpc('trk_log',p).then(ok=>{st.pend.shift();save();if(ok===false){toast('انتهت جلسة المدربة (مدتها ساعتان): انضمي للجلسة الجديدة');st=null;save();drawChip();return}flush()}).catch(()=>{})}
function finished(b){sync();if(!b._act||b._sent)return;b._sent=1;try{record(b)}catch(e){}
 if(!st){toast('لم تُحتسب النقاط: انضمي لجلسة المدربة أولًا 📡');chip.classList.add('trk-nudge');setTimeout(()=>chip.classList.remove('trk-nudge'),2400);return}
 st.sent=st.sent||{};st.pend=st.pend||[];
 const h=b.querySelector('h3');const title=h?h.textContent.replace(/✓\s*تم|✓/g,'').trim():'نشاط';
 const stage=txt('#stage h2').replace(/^\d+\.\s*/,''),mission=txt('#mt'),lab=document.title.replace(/\s*[|·—-].*$/,'').trim()||document.title;
 const k=[mission,stage,title].join('|');if(st.sent[k]!==undefined){toast('هذا النشاط محسوب لك سابقًا في هذه الجلسة ✓');return}
 const pts=Math.max(4,10-2*(b._err||0));st.sent[k]=pts;st.pend.push({p_code:st.code,p_sid:st.sid,p_name:st.name,p_lab:lab,p_mission:mission,p_stage:stage,p_title:title,p_points:pts});save();drawChip();toast('+'+pts+' نقاط ⭐');flush()}
new MutationObserver(ms=>{for(const m of ms){const el=m.target;if(m.type!=='attributes'||!el.classList)continue;const was=m.oldValue||'';
  if(el.classList.contains('blk')&&el.classList.contains('done')&&!/\bdone\b/.test(was))finished(el);
  else if(el.classList.contains('bad')&&!/\bbad\b/.test(was))miss(el);
  else if(el.classList.contains('msg')&&el.classList.contains('b'))miss(el)}})
 .observe(document.body,{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:true});
setInterval(()=>{const o=st;sync();if(!st&&o&&Date.now()-o.ts>TTL){st0=o.code;save()}flush()},20000);
})();

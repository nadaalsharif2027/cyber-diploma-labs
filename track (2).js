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
.trk-chip{position:fixed;bottom:16px;inset-inline-start:16px;z-index:60;display:flex;align-items:center;gap:8px;padding:10px 16px;border-radius:999px;border:0;background:#fff;color:#142f50;font:700 14px/1.2 inherit;box-shadow:0 6px 20px rgba(20,38,60,.18);cursor:pointer;font-family:inherit}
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
@media print{.trk-chip,.trk-toast{display:none}}`;
document.head.appendChild(css);

const chip=document.createElement('button');chip.type='button';chip.className='trk-chip';document.body.appendChild(chip);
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
function finished(b){sync();if(!b._act||b._sent)return;b._sent=1;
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

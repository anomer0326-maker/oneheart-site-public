{
const LABELS=window.OHBC_PLAN.labels;
const DAY=+(document.body.dataset.day||0);
const durl=n=>'/bible/day-'+String(n).padStart(3,'0')+'/';
const N=260,AVAIL=260,CHURCH=window.OHBC_PLAN.start,KEY='ohbc-bible-v1';
const PART=[['구약','Old Testament'],['신약','New Testament'],['시편','Psalms'],['잠언','Proverbs']];
const WD=['일','월','화','수','목','금','토'];
const MODES=[['both','ko','한글·영어','한·영'],['both','en','영어·한글','영·한'],['en','en','영어만','영'],['ko','ko','한글만','한']];
const SWAPT='누를 때마다 바뀝니다: 한글·영어 → 영어·한글 → 영어만 → 한글만';
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const today=()=>{const t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate())};
const add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const fmt=d=>`${d.getMonth()+1}월 ${d.getDate()}일 (${WD[d.getDay()]})`;
const fmtY=d=>`${d.getFullYear()}년 ${fmt(d)}`;
const def=()=>({v:1,start:ymd(today()),days:[1,2,3,4,5],parts:{},fin:{},lang:'both',first:'ko',size:0,view:null,sel:null});
let S=def();
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===1)S=Object.assign(def(),s)}catch(e){}
S.view=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const isR=d=>S.days.includes(d.getDay());
const mask=n=>S.parts[n]||0;
const done=n=>mask(n)===15;
const nextDay=()=>{for(let i=1;i<=N;i++)if(!done(i))return i;return N+1};
const doneCount=()=>{let c=0;for(let i=1;i<=N;i++)if(done(i))c++;return c};
const count=(a,b,days)=>{let c=0;for(let d=new Date(a);d<=b;d=add(d,1))if((days||S.days).includes(d.getDay()))c++;return c};
const nthDate=(from,n)=>{let d=new Date(from),c=0;for(let k=0;k<1200;k++){if(isR(d)&&++c===n)return d;d=add(d,1)}return null};
const planDate=n=>nthDate(parse(S.start),n);
let cur=null;
const modeIdx=()=>S.lang==='both'?(S.first==='en'?1:0):(S.lang==='en'?2:3);
function keepPlace(fn){let a=null,off=0;for(const v of document.querySelectorAll('#text .v')){const r=v.getBoundingClientRect();if(r.bottom>90){a=v;off=r.top;break}}fn();if(a){const r=a.getBoundingClientRect();window.scrollBy({top:r.top-off,behavior:'instant'})}}
const viewDay=()=>cur||DAY||Math.min(nextDay(),N);

function churchLine(){
 const t=today(),wd=t.getDay()>0&&t.getDay()<6,c=count(parse(CHURCH),t,[1,2,3,4,5]);
 if(c<1)return '';
 const n=Math.min(c,N);
 return wd?`교회 읽기표로는 오늘이 <b>${n}일째</b>입니다. <button data-go="${n}">교회와 같이 읽기</button>`
          :`교회 읽기표는 주말에 쉽니다. 지난 금요일까지 ${n}일째였습니다.`;
}
function status(){
 const t=today(),st=parse(S.start),nx=nextDay();
 if(nx>N)return {m:'260일을 모두 읽으셨습니다. 수고 많으셨습니다.'};
 if(t<st)return {m:`${fmt(st)}부터 시작합니다.`};
 const due=count(st,t),rt=isR(t),dn=nx-1;
 let m,late=0;
 if(dn>=due){const a=dn-due;m=a>0?`계획보다 ${a}일 앞서 있습니다.`:(rt?'오늘 분량까지 다 읽으셨습니다.':'오늘은 쉬는 날입니다. 원하시면 다음 분량을 미리 읽으셔도 됩니다.')}
 else{late=(rt?due-1:due)-dn;m=late>0?`계획보다 ${late}일 늦어졌습니다. 괜찮습니다. 이어서 읽으시면 됩니다.`:'오늘 읽을 차례입니다.'}
 const left=N-doneCount(),from=(rt&&dn>=due)?add(t,1):t,end=left>0?nthDate(from,left):null;
 return {m,late,end};
}
function numeral(n){
 const t=String(n),y=96,len=t.length,w=Math.round(58*len+14);
 let g='';for(let k=40;k>=1;k--){const o=(k*.3).toFixed(1);g+=`<text x="${o}" y="${(y+k*.3).toFixed(1)}">${t}</text>`}
 return `<svg width="${w}" height="112" viewBox="0 0 ${w} 112" aria-hidden="true"><g opacity=".45"><g class="sa">${g}</g><g class="sb">${g}</g></g><text class="sf" x="0" y="${y}">${t}</text></svg>`;
}
const ck=on=>`<span class="ck${on?' y':''}" aria-hidden="true">✓</span>`;
const refs=n=>(LABELS[n-1]||'').split(' · ');

function renderSide(){
 const d=viewDay(),nx=nextDay(),m=mask(d),r=refs(d),pd=planDate(d),st=status();
 let h=`<div class="numrow">${numeral(d)}<span class="u">일째</span><span class="sr">${d}일째</span></div>`;
 h+=`<dl class="facts"><div><dt>내 계획</dt><dd>${pd?fmt(pd):'—'}</dd></div><div><dt>읽은 날</dt><dd>${doneCount()} / ${N}일</dd></div>${S.fin[d]?`<div><dt>다 읽은 날</dt><dd>${fmt(parse(S.fin[d]))}</dd></div>`:''}</dl>`;
 h+=`<ol class="parts">${PART.map((p,i)=>`<li><button data-jump="${i}">${ck(m>>i&1)}<span class="k">${p[0]}</span><span class="r">${esc(r[i]||'')}</span></button></li>`).join('')}</ol>`;
 if(d!==nx&&nx<=N)h+=`<p class="viewing">지금 보시는 날은 ${d}일째입니다. 읽을 차례는 ${nx}일째입니다. <button data-go="0">읽을 차례로 가기</button></p>`;
 h+=`<p class="status">${st.m}${st.end?` 이대로 읽으시면 ${fmtY(st.end)}에 마칩니다.`:''}${st.late>0?'<button class="fix" data-replan>오늘부터 다시 맞추기</button>':''}</p>`;
 const cl=churchLine();if(cl)h+=`<p class="church">${cl}</p>`;
 h+=`<button class="sidesw" data-swap title="${SWAPT}">⇄ 보기 바꾸기 · 지금 ${MODES[modeIdx()][2]}</button>`;
 h+=`<div class="daynav"><button data-go="${d-1}" ${d<=1?'disabled':''}>‹ ${d-1>0?d-1+'일째':''}</button><button data-go="${d+1}" ${d>=N?'disabled':''}>${d<N?d+1+'일째':''} ›</button></div>`;
 $('#side').innerHTML=h;
 $('#bar').innerHTML=`<b>${d}일째</b>`+PART.map((p,i)=>`<button data-jump="${i}">${ck(m>>i&1)}${p[0]}</button>`).join('')+`<button data-swap aria-label="보기 바꾸기" title="${SWAPT}">⇄ ${MODES[modeIdx()][3]}</button>`;
}
const cache={};
async function getDay(n){if(cache[n])return cache[n];const r=await fetch(`/bible/${String(n).padStart(3,'0')}.json`);if(!r.ok)throw new Error(r.status);return cache[n]=await r.json()}
const enFmt=s=>esc(s).replace(/\b(LORD|GOD)\b/g,'<span class="sc">$1</span>');
function chapter(ch){
 const ps=ch.b==='Psalm',ko=`${ch.k} ${ch.c}${ps?'편':'장'}`,en=`${ps?'Psalm':ch.b} ${ch.c}`;
 let h=`<div class="chh"><span class="cn">${ch.c}</span><span><b>${esc(ko)}</b><i>${esc(en)}</i></span></div>`;
 for(const r of ch.v){
  if(r.h)for(const s of r.h)h+=`<div class="hd"><span>${esc(s)}</span></div>`;
  const ko=(r.t?`<span class="pt">${esc(r.t)}</span> `:'')+esc(r.k||'')+(r.kn?` <span class="kn">(개역한글 ${r.kn}절)</span>`:'');
  const en=r.e?`<p class="en" lang="en">${enFmt(r.e)}</p>`:`<p class="en miss">${r.ex===2?'BSB에서는 앞 절에 함께 있습니다 · joined to the previous verse in the BSB':'이 절은 BSB 본문에 없습니다 · not in the BSB main text'}</p>`;
  h+=`<div class="v"><span class="n">${r.n}</span><p class="ko${r.kx?' note':''}">${ko}</p>${en}</div>`;
 }
 return h;
}
let shown=(DAY&&document.querySelector('#text .part'))?DAY:0;
async function renderText(force){
 const d=viewDay(),t=$('#text');cur=d;
 t.dataset.lang=S.lang;t.dataset.first=S.first;document.documentElement.style.setProperty('--ks',[18,21,24][S.size]+'px');
 if(d===shown&&!force){markParts();return}
 shown=d;
 t.innerHTML='<p class="empty">본문을 불러오는 중입니다…</p>';
 try{
  const j=await getDay(d);if(viewDay()!==d)return;
  t.innerHTML=`<div class="cols"><button class="swap" data-swap aria-label="보기 바꾸기" title="${SWAPT}">⇄</button><span class="lk"><b>개역한글</b> 한글</span><span class="le"><b>BSB</b> English</span></div>`+j.s.map((s,i)=>`<section class="part" id="p${i}"><div class="ph"><span class="k">${s.ko}</span><span class="e">${s.en}</span><span class="r">${esc(s.ref)}</span></div>${s.chs.map(chapter).join('')}<button class="pdone" data-part="${i}"></button></section>`).join('')
   +`<div class="endday"><button class="btn" id="dayDone"></button><p id="dayNote"></p></div>`+pn(d);
  markParts();
  if(d<AVAIL)getDay(d+1).catch(()=>{});
 }catch(e){t.innerHTML='<p class="empty">본문을 불러오지 못했습니다. 잠시 후 다시 열어 주세요.</p>'}
}
function markParts(){
 const d=viewDay(),m=mask(d);
 document.querySelectorAll('.pdone').forEach(b=>{const i=+b.dataset.part,on=m>>i&1;b.innerHTML=ck(on)+(on?`${PART[i][0]} 읽음 · 누르면 해제`:`${PART[i][0]} 다 읽었습니다`)});
 const b=$('#dayDone'),nx=nextDay();if(b){b.textContent=done(d)?(nx<=N?`${nx}일째로 넘어가기 ›`:'260일을 다 읽으셨습니다'):`${d}일째 다 읽었습니다`;b.disabled=done(d)&&nx>N;$('#dayNote').textContent=done(d)?(nx<=N?`${d}일째를 다 읽으셨습니다. 다음 읽을 곳: ${LABELS[nx-1]}`:''):'네 곳을 다 읽으셨으면 눌러 주세요.'}
}
function setPart(d,i,on){S.parts[d]=on?(mask(d)|1<<i):(mask(d)&~(1<<i));if(!S.parts[d])delete S.parts[d];if(done(d))S.fin[d]=S.fin[d]||ymd(today());else delete S.fin[d];save()}
function pn(d){return `<nav class="pn" aria-label="이전·다음 날">${d>1?`<a href="${durl(d-1)}">‹ ${d-1}일째</a>`:'<span></span>'}${d<N?`<a href="${durl(d+1)}">${d+1}일째 ›</a>`:'<span></span>'}</nav>`}
function finishDay(d){
 if(done(d)){const nx=nextDay();if(nx>N)return;if(DAY){location.href=durl(nx);return}cur=null;renderSide();renderText();window.scrollTo({top:$('main').offsetTop-10});return}
 S.parts[d]=15;S.fin[d]=ymd(today());save();renderSide();markParts();
}
function renderPlan(){
 const nx=nextDay(),dc=doneCount(),st=status(),sel=S.sel||Math.min(nx,N);
 let h=`<div class="ptop"><div class="big">${dc}<small>/ ${N}일</small></div><div><div class="meter"><i style="width:${(dc/N*100).toFixed(1)}%"></i></div><p class="pmeta">${st.m}${st.end?` 이대로 읽으시면 ${fmtY(st.end)}에 마칩니다.`:''}</p></div></div>`;
 const pd=planDate(sel),m=mask(sel);
 h+=`<div class="detail"><h3>${sel}일째${done(sel)?' · 읽음':''}</h3><div class="ref">${esc(LABELS[sel-1])}</div><div class="dm">내 계획 ${pd?fmtY(pd):'—'}${S.fin[sel]?` · 다 읽은 날 ${fmt(parse(S.fin[sel]))}`:''}</div><div class="acts"><button data-go="${sel}">이 날 읽기</button><button data-toggle="${sel}">${done(sel)?'읽음 해제':'읽음으로 표시'}</button></div></div>`;
 h+=`<div class="legend"><span><i class="sw d"></i>읽음</span><span><i class="sw" style="background:linear-gradient(to top,var(--sage) 40%,var(--paper) 40%)"></i>일부 읽음</span><span><i class="sw t"></i>읽을 차례</span></div><div class="rows">`;
 for(let r=0;r<N/10;r++){
  const g=a=>`<div class="g5">${Array.from({length:5},(_,k)=>{const n=a+k,c=done(n)?'d':(mask(n)?'p':'');return `<button class="cell ${c}${n===nx?' t':''}${n===sel?' sel':''}" data-sel="${n}" aria-label="${n}일째${done(n)?' 읽음':''}">${n}</button>`}).join('')}</div>`;
  h+=`<div class="wk"><span class="l">${r*10+1}–${r*10+10}일째</span>${g(r*10+1)}${g(r*10+6)}</div>`;
 }
 $('#planBox').innerHTML=h+'</div>';
}
const segs=(key,list)=>`<div class="seg">${list.map(([v,l])=>`<button class="${S[key]===v?'on':''}" data-set="${key}" data-val="${v}">${l}</button>`).join('')}</div>`;
function code(){let x='';for(let i=1;i<=N;i++)x+=mask(i).toString(16);return `OH1.${S.start.replace(/-/g,'')}.${S.days.join('')}.${x.replace(/0+$/,'')}`}
function renderOpts(){
 const mode=S.days.join('')==='12345'?'wd':(S.days.length===7?'all':'cu');
 $('#optsBox').innerHTML=`
 <div class="op"><h3>읽는 요일<small>쉬는 날은 계획에서 빠집니다</small></h3><div><div class="seg">${[['wd','평일 (월~금)'],['all','매일'],['cu','직접 고르기']].map(([v,l])=>`<button class="${mode===v?'on':''}" data-mode="${v}">${l}</button>`).join('')}</div>${mode==='cu'?`<div class="wd">${WD.map((w,i)=>`<button class="${S.days.includes(i)?'on':''}" data-wd="${i}" aria-label="${w}요일">${w}</button>`).join('')}</div>`:''}</div></div>
 <div class="op"><h3>시작한 날<small>1일째를 읽은 날</small></h3><div><input type="date" id="start" value="${S.start}"><p class="note">교회 읽기표는 2026년 11월 30일(월)에 시작해 평일마다 하루씩 읽습니다.<br><button class="act" data-church>교회 읽기표와 같게 맞추기</button></p></div></div>
 <div class="op"><h3>본문 보기</h3><div>${segs('lang',[['both','한글·영어 나란히'],['ko','한글만'],['en','영어만']])}<p class="note">본문 위 ⇄ 버튼을 누를 때마다 한글·영어 → 영어·한글 → 영어만 → 한글만 순서로 바뀌고, 그다음은 다시 처음으로 돌아갑니다.</p></div></div>
 ${S.lang==='both'?`<div class="op"><h3>한글·영어 자리<small>본문 위 ⇄ 버튼으로도 바꿀 수 있습니다</small></h3><div>${segs('first',[['ko','한글 왼쪽 · 영어 오른쪽'],['en','영어 왼쪽 · 한글 오른쪽']])}<p class="note">휴대폰처럼 화면이 좁으면 왼쪽에 고른 말이 위로, 오른쪽 말이 아래로 갑니다.</p></div></div>`:''}
 <div class="op"><h3>글자 크기</h3><div>${segs('size',[[0,'보통'],[1,'크게'],[2,'아주 크게']])}<p class="prev" style="--ks:${[18,21,24][S.size]}px">태초에 하나님이 천지를 창조하시니라</p></div></div>
 <div class="op"><h3>다른 기기로 옮기기<small>로그인 없이 진도를 옮깁니다</small></h3><div><div class="code" id="code">${code()}</div><button class="act" id="copy">코드 복사</button><span class="note" id="copied"></span><p class="note">다른 휴대폰이나 컴퓨터에서 이 페이지를 열고 아래 칸에 붙여 넣으세요.</p><input type="text" id="paste" placeholder="OH1. 으로 시작하는 코드" autocomplete="off"><p class="note"><button class="act" id="apply">이 코드로 진도 가져오기</button><span id="applyMsg"></span></p></div></div>
 <div class="op"><h3>처음부터 다시</h3><div><button class="act warn" id="reset">읽은 기록 모두 지우기</button><p class="note">기록은 이 기기의 브라우저에만 저장됩니다. 브라우저 기록을 지우면 진도도 지워지니, 옮기기 코드를 따로 적어 두시면 안전합니다.</p></div></div>`;
}
function replan(){
 const t=today(),nx=nextDay(),target=isR(t)?nx:nx-1;
 if(target<=0){S.start=ymd(t)}else{let d=t,c=0;for(let k=0;k<1200;k++){if(isR(d)&&++c===target){S.start=ymd(d);break}d=add(d,-1)}}
 save();renderAll();
}
function renderAll(){renderSide();renderText();const v=route();if(v==='plan')renderPlan();if(v==='options')renderOpts()}
function route(){const h=location.hash.slice(1);return ['read','plan','options'].includes(h)?h:'read'}
function show(){
 const v=route();
 document.querySelectorAll('[data-view]').forEach(s=>s.classList.toggle('show',s.dataset.view===v));
 document.querySelectorAll('[data-tab]').forEach(a=>a.classList.toggle('on',a.dataset.tab===v));
 if(v==='plan')renderPlan();if(v==='options')renderOpts();if(v==='read'){renderSide();renderText()}
}
function go(n){if(!n){if(DAY){location.href='/bible.html';return}cur=null;if(route()!=='read')location.hash='read';else{renderSide();renderText();window.scrollTo({top:$('main').offsetTop-10})}return}n=Math.max(1,Math.min(N,n));if(n===DAY){if(route()!=='read')location.hash='read';return}location.href=durl(n)}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const D=b.dataset;
 if(D.jump!==undefined){const p=document.getElementById('p'+D.jump);if(p)p.scrollIntoView();return}
 if(D.go!==undefined){go(+D.go);return}
 if(D.part!==undefined){const d=viewDay(),i=+D.part;setPart(d,i,!(mask(d)>>i&1));renderSide();markParts();return}
 if(D.swap!==undefined){const i=(modeIdx()+1)%4;keepPlace(()=>{S.lang=MODES[i][0];S.first=MODES[i][1];save();renderText();renderSide()});return}
 if(b.id==='dayDone'){finishDay(viewDay());return}
 if(D.replan!==undefined){replan();return}
 if(D.sel){S.sel=+D.sel;save();renderPlan();return}
 if(D.toggle){const n=+D.toggle;if(done(n)){delete S.parts[n];delete S.fin[n]}else{S.parts[n]=15;S.fin[n]=ymd(today())}save();renderPlan();renderSide();markParts();return}
 if(D.mode){S.days=D.mode==='wd'?[1,2,3,4,5]:D.mode==='all'?[0,1,2,3,4,5,6]:(S.days.length===7||S.days.join('')==='12345'?[1,3,5]:S.days);save();renderOpts();renderSide();return}
 if(D.wd!==undefined){const i=+D.wd,has=S.days.includes(i);if(has&&S.days.length===1)return;S.days=has?S.days.filter(x=>x!==i):[...S.days,i].sort();save();renderOpts();renderSide();return}
 if(D.church!==undefined){S.start=CHURCH;S.days=[1,2,3,4,5];save();renderOpts();renderSide();return}
 if(D.set){S[D.set]=D.set==='size'?+D.val:D.val;save();renderOpts();renderText();renderSide();return}
 if(b.id==='copy'){const c=code(),m=$('#copied');try{navigator.clipboard.writeText(c).then(()=>m.textContent=' 복사했습니다',()=>m.textContent=' 코드를 길게 눌러 복사하세요')}catch(x){m.textContent=' 코드를 길게 눌러 복사하세요'}return}
 if(b.id==='apply'){const v=($('#paste').value||'').trim(),m=$('#applyMsg'),p=v.split('.');
  if(p.length<3||p[0]!=='OH1'||!/^\d{8}$/.test(p[1])||!/^[0-6]{1,7}$/.test(p[2])||(p[3]&&!/^[0-9a-f]{0,260}$/.test(p[3]))){m.textContent=' 코드가 맞지 않습니다. 다시 확인해 주세요.';return}
  S.start=`${p[1].slice(0,4)}-${p[1].slice(4,6)}-${p[1].slice(6)}`;S.days=[...new Set(p[2].split('').map(Number))].sort();S.parts={};S.fin={};
  (p[3]||'').split('').forEach((h,i)=>{const v=parseInt(h,16);if(v)S.parts[i+1]=v});S.view=null;cur=null;save();renderOpts();renderSide();renderText(true);$('#applyMsg').textContent=' 진도를 가져왔습니다.';return}
 if(b.id==='reset'){if(b.dataset.sure){const keep={lang:S.lang,first:S.first,size:S.size};S=Object.assign(def(),keep);cur=null;save();renderOpts();renderSide();renderText(true)}else{b.dataset.sure=1;b.textContent='정말 지울까요? 한 번 더 누르면 지워집니다'}return}
});
document.addEventListener('change',e=>{if(e.target.id==='start'&&e.target.value){S.start=e.target.value;save();renderSide()}});
window.addEventListener('hashchange',show);
show();
}

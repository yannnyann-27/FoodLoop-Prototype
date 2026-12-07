/* Layout partials (the header.php / footer.php of this static frontend) + shared view helpers. */
const $=(s,r=document)=>r.querySelector(s);
const ROOT=document.body.dataset.root||'';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const BDM={Verified:'ok',Approved:'info',Completed:'ok',Available:'ok',Collected:'info','Scheduled for collection':'info',Requested:'warn',Pending:'warn','Pending review':'warn',Rejected:'bad',Unavailable:'bad',Cancelled:'bad',Expired:'mute',Deactivated:'mute'};
const LBL={'Scheduled for collection':'Scheduled'};
const bd=s=>`<span class="badge badge-${BDM[s]||'mute'}">${LBL[s]||s}</span>`;
const brandMark=`<span class="brand-mark"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="22" height="22" aria-hidden="true"><path d="M20 12a8 8 0 11-3-6.2"/><path d="M20 4v5h-5"/></svg></span>`;
const AVC=['#0a82d6','#f2a50c','#0e9aa7','#d6336c','#7a5af8','#2f9e44'];
const AVM={'Hope Community Kitchen':AVC[0],'Mercy Feeding Program':AVC[1],'Cebu Food Bank':AVC[2],'Barangay Kitchen':AVC[3]};
const avatar=n=>`<span class="av" style="background:${AVM[n]||AVC[[...String(n)].reduce((a,c)=>a+c.charCodeAt(0),0)%AVC.length]}" aria-hidden="true">${esc(String(n)[0]||'?')}</span>`;
const fmtD=d=>d?new Date(d+'T00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'}):'—';
const fmtPk=p=>{if(!p)return'—';const[d,t]=p.split(' ');return fmtD(d)+(t?', '+t:'')};
const rel=d=>d===today?'Today':d===day(1)?'Tomorrow':fmtD(d);
const hello=()=>{const h=new Date().getHours();return h<12?'Good morning':h<18?'Good afternoon':'Good evening'};
const plural=(n,a,b)=>n+' '+(n===1?a:b);

/* ---------- reusable view pieces ---------- */
const head=(t,s,r='')=>`<div class="page-head"><div><h1 class="page-title">${t}</h1><p class="page-sub">${s}</p></div>${r?`<div class="page-actions">${r}</div>`:''}</div>`;
const RG={n:7},setRange=n=>{RG.n=n;render()};
const rangeSeg=()=>`<div class="seg" role="group" aria-label="Date range">${[7,30,90].map(n=>`<button type="button" class="${RG.n===n?'on':''}" aria-pressed="${RG.n===n}" onclick="setRange(${n})">${n} days</button>`).join('')}</div>`;
const dashHead=(name,sub)=>head(`${hello()}, ${esc(name)}`,sub,rangeSeg());
const banner=(ic,t,s,btn='')=>`<div class="banner"><span class="banner-ic">${icon(ic,'w-5 h-5')}</span><div class="banner-txt"><p class="banner-t">${t}</p><p class="banner-s">${s}</p></div>${btn}</div>`;
const pills=(items,cur,fn)=>`<div class="pills" role="group">${items.map(([k,l,n])=>`<button type="button" class="pill ${cur===k?'on':''}" aria-pressed="${cur===k}" onclick="${fn}('${k}')">${l}${n!=null?`<span class="pill-n">${n}</span>`:''}</button>`).join('')}</div>`;
const TONE={blue:'#1a8ad9',amber:'#c98a0a',orange:'#b45309',teal:'#0f9aa3'};
const spark=(a,c)=>{const w=88,h=34,p=3,mx=Math.max(...a),mn=Math.min(...a),r=mx-mn||1,flat=mx===mn;
 const pts=a.map((v,i)=>(p+i*(w-2*p)/Math.max(a.length-1,1)).toFixed(1)+','+(flat?h/2:h-p-(v-mn)/r*(h-2*p)).toFixed(1)).join(' ');
 return `<svg class="spark" viewBox="0 0 ${w} ${h}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="${pts}"/></svg>`};
/* o: {p:prefix, d:delta text, dt:'down'|'flat', s:[sparkline values]} */
const stat=(l,v,i,tone='blue',o={})=>`<div class="card stat"><div class="stat-top"><span class="stat-chip tone-${tone}">${icon(i,'w-6 h-6')}</span>${o.d?`<span class="delta ${o.dt||''}">${o.d}</span>`:''}</div><div class="stat-bottom"><div><p class="stat-num tabular" data-count="${v}" data-prefix="${o.p||''}">${o.p||''}${Number(v).toLocaleString('en-US')}</p><p class="stat-label">${l}</p></div>${o.s?spark(o.s,TONE[tone]):''}</div></div>`;
const statGrid=h=>`<div class="stat-grid">${h}</div>`;
const barChart=(title,sub,data,unit='meals')=>{const mx=Math.max(1,...data.map(d=>d.val));
 return `<section class="card card-pad chart-card"><h2 class="card-title-lg">${title}</h2><p class="card-sub">${sub}</p><div class="chart" role="img" aria-label="${esc(title)}: ${data.map(d=>d.label+' '+d.val).join(', ')}">${data.map((d,i)=>`<div class="bar-col"><div class="bar-track"><div class="bar ${d.val?'':'zero'}" style="--h:${Math.max(d.val/mx*100,d.val?4:1)}%;--d:${i*45}ms"><span class="tip">${d.val.toLocaleString('en-US')} ${unit}</span></div></div><span class="bar-lbl">${d.label}</span></div>`).join('')}</div></section>`};
const empty=(t,i='inbox',act='')=>`<div class="card empty"><div class="empty-icon">${icon(i,'w-6 h-6')}</div><p class="empty-t">${t}</p>${act}</div>`;
const tableCard=(t,r,cols,rows,em='Nothing here yet.',foot='')=>`<section class="card table-card">${t?`<div class="card-head"><h2 class="card-title-lg">${t}</h2>${r||''}</div>`:''}${rows.length?`<div class="table-wrap"><table class="data"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`:`<div class="empty empty-flat"><div class="empty-icon">${icon('inbox','w-6 h-6')}</div><p class="empty-t">${em}</p></div>`}${foot?`<div class="card-foot">${foot}</div>`:''}</section>`;
const table=(cols,rows,em)=>tableCard('','',cols,rows,em);
const form=e=>{e.preventDefault();return Object.fromEntries(new FormData(e.target))};
const fld=(l,n,t='text',x='',hint='')=>`<div><label class="field-label" for="f-${n}">${l}</label><input id="f-${n}" name="${n}" type="${t}" class="input" ${x}>${hint?`<p class="field-hint">${hint}</p>`:''}</div>`;
const listCard=(l,extra='')=>{const s=lst(l),soon=s==='Available'&&l.dl<=day(1);
 return `<article class="card lc"><div class="lc-top"><span class="tag">${esc(l.cat)}</span>${bd(s)}</div>
 <div><h3 class="lc-title">${esc(l.title)}</h3><p class="lc-note">${esc(l.note||'No notes added.')}</p></div>
 <div class="meta"><span>${icon('users','w-4 h-4')}${esc(l.donor)}</span><span>${icon('map','w-4 h-4')}${esc(l.loc)}</span><span class="${soon?'soon':''}">${icon('clock','w-4 h-4')}Collect by ${rel(l.dl)}</span></div>
 <div><div class="prog-row"><span>${l.left} ${esc(l.unit)} left</span><span>of ${l.qty}</span></div><div class="track" role="progressbar" aria-valuemin="0" aria-valuemax="${l.qty}" aria-valuenow="${l.left}"><div class="fill" style="width:${l.qty?l.left/l.qty*100:0}%"></div></div></div>${extra}</article>`};

/* ---------- app shell ---------- */
/* tabs: [key,label,icon,subtitle,ownHeader?]   o: {cta,actions,badge,notes,scope,reqs,listTab,reqTab,more,onPick,after} */
function mount(role,tabs,views,o={}){
 const s=Session.get();if(!s||s.role!==role){location.href=ROOT+'auth/login.html';return}
 const mac=/Mac|iPhone|iPad/.test(navigator.platform||'');
 $('#app').innerHTML=`<div id="overlay" class="sidebar-overlay"></div>
 <aside id="sidebar" class="sidebar" aria-label="Main navigation"><a href="${ROOT}index.html" class="brand">${brandMark}<span><span class="brand-name">FoodLoop</span><span class="brand-sub">Donation coordination</span></span></a>
  <nav class="nav-group">${tabs.map(t=>`<a href="#${t[0]}" data-t="${t[0]}" class="nav-link">${icon(t[2])}<span>${t[1]}</span><span class="nav-count" data-b="${t[0]}" hidden></span></a>`).join('')}<a class="nav-link" href="${ROOT}transparency/index.html">${icon('chart')}<span>Transparency</span></a></nav>
  <div class="sidebar-foot"><div class="user-card"><span class="avatar">${esc(s.name[0])}</span><div class="user-meta"><div class="user-name">${esc(s.name)}</div><div class="user-role">${role[0].toUpperCase()+role.slice(1)} account</div></div><button id="out" class="logout-btn" title="Sign out" aria-label="Sign out">${icon('logout')}</button></div></div></aside>
 <div class="main"><header class="topbar"><button id="menu-btn" class="icon-btn" aria-label="Open menu" aria-expanded="false" aria-controls="sidebar">${icon('menu')}</button>
  <div class="search" id="search">${icon('search','w-5 h-5')}<input id="q-in" class="search-input" type="search" placeholder="Search listings, requests…" autocomplete="off" aria-label="Search" role="combobox" aria-expanded="false" aria-controls="q-list"><kbd class="kbd">${mac?'⌘K':'Ctrl K'}</kbd><div id="q-list" class="pop search-pop" role="listbox" hidden></div></div>
  <div class="topbar-right"><div class="rel"><button id="bell" class="icon-btn bell" aria-label="Notifications" aria-haspopup="true" aria-expanded="false">${icon('bell')}<span class="dot" hidden></span></button><div id="bell-pop" class="pop bell-pop" hidden></div></div>
  ${o.cta?`<button id="cta" class="btn btn-primary"><span class="cta-label">${o.cta.label}</span><span class="cta-ic">${icon('plus','w-5 h-5')}</span>${icon('arrow-right','w-4 h-4')}</button>`:''}</div></header>
  <main class="content" id="v" tabindex="-1"></main><footer class="site-foot">Sample interface. Payments happen outside FoodLoop; only records are verified.</footer></div>`;
 const close=App.drawer();
 $('#out').onclick=()=>App.confirmBox('You will need to sign in again to continue.',()=>{Session.clear();location.href=ROOT+'index.html'},{title:'Sign out?',label:'Sign out',icon:'logout'});
 if(o.cta)$('#cta').onclick=()=>o.cta.fn?o.cta.fn():(location.hash=o.cta.h);

 /* search: pages, listings and requests; Ctrl/Cmd+K focuses it, arrows + Enter navigate */
 const inp=$('#q-in'),list=$('#q-list');let hs=[],ai=-1;
 const hits=v=>{v=v.trim().toLowerCase();if(!v)return[];const out=[],has=x=>x.toLowerCase().includes(v);
  tabs.forEach(t=>has(t[1])&&out.push({i:t[2],t:t[1],s:'Page',h:t[0]}));
  DB.load().listings.filter(o.scope||(()=>true)).filter(l=>has(`${l.title} ${l.donor} ${l.loc} ${l.cat}`)).slice(0,5).forEach(l=>out.push({i:'cube',t:l.title,s:`${l.donor}, ${l.left} ${l.unit} left`,h:o.listTab,q:l.title}));
  (o.reqs?o.reqs():[]).filter(r=>has(`${r.org} ${(L(r.lid)||{}).title||''}`)).slice(0,4).forEach(r=>out.push({i:'inbox',t:r.org,s:`${(L(r.lid)||{}).title||''}, ${LBL[r.st]||r.st}`,h:o.reqTab||'requests'}));
  return out.concat(o.more?o.more(v,has):[]).slice(0,8)};
 const showList=open=>{list.hidden=!open;inp.setAttribute('aria-expanded',open)};
 const draw=()=>{list.innerHTML=hs.length?hs.map((h,i)=>`<button type="button" role="option" class="pop-item ${i===ai?'on':''}" data-i="${i}"><span class="pop-ic">${icon(h.i,'w-4 h-4')}</span><span class="pop-tx"><b>${esc(h.t)}</b><small>${esc(h.s)}</small></span></button>`).join(''):`<p class="pop-empty">No matches for “${esc(inp.value)}”.</p>`;
  list.querySelectorAll('.pop-item').forEach(b=>b.onclick=()=>pick(hs[+b.dataset.i]))};
 const go=h=>location.hash==='#'+h?render():location.hash=h;
 const pick=h=>{if(!h)return;showList(false);inp.value='';inp.blur();if(h.q!==undefined&&o.onPick)o.onPick(h);go(h.h)};
 inp.oninput=()=>{hs=hits(inp.value);ai=-1;if(!inp.value.trim())return showList(false);draw();showList(true)};
 inp.onfocus=()=>{if(inp.value.trim())showList(true)};
 inp.onkeydown=e=>{if(e.key==='Escape'){showList(false);inp.blur()}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!hs.length)return;ai=(ai+(e.key==='ArrowDown'?1:-1)+hs.length)%hs.length;draw()}else if(e.key==='Enter'){e.preventDefault();pick(hs[ai>=0?ai:0])}};
 addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();inp.focus();inp.select()}});

 /* notifications: derived from the data; the dot clears once the list has been opened */
 const bell=$('#bell'),bp=$('#bell-pop'),seenKey='fl.seen.'+role,sig=ns=>ns.map(n=>n.id).join(',');
 const seenGet=()=>{try{return localStorage.getItem(seenKey)}catch(e){return null}},seenSet=v=>{try{localStorage.setItem(seenKey,v)}catch(e){}};
 const bellDraw=()=>{const ns=o.notes?o.notes():[];$('.dot',bell).hidden=!ns.length||sig(ns)===seenGet();
  bp.innerHTML=`<div class="pop-head"><b>Notifications</b><span>${ns.length?plural(ns.length,'item','items'):'All caught up'}</span></div>${ns.map(n=>`<a class="pop-item" href="${n.h}" data-h="${n.h.slice(1)}"><span class="pop-ic">${icon(n.i,'w-4 h-4')}</span><span class="pop-tx"><b>${esc(n.t)}</b><small>${esc(n.s)}</small></span></a>`).join('')||`<p class="pop-empty">Nothing needs your attention right now.</p>`}`;
  bp.querySelectorAll('a').forEach(a=>a.onclick=()=>{bp.hidden=true;bell.setAttribute('aria-expanded',false);if(location.hash==='#'+a.dataset.h)render()})};
 bell.onclick=()=>{bp.hidden=!bp.hidden;bell.setAttribute('aria-expanded',!bp.hidden);if(!bp.hidden){const ns=o.notes?o.notes():[];seenSet(sig(ns));$('.dot',bell).hidden=true}};
 document.addEventListener('click',e=>{if(!e.target.closest('#search'))showList(false);if(!e.target.closest('.rel')){bp.hidden=true;bell.setAttribute('aria-expanded',false)}});
 addEventListener('keydown',e=>{if(e.key==='Escape'){bp.hidden=true}});

 /* routing: one view per tab; render(true) re-draws quietly (no entrance or count-up) after an action */
 window.render=(quiet)=>{const k=tabs.find(t=>t[0]===location.hash.slice(1))||tabs[0],v=$('#v');
  document.querySelectorAll('.nav-link[data-t]').forEach(a=>{const on=a.dataset.t===k[0];a.classList.toggle('active',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
   const b=a.querySelector('.nav-count'),n=o.badge?o.badge(a.dataset.t):0;b.hidden=!n;b.textContent=n});
  document.title=k[1]+' | FoodLoop';
  v.innerHTML=(k[4]?'':head(k[1],k[3],o.actions&&o.actions[k[0]]?o.actions[k[0]]():''))+views[k[0]]();
  v.classList.toggle('quiet',!!quiet);v.classList.remove('page-enter');if(!quiet){void v.offsetWidth;v.classList.add('page-enter')}
  App.enter(v,!quiet);bellDraw();close(false);o.after&&o.after()};
 addEventListener('hashchange',()=>{render();scrollTo({top:0});$('#v').focus({preventScroll:true})});render()}

/* ---------- public pages ---------- */
const pubNav=()=>{const s=Session.get();return `<header class="pub-nav"><div class="pub-in"><a href="${ROOT}index.html" class="pub-brand">${brandMark}FoodLoop</a><nav class="pub-links"><a class="pub-link" href="${ROOT}transparency/index.html">Transparency</a>${s?`<a class="btn btn-primary btn-sm" href="${ROOT}${s.role}/index.html">Open dashboard</a>`:`<a class="btn btn-primary btn-sm" href="${ROOT}auth/login.html">Sign in</a>`}</nav></div></header>`};
const pubFoot=()=>`<footer class="pub-foot">FoodLoop does not process or hold payments, deliver food or certify food safety. Figures are system records, not a live bank balance.<br>Cebu City and nearby areas · TEAM MAHINA</footer>`;

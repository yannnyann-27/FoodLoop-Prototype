const D=DB.load(),me=()=>Session.get().name;
const mine=()=>D.listings.filter(l=>l.donor===me());
const myReq=()=>D.reqs.filter(r=>mine().some(l=>l.id==r.lid)).sort((a,b)=>b.at.localeCompare(a.at)||b.id-a.id);
const ok=m=>{DB.save();render(true);m&&App.toast(m)};
const GRP={Requested:['Requested'],Scheduled:['Approved','Scheduled for collection','Collected'],Completed:['Completed']};
const inGrp=(r,g)=>g==='All'||GRP[g].includes(r.st);
const RF={dash:'All',req:'All',lst:'All'};
const tabs=[['dash','Overview','home','',1],['listings','My listings','cube','Publish goods and track how much is left on each listing.'],['requests','Requests','inbox','Review recipient requests, approve them and schedule pickups.'],['give','Give money','heart','Pay through an external channel, then submit your record for verification.']];

/* ---- requests table (shared by Overview and Requests) ---- */
const reqAct=(r,full)=>r.st==='Requested'?`<button class="btn btn-primary btn-sm" onclick="appr(${r.id})">Approve</button>${full?`<button class="btn btn-secondary btn-sm" onclick="rej(${r.id})">Reject</button>`:''}`
 :r.st==='Approved'?`<button class="btn btn-primary btn-sm" onclick="sched(${r.id})">Schedule</button>`
 :r.st==='Collected'?`<button class="btn btn-secondary btn-sm" onclick="setSt(${r.id},'Completed')">Mark completed</button>`:'<span class="dash">—</span>';
const reqRow=(r,full)=>{const l=L(r.lid);return `<tr><td><div class="cell-org">${avatar(r.org)}<span>${esc(r.org)}</span></div></td><td>${esc(l.title)}</td><td class="td-num">${r.qty} ${esc(l.unit)}</td>${full?`<td class="td-num">${fmtD(r.at)}</td><td class="td-num">${fmtPk(r.pk)}</td>`:''}<td>${bd(r.st)}</td><td><div class="td-act">${reqAct(r,full)}</div></td></tr>`};
const pset=(cur,fn)=>pills(['All','Requested','Scheduled','Completed'].map(k=>[k,k,myReq().filter(r=>inGrp(r,k)).length]),cur,fn);
const recent=()=>tableCard('Recent requests',pset(RF.dash,'setDF'),['Organization','Item','Quantity','Status',''],myReq().filter(r=>inGrp(r,RF.dash)).slice(0,6).map(r=>reqRow(r,false)),'No requests match this filter.',`<a class="link" href="#requests">View all requests ${icon('arrow-right','w-4 h-4')}</a>`);
const reqTable=()=>tableCard('','',['Organization','Item','Quantity','Requested','Pickup','Status',''],myReq().filter(r=>inGrp(r,RF.req)).map(r=>reqRow(r,true)),'No requests match this filter.');
const setDF=k=>{RF.dash=k;$('#rt').innerHTML=recent()};
const setRQ=k=>{RF.req=k;$('#rqp').innerHTML=pset(k,'setRQ');$('#rqt').innerHTML=reqTable()};
const setLF=k=>{RF.lst=k;render(true)};

const views={
dash(){const n=RG.n,rq=myReq(),ls=mine(),first=me().split(' ')[0],pend=rq.filter(r=>r.st==='Requested').length;
 const sch=rq.filter(r=>r.st==='Scheduled for collection'&&r.pk).sort((a,b)=>a.pk.localeCompare(b.pk)),week=sch.filter(r=>r.pk.slice(0,10)<=day(7)).length;
 const ml=rq.filter(got).map(r=>({d:rdate(r),v:meals(r)})),cur=tot(ml,n),md=pctDelta(cur,tot(ml,n,n));
 const lItems=ls.map(l=>({d:l.at,v:1})),rItems=rq.map(r=>({d:r.at,v:1})),cItems=D.contribs.filter(c=>c.donor===me()&&c.st==='Verified').map(c=>({d:c.date,v:c.amt})),gv=cItems.reduce((t,x)=>t+x.v,0),gn=tot(cItems,n);
 const newP=rq.filter(r=>r.st==='Requested'&&inWin(r.at,n)).length;
 const nx=sch[0],nxl=nx&&L(nx.lid),when=nx&&new Date(nx.pk.slice(0,10)+'T00:00').toLocaleDateString('en-US',{weekday:'long'})+' '+(nx.pk.slice(11)||'');
 return dashHead(first,`You have <b>${plural(pend,'pending request','pending requests')}</b> and ${plural(week,'pickup','pickups')} this week.`)+
 (nx?banner('calendar',`${plural(week,'pickup is','pickups are')} scheduled this week`,`Next: ${esc(nx.org)}, ${when} at ${esc(nxl.loc.split(',')[0])}.`,`<a class="btn btn-primary btn-sm" href="#requests">View schedule</a>`)
  :banner('calendar','No pickups scheduled yet','Approve a request, then schedule a pickup time with the recipient.',`<a class="btn btn-primary btn-sm" href="#requests">View requests</a>`))+
 statGrid(stat('Meals shared',cur,'heart','blue',{...md,s:series(n,ml).map(x=>x.val)})+stat('Active listings',ls.filter(l=>lst(l)==='Available').length,'cube','amber',{...plusDelta(tot(lItems,n)),s:series(n,lItems,true).map(x=>x.val)})+
  stat('Pending requests',pend,'inbox','orange',{d:newP+' new',dt:newP?'':'flat',s:series(n,rItems).map(x=>x.val)})+stat('Verified giving',gv,'chart','teal',{p:'₱',d:'+'+fmtK(gn),dt:gn?'':'flat',s:series(n,cItems,true).map(x=>x.val)}))+
 barChart('Meals received by recipients',`${cur.toLocaleString('en-US')} meals in the last ${n} days`,series(n,ml))+`<div id="rt">${recent()}</div>`},

listings(){const f=RF.lst,all=mine(),ls=all.filter(l=>f==='All'||(f==='Available')===(lst(l)==='Available')),av=all.filter(l=>lst(l)==='Available').length;
 return `<div class="toolbar-row">${pills([['All','All',all.length],['Available','Available',av],['Closed','Closed',all.length-av]],f,'setLF')}</div>
 <div class="cards">${ls.map(l=>{const rs=D.reqs.filter(r=>r.lid==l.id),p=rs.filter(r=>r.st==='Requested').length;
  return listCard(l,`<div class="lc-foot"><span class="meta"><span>${icon('inbox','w-4 h-4')}${plural(rs.length,'request','requests')}${p?`, ${p} pending`:''}</span></span><div class="td-act">${rs.length?`<a class="btn btn-secondary btn-sm" href="#requests">View</a>`:''}${lst(l)==='Available'?`<button class="btn btn-danger btn-sm" onclick="cancelL(${l.id})">Cancel</button>`:''}</div></div>`)}).join('')||empty('No listings here yet.','cube',`<button class="btn btn-primary" onclick="newListing()">${icon('plus','w-4 h-4')} Create a listing</button>`)}</div>`},

requests(){return `<div class="toolbar-row" id="rqp">${pset(RF.req,'setRQ')}</div><div id="rqt">${reqTable()}</div>`},

give(){const m=me(),cs=D.contribs.filter(c=>c.donor===m).sort((a,b)=>b.date.localeCompare(a.date)),v=sum(cs.filter(c=>c.st==='Verified')),p=sum(cs.filter(c=>c.st==='Pending review'));
 return `<div class="split"><form onsubmit="addC(event)" class="card card-pad form-grid"><h2 class="card-title-lg">Submit a contribution record</h2>
  <div class="form-grid c2">${fld('Amount (₱)','a','number','min="1" required inputmode="numeric"')}${fld('Payment date','d','date',`max="${today}" required`)}</div>${fld('Transaction reference','r','text','required','Shown to administrators only, never on the public page.')}
  <div><label class="field-label" for="f-pr">Proof of payment (optional)</label><input id="f-pr" type="file" class="input"></div>
  <label class="check"><input name="n" type="checkbox"> Show me publicly as Anonymous Donor</label><div class="form-actions"><button class="btn btn-primary">Submit for verification</button></div></form>
  <aside class="stack"><div class="card card-pad"><p class="muted">Verified giving</p><p class="sum-num tabular">${P(v)}</p><p class="muted">${p?`${P(p)} is waiting for administrator review.`:'Nothing is waiting for review.'}</p></div>
  <div class="card card-pad"><h2 class="card-title">How it works</h2><ol class="steps"><li>Pay through the organization’s external channel (GCash or bank).</li><li>Submit the amount and transaction reference here.</li><li>An administrator verifies the record and it joins the public totals. FoodLoop never receives or holds money.</li></ol></div></aside></div>`+
 tableCard('Contribution history','',['Amount','Date','Reference','Status'],cs.map(c=>`<tr><td class="td-num"><b>${P(c.amt)}</b></td><td class="td-num">${fmtD(c.date)}</td><td>${esc(c.ref)}${c.anon?' (anonymous)':''}</td><td>${bd(c.st)}</td></tr>`),'No monetary records yet.')}};

/* ---- actions ---- */
const newListing=()=>{const m=App.modal({title:'New listing',sub:'Share surplus food or goods with registered recipient organizations.',wide:true,body:`<form id="nl" class="form-grid c2"><div class="span-all">${fld('Donation title','t','text','required placeholder="e.g. Day-old pandesal"')}</div>
 <div><label class="field-label" for="f-c">Category</label><select id="f-c" name="c" class="select">${CATS.map(c=>`<option>${c}</option>`).join('')}</select></div><div class="form-grid c2">${fld('Quantity','q','number','min="1" required')}${fld('Unit','u','text','required placeholder="packs"')}</div>
 ${fld('Pickup location','p','text',`required value="${esc((mine()[0]||{}).loc||'')}"`)}${fld('Collect by','d','date',`min="${today}" required`)}${fld('Prepared or expiry date','x','date')}
 <div><label class="field-label" for="f-ph">Photo (optional)</label><input id="f-ph" type="file" accept="image/*" class="input"></div>
 <div class="span-all"><label class="field-label" for="f-n">Storage, allergens and condition</label><textarea id="f-n" name="n" class="textarea" placeholder="e.g. Keep chilled. Contains wheat and milk."></textarea></div>
 <div class="form-actions"><button type="button" class="btn btn-secondary" data-cancel>Cancel</button><button class="btn btn-primary">${icon('plus','w-4 h-4')} Publish listing</button></div></form>`});
 $('#nl',m.el).onsubmit=e=>{const f=form(e);D.listings.unshift({id:Date.now(),title:f.t.trim(),cat:f.c,qty:+f.q,left:+f.q,unit:f.u.trim(),donor:me(),loc:f.p.trim(),dl:f.d,exp:f.x,note:f.n.trim(),at:today,mp:1});m.close();location.hash==='#listings'?ok('Listing published'):(DB.save(),location.hash='listings',App.toast('Listing published'))}};
const cancelL=id=>App.confirmBox('Pending requests on this listing will be rejected.',()=>{const l=L(id);l.x=1;D.reqs.filter(r=>r.lid==id&&r.st==='Requested').forEach(r=>r.st='Rejected');ok('Listing cancelled')},{title:'Cancel this listing?',label:'Cancel listing',ok:'btn-danger'});
const appr=id=>{const r=D.reqs.find(x=>x.id==id),l=L(r.lid);if(r.qty>l.left)return App.toast(`Only ${l.left} ${l.unit} left, so this request can’t be approved.`,'error');l.left-=r.qty;r.st='Approved';ok('Request approved. Schedule a pickup next.')};
const rej=id=>App.confirmBox('This request will be marked as rejected.',()=>{D.reqs.find(x=>x.id==id).st='Rejected';ok('Request rejected')},{title:'Reject this request?',label:'Reject request',ok:'btn-danger'});
const sched=id=>{const r=D.reqs.find(x=>x.id==id),l=L(r.lid);const m=App.modal({title:'Schedule pickup',sub:`${r.org} will collect ${r.qty} ${l.unit} of ${l.title} at ${l.loc}.`,body:`<form id="sc" class="form-grid c2">${fld('Pickup date','d','date',`min="${today}" required`)}${fld('Pickup time','t','time','required')}<div class="form-actions"><button type="button" class="btn btn-secondary" data-cancel>Cancel</button><button class="btn btn-primary">Schedule pickup</button></div></form>`});
 $('#sc',m.el).onsubmit=e=>{const f=form(e);r.pk=f.d+' '+f.t;r.st='Scheduled for collection';m.close();ok('Pickup scheduled')}};
const setSt=(id,s)=>{D.reqs.find(x=>x.id==id).st=s;ok('Status updated')};
const addC=e=>{const f=form(e);D.contribs.push({id:Date.now(),donor:me(),amt:+f.a,date:f.d,ref:f.r.trim(),anon:!!f.n,st:'Pending review'});ok('Submitted for administrator review')};

mount('donor',tabs,views,{
 cta:{label:'New listing',fn:newListing},actions:{listings:()=>`<button class="btn btn-primary" onclick="newListing()">${icon('plus','w-4 h-4')} New listing</button>`},
 badge:k=>k==='requests'?myReq().filter(r=>r.st==='Requested').length:0,
 notes:()=>myReq().filter(r=>r.st==='Requested').slice(0,6).map(r=>{const l=L(r.lid);return{id:'r'+r.id,i:'inbox',t:`${r.org} requested ${r.qty} ${l.unit}`,s:l.title,h:'#requests'}}),
 listTab:'listings',scope:l=>l.donor===me(),reqs:myReq});

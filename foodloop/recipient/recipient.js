const D=DB.load(),me=()=>Session.get().name,F={q:'',c:'All',s:'soon'},RF={f:'All'};
const myR=()=>D.reqs.filter(r=>r.org===me()).sort((a,b)=>b.at.localeCompare(a.at)||b.id-a.id);
const ok=m=>{DB.save();render(true);m&&App.toast(m)};
const GRP={Requested:['Requested'],Scheduled:['Approved','Scheduled for collection','Collected'],Completed:['Completed']};
const inGrp=(r,g)=>g==='All'||GRP[g].includes(r.st);
const tabs=[['dash','Overview','home','',1],['browse','Browse goods','search','Find available food and consumable donations.'],['requests','My requests','inbox','Track each request from submission to completion.']];
const reqAct=r=>r.st==='Requested'?`<button class="btn btn-secondary btn-sm" onclick="cancelR(${r.id})">Cancel</button>`:r.st==='Scheduled for collection'?`<button class="btn btn-primary btn-sm" onclick="setSt(${r.id},'Collected')">Confirm received</button>`:'<span class="dash">—</span>';
const reqRow=(r,full)=>{const l=L(r.lid);return `<tr><td><b>${esc(l.title)}</b></td><td><div class="cell-org">${avatar(l.donor)}<span>${esc(l.donor)}</span></div></td><td class="td-num">${r.qty} ${esc(l.unit)}</td>${full?`<td class="td-num">${fmtD(r.at)}</td>`:''}<td class="td-num">${fmtPk(r.pk)}</td><td>${bd(r.st)}</td><td><div class="td-act">${reqAct(r)}</div></td></tr>`};
const pset=cur=>pills(['All','Requested','Scheduled','Completed'].map(k=>[k,k,myR().filter(r=>inGrp(r,k)).length]),cur,'setRF');
const reqTable=()=>tableCard('','',['Item','Donor','Quantity','Requested','Pickup','Status',''],myR().filter(r=>inGrp(r,RF.f)).map(r=>reqRow(r,true)),'No requests yet. Browse goods to get started.');
const setRF=k=>{RF.f=k;$('#rqp').innerHTML=pset(k);$('#rqt').innerHTML=reqTable()};
const views={
dash(){const n=RG.n,rs=myR(),first=me().split(' ')[0],open=rs.filter(r=>r.st==='Requested').length,sch=rs.filter(r=>r.st==='Scheduled for collection'&&r.pk).sort((a,b)=>a.pk.localeCompare(b.pk));
 const ml=rs.filter(got).map(r=>({d:rdate(r),v:meals(r)})),cur=tot(ml,n),md=pctDelta(cur,tot(ml,n,n)),avail=D.listings.filter(l=>lst(l)==='Available'),aItems=D.listings.map(l=>({d:l.at,v:1})),rItems=rs.map(r=>({d:r.at,v:1}));
 const newP=rs.filter(r=>r.st==='Requested'&&inWin(r.at,n)).length;
 const nx=sch[0],nxl=nx&&L(nx.lid),when=nx&&new Date(nx.pk.slice(0,10)+'T00:00').toLocaleDateString('en-US',{weekday:'long'})+' '+(nx.pk.slice(11)||'');
 return dashHead(first,`You have <b>${plural(open,'open request','open requests')}</b> and ${plural(sch.length,'pickup','pickups')} scheduled.`)+
 (nx?banner('calendar',`${plural(sch.length,'pickup is','pickups are')} scheduled`,`Next: ${esc(nxl.donor)}, ${esc(nxl.title)}, ${when} at ${esc(nxl.loc.split(',')[0])}.`,`<a class="btn btn-primary btn-sm" href="#requests">View requests</a>`)
  :banner('search','Nothing scheduled yet',`${plural(avail.length,'donation is','donations are')} available to request right now.`,`<a class="btn btn-primary btn-sm" href="#browse">Browse goods</a>`))+
 statGrid(stat('Meals received',cur,'heart','blue',{...md,s:series(n,ml).map(x=>x.val)})+stat('Donations available',avail.length,'cube','amber',{...plusDelta(tot(aItems,n)),s:series(n,aItems,true).map(x=>x.val)})+
  stat('Open requests',open,'inbox','orange',{d:newP+' new',dt:newP?'':'flat',s:series(n,rItems).map(x=>x.val)})+stat('Upcoming pickups',sch.length,'calendar','teal',{d:sch.length?'Next '+fmtD(nx.pk.slice(0,10)):'None',dt:sch.length?'':'flat'}))+
 barChart('Meals your organization received',`${cur.toLocaleString('en-US')} meals in the last ${n} days`,series(n,ml))+
 tableCard('Latest requests','',['Item','Donor','Quantity','Pickup','Status',''],rs.slice(0,5).map(r=>reqRow(r,false)),'No requests yet. Browse goods to get started.',`<a class="link" href="#requests">View all requests ${icon('arrow-right','w-4 h-4')}</a>`)},
browse(){return `<div class="card toolbar"><div class="search-wrap">${icon('search','w-5 h-5')}<input id="q" value="${esc(F.q)}" oninput="F.q=this.value;sub()" class="input" placeholder="Search item, donor or location" aria-label="Search donations"></div>
 <select class="select" onchange="F.c=this.value;sub()" aria-label="Category">${['All',...CATS].map(c=>`<option ${c===F.c?'selected':''} value="${c}">${c==='All'?'All categories':c}</option>`).join('')}</select>
 <select class="select" onchange="F.s=this.value;sub()" aria-label="Sort"><option value="soon" ${F.s==='soon'?'selected':''}>Collect by: soonest</option><option value="qty" ${F.s==='qty'?'selected':''}>Quantity: highest</option></select></div><div id="res"></div>`},
requests(){const rs=myR();return `<div class="toolbar-row" id="rqp">${pset(RF.f)}</div><div id="rqt">${reqTable()}</div><p class="field-hint" style="margin-top:1rem">Recipients assess food on collection according to their own safety procedures. FoodLoop does not certify food safety.</p>`}};
const sub=()=>{const ls=D.listings.filter(l=>lst(l)==='Available'&&(F.c==='All'||l.cat===F.c)&&(l.title+l.loc+l.donor).toLowerCase().includes(F.q.toLowerCase())).sort((a,b)=>F.s==='qty'?b.left-a.left:a.dl.localeCompare(b.dl));
 const open=l=>myR().filter(r=>r.lid==l.id&&['Requested','Approved','Scheduled for collection'].includes(r.st)).reduce((t,r)=>t+r.qty,0);
 $('#res').innerHTML=`<p class="field-hint" style="margin:0 0 .8rem">${plural(ls.length,'donation','donations')} available</p><div class="cards">${ls.map(l=>{const o=open(l);return listCard(l,`${o?`<p class="meta"><span>${icon('check','w-4 h-4')}You already requested ${o} ${esc(l.unit)}</span></p>`:''}<div class="req-form"><input id="n${l.id}" type="number" min="1" max="${l.left}" value="${Math.min(5,l.left)}" class="input" aria-label="Quantity to request"><button class="btn btn-primary" onclick="reqL(${l.id})">Request</button></div>`)}).join('')||empty('No matching donations. Try a different search or category.','search')}</div>`};
const reqL=id=>{const q=+$('#n'+id).value,l=L(id);if(!q||q<1)return App.toast('Enter how many you need.','error');if(q>l.left)return App.toast(`Only ${l.left} ${l.unit} available. Lower the quantity.`,'error');D.reqs.push({id:Date.now(),lid:id,org:me(),qty:q,st:'Requested',pk:'',at:today});DB.save();location.hash='requests';App.toast('Request submitted to the donor')};
const cancelR=id=>App.confirmBox('The donor will no longer see this request.',()=>setSt(id,'Cancelled'),{title:'Cancel this request?',label:'Cancel request',ok:'btn-danger'});
const setSt=(id,s)=>{const r=D.reqs.find(x=>x.id==id);r.st=s;if(s==='Collected')r.rd=today;ok(s==='Collected'?'Marked as received. The donor will confirm completion.':'Request cancelled')};
mount('recipient',tabs,views,{
 cta:{label:'Browse goods',h:'browse'},
 badge:k=>k==='requests'?myR().filter(r=>r.st==='Scheduled for collection').length:0,
 notes:()=>myR().filter(r=>['Approved','Scheduled for collection','Rejected'].includes(r.st)).slice(0,6).map(r=>{const l=L(r.lid);return{id:r.id+r.st,i:r.st==='Rejected'?'alert':'calendar',t:r.st==='Scheduled for collection'?`Pickup ${fmtPk(r.pk)}`:r.st==='Approved'?'Request approved':'Request rejected',s:`${l.title} from ${l.donor}`,h:'#requests'}}),
 listTab:'browse',scope:l=>lst(l)==='Available',reqs:myR,onPick:h=>{F.q=h.q},after:()=>{if($('#res'))sub()}});

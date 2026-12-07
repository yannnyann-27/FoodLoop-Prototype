/* Data layer: localStorage stands in for the PHP + PostgreSQL (PDO) backend. Swap DB.load/save for fetch() calls later. */
/* Dates use the local calendar day (toISOString would shift the day for users ahead of UTC, e.g. the Philippines). */
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)},today=day(0);
const CATS=['Rice and grains','Canned goods','Groceries','Packaged food','Beverages','Prepared food','Meals Ready-to-Eat'];
/* mp = estimated meals per unit, used only for the "meals" figures on dashboards */
const seed=()=>({
 accounts:[{id:1,name:'FoodLoop Admin',role:'admin',type:'Administrator',st:'Approved',at:day(-120)},{id:2,name:'Sunrise Bakery',role:'donor',type:'Bakery',st:'Approved',at:day(-80)},{id:3,name:'Metro Grocer',role:'donor',type:'Supermarket',st:'Approved',at:day(-70)},
  {id:4,name:'Hope Community Kitchen',role:'recipient',type:'Community kitchen',st:'Approved',at:day(-60)},{id:5,name:'Mercy Feeding Program',role:'recipient',type:'Feeding program',st:'Approved',at:day(-45)},{id:6,name:'Cebu Food Bank',role:'recipient',type:'Food bank',st:'Approved',at:day(-30)},
  {id:7,name:'Barangay Kitchen',role:'recipient',type:'Community kitchen',st:'Approved',at:day(-14)},{id:8,name:'Lahug Grocery',role:'donor',type:'Grocery store',st:'Pending',at:day(-2)},{id:9,name:'Talisay Relief Hub',role:'recipient',type:'Relief organization',st:'Pending',at:day(0)}],
 listings:[
  {id:1,title:'Day-old pandesal',cat:'Packaged food',qty:60,left:60,unit:'packs',donor:'Sunrise Bakery',loc:'Colon St, Cebu City',dl:day(2),exp:day(3),note:'Store dry. Contains wheat, milk.',at:day(-1),mp:4},
  {id:2,title:'Canned sardines',cat:'Canned goods',qty:120,left:60,unit:'cans',donor:'Sunrise Bakery',loc:'Colon St, Cebu City',dl:day(9),exp:day(240),note:'Sealed cans, no dents.',at:day(-8),mp:2},
  {id:3,title:'Cooked adobo meals',cat:'Prepared food',qty:40,left:40,unit:'meals',donor:'Sunrise Bakery',loc:'Colon St, Cebu City',dl:day(1),exp:day(1),note:'Prepared today. Keep chilled; eat within 6 hrs. Soy.',at:day(0),mp:1},
  {id:4,title:'Rice sacks (25kg)',cat:'Rice and grains',qty:10,left:6,unit:'sacks',donor:'Sunrise Bakery',loc:'Colon St, Cebu City',dl:day(14),exp:day(180),note:'Sealed, undamaged.',at:day(-3),mp:50},
  {id:5,title:'Instant noodles',cat:'Packaged food',qty:30,left:30,unit:'cartons',donor:'Metro Grocer',loc:'Mandaue City',dl:day(6),exp:day(120),note:'Sealed cartons. Contains wheat.',at:day(-2),mp:12},
  {id:6,title:'Bottled water',cat:'Beverages',qty:80,left:60,unit:'cases',donor:'Metro Grocer',loc:'Mandaue City',dl:day(5),exp:day(300),note:'Sealed cases.',at:day(-4),mp:1},
  {id:7,title:'Canned corned beef',cat:'Canned goods',qty:48,left:48,unit:'cans',donor:'Metro Grocer',loc:'Lahug, Cebu City',dl:day(10),exp:day(365),note:'Sealed cans, no dents.',at:day(-5),mp:2},
  {id:8,title:'Mixed vegetables',cat:'Groceries',qty:25,left:17,unit:'kg',donor:'Metro Grocer',loc:'Lahug, Cebu City',dl:day(2),exp:day(4),note:'Wash before use. Keep cool.',at:day(-1),mp:4},
  {id:9,title:'Pan de coco',cat:'Packaged food',qty:90,left:0,unit:'packs',donor:'Sunrise Bakery',loc:'Colon St, Cebu City',dl:day(-4),exp:day(-3),note:'Contains wheat, milk, coconut.',at:day(-12),mp:3},
  {id:10,title:'Day-old loaf bread',cat:'Packaged food',qty:70,left:0,unit:'loaves',donor:'Sunrise Bakery',loc:'Colon St, Cebu City',dl:day(-20),exp:day(-19),note:'Contains wheat.',at:day(-30),mp:4},
  {id:11,title:'Pancit meals',cat:'Meals Ready-to-Eat',qty:60,left:0,unit:'meals',donor:'Sunrise Bakery',loc:'Colon St, Cebu City',dl:day(-1),exp:day(-1),note:'Contains wheat, soy.',at:day(-2),mp:1},
  {id:12,title:'Rice sacks (25kg)',cat:'Rice and grains',qty:8,left:0,unit:'sacks',donor:'Sunrise Bakery',loc:'Colon St, Cebu City',dl:day(-35),exp:day(-30),note:'Sealed, undamaged.',at:day(-45),mp:50},
  {id:13,title:'Canned tuna',cat:'Canned goods',qty:100,left:0,unit:'cans',donor:'Metro Grocer',loc:'Mandaue City',dl:day(-50),exp:day(200),note:'Sealed cans.',at:day(-60),mp:2}],
 reqs:[
  {id:1,lid:1,org:'Hope Community Kitchen',qty:20,st:'Requested',pk:'',at:day(0)},
  {id:2,lid:4,org:'Mercy Feeding Program',qty:4,st:'Scheduled for collection',pk:day(2)+' 10:00',at:day(-2)},
  {id:3,lid:2,org:'Cebu Food Bank',qty:60,st:'Completed',pk:day(-3)+' 09:00',at:day(-6),rd:day(-3)},
  {id:4,lid:3,org:'Barangay Kitchen',qty:40,st:'Requested',pk:'',at:day(0)},
  {id:5,lid:9,org:'Hope Community Kitchen',qty:30,st:'Completed',pk:day(-1)+' 14:00',at:day(-6),rd:day(-1)},
  {id:6,lid:9,org:'Cebu Food Bank',qty:40,st:'Completed',pk:day(-3)+' 11:00',at:day(-7),rd:day(-3)},
  {id:7,lid:11,org:'Barangay Kitchen',qty:60,st:'Completed',pk:day(-2)+' 16:00',at:day(-2),rd:day(-2)},
  {id:8,lid:9,org:'Mercy Feeding Program',qty:20,st:'Completed',pk:day(-6)+' 10:00',at:day(-9),rd:day(-6)},
  {id:9,lid:10,org:'Hope Community Kitchen',qty:40,st:'Completed',pk:day(-12)+' 10:00',at:day(-14),rd:day(-12)},
  {id:10,lid:10,org:'Mercy Feeding Program',qty:30,st:'Completed',pk:day(-20)+' 10:00',at:day(-22),rd:day(-20)},
  {id:11,lid:12,org:'Cebu Food Bank',qty:8,st:'Completed',pk:day(-40)+' 09:00',at:day(-42),rd:day(-40)},
  {id:12,lid:13,org:'Hope Community Kitchen',qty:100,st:'Completed',pk:day(-55)+' 09:00',at:day(-57),rd:day(-55)},
  {id:13,lid:1,org:'Cebu Food Bank',qty:15,st:'Requested',pk:'',at:day(-1)},
  {id:14,lid:5,org:'Hope Community Kitchen',qty:10,st:'Requested',pk:'',at:day(0)},
  {id:15,lid:8,org:'Hope Community Kitchen',qty:8,st:'Scheduled for collection',pk:day(3)+' 09:30',at:day(-1)},
  {id:16,lid:6,org:'Hope Community Kitchen',qty:20,st:'Approved',pk:'',at:day(-1)}],
 contribs:[
  {id:1,donor:'Sunrise Bakery',amt:20000,date:day(-62),ref:'GC-71002',anon:false,st:'Verified'},{id:2,donor:'Sunrise Bakery',amt:15000,date:day(-34),ref:'GC-80345',anon:false,st:'Verified'},
  {id:3,donor:'Metro Grocer',amt:10000,date:day(-20),ref:'BK-30118',anon:false,st:'Verified'},{id:4,donor:'Sunrise Bakery',amt:8250,date:day(-12),ref:'GC-88213',anon:false,st:'Verified'},
  {id:5,donor:'Ana Reyes',amt:5000,date:day(-12),ref:'GC-88214',anon:false,st:'Verified'},{id:6,donor:'Carlos Mendez',amt:2500,date:day(-8),ref:'MY-45120',anon:true,st:'Verified'},
  {id:7,donor:'Sunrise Bakery',amt:5000,date:day(-3),ref:'GC-90016',anon:false,st:'Verified'},{id:8,donor:'Sunrise Bakery',amt:3000,date:day(-1),ref:'GC-90017',anon:false,st:'Pending review'}],
 exps:[{id:1,desc:'Rice and canned goods for 200 meals',amt:4200,date:day(-6)},{id:2,desc:'Fuel and transport for weekend pickups',amt:2300,date:day(-18)}]});
const DB={d:null,
 load(){if(this.d)return this.d;try{this.d=JSON.parse(localStorage.getItem('foodloop.v2'))}catch(e){}return this.d||(this.d=seed())},
 save(){try{localStorage.setItem('foodloop.v2',JSON.stringify(this.d))}catch(e){}},
 reset(){this.d=seed();this.save()}};
const Session={get(){try{return JSON.parse(sessionStorage.getItem('fl.s'))}catch(e){return window._s||null}},set(v){window._s=v;try{sessionStorage.setItem('fl.s',JSON.stringify(v))}catch(e){}},clear(){window._s=null;try{sessionStorage.removeItem('fl.s')}catch(e){}}};
const P=n=>'₱'+Number(n).toLocaleString('en-US');
const fmtK=n=>n>=1000?'₱'+(n/1000).toFixed(1).replace(/\.0$/,'')+'k':'₱'+n;
const sum=a=>a.reduce((t,x)=>t+x.amt,0);
const ver=()=>sum(DB.load().contribs.filter(c=>c.st==='Verified'));
const L=id=>DB.load().listings.find(l=>l.id==id);
const lst=l=>l.x?'Cancelled':l.dl<today?'Expired':l.left<=0?'Unavailable':'Available';

/* ---- dashboard metrics (pure functions over the data above) ---- */
const got=r=>r.st==='Collected'||r.st==='Completed';
const rdate=r=>r.rd||r.at;
const meals=r=>r.qty*((L(r.lid)||{}).mp||1);
const inWin=(d,n,off=0)=>d>day(-n-off)&&d<=day(-off);
const tot=(items,n,off=0)=>items.filter(x=>inWin(x.d,n,off)).reduce((t,x)=>t+x.v,0);
/* items = [{d:'YYYY-MM-DD',v:number}] -> evenly spaced buckets ending today: 7 days = 7 bars, 30 = 10, 90 = 9. cum = running total */
const series=(n,items,cum)=>{const st=n===7?1:n===30?3:10,k=Math.ceil(n/st);return Array.from({length:k},(_,i)=>{const hi=day(-(k-1-i)*st),lo=day(-(k-i)*st),dt=new Date(hi+'T00:00');
 return{label:st===1?dt.toLocaleDateString('en-US',{weekday:'short'}):dt.toLocaleDateString('en-US',{month:'short',day:'numeric'}),val:items.filter(x=>cum?x.d<=hi:(x.d>lo&&x.d<=hi)).reduce((t,x)=>t+x.v,0)}})};
const pctDelta=(cur,prev)=>prev?{d:(cur>=prev?'+':'−')+Math.abs(Math.round((cur-prev)/prev*100))+'%',dt:cur>=prev?'':'down'}:cur?{d:'New',dt:''}:{d:'0%',dt:'flat'};
const plusDelta=(k,sfx='')=>({d:k?'+'+k+sfx:'0'+sfx,dt:k?'':'flat'});

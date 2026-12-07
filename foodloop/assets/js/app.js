/* App behaviours (presentation only): toasts, confirm + form modals, count-up, drawer. */
const App=(()=>{
 const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)];
 function countUp(el,anim){const t=parseFloat(el.dataset.count)||0,pre=el.dataset.prefix||'',f=n=>pre+Math.round(n).toLocaleString('en-US');
  if(rm||!anim){el.textContent=f(t);return}let s=null;const tick=ts=>{s??=ts;const p=Math.min((ts-s)/1100,1);el.textContent=f(t*(1-Math.pow(1-p,4)));if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}
 function enter(root=document,anim=true){qa('[data-count]',root).forEach(e=>countUp(e,anim))}
 function toast(msg,type='success'){let st=q('.toast-stack');if(!st){st=document.createElement('div');st.className='toast-stack';st.setAttribute('role','status');document.body.append(st)}
  const t=document.createElement('div');t.className='toast toast-'+type;t.innerHTML=`<span class="toast-ico">${icon(type==='success'?'check':'alert')}</span><span></span><button type="button" class="toast-close" aria-label="Dismiss">${icon('x','w-4 h-4')}</button><span class="toast-bar"></span>`;
  t.children[1].textContent=msg;st.append(t);let gone=false;const close=()=>{if(gone)return;gone=true;t.classList.add('leaving');setTimeout(()=>t.remove(),300)};let timer=setTimeout(close,4000);
  t.onmouseenter=()=>{clearTimeout(timer);q('.toast-bar',t).style.animationPlayState='paused'};t.onmouseleave=()=>{timer=setTimeout(close,1500);q('.toast-bar',t).style.animationPlayState='running'};q('.toast-close',t).onclick=close}
 /* keeps Tab inside a dialog and closes it on Escape */
 const trap=(w,close)=>w.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close();return}if(e.key!=='Tab')return;
  const f=qa('button,[href],input,select,textarea',w).filter(x=>!x.disabled&&x.offsetParent!==null);if(!f.length)return;const a=f[0],z=f[f.length-1];
  if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}});
 function shell(inner,cls){const last=document.activeElement,w=document.createElement('div');w.className='modal-backdrop';w.innerHTML=`<div class="modal ${cls}" role="dialog" aria-modal="true">${inner}</div>`;document.body.append(w);
  const prev=document.body.style.overflow;document.body.style.overflow='hidden';
  const close=cb=>{w.classList.add('out');document.body.style.overflow=prev;setTimeout(()=>{w.remove();last&&last.focus&&last.focus();typeof cb==='function'&&cb()},180)};
  w.addEventListener('mousedown',e=>{if(e.target===w)close()});trap(w,close);return{w,close}}
 function modal(o){const m=shell(`<div class="modal-head"><div><h3 class="modal-title"></h3><p class="modal-sub"></p></div><button type="button" class="icon-btn icon-sm" data-x aria-label="Close">${icon('x','w-5 h-5')}</button></div><div class="modal-body"></div>`,o.wide?'modal-wide':'');
  q('.modal-title',m.w).textContent=o.title;const s=q('.modal-sub',m.w);o.sub?s.textContent=o.sub:s.remove();q('.modal-body',m.w).innerHTML=o.body;
  q('[data-x]',m.w).onclick=()=>m.close();qa('[data-cancel]',m.w).forEach(b=>b.onclick=()=>m.close());const f=q('input,select,textarea',m.w);f&&f.focus();return{el:m.w,close:m.close}}
 function confirmBox(msg,onYes,o={}){const danger=o.ok==='btn-danger',m=shell(`<div class="modal-icon ${danger?'danger':''}">${icon(o.icon||'alert','w-6 h-6')}</div><h3></h3><p></p><div class="modal-actions"><button type="button" class="btn btn-secondary" data-no>Cancel</button><button type="button" class="btn ${o.ok||'btn-primary'}" data-yes></button></div>`,'confirm');
  q('h3',m.w).textContent=o.title||'Are you sure?';q('p',m.w).textContent=msg;q('[data-yes]',m.w).textContent=o.label||'Confirm';q('[data-no]',m.w).focus();
  q('[data-no]',m.w).onclick=()=>m.close();q('[data-yes]',m.w).onclick=()=>m.close(onYes)}
 function drawer(){const sb=q('#sidebar'),ov=q('#overlay'),mb=q('#menu-btn');const set=o=>{sb.classList.toggle('open',o);ov.classList.toggle('show',o);mb.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''};
  mb.onclick=()=>set(!sb.classList.contains('open'));ov.onclick=()=>set(false);addEventListener('keydown',e=>{if(e.key==='Escape'&&sb.classList.contains('open'))set(false)});return set}
 return{enter,toast,modal,confirmBox,drawer}})();

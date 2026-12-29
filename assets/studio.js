'use strict';
(() => {
 const one=(s,el=document)=>el.querySelector(s), all=(s,el=document)=>Array.from(el.querySelectorAll(s));
 const menu=one('.menu-toggle'), nav=one('#mainnav'), lang=one('.languages');
 function setMenu(on){
   nav.classList.toggle('open',on);
   menu.setAttribute('aria-expanded',String(on));
   if(on)lang.open=false;
 }
 menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
 lang.addEventListener('toggle',()=>{if(lang.open)setMenu(false)});
 function outside(e){
   if(!lang.contains(e.target))lang.open=false;
   if(!nav.contains(e.target)&&!menu.contains(e.target))setMenu(false);
 }
 document.addEventListener('click',outside);
 document.addEventListener('focusin',outside);
 document.addEventListener('keydown',e=>{
   if(e.key!=='Escape')return;
   if(lang.open){lang.open=false;one('summary',lang).focus()}
   if(nav.classList.contains('open')){setMenu(false);menu.focus()}
 });
 all('.languages a').forEach(a=>a.addEventListener('click',()=>{
    if(location.hash&&document.getElementById(location.hash.substring(1)))a.hash=location.hash;
 }));
 const buzz=one('.buzz');
 if(buzz){
   const fly=one('img',buzz), order=[5,7,4,3,6,1,0,2], start=fly.getAttribute('src');
   let n=0,timer;
   buzz.addEventListener('click',()=>{
     n=(n+1)%order.length;
     fly.src=start.replace('fly-5','fly-'+order[n]);
     buzz.classList.remove('hit');
     void buzz.offsetWidth;
     buzz.classList.add('hit');
     clearTimeout(timer);timer=setTimeout(()=>buzz.classList.remove('hit'),680);
   });
 }
 const rail=one('.rail');
 if(rail){
   const posters=all('.poster'), dots=one('.dots'), dlg=one('dialog'), view=one('.full'), count=one('output',dlg);
   const reduce=matchMedia('(prefers-reduced-motion: reduce)');
   let current=0,total=0,idx=0,opener;
   const step=()=>posters[1].offsetLeft-posters[0].offsetLeft;
   function sync(){
     const max=rail.scrollWidth-rail.clientWidth;
     const limit=Math.ceil((max-2)/step());
     current=max-rail.scrollLeft<3?limit:Math.max(0,Math.min(limit-1,Math.round(rail.scrollLeft/step())));
     if(total!==limit+1){
       total=limit+1;
       dots.replaceChildren(...Array.from({length:total},()=>document.createElement('i')));
     }
     Array.from(dots.children).forEach((d,i)=>d.classList.toggle('current',i===current));
   }
   sync();
   new ResizeObserver(sync).observe(rail);
   rail.addEventListener('scroll',sync,{passive:true});
   function move(dir){
     const i=(current+dir+total)%total;
     rail.scrollTo({left:i*step(),behavior:reduce.matches?'instant':'smooth'});
   }
   function show(i){
     idx=(i+posters.length)%posters.length;
     const p=posters[idx];
     view.alt=one('img',p).alt;view.src=p.href;
     count.value=String(idx+1).padStart(2,'0')+' / '+String(posters.length).padStart(2,'0');
   }
   if(typeof dlg.showModal==='function'){
     posters.forEach((p,i)=>p.addEventListener('click',e=>{
       if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
       e.preventDefault();opener=p;show(i);dlg.showModal();
     }));
     one('.exit',dlg).onclick=()=>dlg.close();
     dlg.addEventListener('close',()=>opener?.focus({preventScroll:true}));
     dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
     dlg.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(idx+(e.key==='ArrowRight'?1:-1))}};
     let x,y;
     view.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
     view.addEventListener('touchend',e=>{
       const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;
       if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4)show(idx+(dx<0?1:-1));
     },{passive:true});
   }
   for (const [s,d] of [['.prev',-1],['.next',1]]){
     one('.section-top '+s).onclick=()=>move(d);
     one(s,dlg).onclick=()=>show(idx+d);
   }
 }
 const search=one('.search');
 if(search){
   const field=one('input',search),rows=all('.faq'),empty=one('.empty');
   function filter(){
     const key=field.value.trim().toLowerCase();let visible=0;
     rows.forEach(row=>{
       row.hidden=!row.textContent.toLowerCase().includes(key);
       if(!row.hidden)visible++;
     });
     empty.hidden=visible!==0;
   }
   search.hidden=false;field.addEventListener('input',filter);filter();
 }
 const quiz=one('.quiz');
 if(quiz){
   const rounds=all('.scenario',quiz),actions=all('.answers button',quiz), next=one('.advance',quiz), prompt=one('.ask h3'), demo=one('.demo'),feedback=one('.why');
   let index=0;
   function reset(i){
     index=i%rounds.length;
     const round=rounds[index],pic=one('img',round).cloneNode();
     pic.loading='eager';
     if(index>=2)pic.classList.add('portrait');
     demo.replaceChildren(pic);
     one('.turn').textContent='0'+(index+1)+' / 0'+rounds.length;
     prompt.textContent=one('summary',round).textContent;
     feedback.textContent='';
     actions.forEach(b=>{b.disabled=false;b.classList.remove('good','miss')});
     next.hidden=true;
   }
   actions.forEach(b=>b.addEventListener('click',()=>{
     const round=rounds[index],answer=round.dataset.answer,ok=b.dataset.act===answer;
     actions.forEach(other=>{other.disabled=true;if(other.dataset.act===answer)other.classList.add('good')});
     if(!ok)b.classList.add('miss');
     feedback.textContent=(ok?quiz.dataset.right+'  ':one('b',round).textContent+' · ')+one('p',round).textContent;
     one('span',next).textContent=index===rounds.length-1?quiz.dataset.again:next.dataset.forward;
     next.hidden=false;next.focus({preventScroll:true});
   }));
   next.onclick=()=>{reset(index+1);prompt.focus({preventScroll:true})};
   reset(0);one('.lessons').hidden=true;one('.desk').hidden=false;
 }
 const toc=all('.contents a');
 if(toc.length){
   const change=()=>toc.forEach(a=>a.classList.toggle('active',a.hash===location.hash));
   addEventListener('hashchange',change);change();
 }
})();

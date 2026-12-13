(() => {
 const root=document.getElementById('operations');
 if(!root)return;
 const list=root.querySelector('.biz-tabs'), tabs=[...list.children];
 const panels=tabs.map(t=>document.getElementById(t.hash.slice(1)));
 const language=document.querySelector('.oc-language');
 const rtl=document.documentElement.dir==='rtl';
 list.setAttribute('role','tablist');
 list.setAttribute('aria-label',root.getAttribute('aria-label'));
 function show(i,focus=false){
  tabs.forEach((t,j)=>{
   const on=j===i;
   t.tabIndex=on?0:-1;
   t.setAttribute('aria-selected',String(on));
   panels[j].hidden=!on;
  });
  if(focus)tabs[i].focus({preventScroll:true});
  if(language) language.hash=panels[i].id;
 }
 function route(){
  const target=document.getElementById(location.hash.slice(1));
  const i=panels.findIndex(p=>p.contains(target));
  if(i<0){if(!location.hash || target===root)show(0);return;}
  show(i);
  if(target.matches('details'))target.open=true;
  if(language)language.hash=target.id;
  requestAnimationFrame(()=>root.scrollIntoView({block:'start',behavior:'instant'}));
 }
 function choose(i,focus){
  show(i,focus);
  history.replaceState(null,'',tabs[i].hash);
 }
 tabs.forEach((t,i)=>{
  const panel=panels[i];
  t.setAttribute('role','tab');
  t.setAttribute('aria-controls',panel.id);
  panel.setAttribute('role','tabpanel');
  panel.setAttribute('aria-labelledby',t.id);
  panel.tabIndex=0;
  t.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button)return;
   e.preventDefault();choose(i,false);
  });
  t.addEventListener('keydown',e=>{
   const delta=rtl?-1:1;
   let j;
   if(e.key==='ArrowRight')j=i+delta;
   else if(e.key==='ArrowLeft')j=i-delta;
   else if(e.key==='Home')j=0;
   else if(e.key==='End')j=tabs.length-1;
   else if(e.key===' ')j=i;
   else return;
   e.preventDefault();choose((j+tabs.length)%tabs.length,true);
  });
 });
 show(0);
 if(language)language.hash='';
 if(location.hash)route();
 window.addEventListener('hashchange',route);
 root.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{
  if(d.open){
   root.querySelectorAll('details[open]').forEach(s=>{if(s!==d)s.open=false});
   if(language)language.hash=d.id;
  }else if(language?.hash==='#'+d.id)language.hash='services';
 }));
})();

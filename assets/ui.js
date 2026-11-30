/* File Spliter: small pop-up menus ("Choose" buttons). A trigger has data-menu="<menu id>"; the menu holds role="menuitem*" buttons. */
(function(){
'use strict';
const items=m=>[...m.querySelectorAll('[role^="menuitem"]')].filter(b=>!b.disabled);
const openMenu=()=>document.querySelector('.menu:not([hidden])');
function trigger(m){return document.querySelector('[data-menu="'+m.id+'"]');}
function close(m,refocus){
  if(!m||m.hidden)return;
  m.hidden=true;m.classList.remove('up');m.style.left='';
  const t=trigger(m);if(t){t.setAttribute('aria-expanded','false');if(refocus)t.focus();}
}
function open(m){
  const cur=openMenu();if(cur&&cur!==m)close(cur);
  const t=trigger(m);
  m.hidden=false;if(t)t.setAttribute('aria-expanded','true');
  // open upwards when there is not enough room below the button (the sticky action bar sits at the bottom)
  m.classList.remove('up');m.style.left='';
  // keep the menu inside the screen sideways (small phones)
  {const q=m.getBoundingClientRect(),over=q.right-(innerWidth-12);if(over>0)m.style.left=Math.max(-(q.left-12),-over)+'px';}
  const r=m.getBoundingClientRect(),room=innerHeight-90;
  if(r.bottom>room){
    const tr=t.getBoundingClientRect();
    if(tr.top>r.height+16||tr.top>innerHeight-room)m.classList.add('up');
  }
  const sel=m.querySelector('[aria-checked="true"]')||items(m)[0];
  if(sel){sel.focus({preventScroll:true});sel.scrollIntoView({block:'nearest'});}
}
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-menu]');
  if(t){
    const m=document.getElementById(t.dataset.menu);
    if(m)(m.hidden?open(m):close(m));
    return;
  }
  const it=e.target.closest('.menu [role^="menuitem"]');
  if(it){close(it.closest('.menu'),true);return;}
  if(!e.target.closest('.menu'))close(openMenu());
});
document.addEventListener('keydown',e=>{
  const m=openMenu();
  if(!m){
    const t=e.target.closest&&e.target.closest('[data-menu]');
    if(t&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();open(document.getElementById(t.dataset.menu));}
    return;
  }
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(m,true);return;}
  if(e.key==='Tab'){close(m);return;}
  const list=items(m);if(!list.length)return;
  const i=list.indexOf(document.activeElement);
  let n=-1;
  if(e.key==='ArrowDown')n=(i+1)%list.length;
  else if(e.key==='ArrowUp')n=(i<=0?list.length:i)-1;
  else if(e.key==='Home')n=0;
  else if(e.key==='End')n=list.length-1;
  if(n>=0){e.preventDefault();list[n].focus();}
},true);
/* a menu must not stay open when its drawer view is swapped or the page is resized */
window.addEventListener('resize',()=>close(openMenu()));
})();

/* drag-and-drop areas: click or Enter/Space opens the same file picker as the Add button; hover highlight while a file is dragged over */
(function(){
  const go=el=>{const b=document.getElementById(el.dataset.dz);if(b&&!b.disabled)b.click();};
  document.addEventListener('click',e=>{const d=e.target.closest('.dz');if(d)go(d);});
  document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('dz')){e.preventDefault();go(e.target);}});
  document.addEventListener('dragover',e=>{const d=e.target.closest&&e.target.closest('.dz');document.querySelectorAll('.dz.over').forEach(x=>{if(x!==d)x.classList.remove('over');});if(d)d.classList.add('over');});
  document.addEventListener('drop',()=>document.querySelectorAll('.dz.over').forEach(x=>x.classList.remove('over')));
})();

/* A local, touch-friendly layer shared by the five course applications. */
(()=>{
 'use strict';
 if(window.DeclicTouchMotion)return;
 const preference=matchMedia('(prefers-reduced-motion: reduce)'),activeAnimations=new Set();
 let enabled=true,lastCelebration=-Infinity,lastPointer=null,refreshQueued=false;
 const counters={presses:0,celebrations:0};
 function reduced(){return preference.matches||document.body.matches('.reduced,.reduced-motion,.reduce-motion,.no-motion,.low-motion,[data-reduced-motion="true"]')||document.getElementById('effectsButton')?.getAttribute('aria-pressed')==='false';}
 function refresh(){enabled=!reduced();document.body.classList.toggle('suite-motion-off',!enabled);document.body.classList.toggle('suite-motion-paused',document.hidden);if(!enabled||document.hidden){for(const animation of activeAnimations)animation.cancel();activeAnimations.clear();document.querySelectorAll('.suite-motion-spark').forEach(node=>node.remove());}}
 function animate(node,frames,options){if(!enabled||document.hidden||typeof node.animate!=='function')return;const animation=node.animate(frames,options);activeAnimations.add(animation);animation.finished.catch(()=>{}).finally(()=>activeAnimations.delete(animation));return animation;}
 const inView='IntersectionObserver'in window?new IntersectionObserver(entries=>{for(const entry of entries)entry.target.classList.toggle('suite-motion-outside',!entry.isIntersecting);}):null;
 function character(){
  const headings=[...document.querySelectorAll('main h1,main h2,#main h1,#main h2,#app h1,#app h2,.workspace h1,.workspace h2')].filter(node=>node.getClientRects().length&&getComputedStyle(node).visibility!=='hidden');
  const heading=headings.find(node=>{const box=node.getBoundingClientRect();return box.top<innerHeight&&box.bottom>60;})||headings.find(node=>node.tagName==='H1')||headings[0];
  const current=document.querySelector('.suite-code-character');
  if(current&&heading&&current.nextElementSibling===heading)return;
  if(current){inView?.unobserve(current);current.remove();}
  if(!heading)return;
  // The existing illustrated presenter stays in charge of its scene.
  if(heading.closest('.slides-stage,.slides-shell,.lesson-cartoon,.adventure-story-dialog'))return;
  const node=document.createElement('span');node.className='suite-code-character';node.setAttribute('aria-hidden','true');node.dataset.suiteCharacter='';
  node.innerHTML='<span class="suite-code-shadow"></span><span class="suite-code-orbit"><span class="suite-code-face suite-code-back"></span><span class="suite-code-face suite-code-left"></span><span class="suite-code-face suite-code-right"></span><span class="suite-code-face suite-code-top"></span><span class="suite-code-face suite-code-bottom"></span><span class="suite-code-face suite-code-front"><span class="suite-code-eyes"></span><span class="suite-code-smile"></span></span></span>';
  heading.before(node);inView?.observe(node);
 }
 function decorate(){refreshQueued=false;character();refresh();}
 function queueRefresh(){if(!refreshQueued){refreshQueued=true;requestAnimationFrame(decorate);}}
 function burst(anchor){
  refresh();if(!enabled||document.hidden||performance.now()-lastCelebration<1600)return;
  lastCelebration=performance.now();counters.celebrations++;
  const box=anchor?.getBoundingClientRect?.(),x=box?Math.min(innerWidth-16,Math.max(16,box.left+box.width/2)):innerWidth/2,y=box?Math.min(innerHeight-16,Math.max(16,box.top+box.height/2)):innerHeight*.45;
  const colors=['#65cbb1','#ffcf69','#6c93d6','#b39be8'];
  for(let i=0;i<8;i++){
   const node=document.createElement('i');node.className='suite-motion-spark';node.setAttribute('aria-hidden','true');node.style.background=colors[i%colors.length];document.body.append(node);
   const angle=Math.PI*2*i/8,distance=44+(i%3)*15,dx=Math.cos(angle)*distance,dy=Math.sin(angle)*distance-24;
   const animation=animate(node,[{transform:`translate(${x}px,${y}px) scale(.9) rotate(0deg)`,opacity:1},{transform:`translate(${x+dx}px,${y+dy}px) scale(.5) rotate(${i%2?95:-95}deg)`,opacity:0}],{duration:500,easing:'cubic-bezier(0.23,1,0.32,1)'});
   if(animation)animation.finished.catch(()=>{}).finally(()=>node.remove());else node.remove();
  }
 }
 document.addEventListener('pointerdown',event=>{
  refresh();if(!enabled||document.hidden||event.button>0)return;
  const button=event.target.closest('button,[role="button"]');
  if(!button||button.disabled||button.getAttribute('aria-disabled')==='true'||button.closest('[data-no-motion],[draggable="true"],.monaco-editor,.cm-editor,.power-bank,.power-slots'))return;
  lastPointer=button;const base=getComputedStyle(button).transform,transform=base==='none'?'':base+' ';
  counters.presses++;animate(button,[{transform:transform+'perspective(600px) rotateX(0deg) scale(1)'},{transform:transform+'perspective(600px) rotateX(5deg) scale(.975)'},{transform:transform+'perspective(600px) rotateX(0deg) scale(1)'}],{duration:160,easing:'cubic-bezier(0.23,1,0.32,1)'});
 },{passive:true});
 // Only explicit success feedback earns a short celebration; typing never does.
 const successObserver=new MutationObserver(records=>{
  for(const record of records){
   const element=record.target.nodeType===1?record.target:record.target.parentElement;
   const feedback=element?.closest?.('[role="status"],.feedback,.power-completion,.success-sketch,#toast,#toast-region');
   if(!feedback||feedback.hidden||!feedback.getClientRects().length)continue;
   const text=feedback.textContent.trim();
   if(text.length<240&&/bravo|bien jou[ée]|r[ée]ussi|exact\s*!|bon travail|mission termin[ée]e|tout est [àa] sa place/i.test(text)&&!/pas encore|incorrect|erreur|n.a pas|impossible/i.test(text)){burst(lastPointer?.isConnected?lastPointer:feedback);break;}
  }
 });
 successObserver.observe(document.body,{childList:true,subtree:true,characterData:true});
 const layoutObserver=new MutationObserver(records=>{if(records.some(record=>[...record.addedNodes].some(node=>node.nodeType===1&&!node.matches('.suite-motion-spark,.suite-code-character'))))queueRefresh();});
 for(const root of document.querySelectorAll('main,#main,#app,.workspace'))layoutObserver.observe(root,{childList:true});
 new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['class','data-reduced-motion']});
 const effects=document.getElementById('effectsButton');if(effects)new MutationObserver(refresh).observe(effects,{attributes:true,attributeFilter:['aria-pressed']});
 preference.addEventListener?.('change',refresh);document.addEventListener('visibilitychange',refresh);document.addEventListener('change',refresh);
 document.addEventListener('click',event=>{if(event.target.closest('button,a,[role="button"]'))queueRefresh();});
 window.DeclicTouchMotion=Object.freeze({get enabled(){return enabled;},get counters(){return {...counters};},refresh,celebrate:burst});
 decorate();
})();

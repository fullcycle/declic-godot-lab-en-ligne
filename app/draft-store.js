(function(){
 'use strict';
 const KEY='declic-godot-lab-drafts-v2',LEGACY='declic-godot-lab-source-v1';
 let classSession=null;
 const clone=v=>JSON.parse(JSON.stringify(v));
 function create(examples,{mode='solo',storage=localStorage,source}={}){
  let state={current:'bonjour',buffers:{}};
  try{const raw=mode==='class'?classSession:JSON.parse(storage.getItem(KEY)||'null');if(raw&&typeof raw==='object'&&raw.buffers&&typeof raw.buffers==='object'&&!Array.isArray(raw.buffers))state=clone(raw);}catch{}
  for(const [id,e] of Object.entries(examples))if(!state.buffers[id]||typeof state.buffers[id].code!=='string')state.buffers[id]={title:e.title,tip:e.tip,code:e.code,original:e.code,kind:'example'};
  if(mode!=='class')try{const old=storage.getItem(LEGACY);if(old!==null&&!state.buffers.legacy)state.buffers.legacy={title:'Mon ancien brouillon',tip:'Ton ancien brouillon est conservé ici. Les exemples ont chacun leur propre version.',code:old,original:old,kind:'legacy'};}catch{}
  if(source){let id=Object.keys(state.buffers).find(k=>state.buffers[k].kind==='imported'&&state.buffers[k].original===source);if(!id){let n=1;while(state.buffers['imported-'+n])n++;id='imported-'+n;state.buffers[id]={title:'Code de l’exercice'+(n>1?' '+n:''),tip:'Ce code vient d’un exercice. Il est séparé des autres exemples ; tes changements restent dans ce brouillon.',code:source,original:source,kind:'imported'};}state.current=id;}
  if(!state.buffers[state.current])state.current='bonjour';
  function persist(){if(mode==='class'){classSession=clone(state);return;}try{storage.setItem(KEY,JSON.stringify(state));}catch{}}
  persist();
  return {get current(){return state.current;},get active(){return state.buffers[state.current];},entries:()=>Object.entries(state.buffers),select(id){if(!state.buffers[id])return false;state.current=id;persist();return true;},update(code){state.buffers[state.current].code=code;persist();},reset(){state.buffers[state.current].code=state.buffers[state.current].original;persist();return state.buffers[state.current].code;},snapshot:()=>clone(state)};
 }
 window.GODOTLAB_DRAFTS=Object.freeze({create,key:KEY,legacyKey:LEGACY,resetSession(){classSession=null;}});
})();

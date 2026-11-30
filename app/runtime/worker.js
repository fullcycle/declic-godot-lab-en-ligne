/* Godot 4.7 single-thread WASM runs in a terminable Worker.
 * Only the small console laboratory uses the DOM facade; this is not the full editor. */
'use strict';
self.window=self;
self.HTMLCanvasElement=OffscreenCanvas;
self.screen={width:64,height:64};
self.innerWidth=64;self.innerHeight=64;self.devicePixelRatio=1;
function element(tag='div'){
 const el=tag==='canvas'?new OffscreenCanvas(64,64):{};
 Object.assign(el,{style:{},id:'canvas',tabIndex:-1,parentElement:{appendChild(){},removeChild(){},insertBefore(){}},
  addEventListener(){},removeEventListener(){},appendChild(){},remove(){},focus(){},blur(){},
  setAttribute(){},getAttribute(){return null;},insertAdjacentElement(){},
  getBoundingClientRect(){return {x:0,y:0,left:0,top:0,width:64,height:64};}});
 return el;
}
const canvas=element('canvas');
self.document={title:'GodotLab',body:element(),head:element(),activeElement:canvas,visibilityState:'visible',hidden:false,
 createElement:element,getElementById:()=>canvas,getElementsByTagName:t=>t==='canvas'?[canvas]:[],
 querySelector:()=>null,addEventListener(){},removeEventListener(){},hasFocus:()=>true};
self.getComputedStyle=()=>({getPropertyValue:()=>'',position:'static'});
self.alert=()=>{};self.prompt=()=>null;self.open=()=>null;
const nativeFetch=self.fetch.bind(self);
self.fetch=async function(input,options){
 const href=typeof input==='string'?input:input.url;
 if(/\/lab\.wasm$/.test(new URL(href,self.location.href).pathname)){
  const manifest=await (await nativeFetch(new URL('wasm-parts.json',self.location.href))).json();
  const parts=await Promise.all(manifest.chunks.map(async name=>{
   const response=await nativeFetch(new URL(name,self.location.href));if(!response.ok)throw Error('Moteur manquant : '+name);return response.arrayBuffer();
  }));
  const bytes=new Uint8Array(manifest.size);let at=0;for(const part of parts){bytes.set(new Uint8Array(part),at);at+=part.byteLength;}
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
  if(hash!==manifest.sha256)throw Error('Le moteur téléchargé est incomplet. Recharge le cours.');
  return new Response(bytes,{headers:{'Content-Type':'application/wasm'}});
 }
 return nativeFetch(input,options);
};
const output=(...parts)=>{
 const raw=parts.join(' '),message=raw.startsWith('__GODOTLAB__')?raw.slice(12):raw;
 self.postMessage({type:'output',message});
};
self.addEventListener('error',e=>self.postMessage({type:'error',message:e.message}));
importScripts('lab.js');
const engine=new Engine({executable:new URL('lab',self.location.href).href,
 mainPack:new URL('lab.pck',self.location.href).href,canvas,args:['--audio-driver','Dummy'],
 canvasResizePolicy:0,focusCanvas:false,experimentalVK:false,persistentPaths:[],
 onPrint:output,onPrintError:(...parts)=>output('Erreur : '+parts.join(' '))});
engine.startGame().catch(error=>self.postMessage({type:'error',message:error.stack||error.message}));
self.addEventListener('message',event=>{if(event.data?.type==='run'){
 try{if(typeof self.GodotLabRun!=='function')throw Error('Le moteur démarre encore.');self.GodotLabRun(event.data.source);}
 catch(error){self.postMessage({type:'error',message:error.message});}
}});

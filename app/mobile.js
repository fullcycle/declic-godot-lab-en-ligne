(()=>{
 'use strict';
 const keys=['declic-godot-profile-v1','declic-godot-lab-drafts-v2','declic-godot-lab-source-v1'];
 const projects=['01-depart','02-joueur','03-collisions','04-cristaux','05-interface','06-jeu-final'];
 const tools=document.createElement('div');tools.className='mobile-tools';
 tools.innerHTML='<button id="mobile-export">Exporter ma progression</button><button id="mobile-import">Reprendre une sauvegarde</button><button id="mobile-save-script">Télécharger mon script .gd</button><button id="mobile-install" hidden>Installer sur cet appareil</button><p class="offline-state" role="status" id="offline-state">Préparation du cours hors ligne…</p><input type="file" id="mobile-file" accept=".json,application/json" hidden>';
 document.querySelector('.rail-foot').prepend(tools);
 const $=id=>document.getElementById(id),state=$('offline-state');
 function notify(message){state.textContent=message;}
 async function download(name,blob){
  // Android native wrapper handles blob downloads too. Browser uses its standard download manager.
  if(window.DeclicAndroid?.saveBase64){const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=reject;r.readAsDataURL(blob);});return await window.DeclicAndroid.saveBase64(name,blob.type||'application/octet-stream',data);}
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);return true;
 }
 window.godotlab=Object.freeze({
  async listProjects(){return {ok:true,items:projects.slice()};},
  async copyProject(name){try{if(!projects.includes(name))throw Error('Projet inconnu.');const r=await fetch('projects/'+name+'.zip');if(!r.ok)throw Error('Le projet ne peut pas être téléchargé. Prépare le mode hors ligne avec une connexion.');const saved=await download('DeclicGodotLab-'+name+'.zip',new Blob([await r.arrayBuffer()],{type:'application/zip'}));return saved?{ok:true,path:name+'.zip'}:{ok:false,canceled:true};}catch(e){return {ok:false,error:e.message};}},
  async openLink(url){try{const u=new URL(url);if(u.protocol!=='https:'||!['docs.godotengine.org','godotengine.org','github.com'].includes(u.hostname))throw Error('Lien non prévu.');window.open(u.href,'_blank','noopener');return {ok:true};}catch(e){return {ok:false,error:e.message};}}
 });
 function snapshot(){return {format:'declic-godot-backup',version:1,savedAt:new Date().toISOString(),data:Object.fromEntries(keys.map(key=>[key,localStorage.getItem(key)]))};}
 $('mobile-export').onclick=async()=>{try{const saved=await download('Declic-Godot-progression-'+new Date().toISOString().slice(0,10)+'.json',new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'}));notify(saved?'Sauvegarde téléchargée. Garde-la pour reprendre sur un autre appareil.':'Export annulé. Ta progression reste sur cet appareil.');}catch(e){notify('Export impossible : '+e.message);}};
 $('mobile-save-script').onclick=async()=>{const editor=$('gd-source');if(!editor){notify('Ouvre « Coder en GDScript » pour télécharger le script affiché.');document.querySelector('[data-view="code-lab"]').click();return;}try{const saved=await download('mon-script.gd',new Blob([editor.value],{type:'text/plain;charset=utf-8'}));notify(saved?'Script téléchargé. Il peut être ouvert dans Godot.':'Téléchargement annulé. Ton script reste dans le labo.');}catch(e){notify(e.message);}};
 $('mobile-import').onclick=()=>$('mobile-file').click();
 function validate(value){
  if(!value||value.format!=='declic-godot-backup'||value.version!==1||!value.data||typeof value.data!=='object'||Array.isArray(value.data))throw Error('Ce fichier n’est pas une sauvegarde Déclic Godot.');
  if(Object.keys(value.data).some(key=>!keys.includes(key)))throw Error('Cette sauvegarde contient des données inconnues.');
  for(const key of keys){const raw=value.data[key];if(raw!==null&&raw!==undefined&&typeof raw!=='string')throw Error('Sauvegarde invalide.');if(raw&&key!=='declic-godot-lab-source-v1'){const parsed=JSON.parse(raw);if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('Sauvegarde invalide.');}}
  return value;
 }
 $('mobile-file').onchange=async event=>{
  const file=event.target.files[0];event.target.value='';if(!file)return;
  try{
   if(file.size>8*1024*1024)throw Error('Cette sauvegarde est trop volumineuse.');const backup=validate(JSON.parse(await file.text()));
   const dialog=document.createElement('dialog');dialog.className='backup-note';
   dialog.innerHTML='<h2>Reprendre cette sauvegarde ?</h2><p>Elle remplacera les brouillons et la progression de cet appareil. Tes fichiers Godot ne sont pas modifiés. Tu peux d’abord exporter ton travail actuel avec le bouton du menu.</p><div><button data-cancel>Garder mon travail actuel</button><button class="primary" data-accept>Reprendre la sauvegarde</button></div>';
   document.body.append(dialog);dialog.querySelector('[data-cancel]').onclick=()=>{dialog.close();dialog.remove();};
   dialog.querySelector('[data-accept]').onclick=()=>{const previous=snapshot().data;try{for(const key of keys){if(backup.data[key]==null)localStorage.removeItem(key);else localStorage.setItem(key,backup.data[key]);}location.reload();}catch(error){for(const key of keys)if(previous[key]===null)localStorage.removeItem(key);else localStorage.setItem(key,previous[key]);notify('Reprise annulée : '+error.message);dialog.close();dialog.remove();}};
   dialog.showModal();
  }catch(error){notify(error.message);}
 };
 const rail=document.querySelector('.rail'),closeMenu=document.createElement('button');
 closeMenu.className='close-mobile-menu';closeMenu.textContent='Fermer les chapitres ×';closeMenu.onclick=()=>rail.classList.remove('open');rail.prepend(closeMenu);
 document.addEventListener('pointerdown',event=>{if(rail.classList.contains('open')&&!rail.contains(event.target)&&!event.target.closest('.mobile-menu'))rail.classList.remove('open');});
 document.addEventListener('keydown',event=>{if(event.key==='Escape')document.querySelector('.rail').classList.remove('open');});
 let installPrompt;window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;$('mobile-install').hidden=false;});
 $('mobile-install').onclick=async()=>{if(!installPrompt)return;await installPrompt.prompt();installPrompt=null;$('mobile-install').hidden=true;};
 if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').then(async registration=>{
  await navigator.serviceWorker.ready;
  notify('Cours prêt hors ligne. Pense à exporter tes brouillons avant de changer d’appareil.');
  registration.addEventListener('updatefound',()=>{const worker=registration.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)notify('Une mise à jour est prête. Exporte ton travail, puis ferme et rouvre le cours.');});});
 }).catch(()=>notify('Le cours fonctionne. Le mode hors ligne n’a pas pu être préparé : garde une connexion pour le moment.'));}
 else notify('Le mode hors ligne nécessite un navigateur récent. Exporte régulièrement tes brouillons.');
 window.DECLIC_MOBILE=Object.freeze({snapshot,validate,download});
})();

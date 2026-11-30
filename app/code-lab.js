(function(){
 'use strict';
 const examples={
  bonjour:{title:'Un premier message',tip:'Remplace « explorateur » par ton prénom, puis lance le script.',code:'extends Node\n\nfunc _ready():\n    print("Bonjour, explorateur !")\n'},
  points:{title:'Un compteur de cristaux',tip:'Change 2 en 3. Quelle valeur est affichée après l’ajout ?',code:'extends Node\n\nfunc _ready():\n    var cristaux: int = 2\n    cristaux += 1\n    print("Cristaux : ", cristaux)\n'},
  condition:{title:'Ouvrir le portail',tip:'Essaie 1, puis 3 cristaux. Observe le message qui change.',code:'extends Node\n\nfunc _ready():\n    var cristaux: int = 1\n    if cristaux >= 3:\n        print("Le portail est ouvert !")\n    else:\n        print("Il manque encore des cristaux.")\n'},
  fonction:{title:'Une fonction qui calcule',tip:'Change les deux nombres de ajouter(4, 2), puis prédis le résultat.',code:'extends Node\n\nfunc ajouter(a: int, b: int) -> int:\n    return a + b\n\nfunc _ready():\n    print("Total : ", ajouter(4, 2))\n'}
 };
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function color(line){let s='',at=0;const re=/(#[^\n]*|"(?:\\.|[^"\\])*"|\b(?:extends|func|var|return|if|else|elif|for|while|in|true|false|int|float|String|Node|print)\b|\b\d+(?:\.\d+)?\b)/g;for(const m of line.matchAll(re)){s+=esc(line.slice(at,m.index));const cl=m[0][0]==='#'?'tok-comment':m[0][0]==='"'?'tok-string':/^\d/.test(m[0])?'tok-number':'tok-key';s+='<span class="'+cl+'">'+esc(m[0])+'</span>';at=m.index+m[0].length;}return s+esc(line.slice(at));}
 window.GODOTLAB_CODE_LAB={mount(host,options={}){
  let disposed=false,guest=null,poll=0,watchdog=0,loading=0,ready=false;
  const drafts=window.GODOTLAB_DRAFTS.create(examples,options),source=drafts.active.code;
  host.innerHTML='<div class="good-note"><b>Du vrai GDScript, dans le vrai moteur Godot.</b><br>Ce petit labo sert aux scripts autonomes qui commencent par <code>extends Node</code>. Les exemples qui utilisent Player, HUD ou GameManager doivent être testés dans le projet fourni : ces nœuds ne sont pas créés ici.</div><div class="lab-examples">'+Object.entries(examples).map(([id,e])=>'<button data-example="'+id+'">'+esc(e.title)+'</button>').join('')+'</div><p class="lab-challenge" id="lab-tip">'+esc(examples.bonjour.tip)+'</p><div class="gd-workspace"><section><h2>Ton script</h2><p class="small-note">Écris dans la zone ci-dessous. La touche Tab ajoute quatre espaces. Les numéros de ligne ne font pas partie du code.</p><div class="live-editor"><pre aria-hidden="true" id="gd-colors"></pre><textarea id="gd-source" wrap="off" spellcheck="false" aria-label="Ton script GDScript, modifiable"></textarea></div><div class="exercise-actions"><button class="primary" id="gd-run" disabled>Lancer le script ▶</button><button id="gd-stop">Arrêter / relancer le moteur</button><button id="gd-copy">Copier le script</button></div><p class="small-note">Une boucle sans fin ? Le moteur s’arrête au bout de 6 secondes pour garder le cours utilisable. Pour les jeux complets, utilise l’éditeur Godot.</p></section><section><h2>Ce qui se passe</h2><p class="runtime-state" id="gd-status" role="status">Chargement du moteur local…</p><pre class="runtime-console" id="gd-console" aria-label="Console GDScript" aria-live="polite"></pre><div class="runtime-guest" id="gd-guest"></div><p class="small-note">L’affichage Godot est au-dessus ; les messages <code>print()</code> apparaissent dans la console. Aucun code ni brouillon n’est envoyé sur Internet.</p></section></div>';
  const $=s=>host.querySelector(s),input=$('#gd-source'),paint=$('#gd-colors'),output=$('#gd-console'),status=$('#gd-status'),run=$('#gd-run');
  $('#gd-guest').insertAdjacentHTML('beforebegin','<div class="runtime-summary"><svg viewBox="0 0 80 80" aria-hidden="true"><rect x="13" y="13" width="54" height="54" rx="14" fill="#8cdbc4" stroke="#285f72" stroke-width="3"/><path d="m32 29-10 11 10 11m16-22 10 11-10 11M44 25l-8 30" stroke="#285f72" stroke-width="4" fill="none" stroke-linecap="round"/></svg><span><b>GDScript → Godot → résultat</b><small>Un vrai moteur, directement sur cet appareil.</small></span></div>');
  $('#gd-guest').nextElementSibling.innerHTML='Les messages <code>print()</code> apparaissent dans cette console. Ce labo ne contient pas la scène complète du jeu. Aucun code ni brouillon n’est envoyé sur Internet.';
  function sync(){paint.innerHTML=input.value.split('\n').map((line,i)=>'<span class="live-line"><i>'+String(i+1)+'</i>'+color(line)+'</span>').join('\n');paint.scrollTop=input.scrollTop;paint.scrollLeft=input.scrollLeft;drafts.update(input.value);}
  function log(message){output.textContent=(output.textContent+message+'\n').slice(-32000);output.scrollTop=output.scrollHeight;}
  input.value=source;sync();input.addEventListener('input',sync);input.addEventListener('scroll',sync);
  input.addEventListener('keydown',event=>{if(event.key==='Tab'){event.preventDefault();input.setRangeText('    ',input.selectionStart,input.selectionEnd,'end');sync();}});
  function exampleButtons(){const bar=host.querySelector('.lab-examples');bar.innerHTML=drafts.entries().map(([id,e])=>'<button data-example="'+esc(id)+'" aria-pressed="'+(id===drafts.current)+'">'+esc(e.title)+'</button>').join('');for(const button of bar.querySelectorAll('[data-example]'))button.addEventListener('click',()=>{drafts.update(input.value);drafts.select(button.dataset.example);input.value=drafts.active.code;sync();$('#lab-tip').textContent=drafts.active.tip;$('#gd-restore-confirm').hidden=true;exampleButtons();input.focus();});}
  $('#lab-tip').textContent=drafts.active.tip;
  host.querySelector('.exercise-actions').insertAdjacentHTML('beforeend','<button id="gd-restore">Reprendre cet exemple au départ</button>');
  host.querySelector('.exercise-actions').insertAdjacentHTML('afterend','<div id="gd-restore-confirm" class="restore-confirm" role="group" aria-label="Confirmer la restauration" hidden><p>Remplacer uniquement le brouillon de « <strong id="gd-restore-name"></strong> » par sa version de départ ? Tes autres exemples seront conservés.</p><button id="gd-restore-cancel">Garder mon brouillon</button><button id="gd-restore-yes">Oui, reprendre cet exemple</button></div><p class="small-note">Chaque exemple garde son propre brouillon. Changer d’exemple n’efface rien. '+(options.mode==='class'?'Les essais de classe sont séparés des essais personnels et ne sont pas enregistrés sur cet appareil.':'Les brouillons personnels sont conservés sur cet appareil.')+'</p>');
  $('#gd-restore').addEventListener('click',()=>{if(input.value===drafts.active.original){status.textContent='Cet exemple est déjà dans sa version de départ.';return;}$('#gd-restore-name').textContent=drafts.active.title;$('#gd-restore-confirm').hidden=false;$('#gd-restore-cancel').focus();});
  $('#gd-restore-cancel').addEventListener('click',()=>{$('#gd-restore-confirm').hidden=true;$('#gd-restore').focus();});
  $('#gd-restore-yes').addEventListener('click',()=>{input.value=drafts.reset();sync();$('#gd-restore-confirm').hidden=true;status.textContent='Cet exemple est revenu à sa version de départ. Les autres brouillons sont conservés.';input.focus();});
  exampleButtons();
  $('#gd-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(input.value);status.textContent='Script copié, sans les numéros de ligne.';}catch{status.textContent='Sélectionne le code, puis utilise Ctrl+C.';}});
  function stop(){clearTimeout(watchdog);clearTimeout(loading);ready=false;run.disabled=true;if(guest){guest.terminate();guest=null;}}
  async function load(){
   stop();if(disposed)return;status.textContent='Chargement du vrai moteur Godot…';
   if(!window.Worker||!window.OffscreenCanvas){status.textContent='Ce navigateur doit être mis à jour pour exécuter le moteur. Le cours et les brouillons restent disponibles.';return;}
   const ownGuest=guest=new Worker('runtime/worker.js');
   ownGuest.onmessage=event=>{
    if(disposed||guest!==ownGuest)return;
    const {type,message}=event.data;
    if(type==='error'){clearTimeout(watchdog);clearTimeout(loading);log(message);status.textContent='Le moteur signale un problème. Vérifie le code ou relance le moteur.';run.disabled=false;return;}
    if(message==='READY'){ready=true;run.disabled=false;clearTimeout(loading);status.textContent='Moteur prêt. Modifie le script, puis lance-le.';return;}
    if(message==='DONE'){clearTimeout(watchdog);run.disabled=false;status.textContent='Script exécuté. Regarde les messages ci-dessous.';return;}
    log(message);
   };
   ownGuest.onerror=event=>{if(guest!==ownGuest)return;log(event.message);clearTimeout(watchdog);clearTimeout(loading);status.textContent='Le moteur ne répond plus. Utilise Arrêter / relancer le moteur.';};
   loading=setTimeout(()=>{if(!ready)status.textContent='Le moteur se prépare encore. Garde cette page ouverte ou relance-le si nécessaire.';},25000);
  }
  run.addEventListener('click',()=>{
   if(!ready||!guest)return;if(input.value.length>20000){status.textContent='Garde un petit script de moins de 20 000 caractères dans ce labo.';return;}
   output.textContent='';run.disabled=true;status.textContent='Exécution en cours…';
   watchdog=setTimeout(()=>{stop();status.textContent='Le script a dépassé 6 secondes. Le moteur a été arrêté ; vérifie tes boucles, puis relance-le.';},6000);
   guest.postMessage({type:'run',source:input.value});
  });
  $('#gd-stop').addEventListener('click',()=>{output.textContent='';load();});
  load();return()=>{disposed=true;stop();};
 }};
})();

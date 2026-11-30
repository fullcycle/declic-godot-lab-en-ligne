/* Captures du véritable éditeur Godot 4.7, depuis une copie QA du projet. */
window.GODOTLAB_CAPTURES=(()=>{
 const capture=(file,caption)=>({src:'assets/captures/'+file+'.png',caption,alt:caption});
 const overview=capture('editeur-vue-2d','Photo de repérage du projet final, pas une scène à reproduire dès le début. À gauche : Scène et Système de fichiers ; au centre : la vue 2D ; à droite : l’Inspecteur. Au chapitre 1, ta propre scène ne contient que Main et reste vide.');
 const player=capture('editeur-joueur','La scène Player du point de contrôle final : Sprite2D dessine le personnage, CollisionShape2D définit sa forme. Camera2D sera abordée plus tard.');
 const script=capture('editeur-script-joueur','Le vrai player.gd du jeu final dans l’éditeur de scripts. Les couleurs et les numéros de ligne aident à se repérer. Le cours introduit ses instructions progressivement.');
 const manager=capture('editeur-gamemanager','Le vrai script GameManager du projet. Son activation se trouve dans Projet > Paramètres du projet > Généraux > Chargement automatique (Globals > Autoload en anglais).');
 const first=capture('editeur-premier-script','Un premier script très court dans le véritable éditeur : extends Node, la fonction _ready() et un message print(). Les couleurs et les numéros de ligne aident à lire le code.');
 const signal=capture('editeur-signaux','Le script HUD écoute les annonces du GameManager. Les connexions visibles dans le code relient les informations de la partie à leur affichage.');
 const zone=capture('editeur-zone','La scène Coin est une Area2D avec une forme de détection. Elle repère le joueur ; ce n’est pas un mur.');
 const novice=(id,caption)=>capture('editeur-novice-'+id,caption);
 return {
  'editor-overview':novice('c01','Chapitre 1 : la scène de départ Main est vide. Scène contient Main ; Système de fichiers contient scenes/main.tscn et les images du dossier assets.'),'player-tree':novice('c02','Chapitre 2 : Player est un CharacterBody2D avec exactement deux enfants, Sprite2D et CollisionShape2D. Aucune image ni forme n’est encore attribuée ; l’avertissement à cette étape est normal.'),'coordinates':novice('c03','Chapitre 3 : Player est sélectionné à l’origine. Transform > Position affiche X = 0 et Y = 0 ; les deux enfants conservent aussi une position locale nulle.'),
  'player-collision':capture('editeur-sprite','Sprite2D sélectionné : son image est visible au centre. La forme physique, séparée, se règle dans CollisionShape2D.'),
  'first-script':novice('c05','Chapitre 5 : scripts/player.gd est attaché à Player et hérite de CharacterBody2D. _ready affiche « Mission Lucioles : prêt ! » dans Sortie. Player est placé en (160, 160) pour le test F6.'),'export-inspector':capture('editeur-vue-2d','Player sélectionné : la variable exportée Speed apparaît dans l’Inspecteur à droite. Sa valeur est 220 dans ce point de contrôle.'),
  'script-output':first,'functions-script':first,'condition-script':novice('c09','Chapitre 9 : un script autonome extends Node, dans la scène Conditions. Avec 2 cristaux pour un objectif de 3, la branche else affiche « Il manque des cristaux. » dans Sortie. La scène vient d’être exécutée avec F6 puis arrêtée avec F8.'),
  'input-map':capture('editeur-input-map','Onglet Contrôles : move_left reçoit Left, move_right reçoit Right. Le bouton + à droite de chaque ligne permet d’ajouter une touche. A/Q et W/Z couvrent les dispositions de clavier utilisées dans le cours.'),'movement-script':script,
  'world-collisions':capture('editeur-collision','Une forme de mur est sélectionnée dans World. L’Inspecteur affiche ses réglages de forme et de position.'),
  'scene-instances':novice('c13','Chapitre 13 : Main contient Player, un mur et les trois instances Coin1, Coin2, Coin3 de scenes/coin.tscn. Leur dessin vient de assets/crystal.svg. Ni compteur, ni portail, ni menu de victoire ne sont encore ajoutés.'),'area-signal':zone,'signals':signal,'editor-autoload':capture('editeur-autoload','Généraux > Chargement automatique : la ligne GameManager pointe vers res://scripts/game_manager.gd et sa case Activer est cochée.'),
  'editor-hud':capture('editeur-hud','HUD est un CanvasLayer. CounterLabel affiche le nombre de cristaux et se place dans la scène d’interface, indépendamment du déplacement du joueur.'),
  'editor-script':script,'editor-timer':capture('editeur-timer','Le Timer Clock du vrai projet, sélectionné dans Main. Son signal timeout fera avancer le compteur de temps.'),
  'editor-animation':capture('editeur-animation','AnimationPlayer appartient à la scène Coin. La frise d’animation de Godot apparaît en bas de l’éditeur.'),
  'editor-camera':capture('editeur-camera','Camera2D est enfant de Player. Ses limites et les réglages de lissage se lisent dans l’Inspecteur à droite.'),
  'editor-audio':capture('editeur-audio','CollectSound est un AudioStreamPlayer dans Main. Il joue le petit son de collecte du projet.'),
  'editor-pause':capture('editeur-interface','La scène HUD contient déjà VictoryPanel et PausePanel. On utilise ces éléments existants plutôt que d’ajouter un deuxième menu.'),
  'editor-save':manager,'editor-debug':script,
  'editor-layers':player,'editor-tilemap':overview,'editor-export':capture('editeur-export','La vraie fenêtre d’export au premier lancement, avant d’ajouter un profil. Clique sur Ajouter… en haut à droite et choisis Windows Desktop, puis suis les étapes du cours.'),
  'game-victory':capture('jeu-victoire','Le vrai jeu Godot : le panneau de réussite apparaît après les trois collectes et l’entrée dans le portail. Il propose de rejouer. Cette image montre le jeu lancé, pas l’éditeur.')
 };
})();

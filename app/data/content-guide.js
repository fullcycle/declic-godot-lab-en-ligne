(function(){
 'use strict';
 const locations={
 c01:['Ce cours pour copier le départ, puis gestionnaire de projets Godot','Ta copie DeclicGodotLab-01-depart/project.godot','Ouvre Les vrais projets Godot dans le menu et copie 01-depart dans tes documents : le dossier DeclicGodotLab-01-depart est créé. Importe ensuite son fichier project.godot dans Godot.','Une scène Main vide, avec les images déjà rangées dans assets, qui peut être enregistrée et lancée.'],
 c02:['Éditeur Godot · panneau Scène','scenes/player.tscn','Crée une racine Player de type CharacterBody2D et ajoute ses deux enfants.','Trois nœuds dans Scène, enregistrés dans un seul fichier player.tscn.'],
 c03:['Éditeur Godot · Inspecteur → Transform → Position','scenes/player.tscn','Sélectionne un nœud, puis change X ou Y dans l’Inspecteur.','Le nœud se déplace dans la vue 2D ; aucun script n’est nécessaire.'],
 c04:['Éditeur Godot · Système de fichiers et Inspecteur','scenes/player.tscn','Glisse assets/player.svg dans Texture du Sprite2D, puis règle la forme de CollisionShape2D.','Un joueur visible, avec une forme centrée qui servira aux collisions.'],
 c05:['Éditeur Godot · espace Script','scripts/player.gd, attaché au nœud Player','Ouvre player.tscn, sélectionne Player, puis attache le script indiqué.','Un message dans le panneau Sortie après le lancement de la scène.'],
 c06:['Éditeur Godot · espace Script et Inspecteur','scripts/player.gd, attaché à Player','Ajoute les variables au-dessus des fonctions ; règle speed sur Player dans l’Inspecteur.','Les valeurs s’affichent dans Sortie ; speed est réglable dans l’Inspecteur.'],
 c07:['Éditeur Godot · nouvelle scène d’essai Node','scripts/calculs_essai.gd','Crée une scène Autre nœud → Node, nomme-la Calculs et enregistre scenes/calculs_essai.tscn. Attache-lui scripts/calculs_essai.gd.','Avec F6, Sortie annonce combien de cristaux il manque. Ne modifie pas player.gd pour cet essai.'],
 c08:['Éditeur Godot · nouvelle scène d’essai Node','scripts/fonctions_essai.gd','Crée une scène Node nommée Fonctions, enregistre scenes/fonctions_essai.tscn, puis attache scripts/fonctions_essai.gd.','Les appels de fonctions produisent des messages dans Sortie lorsque tu lances cette scène avec F6.'],
 c09:['Éditeur Godot · nouvelle scène d’essai Node','scripts/conditions_essai.gd','Crée une scène Node nommée Conditions, enregistre scenes/conditions_essai.tscn, puis attache scripts/conditions_essai.gd.','Avec F6, un seul des deux messages apparaît selon la condition.'],
 c10:['Éditeur Godot · paramètres du projet, puis espace Script','Contrôles / Input Map, puis scripts/player.gd','Retrouve les quatre actions déjà préparées dans 01-depart et vérifie leurs flèches. Ajoute uniquement ce qui manque dans un projet vide, puis écris le test d’appui dans Player.','Un appui sur la flèche gauche donne un message dans Sortie.'],
 c11:['Éditeur Godot · espace Script','scripts/player.gd, dans player.tscn','Conserve les quatre actions créées au chapitre 10 et remplace le test d’entrée par le déplacement fourni.','Le joueur se déplace avec les flèches ; sa vitesse diagonale reste cohérente.'],
 c12:['Éditeur Godot · vue 2D, Scène et Inspecteur','scenes/main.tscn et scenes/player.tscn','Ajoute une instance de player.tscn dans Main, puis prépare les murs et leurs formes.','Le personnage se déplace dans Main et s’arrête devant les murs.'],
 c13:['Éditeur Godot · Scène et Système de fichiers','scenes/coin.tscn, puis scenes/main.tscn','Crée Coin avec assets/crystal.svg dans la Texture de son Sprite2D, puis glisse coin.tscn trois fois dans Main. Le script d’instanciation se teste dans une scène Node2D séparée.','Trois instances du même modèle peuvent être placées séparément.'],
 c14:['Éditeur Godot · Scène, Groupes et Signaux','scenes/coin.tscn et scripts/coin.gd','Ajoute Player au groupe Player. Pour Coin, coche Layer 3 Objets et Mask 2 Joueur ; puis connecte body_entered à la fonction indiquée.','Le cristal détecte le joueur de la couche 2, annonce la collecte et disparaît une seule fois.'],
 c15:['Éditeur Godot · scène d’essai Node SignalLab','scripts/signals_essai.gd','Crée SignalLab, attache le script, puis relie ton signal à une fonction avant de l’émettre.','Le texte envoyé par le signal apparaît dans Sortie. La dernière étape prépare la copie 05-interface.'],
 c16:['Éditeur Godot · copie du projet 05-interface','scripts/game_manager.gd','Ouvre la copie MissionLucioles-interface préparée au chapitre 15. Lis le script existant sans le remplacer par l’extrait.','Le compteur partagé augmente et les autres systèmes du jeu continuent de fonctionner.'],
 c17:['Éditeur Godot · copie du projet 05-interface','scenes/hud.tscn et scripts/hud.gd','Retrouve CounterLabel dans HUD et modifie seulement les textes demandés dans le script existant.','Le compteur change de mots sans perdre ses valeurs ni casser les menus.'],
 c18:['Éditeur Godot · nouvelle scène d’essai Node','experiments/listes.tscn et experiments/listes.gd','Crée un Node nommé Listes, enregistre sa scène et attache le script dans experiments.','F6 affiche les éléments du tableau, puis un compte à rebours qui se termine.'],
 c19:['Éditeur Godot · nouvelle scène d’essai Node','experiments/hasard.tscn et experiments/hasard.gd','Crée un Node nommé Hasard, enregistre sa scène et attache le script indiqué.','F6 affiche les données du dictionnaire et des choix aléatoires.'],
 c20:['Éditeur Godot · nouvelle scène d’essai Node','experiments/attente.tscn et experiments/attente.gd','Crée un Node d’essai, ajoute un Timer enfant ReminderTimer et attache le script au parent.','Le message retardé apparaît après l’attente, sans bloquer les autres traitements.'],
 c21:['Éditeur Godot · nouvelle scène d’essai Node2D','experiments/animation_essai.gd','Crée AnimationEssai avec un Sprite2D enfant visible. Attache le script à la racine Node2D, pas au Sprite2D.','La taille de l’image évolue, puis revient à sa valeur de départ.'],
 c22:['Éditeur Godot · copie du projet et scène Player','scenes/player.tscn · nœud Camera2D','Ajoute Camera2D sous Player. Le script d’essai de ce chapitre s’attache à Camera2D, pas à Player.','Le cadrage suit le personnage ; le HUD reste fixé à l’écran.'],
 c23:['Éditeur Godot · copie du projet 05-interface','scenes/main.tscn et scripts/level.gd','Retrouve le lecteur CollectSound existant. Lis l’extrait audio sans remplacer le script complet de Main.','Un son accompagne chaque collecte, pas une remise à zéro.'],
 c24:['Éditeur Godot · scène HUD du projet fourni','scenes/hud.tscn et scripts/hud.gd','Retrouve PausePanel et les fonctions existantes. Ne remplace pas tout hud.gd par l’extrait présenté.','Échap ouvre la pause ; Reprendre et Recommencer fonctionnent encore pendant celle-ci.'],
 c25:['Éditeur Godot · nouvelle scène d’essai Node','scenes/save_test.tscn et scripts/save_test.gd','Crée SaveTest et attache le script d’essai. Les données seront écrites dans user://, pas dans le fichier du script.','Deux lancements permettent de retrouver le meilleur score conservé.'],
 c26:['Éditeur Godot · nouvelle scène d’essai Node','scenes/debug_test.tscn et scripts/debug_test.gd','Crée DebugTest et attache son script. Commence par observer puis corriger la petite erreur volontaire.','Le message d’erreur disparaît ; les valeurs et les assertions confirment la règle.'],
 c27:['Éditeur Godot · copie du projet fourni','scenes/player.tscn · nœud WallRay ; scripts/wall_ray.gd','Prépare le RayCast2D nommé WallRay dans les étapes. Attache son script au rayon, pas au joueur.','Le message indique si le rayon rencontre un mur autorisé par son masque.'],
 c28:['Éditeur Godot · copie de Main pour un essai de tuiles','scenes/tile_test.tscn · nœud Floor ; scripts/floor_test.gd','Enregistre une copie de Main sous scenes/tile_test.tscn avant de suivre les étapes. Ajoute Floor au bon rang et attache le script à ce TileMapLayer.','Le sol est derrière les murs et le joueur ; le code ajoute une tuile dans la case indiquée.'],
 c29:['Éditeur Godot · menu Projet → Exporter','Distribution/MissionLucioles','Vérifie d’abord F5, puis fabrique un export dans un dossier distinct du projet source.','Le jeu exporté et ses ressources peuvent être lancés sans l’éditeur.'],
 c30:['Éditeur Godot · nouvelle copie du projet 06-jeu-final','Station-VotrePrenom/project.godot','Commence par jouer à ta copie intacte. Ensuite seulement, adapte les textes et la règle de fin dans les fichiers indiqués.','Une mission courte, compréhensible, testée et distribuable.']
 };
 const editorKinds={
 'C01-E01':'file-tree','C01-E02':'actions','C01-E03':'settings',
 'C02-E01':'scene-tree','C02-E02':'scene-tree','C02-E03':'scene-tree',
 'C03-E01':'result','C03-E02':'settings','C03-E03':'result',
 'C04-E01':'settings','C04-E02':'settings','C04-E03':'scene-tree'
 };
 const readonly=new Set(['c16','c17','c23','c24']);
 for(const c of [...window.GODOTLAB_A,...window.GODOTLAB_B]){
  const [tool,target,firstAction,expected]=locations[c.id];
  c.workspace={tool,target,firstAction,expected,readOnlyExample:readonly.has(c.id)};
  c.code.contentKind=c.id==='c02'?'scene-tree':c.code.source?'gdscript':'none';
  for(const x of c.exercises){x.contentKind=x.kind==='editor'?editorKinds[x.id]:'gdscript';x.workspace=x.kind==='editor'?{tool:'Éditeur Godot',target:c.workspace.target}:null;}
 }
 window.GODOTLAB_GUIDE=Object.freeze({locations,editorKinds});
})();

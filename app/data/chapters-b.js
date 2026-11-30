(function () {
  "use strict";
  const block = (file, text, notes) => ({file, source:text.trim(), lines:notes.map(([line,text,origin="Notre projet"])=>({line,text,origin}))});
  const ex = (n,i,title,difficulty,goal,steps,starter,solution,explanation,expected) => ({id:"C"+n+"-E0"+i,title,difficulty,goal,steps,starter,solution:solution.trim(),explanation,expected});
  const defs = (n,rows) => rows.map(([term,definition,example],i)=>({id:"D"+String((n-1)*4+i+1).padStart(3,"0"),term,definition,example}));
  const ch = (number,data) => ({id:"c"+number,number,part:number<21?"Faire communiquer le jeu":number<26?"Donner vie au jeu":"Terminer et partager",prerequisites:["c"+(number-1)],minutes:40,...data});
  window.GODOTLAB_B = [
    ch(16,{
      title:"Un GameManager pour compter les cristaux",
      goal:"Centraliser le score et la victoire dans un script accessible aux différentes scènes.",
      intro:[
        "Pour la suite, ouvrez une COPIE du point de contrôle fourni 05-interface : copiez ce dossier complet, pas seulement Main. Il contient déjà le portail, le HUD, les scripts reliés et Player.stop_moving(). Votre travail des chapitres 1 à 15 reste conservé dans son propre dossier. Nous allons comprendre puis modifier les systèmes de cette copie, sans les recréer une deuxième fois.",
        "Le cristal détecte le joueur, le HUD affiche et le portail contrôle l’arrivée. GameManager garde l’état commun : c’est notre carnet de bord. Ce nom est choisi par nous, pas imposé par Godot. L’Autoload crée ce nœud avant Main et le conserve entre les scènes. L’extrait de code ci-dessous isole le compteur pour la lecture : NE REMPLACEZ PAS le fichier fourni, qui gère aussi le temps et l’énergie."
      ],
      steps:[
        {title:"Ouvrir le bon projet",action:"Conservez la copie MissionLucioles-interface ouverte à la fin du chapitre 15. Si nécessaire, copiez le dossier fourni 05-interface vers Documents/GodotLab/MissionLucioles-interface, puis importez le project.godot de cette copie dans Godot. Ouvrez scenes/main.tscn et lancez F5 avant toute modification.",expected:"Player, trois cristaux, un portail et le HUD sont déjà présents et jouables.",help:"Ne recopiez pas un seul script dans votre ancien projet. Ce point de contrôle apporte un ensemble cohérent de scènes, ressources et connexions."},
        {title:"Vérifier l’Autoload existant",action:"Ouvrez Projet > Paramètres du projet. Dans Godot 4.7 en français, choisissez Généraux, puis Chargement automatique (Globals > Autoload en anglais). Repérez GameManager qui pointe déjà vers res://scripts/game_manager.gd. Ouvrez ce fichier et repérez coin_count, required_coins et collect_coin().",expected:"Vous identifiez le gestionnaire sans ajouter de deuxième ligne ni de deuxième nœud.",help:"L’extrait affiché sert à lire le mécanisme du score. Conservez le fichier complet : le HUD utilise aussi ses signaux de temps et d’énergie."},
        {title:"Suivre un cristal",action:"Ouvrez scripts/coin.gd. Repérez la garde collected, le test du groupe Player, l’appel unique à GameManager.collect_coin() puis queue_free(). Dans game_manager.gd, ajoutez temporairement print(\"Cristaux : \", coin_count) juste après coin_count += 1. Lancez F5 et collectez un cristal.",expected:"Sortie affiche Cristaux : 1 une seule fois ; le HUD affiche aussi 1 / 3.",help:"Ne rajoutez pas un second appel collect_coin. collected est le nom utilisé dans la copie fournie ; gardez un seul nom de variable dans tout coin.gd."},
        {title:"Suivre la victoire déjà reliée",action:"Ouvrez portal.gd : la fonction _on_body_entered vérifie Player et has_all_coins avant win_game. Ouvrez player.gd et retrouvez stop_moving(), appelée par le groupe Player. Testez le portail à 0 puis à 3 cristaux.",expected:"Le portail refuse la fin trop tôt ; après les trois cristaux, la victoire apparaît et le joueur s’arrête.",help:"La connexion body_entered est déjà enregistrée dans portal.tscn. N’ajoutez pas une deuxième connexion ni une seconde fonction stop_moving."},
        {title:"Recommencer sans perdre les autres systèmes",action:"Dans level.gd, retrouvez GameManager.reset_game() dans _ready et GameManager.tick() dans _on_clock_timeout. Conservez ces fonctions. Cliquez Rejouer après une victoire, ou Recommencer depuis la pause, et contrôlez le compteur, le temps et l’énergie. Retirez ensuite votre print temporaire.",expected:"La partie recommence à zéro, avec trois énergies et un chronomètre fonctionnel.",help:"Un Autoload survit au rechargement : le niveau remet explicitement ses valeurs à zéro. Un fichier réduit supprimerait des fonctions dont le jeu a encore besoin."}
      ],
      code:block("Extrait simplifié de game_manager.gd — lecture seulement, ne pas remplacer le fichier fourni",`
extends Node # Type natif fourni par Godot.
signal coins_changed(current: int, required: int) # Notre annonce du score.
signal game_won # Notre annonce de victoire.
@export var required_coins: int = 3 # Objectif de Mission Lucioles.
var coin_count: int = 0 # Nombre ramassé.
var won: bool = false # Empêcher une seconde victoire.

func reset_game() -> void:
    coin_count = 0
    won = false
    coins_changed.emit(coin_count, required_coins)

func collect_coin() -> void:
    if won:
        return # Après la victoire, sortir sans ajouter.
    coin_count += 1
    coins_changed.emit(coin_count, required_coins)

func has_all_coins() -> bool:
    return coin_count >= required_coins # Répondre sans modifier le score.

func win_game() -> void:
    if won or not has_all_coins():
        return # Refuser une victoire répétée ou trop tôt.
    won = true
    get_tree().call_group("Player", "stop_moving")
    game_won.emit()
`,[
        [1,"extends indique le type dont notre script hérite. Node est fourni par Godot.","Godot"],
        [2,"signal déclare un événement. current et required sont les deux nombres transportés.","GDScript"],
        [4,"required_coins est notre nom ; 3 est notre objectif. @export rend ce réglage disponible dans l’Inspecteur.","Notre projet"],
        [8,"reset_game est notre fonction de remise à zéro. -> void signifie qu’elle ne renvoie pas de valeur.","Notre projet"],
        [11,"emit() envoie une annonce. Un signal sans abonné ne provoque pas d’erreur.","Godot"],
        [15,"return quitte immédiatement la fonction : les lignes suivantes ne sont pas exécutées.","GDScript"],
        [16,"+= 1 abrège coin_count = coin_count + 1.","GDScript"],
        [19,"has_all_coins() renvoie un booléen ; elle ne change aucune valeur.","Notre projet"],
        [23,"or signifie « ou » ; not signifie « pas ». Une des raisons de refus suffit pour sortir.","GDScript"],
        [26,"get_tree() donne l’arbre actif. call_group appelle notre méthode stop_moving sur les nœuds du groupe Player.","Godot"],
        [27,"Le HUD décidera quoi montrer lorsqu’il recevra notre signal game_won.","Notre projet"]
      ]),
      math:[{formula:"nouveau compteur = ancien compteur + 1",explanation:"Chaque cristal représente une collecte. On ajoute une unité dans une seule fonction, après avoir écarté les doublons.",example:"0 + 1 = 1, puis 2, puis 3. La condition 3 >= 3 devient vraie ; le portail peut autoriser la victoire."}],
      visual:"manager",capture:"editor-autoload",
      recap:["Un Autoload existe avant Main et reste présent entre les scènes.","Les cristaux demandent une collecte ; GameManager garde le nombre et annonce son changement.","Le troisième cristal autorise le portail, mais c’est l’entrée dans le portail qui termine la partie."],
      mistakes:[
        {symptom:"Identifier GameManager not declared.",fix:"Vérifiez le nom exact et l’activation dans Généraux > Chargement automatique (Globals > Autoload en anglais). Enregistrer le fichier .gd ne suffit pas."},
        {symptom:"Le score monte deux fois pour un cristal.",fix:"Ne comptez pas à la fois dans coin.gd et level.gd. Utilisez aussi collected pour refuser un deuxième passage."},
        {symptom:"L’ancien score reste présent.",fix:"Appelez reset_game() au début du niveau ; reload_current_scene() ne recrée pas l’Autoload."}
      ],
      definitions:defs(16,[
        ["Autoload","Nœud ou scène chargé automatiquement avant la scène principale et conservé entre les scènes.","game_manager.gd est enregistré sous le nom GameManager."],
        ["État de la partie","Valeurs qui décrivent ce qui est en cours dans le jeu.","coin_count vaut 2 et won vaut false."],
        ["Centraliser","Rassembler une responsabilité au même endroit pour éviter des copies contradictoires.","Seule collect_coin() augmente le compteur."],
        ["Réinitialiser","Remettre des valeurs dans leur état de départ.","reset_game() remet le score à 0 et won à false."]
      ]),
      exercises:[
        ex(16,1,"Le compteur des étoiles","Départ","Créer un compteur indépendant du jeu.",["Créez une scène Node nommée EssaiCompteur et attachez-lui un script.","Déclarez stars à 0 et add_star() qui ajoute 1.","Dans _ready(), appelez deux fois add_star(), puis affichez stars."],"extends Node\nvar stars: int = 0",`
extends Node
var stars: int = 0 # Une variable commune aux fonctions du nœud.
func add_star() -> void:
    stars += 1 # Une seule étoile par appel.
func _ready() -> void:
    add_star()
    add_star()
    print(stars) # Lire le résultat des deux appels.
`,["Les parenthèses exécutent la fonction. Sans appel, son contenu ne se lance pas.","stars appartient au nœud ; les deux fonctions utilisent le même compteur."],["F6 affiche 2 dans Sortie."]),
        ex(16,2,"La porte du musée","Progression","Renvoyer une réponse sans modifier un compteur.",["Dans une scène Node, déclarez tickets à 2 et target à 3.","Écrivez can_enter() -> bool qui compare les valeurs.","Affichez le résultat, ajoutez un ticket, puis affichez à nouveau."],"extends Node\nvar tickets: int = 2\nvar target: int = 3",`
extends Node
var tickets: int = 2
var target: int = 3
func can_enter() -> bool:
    return tickets >= target # Poser une question, sans changer les valeurs.
func _ready() -> void:
    print(can_enter())
    tickets += 1
    print(can_enter())
`,["Une fonction peut simplement répondre true ou false.","Le signe >= accepte le nombre demandé et les nombres supérieurs."],["Sortie : false puis true."]),
        ex(16,3,"Un trophée, une seule fois","Défi","Bloquer une récompense répétée.",["Dans une scène Node, créez rewarded à false et score à 0.","Écrivez reward() : sortir si rewarded est vrai ; sinon le passer à true puis ajouter 100.","Appelez reward() trois fois et affichez le score."],"extends Node\nvar rewarded: bool = false\nvar score: int = 0",`
extends Node
var rewarded: bool = false
var score: int = 0
func reward() -> void:
    if rewarded:
        return # La récompense a déjà été donnée.
    rewarded = true
    score += 100
func _ready() -> void:
    reward()
    reward()
    reward()
    print(score)
`,["La garde au début de la fonction rend les appels suivants sans effet.","Le booléen est activé avant de donner la récompense."],["Sortie : 100, jamais 300."])
      ],
      quiz:{question:"Que doit faire collect_coin() à la troisième collecte ?",options:["Mettre le score à jour et prévenir le HUD ; le portail décidera de la victoire.","Recharger immédiatement la scène.","Créer un deuxième GameManager."],answer:0,feedback:"Le portail peut maintenant autoriser la fin, mais collecter n’est pas entrer dans le portail."},
      sources:["https://docs.godotengine.org/en/stable/tutorials/scripting/singletons_autoload.html"]
    }),
    ch(17,{
      title:"Un HUD qui suit la partie",
      goal:"Afficher les cristaux et la victoire avec une interface reliée aux signaux.",
      intro:["Gardez la copie 05-interface ouverte au chapitre 16. Le HUD existe déjà dans scenes/hud.tscn : nous allons le lire et personnaliser son compteur, sans créer un deuxième HUD. C’est l’affichage utile pendant le jeu : score, énergie et temps. Ce n’est pas le décor.","Un CanvasLayer sépare l’interface du monde 2D. Le HUD écoute les annonces de GameManager. L’extrait ci-dessous ne montre que compteur et victoire pour rester lisible : ne remplacez pas hud.gd par cet extrait, sinon les fonctions de temps, d’énergie et de pause disparaîtraient. Les exercices séparés vous font ensuite recoder le mécanisme."],
      steps:[
        {title:"Ouvrir l’interface fournie",action:"Dans la copie 05-interface, ouvrez scenes/hud.tscn. Sélectionnez HUD, de type CanvasLayer, puis son enfant direct CounterLabel. Repérez aussi TimeLabel, LivesLabel, VictoryPanel et PausePanel.",expected:"Vous situez les cinq éléments existants sans en ajouter de doublon.",help:"Le chemin $CounterLabel suppose ce lien direct. Gardez les noms internes : les scripts les utilisent."},
        {title:"Personnaliser le compteur",action:"Ouvrez scripts/hud.gd et retrouvez _on_coins_changed. Dans la chaîne de text, remplacez seulement Cristaux par Cristaux sauvés. Gardez %d / %d et les valeurs [current, required]. Ne supprimez aucune autre fonction.",expected:"F5 affiche Cristaux sauvés : 0 / 3 puis 1 / 3 après une collecte.",help:"Modifier Text seulement dans l’inspecteur ne suffit pas : le script réécrit ce texte au démarrage."},
        {title:"Personnaliser le message de fin",action:"Dans la même fonction de script _on_game_won, modifiez le texte de $VictoryPanel/VBox/Title et celui de $VictoryPanel/VBox/Message. Gardez show() et grab_focus() en place. Écrivez par exemple Mission réussie ! puis La station retrouve sa lumière.",expected:"Le texte choisi apparaît à la victoire, pas dès le début.",help:"Le PanelContainer crée le fond. Les Label enfants portent le titre et le message. Le script fourni les renseigne."},
        {title:"Lire les connexions existantes",action:"Dans _ready, retrouvez les connexions coins_changed et game_won. Comparez-les à l’extrait de lecture. Les connexions de temps, d’énergie et de défaite restent dans le fichier complet.",expected:"Vous voyez quelle fonction reçoit chaque annonce ; il n’y a aucun test permanent du score dans _process.",help:"Ne recopiez pas l’extrait sur hud.gd et ne connectez pas les signaux une deuxième fois."},
        {title:"Tester les états de l’interface",action:"Lancez F5. Vérifiez 0 / 3 au départ, 1 / 3 après un cristal, le refus du portail avant trois, puis votre message final et le bouton Rejouer. Vérifiez aussi que temps et énergie restent affichés.",expected:"Votre personnalisation change les mots sans casser les autres informations ni la nouvelle partie.",help:"Le projet démarre déjà avec HUD dans Main. Il ne faut pas l’instancier à nouveau."}
      ],
      code:block("Extrait simplifié de hud.gd — lecture seulement, conserver les autres fonctions du fichier fourni",`
extends CanvasLayer # Couche d’interface fournie par Godot.
@onready var counter_label: Label = $CounterLabel
@onready var victory_panel: PanelContainer = $VictoryPanel
func _ready() -> void:
    victory_panel.hide() # Le jeu n’est pas encore gagné.
    GameManager.coins_changed.connect(_on_coins_changed)
    GameManager.game_won.connect(_on_game_won)
    _on_coins_changed(GameManager.coin_count, GameManager.required_coins)
func _on_coins_changed(current: int, required: int) -> void:
    counter_label.text = "Cristaux : %d / %d" % [current, required]
func _on_game_won() -> void:
    victory_panel.show() # Réagir à notre annonce de victoire.
`,[[1,"CanvasLayer est natif : il sépare le cadrage de l’interface.","Godot"],[2,"@onready attend l’entrée dans la scène avant de chercher le nœud enfant. counter_label est notre référence.","GDScript"],[3,"Le type et le nom doivent correspondre au panneau de notre scène.","Notre projet"],[5,"hide() masque le panneau sans le supprimer.","Godot"],[6,"Nous relions le signal de score à notre fonction.","Notre projet"],[8,"Cet appel affiche immédiatement le score courant, avant le prochain signal.","Notre projet"],[9,"current et required reçoivent les deux nombres envoyés par le signal.","GDScript"],[10,"Chaque %d réserve une place pour un entier ; les valeurs du tableau sont insérées dans l’ordre.","GDScript"],[12,"show() rend visible le panneau déjà présent.","Godot"]]),
      math:[{formula:"« Cristaux : %d / %d » % [2, 3] → « Cristaux : 2 / 3 »",explanation:"Le formatage remplace des emplacements ; il n’additionne pas les nombres. Le modèle reste identique, les valeurs changent.",example:"current à 1 et required à 3 donnent « Cristaux : 1 / 3 »."}],
      visual:"hud",capture:"editor-hud",recap:["CanvasLayer garde le HUD attaché à l’écran.","Le HUD écoute coins_changed et game_won.","Un premier appel affiche l’état actuel dès le démarrage."],
      mistakes:[{symptom:"Node not found: CounterLabel.",fix:"Vérifiez le nom exact et que le Label est un enfant direct de HUD."},{symptom:"Le panneau apparaît dès le début.",fix:"Vérifiez hide() dans _ready() et le script attaché à HUD."},{symptom:"Le compteur reste vide avant le premier cristal.",fix:"Ajoutez l’appel initial à _on_coins_changed()."}],
      definitions:defs(17,[["HUD","Informations utiles affichées pendant qu’on joue.","Le compteur « Cristaux : 2 / 3 »."],["CanvasLayer","Nœud qui dessine ses enfants dans une couche distincte.","Le HUD ne part pas avec la caméra."],["Référence de nœud","Variable qui permet d’utiliser un nœud déjà présent.","counter_label désigne CounterLabel."],["Formatage de texte","Insertion de valeurs dans un modèle de phrase.","« Score : %d » % 50 donne « Score : 50 »."]]),
      exercises:[
        ex(17,1,"L’affiche du cinéma","Départ","Changer le texte d’un Label.",["Créez une scène Label nommée Cinema et attachez-lui un script.","Déclarez movie avec le titre « Les robots du mercredi ».","Dans _ready(), affichez « À l’affiche : » suivi du titre."],"extends Label\nvar movie: String = \"Les robots du mercredi\"",`
extends Label
var movie: String = "Les robots du mercredi"
func _ready() -> void:
    text = "À l’affiche : " + movie # text est la propriété du Label.
`,["Le script hérite de Label : il possède directement text.","Le + assemble deux chaînes."],["Le Label affiche le titre complet."]),
        ex(17,2,"Le refuge des robots","Progression","Afficher une quantité dans un modèle.",["Créez une scène Label nommée Refuge.","Déclarez rescued à 4 et total à 6.","Créez update_counter() puis appelez-la dans _ready()."],"extends Label\nvar rescued: int = 4\nvar total: int = 6",`
extends Label
var rescued: int = 4
var total: int = 6
func update_counter() -> void:
    text = "Robots sauvés : %d / %d" % [rescued, total]
func _ready() -> void:
    update_counter() # Prêt dès l’ouverture.
`,["Les deux %d prennent les valeurs dans l’ordre.","Après une modification de rescued, rappeler la fonction actualise le texte."],["F6 affiche « Robots sauvés : 4 / 6 »."]),
        ex(17,3,"Le parking connecté","Défi","Relier un signal à un Label.",["Créez une scène Label nommée Parking.","Déclarez places_changed(amount: int) et reliez-le à update_places dans _ready().","Émettez la valeur 12 ; la fonction doit écrire « Places libres : 12 »."],"extends Label\nsignal places_changed(amount: int)",`
extends Label
signal places_changed(amount: int)
func _ready() -> void:
    places_changed.connect(update_places) # Relier avant d’émettre.
    places_changed.emit(12)
func update_places(amount: int) -> void:
    text = "Places libres : %d" % amount
`,["Le signal appelle la fonction reliée ; il ne modifie pas le texte tout seul.","L’ordre connexion puis émission évite de manquer l’annonce."],["Le Label affiche 12 à la place de son ancien texte."])
      ],
      quiz:{question:"Pourquoi afficher une première fois le compteur dans _ready() ?",options:["Pour attendre obligatoirement un cristal.","Pour montrer l’état actuel avant le premier changement.","Pour remplacer tous les signaux."],answer:1,feedback:"Écouter les prochains changements ne raconte pas les changements déjà passés. On lit donc l’état actuel au démarrage."},
      sources:["https://docs.godotengine.org/en/stable/tutorials/2d/canvas_layers.html","https://docs.godotengine.org/en/stable/tutorials/scripting/gdscript/gdscript_format_string.html"]
    }),
    ch(18,{
      title:"Des listes et des boucles",
      goal:"Stocker plusieurs valeurs et les parcourir avec for, puis encadrer while.",
      intro:["Copier trois fois le même print fonctionne, mais devient pénible si la liste change. Un Array, ou tableau, conserve plusieurs valeurs dans un ordre. Une boucle for les prend l’une après l’autre.","while répète tant qu’une condition reste vraie. Tout peut s’exécuter dans la même image : cette boucle ne représente pas un délai. Si la condition ne devient jamais fausse, le jeu se bloque."],
      steps:[
        {title:"Isoler l’expérience",action:"Créez une scène Node nommée Listes dans res://experiments/listes.tscn et attachez un script. Lancez-la avec F6.",expected:"Vous testez les listes sans modifier le niveau final.",help:"F5 lance le projet ; F6 lance la scène ouverte."},
        {title:"Remplir un tableau",action:"Déclarez crystal_names: Array[String] avec Aube, Brume et Étoile. Entourez les valeurs de crochets et séparez-les par des virgules.",expected:"Une variable contient trois chaînes dans un ordre précis.",help:"Chaque nom de cristal reste entre guillemets."},
        {title:"Parcourir les valeurs",action:"Dans _ready(), écrivez for crystal_name in crystal_names:, puis print(crystal_name) sur la ligne indentée suivante.",expected:"Sortie affiche les trois noms sur trois lignes.",help:"crystal_name est notre nom temporaire. Il reçoit successivement chaque valeur du tableau."},
        {title:"Lire une position",action:"Ajoutez print(crystal_names[0]) et print(crystal_names.size()), puis relancez F6.",expected:"Les deux dernières lignes montrent Aube puis 3.",help:"Les trois indices valides sont 0, 1 et 2. La taille 3 n’est pas un indice valide."},
        {title:"Encadrer une répétition",action:"Ajoutez le while du code et vérifiez, avant de lancer, la ligne qui diminue countdown.",expected:"3, 2, 1 s’affichent immédiatement, puis la boucle s’arrête.",help:"Ce n’est pas un compte à rebours en secondes. Le chapitre 20 ajoutera de vrais délais."}
      ],
      code:block("res://experiments/listes.gd",`
extends Node
var crystal_names: Array[String] = ["Aube", "Brume", "Étoile"]
func _ready() -> void:
    for crystal_name in crystal_names:
        print(crystal_name) # Une ligne répétée pour chaque valeur.
    print(crystal_names[0]) # Première valeur, indice zéro.
    print(crystal_names.size()) # Quantité, pas dernier indice.
    var countdown: int = 3 # Variable locale à cette fonction.
    while countdown > 0:
        print(countdown)
        countdown -= 1 # Se rapprocher de la fin de la boucle.
`,[[2,"Array[String] attend des chaînes. Les crochets contiennent les valeurs.","GDScript"],[4,"for parcourt les valeurs ; crystal_name reçoit chaque nom à son tour.","GDScript"],[6,"[0] lit le premier élément.","GDScript"],[7,"size() donne la quantité d’éléments, ici 3.","Godot"],[8,"Une variable créée dans une fonction est locale à cette fonction.","GDScript"],[9,"while teste la condition avant chaque tour.","GDScript"],[11,"-= 1 retire une unité. La condition finira par devenir fausse.","GDScript"]]),
      math:[{formula:"dernier indice = taille − 1",explanation:"Pour un tableau non vide, la numérotation commence à zéro. Le dernier indice est donc inférieur d’une unité à la taille.",example:"Quatre éléments utilisent 0, 1, 2 et 3. Un tableau vide n’a aucun indice valide."}],
      visual:"loop",capture:"editor-script",recap:["Un Array regroupe des valeurs ordonnées.","for visite chaque élément d’une collection.","while doit avoir une fin et ne crée aucun délai par lui-même."],
      mistakes:[{symptom:"Invalid access of index 3.",fix:"Avec trois éléments, le dernier indice vaut 2. Vérifiez la taille avant d’accéder à une case."},{symptom:"Le jeu se fige.",fix:"Arrêtez le jeu. Dans while, vérifiez que la variable change et que la condition peut devenir fausse."},{symptom:"Une seule ligne est répétée au lieu de deux.",fix:"Placez toutes les instructions à répéter au même niveau d’indentation dans la boucle."}],
      definitions:defs(18,[["Tableau (Array)","Collection de valeurs placées dans un ordre.","Les trois noms de cristaux."],["Indice","Numéro d’un élément de tableau ; le premier vaut zéro.","names[1] désigne le deuxième élément."],["Boucle for","Répétition qui parcourt des valeurs ou une suite connue.","Afficher chaque nom d’une liste."],["Boucle while","Répétition qui continue tant que sa condition est vraie.","Compter jusqu’à zéro en diminuant un nombre."]]),
      exercises:[
        ex(18,1,"Le menu du food-truck","Départ","Afficher une carte sans copier les prints.",["Créez une scène Node avec un script.","Dans le tableau dishes, rangez ces trois textes dans cet ordre : « Wrap lunaire », « Soupe arc-en-ciel », « Gaufre étoilée ».","Affichez chaque plat précédé de « Au menu : »."],"extends Node\nvar dishes: Array[String] = []",`
extends Node
var dishes: Array[String] = ["Wrap lunaire", "Soupe arc-en-ciel", "Gaufre étoilée"]
func _ready() -> void:
    for dish in dishes:
        print("Au menu : " + dish)
`,["dish reçoit une valeur différente à chaque tour.","Ajouter un plat au tableau ne demande aucune nouvelle ligne de print."],["Trois lignes, dans l’ordre des plats."]),
        ex(18,2,"L’addition du robot","Progression","Accumuler une somme.",["Créez prices avec [4, 7, 3].","Créez total à zéro avant la boucle.","Ajoutez chaque prix à total, puis affichez la somme après la boucle."],"extends Node\nvar prices: Array[int] = [4, 7, 3]",`
extends Node
var prices: Array[int] = [4, 7, 3]
func _ready() -> void:
    var total: int = 0 # Conserver la somme entre les tours.
    for price in prices:
        total += price
    print("Addition : %d pièces" % total) # Une fois, après for.
`,["Créer total à l’intérieur de for le remettrait à zéro à chaque tour.","Le dernier print n’est pas indenté dans la boucle."],["Le total vaut 14 pièces."]),
        ex(18,3,"La machine à bonbons","Défi","Écrire un while qui finit.",["Créez stock à 5 et served à 0 dans _ready().","Tant que stock est positif, retirez un bonbon et comptez un client.","Affichez les résultats après while."],"extends Node\n\nfunc _ready() -> void:\n    var stock: int = 5",`
extends Node
func _ready() -> void:
    var stock: int = 5
    var served: int = 0
    while stock > 0:
        stock -= 1 # La condition atteindra false.
        served += 1
    print("Stock : %d ; clients servis : %d" % [stock, served])
`,["stock diminue : la boucle peut finir.","Les distributions sont immédiates ; un délai demanderait un Timer."],["Stock : 0 ; clients servis : 5."])
      ],
      quiz:{question:"Que fait un while qui diminue un compteur de 3 à 0 sans Timer ?",options:["Il attend trois secondes.","Il répète immédiatement ses instructions puis s’arrête.","Il crée trois nouvelles scènes."],answer:1,feedback:"Une répétition n’est pas un délai. Le programme enchaîne les instructions aussi vite que possible."},
      sources:["https://docs.godotengine.org/en/stable/tutorials/scripting/gdscript/gdscript_basics.html"]
    })
    ,ch(19,{
      title:"Dictionnaires et surprises contrôlées",
      goal:"Décrire un objet avec des clés et choisir une position aléatoire parmi des emplacements sûrs.",
      intro:["Un tableau répond à « quelle valeur est en position 0 ? ». Un Dictionary répond à « quelle valeur correspond à ce nom ? ». Pour un objet, les clés name, value et rare sont plus parlantes que trois numéros.","Le hasard rend les parties différentes, mais une position tirée partout peut tomber dans un mur. Nous préparons donc des endroits valides puis laissons le hasard choisir. Aléatoire ne veut pas dire sans règle."],
      steps:[
        {title:"Décrire un objet",action:"Créez une scène Node d’expérience. Dans son script, recopiez le dictionnaire crystal : une clé et sa valeur sont séparées par deux-points ; les couples par des virgules.",expected:"Le dictionnaire contient un nom, une valeur et une rareté.",help:"Les clés entre guillemets sont nos étiquettes ; Godot ne crée pas automatiquement une clé value."},
        {title:"Lire une clé",action:"Dans _ready(), affichez crystal[\"name\"], puis crystal.get(\"color\", \"blanc\").",expected:"Sortie montre Aube puis blanc, puisque la clé color est absente.",help:"get() permet de proposer une valeur de remplacement. Lire directement une clé absente provoque une erreur."},
        {title:"Prévoir les emplacements",action:"Repérez trois endroits libres dans votre niveau. Pour cette expérience, utilisez les trois Vector2 du code dans un tableau spawn_points.",expected:"Chaque position autorisée est réunie dans une seule liste.",help:"Ces coordonnées sont des exemples ; vérifiez qu’elles correspondent à votre propre niveau avant d’y placer un objet."},
        {title:"Choisir un indice",action:"Créez un RandomNumberGenerator, initialisez-le avec randomize(), puis tirez entre 0 et spawn_points.size() - 1.",expected:"Le résultat reste toujours un indice valide.",help:"randi_range inclut les deux bornes. La limite haute est donc le dernier indice, pas la taille."},
        {title:"Rejouer le même test",action:"Remplacez temporairement randomize() par rng.seed = 42 et relancez plusieurs fois l’expérience sans modifier les appels.",expected:"La même graine produit une suite reproductible.",help:"Une graine fixe aide à retrouver un bug. Remettez randomize() pour varier les prochains lancements."}
      ],
      code:block("res://experiments/hasard.gd",`
extends Node
var crystal: Dictionary = {"name": "Aube", "value": 1, "rare": false}
var spawn_points: Array[Vector2] = [
    Vector2(160, 180), Vector2(480, 180), Vector2(480, 420)
]
var rng: RandomNumberGenerator = RandomNumberGenerator.new()
func _ready() -> void:
    print(crystal["name"]) # Lire une clé existante.
    print(crystal.get("color", "blanc")) # Valeur de secours.
    rng.randomize()
    var index: int = rng.randi_range(0, spawn_points.size() - 1)
    print(spawn_points[index]) # Utiliser l’indice pour choisir une position.
`,[[2,"Dictionary associe une clé à une valeur. Les noms des clés sont choisis par nous.","GDScript"],[3,"Le tableau contient des Vector2, pas des noms de nœuds.","GDScript"],[6,"new() construit un générateur natif ; rng garde sa référence.","Godot"],[9,"get() renvoie blanc si color est absent, sans créer cette clé.","Godot"],[10,"randomize() initialise une nouvelle suite pseudo-aléatoire.","Godot"],[11,"Les bornes sont incluses : on doit limiter le tirage au dernier indice.","Godot"],[12,"Le nombre tiré permet de lire un des points préparés.","Notre projet"]]),
      math:[{formula:"indices possibles = 0 à taille − 1",explanation:"Le tirage inclut les deux bornes. Lui donner exactement l’intervalle des indices valides évite une sortie du tableau.",example:"Pour trois points, randi_range(0, 2) peut donner 0, 1 ou 2 ; jamais 3."}],
      visual:"random",capture:"editor-script",
      recap:["Un dictionnaire retrouve des valeurs grâce à des clés.","Le hasard peut choisir parmi des positions préparées.","Une graine fixe sert aux tests reproductibles."],
      mistakes:[{symptom:"Une clé n’est pas trouvée.",fix:"Name et name sont des clés différentes. Vérifiez les lettres ou utilisez get() avec une valeur de secours."},{symptom:"Le tirage sort parfois du tableau.",fix:"La limite haute vaut size() - 1. Le tableau doit aussi contenir au moins une valeur."},{symptom:"Un objet apparaît dans un mur.",fix:"Le hasard ne connaît pas vos obstacles. Préparez des positions libres ou vérifiez les collisions."}],
      definitions:defs(19,[["Dictionnaire (Dictionary)","Collection qui associe une clé à chaque valeur.","name est associé à Aube."],["Clé","Étiquette utilisée pour retrouver une valeur dans un dictionnaire.","crystal[\"value\"] lit la valeur du cristal."],["Générateur pseudo-aléatoire","Outil qui produit une suite de nombres donnant un effet de hasard.","RandomNumberGenerator choisit un indice."],["Graine (seed)","Valeur de départ qui détermine la suite d’un générateur pseudo-aléatoire.","La graine 42 aide à répéter un test."]]),
      exercises:[
        ex(19,1,"Le robot facteur","Départ","Lire et modifier des propriétés nommées.",["Créez une scène Node et un dictionnaire robot avec name « Bip », battery 80 et available true.","Affichez le nom et la batterie.","Remplacez battery par 65 puis affichez sa nouvelle valeur."],"extends Node\nvar robot: Dictionary = {}",`
extends Node
var robot: Dictionary = {"name": "Bip", "battery": 80, "available": true}
func _ready() -> void:
    print(robot["name"])
    print(robot["battery"])
    robot["battery"] = 65 # Modifier la valeur associée à cette clé.
    print(robot["battery"])
`,["Un dictionnaire peut conserver différents types de valeurs.","L’affectation remplace seulement la valeur de battery."],["Sortie : Bip, 80, puis 65."]),
        ex(19,2,"Le distributeur de citations","Progression","Choisir une phrase dans une liste.",["Dans le tableau quotes de type Array[String], rangez ces trois citations : « Un essai compte. », « Un bug se cherche. », « Petit pas, grand jeu. ».","Créez et initialisez un générateur.","Tirez un indice valide et affichez la citation correspondante."],"extends Node\nvar quotes: Array[String] = []",`
extends Node
var quotes: Array[String] = ["Un essai compte.", "Un bug se cherche.", "Petit pas, grand jeu."]
var rng: RandomNumberGenerator = RandomNumberGenerator.new()
func _ready() -> void:
    rng.randomize()
    var index: int = rng.randi_range(0, quotes.size() - 1)
    print(quotes[index])
`,["Le programme choisit une citation existante.","Deux tirages peuvent donner la même phrase : le hasard n’impose pas l’alternance."],["Chaque lancement affiche une des trois phrases."]),
        ex(19,3,"Les dés du donjon","Défi","Compter des tirages en contrôlant leurs limites.",["Créez un générateur avec la graine 17.","Faites dix tirages de dé entre 1 et 6.","Additionnez les résultats puis affichez le total."],"extends Node\nvar rng: RandomNumberGenerator = RandomNumberGenerator.new()",`
extends Node
var rng: RandomNumberGenerator = RandomNumberGenerator.new()
func _ready() -> void:
    rng.seed = 17 # Refaire la même expérience.
    var total: int = 0
    for roll in range(10):
        var value: int = rng.randi_range(1, 6)
        print("Dé %d : %d" % [roll + 1, value])
        total += value
    print("Total : %d" % total)
`,["range(10) donne dix tours, numérotés de 0 à 9.","Dix dés valant de 1 à 6 donnent un total entre 10 et 60."],["Dix résultats valides et un total entre 10 et 60 ; la suite se répète avec la même graine et les mêmes appels."])
      ],
      quiz:{question:"Pourquoi choisir parmi des positions préparées ?",options:["Pour ne tirer que des emplacements déjà vérifiés.","Parce qu’un Vector2 n’accepte que trois positions.","Pour supprimer les collisions du jeu."],answer:0,feedback:"La liste transforme un hasard incontrôlé en choix parmi des endroits adaptés."},
      sources:["https://docs.godotengine.org/en/stable/classes/class_dictionary.html","https://docs.godotengine.org/en/stable/tutorials/math/random_number_generation.html"]
    }),
    ch(20,{
      title:"Attendre sans bloquer le jeu",
      goal:"Utiliser Timer et await pour programmer un délai en laissant le jeu tourner.",
      intro:["Un ennemi ne doit pas agir à chaque image ; une annonce peut rester deux secondes puis disparaître. Pour laisser du temps passer, nous n’allons pas faire tourner une boucle des millions de fois.","Un Timer mesure une durée et émet timeout à sa fin. await suspend la suite d’une fonction jusqu’à un signal. Pendant cette attente, Godot continue de dessiner, de lire les touches et d’exécuter les autres nœuds."],
      steps:[
        {title:"Ajouter un minuteur",action:"Dans une scène Node d’essai, ajoutez un Timer enfant nommé ReminderTimer. Mettez Wait Time à 2 secondes et activez One Shot dans l’Inspecteur.",expected:"Le Timer est configuré pour un seul délai.",help:"One Shot signifie qu’il ne recommence pas automatiquement. Wait Time peut être traduit par Temps d’attente."},
        {title:"Choisir son départ",action:"Laissez Autostart désactivé. Dans le script du parent, appelez $ReminderTimer.start() dans _ready().",expected:"Le code choisit quand commence le délai.",help:"Configurer le Timer ne suffit pas à le lancer : utilisez start() ou Autostart."},
        {title:"Recevoir timeout",action:"Sélectionnez le Timer, ouvrez Nœud > Signaux et connectez timeout() au parent. Dans la fonction créée, affichez « Le rappel arrive ».",expected:"Le message arrive environ deux secondes après F6.",help:"La durée est mesurée pendant le jeu ; ce n’est pas une précision d’instrument scientifique."},
        {title:"Attendre dans une fonction",action:"Dans une autre scène Node, recopiez le code avec create_timer(1.0), puis lancez F6.",expected:"Prêt ? apparaît tout de suite, C’est parti ! environ une seconde plus tard.",help:"create_timer crée un minuteur temporaire. Aucun enfant nommé create_timer n’est à ajouter."},
        {title:"Refuser un double départ",action:"Observez les deux appels à delayed_message(). La variable busy est activée avant await et libérée après l’attente.",expected:"Un seul message différé apparaît.",help:"Sans cette garde, deux appels pourraient commencer deux attentes. await n’empêche pas les autres appels."}
      ],
      code:block("res://experiments/attente.gd",`
extends Node
var busy: bool = false # Notre garde, pas une pause du jeu entier.
func _ready() -> void:
    delayed_message()
    delayed_message() # Ce second départ est refusé.
func delayed_message() -> void:
    if busy:
        return
    busy = true # Changer la garde avant l’attente.
    print("Prêt ?")
    await get_tree().create_timer(1.0).timeout
    print("C’est parti !")
    busy = false # Un prochain appel sera autorisé.
`,[[2,"busy appartient à notre expérience et indique un traitement déjà commencé.","Notre projet"],[4,"Le premier appel avance jusqu’à await, puis suspend sa suite.","GDScript"],[5,"Le deuxième appel rencontre busy à true et quitte la fonction.","Notre projet"],[9,"La garde est activée avant de laisser passer le temps.","Notre projet"],[11,"create_timer(1.0) crée un minuteur d’une seconde. await attend son signal timeout.","Godot"],[12,"Cette ligne vient après l’attente, si le nœud existe encore.","GDScript"],[13,"Le traitement terminé libère la garde.","Notre projet"]]),
      math:[{formula:"durée du délai ≈ valeur en secondes",explanation:"Le minuteur mesure du temps, pas un nombre de tours de boucle.",example:"1.0 demande une seconde, 0.5 une demi-seconde. Une boucle de 60 tours ne représente pas automatiquement une seconde."}],
      visual:"timer",capture:"editor-timer",recap:["Timer annonce la fin d’un délai avec timeout.","await attend dans une fonction sans geler tout le moteur.","Une garde évite plusieurs traitements différés identiques."],
      mistakes:[{symptom:"Le jeu se fige pendant l’attente.",fix:"N’attendez pas l’horloge dans un while. Utilisez Timer ou await."},{symptom:"Le message apparaît de nombreuses fois.",fix:"Ne lancez pas cette fonction à chaque _process() sans garde. Vérifiez aussi les connexions répétées."},{symptom:"Le Timer ne part jamais.",fix:"Appelez start() ou activez Autostart et vérifiez que le Timer est dans la scène exécutée."}],
      definitions:defs(20,[["Timer","Nœud qui mesure un délai et annonce sa fin.","ReminderTimer dure deux secondes."],["timeout","Signal émis lorsqu’un minuteur atteint sa fin.","timeout déclenche notre rappel."],["await","Instruction qui suspend la suite d’une fonction jusqu’à l’événement attendu.","Attendre le timeout d’un minuteur."],["Appels concurrents","Plusieurs exécutions commencées avant que les précédentes soient finies.","Deux clics peuvent lancer deux attentes."]]),
      exercises:[
        ex(20,1,"Le toast du robot","Départ","Séparer deux messages par un délai.",["Créez une scène Node d’essai.","Affichez « Pain en cours… » au démarrage.","Attendez 0.5 seconde puis affichez « Toast prêt ! »."],"extends Node\n\nfunc _ready() -> void:\n    pass",`
extends Node
func _ready() -> void:
    print("Pain en cours…")
    await get_tree().create_timer(0.5).timeout
    print("Toast prêt !") # Après le signal de fin.
`,["0.5 est une durée en secondes.","Le moteur continue de fonctionner pendant l’attente."],["Deux messages séparés d’environ une demi-seconde."]),
        ex(20,2,"Le départ de la fusée","Progression","Combiner une boucle limitée et une attente.",["Dans une scène Node, parcourez range(3, 0, -1).","Affichez le nombre et attendez une seconde à chaque tour.","Après for, affichez Décollage !."],"extends Node",`
extends Node
func _ready() -> void:
    for number in range(3, 0, -1):
        print(number)
        await get_tree().create_timer(1.0).timeout
    print("Décollage !")
`,["La borne 0 n’est pas incluse ; le pas -1 fait descendre.","await donne un espacement temporel que for seul ne crée pas."],["3 immédiatement, puis 2, puis 1, puis Décollage après environ trois secondes."]),
        ex(20,3,"Une commande à la fois","Défi","Protéger une préparation différée.",["Déclarez cooking à false et portions à zéro.","Dans cook(), refusez un départ si cooking est vrai ; sinon attendez une seconde et ajoutez une portion.","Appelez cook() deux fois au démarrage et affichez les portions dans cook()."],"extends Node\nvar cooking: bool = false\nvar portions: int = 0",`
extends Node
var cooking: bool = false
var portions: int = 0
func cook() -> void:
    if cooking:
        return
    cooking = true
    await get_tree().create_timer(1.0).timeout
    portions += 1
    print(portions)
    cooking = false
func _ready() -> void:
    cook()
    cook() # Départ trop tôt : ignoré.
`,["La garde protège cook(), pas le jeu entier.","Un nouvel appel après la fin pourrait préparer une autre portion."],["Un seul message 1 après environ une seconde."])
      ],
      quiz:{question:"Pourquoi ne pas lancer le même délai à chaque image ?",options:["Cela peut créer beaucoup d’attentes en parallèle.","await interdit les signaux.","Une seconde vaut toujours 60 appels."],answer:0,feedback:"Chaque image pourrait commencer une nouvelle exécution. Déclenchez une fois ou utilisez une garde."},
      sources:["https://docs.godotengine.org/en/stable/classes/class_timer.html","https://docs.godotengine.org/en/stable/tutorials/scripting/gdscript/gdscript_basics.html#awaiting-signals-or-coroutines"]
    }),
    ch(21,{
      title:"Animer un retour visuel",
      goal:"Créer un petit rebond avec Tween et repérer le rôle d’AnimationPlayer.",
      intro:["Un cristal ramassé peut faire un petit mouvement pour confirmer l’action. L’effet doit être lisible, pas cacher le jeu ou attendre trois secondes avant de répondre. Nous animons d’abord un objet de démonstration.","Un Tween fait évoluer une propriété entre des valeurs. AnimationPlayer conserve des clés sur une chronologie visuelle : position, couleur, son… Un Tween convient à une réaction courte décidée en code ; AnimationPlayer à une animation réglée dans des pistes."],
      steps:[
        {title:"Préparer un objet",action:"Créez une scène Node2D nommée AnimationEssai. Ajoutez un Sprite2D enfant nommé Sprite2D avec une texture du projet et placez-le au centre de la vue.",expected:"Une image est visible dans la scène et à l’exécution.",help:"Sans texture, le nœud existe mais son changement d’échelle reste invisible."},
        {title:"Essayer l’échelle",action:"Sélectionnez Sprite2D. Dans Transform, essayez Scale (1.2, 1.2), puis revenez à (1, 1).",expected:"L’image grandit puis retrouve sa taille sans modifier le fichier image.",help:"Scale multiplie une taille ; Position déplace. Ces propriétés n’ont pas le même rôle."},
        {title:"Créer une réaction courte",action:"Attachez le script ci-dessous à AnimationEssai et lancez F6.",expected:"Un seul petit rebond se joue au démarrage.",help:"Ne créez pas ce Tween dans _process() : vous lanceriez plusieurs animations sur la même propriété."},
        {title:"Comparer une amplitude",action:"Remplacez seulement la première taille par Vector2(1.5, 1.5), testez puis revenez à 1.2.",expected:"Le même mouvement devient plus grand, sans durer plus longtemps.",help:"scale est le nom natif de la propriété dans le code, même si l’Inspecteur est traduit."},
        {title:"Voir les clés d’animation",action:"Ajoutez AnimationPlayer. Dans son panneau Animation, créez idle. Sélectionnez Sprite2D, placez une clé Rotation à 0 seconde puis une autre à 0.5 seconde avec une petite rotation. Prévisualisez.",expected:"Deux clés définissent une évolution dans le temps.",help:"Pour la jouer en jeu, activez sa lecture automatique ou appelez $AnimationPlayer.play(\"idle\"). Prévisualiser n’active pas automatiquement cette lecture."}
      ],
      code:block("res://experiments/animation_essai.gd",`
extends Node2D
@onready var sprite: Sprite2D = $Sprite2D
func _ready() -> void:
    var tween: Tween = create_tween() # Une seule chronologie.
    tween.set_trans(Tween.TRANS_SINE) # Progression douce.
    tween.set_ease(Tween.EASE_OUT)
    tween.tween_property(sprite, "scale", Vector2(1.2, 1.2), 0.15)
    tween.tween_property(sprite, "scale", Vector2.ONE, 0.15)
    await tween.finished
    print("Retour à la taille normale.")
`,[[2,"sprite désigne l’enfant déjà présent dans notre scène.","Notre projet"],[4,"create_tween() crée un Tween lié à ce nœud.","Godot"],[5,"TRANS_SINE choisit une progression douce.","Godot"],[6,"EASE_OUT ralentit l’approche de la valeur d’arrivée.","Godot"],[7,"Les paramètres sont l’objet, la propriété, la valeur finale et la durée en secondes.","Godot"],[8,"Sans parallel(), cette deuxième étape suit la première. Vector2.ONE vaut (1, 1).","Godot"],[9,"finished est un signal ; await attend la fin des deux étapes.","Godot"]]),
      math:[{formula:"échelle 1.2 = 120 % de la taille",explanation:"L’échelle multiplie une taille ; ce n’est pas une quantité de pixels.",example:"Une largeur de 40 pixels devient 40 × 1.2 = 48 pixels. À l’échelle 1, elle redevient 40."}],
      visual:"animation",capture:"editor-animation",recap:["Tween fait évoluer des propriétés au fil du temps.","AnimationPlayer stocke des pistes et des clés éditables.","Une réaction confirme une action sans la retarder inutilement."],
      mistakes:[{symptom:"L’objet tremble sans finir.",fix:"Vérifiez qu’un seul Tween anime sa propriété. Ne relancez pas le Tween chaque image."},{symptom:"L’objet disparaît définitivement.",fix:"Évitez l’échelle zéro et ramenez-le à Vector2.ONE à la fin."},{symptom:"L’animation existe mais ne se joue pas.",fix:"Vérifiez le nom donné à play() ou son lancement automatique."}],
      definitions:defs(21,[["Tween","Chronologie créée en code pour faire évoluer des propriétés.","Agrandir un sprite puis revenir à sa taille."],["Clé d’animation","Valeur enregistrée à un instant d’une chronologie.","Rotation vaut 0 au début puis 0.1 à 0.5 seconde."],["AnimationPlayer","Nœud qui lit des pistes d’animation et leurs clés.","idle fait doucement osciller un cristal."],["Courbe de progression","Façon dont une valeur avance dans le temps.","EASE_OUT ralentit à l’arrivée."]]),
      exercises:[
        ex(21,1,"Le badge qui salue","Départ","Agrandir et réduire un Sprite2D.",["Créez une scène Sprite2D avec une texture.","Dans _ready(), créez un Tween.","Animez scale vers (1.1, 1.1) puis (1, 1), en 0.2 seconde par étape."],"extends Sprite2D",`
extends Sprite2D
func _ready() -> void:
    var tween: Tween = create_tween()
    tween.tween_property(self, "scale", Vector2(1.1, 1.1), 0.2)
    tween.tween_property(self, "scale", Vector2.ONE, 0.2)
`,["self est le nœud qui porte ce script.","Les étapes se suivent dans la même chronologie."],["Le sprite grandit de 10 % puis revient à sa taille en environ 0.4 seconde."]),
        ex(21,2,"La navette silencieuse","Progression","Animer un objet décoratif.",["Créez une scène Sprite2D avec texture.","Commencez à la position (80, 180), puis animez vers (300, 180) en une seconde.","Après finished, affichez Navette arrivée."],"extends Sprite2D",`
extends Sprite2D
func _ready() -> void:
    position = Vector2(80, 180)
    var tween: Tween = create_tween()
    tween.tween_property(self, "position", Vector2(300, 180), 1.0)
    await tween.finished
    print("Navette arrivée")
`,["Cet objet est décoratif : un Tween de position ne remplace pas les collisions d’un CharacterBody2D.","Le message arrive à la fin du signal."],["La navette parcourt 220 pixels vers la droite, puis le message apparaît."]),
        ex(21,3,"Le billet qui s’efface","Défi","Finir un fondu avant de supprimer un objet.",["Créez une scène Sprite2D avec une texture de document.","Animez modulate:a jusqu’à 0 en 0.6 seconde.","Attendez finished puis utilisez queue_free()."],"extends Sprite2D",`
extends Sprite2D
func _ready() -> void:
    var tween: Tween = create_tween()
    tween.tween_property(self, "modulate:a", 0.0, 0.6)
    await tween.finished
    queue_free() # Seulement après le fondu.
`,["a est l’alpha de modulate : 1 opaque, 0 transparent.","queue_free() supprime le nœud ; l’attente laisse d’abord le fondu se terminer."],["Le document devient transparent puis quitte l’arbre distant."])
      ],
      quiz:{question:"Où lancer un Tween de collecte qui doit se jouer une seule fois ?",options:["Dans _process(), chaque image.","Dans la réaction à la collecte, une seule fois.","Dans un while sans limite."],answer:1,feedback:"Le début de cette animation correspond à un événement, pas au rythme des images."},
      sources:["https://docs.godotengine.org/en/stable/classes/class_tween.html","https://docs.godotengine.org/en/stable/tutorials/animation/introduction.html"]
    }),
    ch(22,{
      title:"Une caméra qui accompagne le joueur",
      goal:"Suivre le monde avec Camera2D sans déplacer le HUD.",
      intro:["Déplacer le personnage et déplacer la vue sont deux choses différentes. Camera2D décide quelle partie du monde arrive à l’écran. Elle est facultative dans un niveau qui tient déjà entièrement dans la fenêtre.","Une Camera2D enfant de Player suit sa transformation. Un léger lissage peut ensuite adoucir le cadrage. Cela ne change pas la vitesse du personnage ni ses collisions."],
      steps:[
        {title:"Comparer la vue de départ",action:"Lancez Main, observez les bords et faites une copie du projet pour agrandir le niveau dans cette extension.",expected:"Vous savez quelle zone la caméra doit rendre plus agréable à parcourir.",help:"N’ajoutez pas une caméra uniquement parce que le jeu est en 2D."},
        {title:"Ajouter la caméra",action:"Ouvrez player.tscn. Sélectionnez Player puis ajoutez Camera2D comme enfant. Gardez sa Position locale à (0, 0) et Enabled activé.",expected:"La caméra se trouve sous Player, pas sous HUD.",help:"Une position locale différente créerait un décalage du cadrage."},
        {title:"Comprendre le zoom",action:"Essayez Zoom (1, 1), puis (1.5, 1.5) dans l’Inspecteur. Lancez le niveau entre les deux essais.",expected:"À 1.5, les objets paraissent plus grands et la vue montre moins de monde.",help:"Le zoom ne change pas les positions, les collisions ou la vitesse."},
        {title:"Régler le lissage",action:"Activez Position Smoothing > Enabled puis essayez Speed à 6. Déplacez le joueur et arrêtez-le.",expected:"La vue rejoint progressivement le joueur.",help:"Un suivi trop lent semble mou. Comparez aussi sans lissage."},
        {title:"Protéger le cadrage",action:"Pour un niveau agrandi, réglez Limit Left, Top, Right et Bottom à ses limites réelles. Vérifiez que le compteur reste dans HUD, un CanvasLayer.",expected:"Le cadrage évite le vide et le compteur reste au même endroit à l’écran.",help:"Une caméra plus large que le niveau ne se comporte pas comme une vue sur une immense carte. Ne copiez pas des limites au hasard."}
      ],
      code:block("Script d’essai à attacher à Camera2D",`
extends Camera2D
func _ready() -> void:
    enabled = true # Activer le cadrage de cette caméra.
    position = Vector2.ZERO # Même position locale que Player.
    zoom = Vector2(1.5, 1.5)
    position_smoothing_enabled = true
    position_smoothing_speed = 6.0 # Rattrapage du cadrage.
`,[[1,"Camera2D fournit déjà les propriétés utilisées dans ce script.","Godot"],[3,"enabled active cette caméra ; il ne crée pas de personnage.","Godot"],[4,"Vector2.ZERO vaut (0, 0). Ici, il s’agit de la position dans le parent Player.","Godot"],[5,"Le facteur de zoom est identique pour X et Y pour ne pas déformer.","Godot"],[6,"Le lissage de position est activé.","Godot"],[7,"Une valeur plus grande rattrape plus vite. Ce réglage se compare en jouant.","Godot"]]),
      math:[{formula:"largeur visible ≈ largeur de fenêtre ÷ zoom X",explanation:"À résolution et mise à l’échelle identiques, grossir les objets réduit la portion de monde visible.",example:"Une fenêtre de 960 pixels avec zoom X = 1.5 montre environ 960 ÷ 1.5 = 640 unités du monde en largeur."}],
      visual:"camera",capture:"editor-camera",recap:["Camera2D règle le cadrage, pas le déplacement du joueur.","Une caméra enfant de Player suit son parent.","CanvasLayer garde l’interface distincte du monde."],
      mistakes:[{symptom:"Le joueur paraît décentré.",fix:"Vérifiez la position locale et Offset de Camera2D."},{symptom:"Le compteur quitte le coin de l’écran.",fix:"Le HUD doit être un CanvasLayer, pas un simple enfant 2D du joueur."},{symptom:"Le jeu semble lent malgré une vitesse correcte.",fix:"Comparez sans lissage ou augmentez la vitesse de lissage."}],
      definitions:defs(22,[["Camera2D","Nœud qui définit le cadrage d’une vue 2D.","Elle suit Player dans une grande carte."],["Zoom","Facteur qui grossit ou réduit ce qui est vu.","Un zoom de 1.5 montre les objets plus grands."],["Lissage","Rattrapage progressif d’une position.","La caméra termine doucement son déplacement."],["Limite de caméra","Bord du monde que le cadrage doit respecter.","Limit Left retient le cadrage à gauche."]]),
      exercises:[
        ex(22,1,"L’objectif photo","Départ","Régler le zoom depuis un script.",["Créez une scène Node2D avec Camera2D et quelques sprites.","Attachez le script à la caméra.","Activez-la et donnez-lui un zoom de (2, 2)."],"extends Camera2D",`
extends Camera2D
func _ready() -> void:
    enabled = true
    zoom = Vector2(2.0, 2.0) # Grossir sans déformer.
`,["Les deux axes utilisent le même facteur.","Les valeurs scale et position des objets restent inchangées."],["Les objets apparaissent environ deux fois plus grands qu’au zoom 1."]),
        ex(22,2,"Trois cadrages possibles","Progression","Choisir une valeur de zoom dans un tableau.",["Attachez un script à Camera2D dans une scène visible.","Préparez les valeurs [0.75, 1.0, 1.5].","Lisez l’indice 2 et appliquez la valeur aux deux axes."],"extends Camera2D\nvar levels: Array[float] = [0.75, 1.0, 1.5]",`
extends Camera2D
var levels: Array[float] = [0.75, 1.0, 1.5]
func _ready() -> void:
    var selected_index: int = 2
    var value: float = levels[selected_index]
    zoom = Vector2(value, value)
    print("Zoom : ", value)
`,["L’indice 2 désigne le troisième réglage.","Un nombre est utilisé sur les deux composantes du Vector2."],["Sortie indique 1.5 et le cadrage utilise ce zoom."]),
        ex(22,3,"La lunette se rapproche","Défi","Animer un zoom.",["Créez une scène avec sprites et Camera2D.","Attachez à la caméra un script qui part de zoom (1, 1).","Animez vers (1.4, 1.4) en une seconde puis annoncez la fin."],"extends Camera2D",`
extends Camera2D
func _ready() -> void:
    zoom = Vector2.ONE
    var tween: Tween = create_tween()
    tween.tween_property(self, "zoom", Vector2(1.4, 1.4), 1.0)
    await tween.finished
    print("Mise au point terminée")
`,["Le Tween agit sur la caméra, pas sur les collisions du monde.","Le message suit la fin réelle de l’animation."],["La vue se rapproche progressivement puis affiche le message."])
      ],
      quiz:{question:"Que fait un zoom Camera2D de (2, 2) ?",options:["Le joueur court deux fois plus vite.","Les objets paraissent plus grands et la vue montre moins de monde.","Le compteur double."],answer:1,feedback:"Le zoom ne change ni le score ni la vitesse physique."},
      sources:["https://docs.godotengine.org/en/stable/classes/class_camera2d.html"]
    })
    ,ch(23,{
      title:"Des sons qui donnent des informations",
      goal:"Faire entendre un son bref au moment où un cristal est ramassé.",
      intro:["Un son peut annoncer quelque chose sans obliger le joueur à lire : un cristal récupéré, une porte ouverte ou une erreur. Il doit accompagner une action précise. Nous allons étudier le lecteur CollectSound déjà présent dans notre copie de 05-interface, puis en régler le volume. Ne créez pas un deuxième lecteur dans Main.","Un fichier sonore est une ressource AudioStream. Le nœud AudioStreamPlayer est le lecteur. CollectSound se trouve dans Main : le son continue même lorsque le cristal disparaît. Le projet fournit assets/collect.wav. L’extrait ci-dessous isole l’audio pour comprendre ; ne remplacez pas level.gd, qui contient aussi la fonction du chronomètre."],
      steps:[
        {title:"Retrouver le lecteur",action:"Ouvrez scenes/main.tscn dans notre copie de 05-interface. Sélectionnez l’AudioStreamPlayer nommé CollectSound, déjà enfant direct de Main au même niveau que Player et HUD. Ne l’ajoutez pas une seconde fois.",expected:"Le lecteur et sa ressource sont visibles dans l’inspecteur.",help:"AudioStreamPlayer n’a pas besoin de position. AudioStreamPlayer2D sert aux sons localisés dans le monde."},
        {title:"Écouter la ressource",action:"Dans l’inspecteur de CollectSound, ouvrez la ressource du champ Stream : elle pointe vers assets/collect.wav. Utilisez son bouton de lecture pour l’écouter. Si le champ a été vidé par erreur, glissez le fichier collect.wav depuis assets pour le rétablir.",expected:"Un son court est audible sans lancer une nouvelle partie.",help:"Le haut-parleur du système et le son de Godot doivent être actifs. Un Stream vide ne produit aucun son."},
        {title:"Régler un volume agréable",action:"Sélectionnez CollectSound. Réglez Volume dB à -12 pour commencer. Gardez Autoplay désactivé : le son ne doit pas se déclencher dès l’ouverture du niveau.",expected:"Le son est plus discret, sans être supprimé.",help:"0 dB signifie le niveau original du fichier, pas le silence. Un nombre négatif baisse le niveau."},
        {title:"Lire la connexion déjà présente",action:"Dans scripts/level.gd, repérez _ready et la connexion coins_changed.connect(_on_coins_changed). Lisez ensuite la fonction _on_coins_changed : elle appelle $CollectSound.play() si current est positif. Retrouvez aussi _on_clock_timeout et gardez-la : Clock l’utilise encore.",expected:"Vous reliez le ramassage, l’annonce du compteur et le son sans ajouter de fonction en doublon.",help:"Ne collez pas l’extrait sur le fichier complet et ne refaites pas la connexion. Le système est déjà fonctionnel ; les trois exercices suivants vous permettent de le construire séparément."},
        {title:"Tester les bons moments",action:"Lancez le jeu avec F6 depuis Main. Restez immobile : aucun son de cristal. Ramassez les trois cristaux. Réessayez une partie et baissez le volume si les répétitions sont fatigantes.",expected:"Trois ramassages donnent trois retours sonores clairement associés à l’action.",help:"Le son ne doit pas être lancé à chaque image dans _process : il redémarrerait sans cesse."}
      ],
      code:block("Extrait simplifié de level.gd — lecture audio seulement, ne pas remplacer le fichier complet",`
extends Node2D

@onready var collect_sound: AudioStreamPlayer = $CollectSound

func _ready() -> void:
    # Notre compteur annonce chaque changement.
    GameManager.coins_changed.connect(_on_coins_changed)
    GameManager.reset_game()

func _on_coins_changed(current: int, _required: int) -> void:
    # Une remise à zéro ne correspond pas à un ramassage.
    if current > 0:
        collect_sound.play()
`,[[1,"Node2D est le type du nœud Main.","Godot"],[3,"$CollectSound cherche le lecteur enfant de Main. @onready attend que l’arbre soit prêt.","Godot"],[7,"coins_changed est le signal créé dans notre GameManager.","Notre projet"],[8,"reset_game remet l’état de la partie à zéro.","Notre projet"],[10,"Le paramètre _required est reçu mais inutilisé ici. Le préfixe _ le rend explicite.","GDScript"],[12,"On ne joue le son que pour un compteur positif.","GDScript"],[13,"play démarre le lecteur ; la ressource Stream doit déjà être réglée.","Godot"]]),
      math:[{formula:"niveau original = 0 dB ; niveau atténué < 0 dB",explanation:"Les décibels décrivent un rapport de niveau, pas un pourcentage. Pour cette première utilisation, retenez seulement qu’une valeur négative rend notre son plus discret. Il est inutile de calculer une conversion pour choisir un volume confortable.",example:"Essayez 0, puis -6, puis -12 dB avec le même son. Le fichier ne change pas ; seul son niveau de lecture change."}],
      visual:"audio",capture:"editor-audio",
      recap:["Une ressource sonore contient le son ; un lecteur le joue.","Un son d’action part au moment de l’action, pas à chaque image.","Gardez les bruitages courts et le volume confortable."],
      mistakes:[{symptom:"Je n’entends rien.",fix:"Vérifiez Stream, le volume système, le bus audio et l’appel à play()."},{symptom:"Le son redémarre en boucle.",fix:"Sortez play() de _process. Déclenchez-le dans le signal de ramassage."},{symptom:"Le son s’arrête quand le cristal disparaît.",fix:"Placez le lecteur dans Main, pas dans le cristal qui appelle queue_free()."}],
      definitions:defs(23,[["AudioStream","Ressource qui contient les données d’un son ou d’une musique.","collect.wav devient une ressource AudioStream dans Godot."],["AudioStreamPlayer","Nœud qui lit un son sans dépendre d’une position dans le monde.","CollectSound joue le bruit du ramassage."],["Bus audio","Canal qui rassemble plusieurs sons afin de régler leur niveau ou leurs effets ensemble.","Un bus Effets peut regrouper les bruitages."],["volume_db","Propriété qui règle le niveau du lecteur en décibels.","-12 rend le son plus discret que 0."]]),
      exercises:[
        ex(23,1,"Le jingle d’accueil","Départ","Jouer une seule fois un son au lancement.",["Créez une scène avec AudioStreamPlayer comme racine.","Déposez assets/collect.wav dans Stream ; laissez Autoplay désactivé.","Attachez un script au lecteur puis lancez cette scène avec F6."],"extends AudioStreamPlayer\n\nfunc _ready() -> void:\n    # Réglez le volume et jouez.\n",`
extends AudioStreamPlayer

func _ready() -> void:
    volume_db = -12.0
    play() # Une seule demande, au démarrage.
`,["_ready est appelé une fois lorsque le lecteur entre dans l’arbre prêt.","play utilise le Stream réglé dans l’inspecteur."],["Un son bref au démarrage, puis du silence."]),
        ex(23,2,"Un bouton qui répond","Progression","Associer un clic à un vrai retour sonore.",["Créez une scène Button et donnez-lui le texte Tester le son.","Ajoutez un AudioStreamPlayer enfant nommé Sound, avec collect.wav dans Stream.","Attachez ce script au Button et cliquez plusieurs fois."],"extends Button\n\nfunc _ready() -> void:\n    # Reliez pressed à une fonction qui joue le son.\n",`
extends Button

@onready var sound: AudioStreamPlayer = $Sound

func _ready() -> void:
    pressed.connect(_on_pressed)

func _on_pressed() -> void:
    sound.play() # Le son confirme le clic.
`,["pressed est un signal natif de Button.","La fonction joue seulement lorsque le signal est émis.","Le bouton reste utilisable au clavier quand il a le focus."],["Chaque activation du bouton produit un son."]),
        ex(23,3,"Deux coups, pas une boucle infinie","Défi","Attendre la fin d’un son avant de le rejouer.",["Créez une scène AudioStreamPlayer avec collect.wav non bouclé dans Stream.","Copiez le script et lancez avec F6.","Remplacez 2 par 3 pour vérifier que le nombre de lectures suit le nombre demandé."],"extends AudioStreamPlayer\n\nfunc _ready() -> void:\n    # Faites deux lectures successives.\n",`
extends AudioStreamPlayer

func _ready() -> void:
    volume_db = -12.0
    for number in range(2):
        play()
        await finished # La deuxième lecture attend la première.
    print("Les deux sons sont terminés.")
`,["range(2) fournit 0 puis 1 : la boucle fait deux passages.","finished est émis quand un son non bouclé arrive à sa fin.","Avec un son réglé en boucle, finished ne serait pas émis naturellement."],["Deux sons successifs, puis un message unique."])
      ],
      quiz:{question:"Où déclencher le son d’un cristal ?",options:["Dans _process, à chaque image.","Au moment du signal de ramassage.","Uniquement au démarrage du jeu."],answer:1,feedback:"Le son doit répondre exactement à l’action qu’il annonce."},
      sources:["https://docs.godotengine.org/en/stable/classes/class_audiostreamplayer.html","https://docs.godotengine.org/en/stable/tutorials/audio/audio_buses.html"]
    }),ch(24,{
      title:"Faire une pause et recommencer proprement",
      goal:"Ouvrir un menu de pause qui reste utilisable quand le monde est arrêté.",
      intro:["Une pause arrête le monde mais ne doit pas arrêter le bouton qui permet de reprendre ! Godot distingue donc la pause de l’arbre entier et la façon dont chaque nœud réagit à cette pause.","Notre copie de 05-interface possède déjà PausePanel dans HUD et les fonctions correspondantes dans hud.gd. Nous allons les lire et les tester, pas ajouter un deuxième menu ni une deuxième écoute d’Échap. L’extrait ci-dessous est destiné à la lecture : gardez le fichier complet pour conserver score, énergie, temps et victoire. Les exercices suivants construisent des essais séparés."],
      steps:[
        {title:"Retrouver le panneau",action:"Ouvrez scenes/hud.tscn. Dépliez PausePanel puis son enfant VBox. Repérez les boutons ResumeButton et RestartButton. Leur disposition est déjà gérée ; ne créez pas PauseMenu en plus.",expected:"Vous situez les deux actions qui seront proposées lorsque le jeu est arrêté.",help:"PausePanel est masqué au départ par hud.gd. Il apparaîtra quand Échap activera la pause."},
        {title:"Vérifier le traitement pendant la pause",action:"Sélectionnez HUD. Dans Node > Process > Mode, vérifiez le choix Always / Toujours déjà fourni. Laissez Player dans son mode normal. Lisez ensuite _unhandled_input dans hud.gd sans la recopier ailleurs.",expected:"Le menu reçoit les actions pendant la pause alors que le joueur s’arrête.",help:"Ne mettez pas Main ou Player en Toujours : le monde continuerait à évoluer."},
        {title:"Lire les boutons déjà reliés",action:"Sélectionnez ResumeButton puis ouvrez Signaux : sa connexion pressed mène à _on_resume_pressed dans HUD. Faites la même chose pour RestartButton, relié à _on_restart_pressed. Ne les reconnectez pas une deuxième fois.",expected:"Reprendre retire la pause et masque le panneau ; Recommencer retire la pause puis recharge Main.",help:"Ici les boutons sont reliés dans la scène fournie. Les exercices utilisent parfois connect() dans le script : choisissez un seul moyen pour une même connexion."},
        {title:"Essayer l’action pause",action:"Ouvrez Projet > Paramètres du projet > Contrôles / Input Map. Repérez notre action pause, associée à Échap. Lancez F5 : déplacez le joueur, appuyez sur Échap, puis cliquez Continuer, le texte du bouton ResumeButton. Recommencez avec Échap pour les deux transitions.",expected:"Le monde et le chronomètre s’arrêtent ; les boutons restent utilisables ; la reprise fonctionne.",help:"pause est une action créée dans ce projet. ui_cancel est une action native utilisée dans les exercices autonomes : les noms ne sont pas interchangeables sans modifier le code."},
        {title:"Recommencer depuis la pause",action:"Ramassez un cristal, mettez en pause et cliquez Recommencer. Le script retire d’abord la pause, puis recharge Main. Vérifiez que Main appelle toujours GameManager.reset_game dans _ready.",expected:"Le joueur et les cristaux reviennent à leur état de départ et le compteur repart à zéro.",help:"Un Autoload survit au rechargement : recharger une scène ne suffit pas à effacer ses variables."}
      ],
      code:block("Extrait de hud.gd pour lecture — ne pas remplacer le fichier complet",`
extends CanvasLayer

# HUD est réglé sur Process Mode Always dans la scène fournie.
func _unhandled_input(event: InputEvent) -> void:
    if event.is_action_pressed("pause") and not GameManager.won and not GameManager.lost:
        get_tree().paused = not get_tree().paused
        $PausePanel.visible = get_tree().paused
        if get_tree().paused:
            $PausePanel/VBox/ResumeButton.grab_focus()

func _on_resume_pressed() -> void:
    get_tree().paused = false
    $PausePanel.hide()

func _on_restart_pressed() -> void:
    get_tree().paused = false # Sinon la nouvelle scène resterait en pause.
    get_tree().reload_current_scene()
`,[[3,"Le réglage de la scène permet au HUD de fonctionner pendant la pause.","Godot"],[4,"event est l’événement transmis par Godot à notre fonction.","Godot"],[5,"pause est notre action. On refuse de mettre en pause une partie déjà terminée.","Notre projet"],[6,"not inverse un booléen : vrai devient faux et inversement.","GDScript"],[7,"Le panneau apparaît exactement quand l’arbre est en pause.","Notre projet"],[9,"grab_focus permet d’activer le bouton au clavier.","Godot"],[12,"Reprendre remet paused à false.","Godot"],[17,"Godot recrée la scène courante. Les Autoloads restent présents.","Godot"]]),
      math:[{formula:"pause suivante = non(pause actuelle)",explanation:"C’est une opération logique et non un calcul de durée. Un booléen possède deux valeurs. Inverser la valeur permet à la même commande Échap de passer de Jouer à Pause, puis de Pause à Jouer.",example:"false → not false = true ; true → not true = false."}],
      visual:"hud",capture:"editor-pause",
      recap:["L’arbre en pause arrête le monde.","Le menu doit continuer à recevoir les événements.","Recommencer retire la pause et remet aussi le GameManager à zéro."],
      mistakes:[{symptom:"Je peux mettre en pause, mais pas reprendre.",fix:"Vérifiez que HUD est en Process Mode Always et que ResumeButton est relié à _on_resume_pressed."},{symptom:"Le joueur bouge encore pendant la pause.",fix:"Laissez Player en mode hérité ou Pausable, pas Always."},{symptom:"Le compteur garde sa valeur après Recommencer.",fix:"Vérifiez l’appel à GameManager.reset_game dans le _ready de Main."}],
      definitions:defs(24,[["Pause","État dans lequel le monde du jeu cesse temporairement de fonctionner.","get_tree().paused = true arrête les nœuds concernés."],["Process Mode","Réglage qui décide quand un nœud peut fonctionner, notamment pendant une pause.","Always permet au menu de rester utilisable."],["pressed","Signal émis quand un bouton est activé.","ResumeButton émet pressed."],["Recharger une scène","Détruire puis recréer la scène courante depuis son fichier enregistré.","Le joueur retrouve sa position initiale."]]),
      exercises:[
        ex(24,1,"Le compteur de clics","Départ","Lire l’action d’un bouton sans surveiller chaque image.",["Créez une scène Button et attachez-lui un script.","Au démarrage, affichez Cliqué 0 fois.","À chaque activation, ajoutez 1 et changez le texte."],"extends Button\nvar clicks: int = 0\n",`
extends Button
var clicks: int = 0

func _ready() -> void:
    text = "Cliqué 0 fois"
    pressed.connect(_count_click)

func _count_click() -> void:
    clicks += 1
    text = "Cliqué %d fois" % clicks
`,["Le signal remplace un test permanent de l’état de la souris.","La variable mémorise le total entre deux clics."],["Trois clics affichent Cliqué 3 fois."]),
        ex(24,2,"Échap, arrêt et reprise","Progression","Construire une bascule de pause autonome.",["Créez une scène Node nommée PauseTest.","Ajoutez un Timer avec Wait Time 1, Autostart activé, One Shot désactivé.","Attachez ce script à PauseTest et appuyez sur Échap entre deux messages."],"extends Node\n\nfunc _unhandled_input(event: InputEvent) -> void:\n    pass\n",`
extends Node

func _ready() -> void:
    process_mode = Node.PROCESS_MODE_ALWAYS
    $Timer.process_mode = Node.PROCESS_MODE_PAUSABLE
    $Timer.timeout.connect(_tick)

func _tick() -> void:
    print("Le temps avance.")

func _unhandled_input(event: InputEvent) -> void:
    if event.is_action_pressed("ui_cancel"):
        get_tree().paused = not get_tree().paused
        print("Pause : ", get_tree().paused)
`,["Le parent reçoit toujours Échap.","Le Timer est explicitement Pausable : il s’arrête même si son parent fonctionne toujours."],["Les messages réguliers cessent pendant la pause et reprennent ensuite."]),
        ex(24,3,"Un vrai bouton Recommencer","Défi","Recharger sans conserver une pause bloquante.",["Créez une scène Control avec un Label nommé Label placé en (24, 24) et un Button nommé RestartButton placé en (24, 80).","Mettez le texte Recommencer sur le bouton et son Custom Minimum Size à (220, 48), pour ne pas recouvrir le compteur.","Attachez le script à Control. Cliquez après quelques secondes et vérifiez que le nombre repart."],"extends Control\nvar elapsed: float = 0.0\n",`
extends Control
var elapsed: float = 0.0

func _ready() -> void:
    $RestartButton.pressed.connect(_restart)

func _process(delta: float) -> void:
    elapsed += delta
    $Label.text = "Temps : %.1f s" % elapsed

func _restart() -> void:
    get_tree().paused = false
    get_tree().reload_current_scene()
`,["La variable elapsed appartient à la scène : la recréer lui redonne 0.","Le format %.1f affiche un nombre avec une décimale.","Un Autoload aurait nécessité sa propre remise à zéro."],["Après Recommencer, le temps affiché repart à 0.0 s."])
      ],
      quiz:{question:"Pourquoi retirer la pause avant de recharger ?",options:["Pour agrandir les boutons.","Parce que la pause appartient à l’arbre et pourrait rester active.","Pour effacer le projet du disque."],answer:1,feedback:"La nouvelle scène utilise le même arbre. On prépare donc explicitement son état."},
      sources:["https://docs.godotengine.org/en/stable/tutorials/scripting/pausing_games.html","https://docs.godotengine.org/en/stable/classes/class_scenetree.html"]
    }),ch(25,{
      title:"Conserver un record entre deux parties",
      goal:"Écrire puis relire une petite sauvegarde JSON dans le dossier utilisateur.",
      intro:["Une variable reste en mémoire seulement tant que le programme fonctionne. Pour retrouver un record demain, il faut l’écrire dans un fichier. Nous allons enregistrer un nombre et rien de plus : cela évite de confondre un record avec la sauvegarde complète d’un monde.","res:// désigne les ressources du projet ; user:// désigne un emplacement où le jeu peut stocker les données de l’utilisateur. Une application exportée n’écrit pas ses sauvegardes dans son paquet de ressources. JSON permet de transformer un dictionnaire simple en texte puis de le relire."],
      steps:[
        {title:"Isoler l’essai",action:"Créez une nouvelle scène Node nommée SaveTest et enregistrez-la dans scenes/save_test.tscn. Ajoutez scripts/save_test.gd. Les fichiers de cet exercice portent des noms distincts des données de votre partie.",expected:"Le test de sauvegarde ne modifie pas la scène Main.",help:"Un fichier JSON est du texte. Il ne contient pas directement un nœud ni un objet Player."},
        {title:"Écrire des données simples",action:"Copiez le script. Le dictionnaire contient seulement best_score, associé à un entier. FileAccess.open ouvre le fichier en écriture et store_string y met le texte JSON.",expected:"Un fichier mission_lucioles_record.json est créé dans user://.",help:"Ouvrir en WRITE remplace le contenu précédent de ce fichier. Ne réutilisez jamais le nom d’un fichier personnel."},
        {title:"Retrouver le fichier",action:"Dans le menu Projet de Godot, choisissez Ouvrir le dossier des données utilisateur. Repérez mission_lucioles_record.json après avoir exécuté SaveTest avec F6.",expected:"Vous pouvez ouvrir le JSON dans un éditeur de texte et y lire le record.",help:"Le chemin réel dépend du système et du nom du projet. N’écrivez pas un chemin propre à votre ordinateur dans le script."},
        {title:"Relire avec des protections",action:"Repérez les trois contrôles de load_record : fichier absent, fichier illisible, contenu qui n’est pas un dictionnaire. Chaque cas renvoie 0 au lieu de faire planter le jeu.",expected:"Le script annonce Ancien record puis Record conservé.",help:"Un fichier peut manquer lors du premier lancement : ce n’est pas une erreur exceptionnelle."},
        {title:"Ne pas écraser un meilleur score",action:"Exécutez avec result = 7 puis result = 3. Le second lancement doit garder 7. Modifiez ensuite le fichier pour lui donner un contenu invalide et relancez.",expected:"Un mauvais résultat n’efface pas le record ; un JSON invalide retombe sur 0.",help:"Ne sauvegardez pas à chaque image. Choisissez un événement clair : fin de partie ou bouton Enregistrer."}
      ],
      code:block("res://scripts/save_test.gd",`
extends Node
const SAVE_PATH: String = "user://mission_lucioles_record.json"

func _ready() -> void:
    var previous: int = load_record()
    var result: int = 7
    var best: int = maxi(previous, result)
    print("Ancien record : ", previous)
    save_record(best)
    print("Record conservé : ", load_record())

func save_record(score: int) -> void:
    var file: FileAccess = FileAccess.open(SAVE_PATH, FileAccess.WRITE)
    if file == null:
        push_warning("Impossible d’écrire le record.")
        return
    file.store_string(JSON.stringify({"best_score": score}))

func load_record() -> int:
    if not FileAccess.file_exists(SAVE_PATH):
        return 0
    var file: FileAccess = FileAccess.open(SAVE_PATH, FileAccess.READ)
    if file == null:
        return 0
    var data: Variant = JSON.parse_string(file.get_as_text())
    if typeof(data) != TYPE_DICTIONARY:
        return 0
    return maxi(0, int(data.get("best_score", 0)))
`,[[2,"Une constante garde le même chemin pendant tout le script.","GDScript"],[7,"maxi conserve le plus grand des deux entiers.","Godot"],[13,"FileAccess ouvre le fichier en mode écriture.","Godot"],[14,"null signifie qu’aucun fichier utilisable n’a été obtenu.","GDScript"],[17,"JSON.stringify transforme le dictionnaire en texte.","Godot"],[25,"Variant peut recevoir la valeur renvoyée par l’analyse JSON.","GDScript"],[26,"Le contrôle de type empêche de traiter une liste ou null comme un dictionnaire.","GDScript"],[28,"get fournit 0 si la clé manque ; int reconvertit le nombre lu et maxi interdit un record négatif.","Godot"]]),
      math:[{formula:"nouveau record = max(ancien record, résultat)",explanation:"Un record ne doit pas diminuer. La fonction maximum choisit donc la plus grande valeur. Le calcul a lieu avant l’écriture du fichier, sinon un score moins bon remplacerait le record.",example:"Ancien 7 et résultat 3 → max(7, 3) = 7. Ancien 7 et résultat 11 → 11."}],
      visual:"save",capture:"editor-save",
      recap:["Les variables sont temporaires ; un fichier conserve les données.","Écrivez dans user://, pas dans les ressources du jeu.","Vérifiez les données relues au lieu de supposer le fichier parfait."],
      mistakes:[{symptom:"La sauvegarde semble perdue après fermeture.",fix:"Vérifiez l’écriture dans user:// et le nom du projet, qui influence le dossier utilisé."},{symptom:"Le record baisse après une mauvaise partie.",fix:"Comparez le nouveau résultat au record chargé avec maxi avant d’écrire."},{symptom:"Je veux enregistrer directement Player ou Vector2 en JSON.",fix:"Enregistrez des données simples : nombres, textes, booléens, listes et dictionnaires. Pour une position, séparez x et y."}],
      definitions:defs(25,[["user://","Chemin virtuel vers le dossier de données propre au jeu et à l’utilisateur.","user://record.json reste accessible après fermeture."],["FileAccess","Classe Godot qui permet de lire ou d’écrire un fichier.","FileAccess.open ouvre notre JSON."],["JSON","Format texte qui représente des données simples avec des clés, des valeurs et des listes.","{\"score\": 7} contient une clé score."],["Sérialiser","Transformer des données en une forme que l’on peut stocker ou transmettre.","JSON.stringify sérialise un dictionnaire."]]),
      exercises:[
        ex(25,1,"La couleur favorite","Départ","Créer un fichier JSON contenant une préférence.",["Créez une scène Node avec un script.","Utilisez uniquement le nom godotlab_couleur.json dans user://.","Écrivez la couleur turquoise puis ouvrez le fichier dans le dossier utilisateur."],"extends Node\n\nfunc _ready() -> void:\n    # Créez et écrivez le fichier.\n",`
extends Node

func _ready() -> void:
    var file: FileAccess = FileAccess.open(
        "user://godotlab_couleur.json", FileAccess.WRITE)
    if file == null:
        push_warning("Écriture impossible.")
        return
    var preference: Dictionary = {"couleur": "turquoise"}
    file.store_string(JSON.stringify(preference))
    print("Préférence enregistrée.")
`,["Le nom du fichier est propre à cet exercice.","Le contrôle null évite d’utiliser un fichier qui n’a pas pu s’ouvrir."],["Le fichier contient une clé couleur et la valeur turquoise."]),
        ex(25,2,"Bienvenue, même au premier lancement","Progression","Lire une préférence avec une valeur de secours.",["Gardez le fichier de l’exercice précédent.","Dans une autre scène Node, écrivez le lecteur.","Testez avec le fichier présent, puis changez le nom du chemin pour simuler un premier lancement."],"extends Node\nconst PATH: String = \"user://godotlab_couleur.json\"\n",`
extends Node
const PATH: String = "user://godotlab_couleur.json"

func _ready() -> void:
    print("Couleur : ", read_color())

func read_color() -> String:
    if not FileAccess.file_exists(PATH):
        return "bleu"
    var file: FileAccess = FileAccess.open(PATH, FileAccess.READ)
    if file == null:
        return "bleu"
    var data: Variant = JSON.parse_string(file.get_as_text())
    if typeof(data) != TYPE_DICTIONARY:
        return "bleu"
    return str(data.get("couleur", "bleu"))
`,["Chaque problème ramène à bleu : l’application reste utilisable.","str convertit la valeur lue en texte."],["Avec le fichier : turquoise. Sans fichier : bleu."]),
        ex(25,3,"Un record qui ne recule jamais","Défi","Combiner lecture, comparaison et sauvegarde.",["Créez une scène Node avec ce script.","Lancez avec attempt = 14, puis remplacez par 6 et relancez.","Le fichier godotlab_record.json est réservé à ce test."],"extends Node\nconst PATH: String = \"user://godotlab_record.json\"\n",`
extends Node
const PATH: String = "user://godotlab_record.json"

func _ready() -> void:
    var previous: int = 0
    if FileAccess.file_exists(PATH):
        var reader: FileAccess = FileAccess.open(PATH, FileAccess.READ)
        if reader != null:
            var data: Variant = JSON.parse_string(reader.get_as_text())
            if typeof(data) == TYPE_DICTIONARY:
                previous = maxi(0, int(data.get("record", 0)))
    var attempt: int = 14
    var best: int = maxi(previous, attempt)
    var writer: FileAccess = FileAccess.open(PATH, FileAccess.WRITE)
    if writer == null:
        push_warning("Record non enregistré.")
        return
    writer.store_string(JSON.stringify({"record": best}))
    print("Record : ", best)
`,["La lecture précède l’écriture, sinon WRITE effacerait le contenu à lire.","maxi garantit que 6 ne remplace pas 14.","Le test valide la persistance entre deux exécutions, pas seulement entre deux fonctions."],["14 au premier essai ; toujours 14 après un essai à 6."])
      ],
      quiz:{question:"Où placer le fichier de record du joueur ?",options:["Dans user://.","Dans res://assets en écrasant une image.","Dans une variable uniquement."],answer:0,feedback:"user:// est l’emplacement prévu pour les données que le jeu doit conserver."},
      sources:["https://docs.godotengine.org/en/stable/tutorials/io/saving_games.html","https://docs.godotengine.org/en/stable/classes/class_fileaccess.html","https://docs.godotengine.org/en/stable/classes/class_json.html"]
    }),ch(26,{
      title:"Trouver une erreur sans deviner",
      goal:"Distinguer une erreur de code, un plantage et un résultat faux, puis les corriger avec un test précis.",
      intro:["Un programme qui ne fonctionne pas n’est pas un échec personnel : c’est une information à comprendre. Le message rouge indique souvent la première piste. Il vaut mieux vérifier une hypothèse à la fois que changer cinq lignes au hasard.","Il existe plusieurs situations : le script ne peut pas être lu, il rencontre une valeur inutilisable pendant l’exécution, ou il s’exécute mais donne le mauvais résultat. Cette dernière erreur est plus discrète : nous allons donc comparer le résultat obtenu au résultat attendu."],
      steps:[
        {title:"Lire la première erreur",action:"Créez une scène Node nommée DebugTest. Attachez un script. Écrivez volontairement print(\"Bonjour\" sans la dernière parenthèse, observez le message de l’éditeur, puis remettez la parenthèse.",expected:"Le message de syntaxe disparaît après correction.",help:"Commencez par la première erreur indiquée : les suivantes peuvent être des conséquences de celle-ci."},
        {title:"Afficher une valeur utile",action:"Copiez le script correct ci-dessous. Lancez la scène avec F6 et ouvrez Sortie. Lisez le nombre de cristaux et le booléen peut ouvrir.",expected:"Avec 2 cristaux pour un objectif de 3, le portail reste fermé.",help:"Affichez le nom de la valeur et sa valeur. Un simple print(2) serait moins informatif."},
        {title:"S’arrêter sur une ligne",action:"Dans l’éditeur de script, placez un point d’arrêt dans la marge de la ligne qui calcule can_open. Relancez. Dans Débogueur, consultez les variables avant de continuer l’exécution.",expected:"Vous voyez collected = 2 et required = 3 au moment du calcul.",help:"Le point d’arrêt n’est pas une erreur ajoutée au code : c’est une demande de pause du débogueur."},
        {title:"Tester les cas limites",action:"Faites quatre essais avec F6. À chaque essai, changez les deux valeurs collected et expected_open : 0 et false ; 2 et false ; 3 et true ; 4 et true. expected_open est la réponse prévue avant le test, pas une formule à recopier depuis can_open. Gardez required à 3. La comparaison doit rester >=, et non ==.",expected:"Les quatre essais affichent Test réussi : 0 → false, 2 → false, 3 → true, 4 → true. Aucune assertion n’échoue si l’attendu correspond au cas testé.",help:"Si vous mettez collected à 3 ou 4, mettez aussi expected_open à true. Avec une comparaison ==, le cas 4 échoue : dépasser l’objectif doit aussi ouvrir le portail."},
        {title:"Vérifier les chemins",action:"Dans Main, comparez $CollectSound au nom réel du nœud. Pour un nœud facultatif, essayez get_node_or_null puis testez null avant de l’utiliser.",expected:"Une absence volontaire est signalée clairement et ne devient pas une erreur incompréhensible.",help:"Ne masquez pas toutes les erreurs avec des contrôles inutiles. Un nœud obligatoire doit surtout être correctement créé et nommé."}
      ],
      code:block("res://scripts/debug_test.gd",`
extends Node

func _ready() -> void:
    var collected: int = 2
    var required: int = 3
    # Attendu choisi avant le test : 0/2 → false ; 3/4 → true.
    var expected_open: bool = false
    var can_open: bool = collected >= required
    print("Cristaux : ", collected, " / ", required)
    print("Peut ouvrir : ", can_open)
    # On compare le résultat calculé à l’attendu de cet essai.
    assert(can_open == expected_open, "Le résultat ne correspond pas au cas choisi.")
    print("Test réussi pour ", collected, " cristaux.")
`,[[4,"Nombre de cristaux essayé : 0, 2, 3 ou 4.","Notre projet"],[7,"Attendu fixé avant le calcul : false pour 0/2, true pour 3/4. Change cette valeur en même temps que collected.","Notre projet"],[8,"La règle calculée autorise l’objectif atteint ou dépassé.","GDScript"],[9,"print aide à comparer ce qui arrive à ce que l’on attend.","Godot"],[12,"assert compare le résultat réel avec l’attendu du cas testé. Une condition fausse arrête ce test en mode débogage.","GDScript"],[13,"Ce message apparaît uniquement après une assertion réussie.","Notre projet"]]),
      math:[{formula:"collected ≥ required",explanation:"La comparaison inclut l’égalité et le dépassement. Avec ==, le portail se refermerait logiquement si le total passait de 3 à 4. Nous utilisons >= parce que notre règle est « au moins trois cristaux ».",example:"2 ≥ 3 est faux ; 3 ≥ 3 est vrai ; 4 ≥ 3 est vrai."}],
      visual:"project",capture:"editor-debug",
      recap:["Lisez le premier message avant de modifier le script.","Comparez obtenu et attendu avec un petit cas reproductible.","Corrigez une cause, puis rejouez les anciens tests."],
      mistakes:[{symptom:"Je corrige une ligne au hasard et une autre panne apparaît.",fix:"Reproduisez l’erreur, relevez la ligne et testez une hypothèse à la fois."},{symptom:"Le script ne plante pas, donc je pense qu’il est juste.",fix:"Vérifiez les résultats, surtout les cas limites et les actions répétées."},{symptom:"La console reçoit des milliers de lignes.",fix:"Retirez les print permanents de _process et gardez des messages au moment des événements."}],
      definitions:defs(26,[["Erreur de syntaxe","Code écrit d’une façon que GDScript ne peut pas lire.","Une parenthèse fermante manque."],["Erreur d’exécution","Problème rencontré alors que le programme est en train de fonctionner.","Utiliser un nœud absent provoque une erreur."],["Erreur de logique","Programme qui fonctionne mais ne respecte pas la règle voulue.","Le portail exige exactement 3 au lieu d’au moins 3."],["Point d’arrêt","Repère qui demande au débogueur d’interrompre l’exécution sur une ligne.","On observe collected juste avant le calcul."]]),
      exercises:[
        ex(26,1,"La dernière station","Départ","Corriger un indice qui dépasse une liste.",["Créez une scène Node avec un script.","Déclarez trois stations : Lune, Mars, Titan.","Affichez la dernière sans écrire l’indice 3. Testez aussi après l’ajout d’une quatrième station."],"extends Node\nvar stations: Array[String] = [\"Lune\", \"Mars\", \"Titan\"]\n\nfunc _ready() -> void:\n    # print(stations[3]) serait faux.\n",`
extends Node
var stations: Array[String] = ["Lune", "Mars", "Titan"]

func _ready() -> void:
    if stations.is_empty():
        print("Aucune station.")
        return
    var last_index: int = stations.size() - 1
    print("Dernière station : ", stations[last_index])
`,["Une liste de trois éléments utilise les indices 0, 1 et 2.","size() - 1 donne le dernier indice quelle que soit la longueur non nulle.","Le contrôle is_empty protège le cas d’une liste vide."],["Titan, puis le nom ajouté si la liste est agrandie."]),
        ex(26,2,"Le prix oublié","Progression","Repérer une addition manquante avec des tests connus.",["Dans une scène Node, créez une fonction total_price qui reçoit prix et livraison.","Elle doit renvoyer leur somme, pas seulement le prix.","Testez 12 + 3 et 8 + 0 avec assert."],"extends Node\n\nfunc total_price(price: int, delivery: int) -> int:\n    return price # À corriger.\n",`
extends Node

func total_price(price: int, delivery: int) -> int:
    return price + delivery

func _ready() -> void:
    assert(total_price(12, 3) == 15, "La livraison manque.")
    assert(total_price(8, 0) == 8, "La livraison gratuite est incorrecte.")
    print("Les deux tests sont réussis.")
`,["Les paramètres représentent les deux montants à additionner.","Deux cas empêchent une correction qui ne fonctionnerait que pour 12 et 3.","assert sert ici de test de développement, pas de validation de saisie joueur."],["Un seul message de réussite et aucune assertion en échec."]),
        ex(26,3,"Un panneau facultatif","Défi","Traiter proprement un nœud absent.",["Créez une scène Node et attachez le script.","Lancez d’abord sans enfant nommé HelpLabel.","Ajoutez ensuite un Label enfant nommé HelpLabel et relancez."],"extends Node\n\nfunc _ready() -> void:\n    # Cherchez HelpLabel sans provoquer d’erreur s’il manque.\n",`
extends Node

func _ready() -> void:
    var help_label: Label = get_node_or_null("HelpLabel") as Label
    if help_label == null:
        push_warning("HelpLabel est absent : aide masquée.")
        return
    help_label.text = "Flèches : se déplacer"
    print("L’aide est prête.")
`,["get_node_or_null renvoie null si le chemin manque.","as Label vérifie que la référence convient à un Label.","Le contrôle précède l’accès à text."],["Sans Label : avertissement clair. Avec Label : aide visible."])
      ],
      quiz:{question:"Le jeu tourne mais le portail s’ouvre avec 2 cristaux sur 3. C’est surtout…",options:["Une erreur de logique.","Une preuve que Godot ne fonctionne pas.","Une erreur d’export uniquement."],answer:0,feedback:"Le programme s’exécute, mais son résultat contredit la règle du jeu."},
      sources:["https://docs.godotengine.org/en/stable/tutorials/scripting/debug/debugger_panel.html","https://docs.godotengine.org/en/stable/tutorials/scripting/gdscript/gdscript_basics.html"]
    })
    ,ch(27,{
      title:"Choisir ce que la physique peut détecter",
      goal:"Régler les couches, les masques et un rayon pour détecter un mur devant le joueur.",
      intro:["Un jeu peut contenir des murs, des joueurs, des objets et des zones dangereuses. Tout ne doit pas réagir à tout. Une couche indique à quelles catégories physiques un objet appartient. Un masque indique quelles catégories il cherche à détecter.","Les groupes servent à notre logique, par exemple reconnaître le groupe Player. Ils ne remplacent pas les réglages de collision. Si une zone ne détecte jamais le joueur à cause de son masque, le test du groupe ne sera même pas atteint. Nous allons séparer ces deux idées."],
      steps:[
        {title:"Nommer sans inverser les catégories",action:"Dans une copie de Main, ouvrez Projet > Paramètres du projet > Layer Names > 2D Physics. Gardez la convention fournie : couche 1 Décor, couche 2 Joueur, couche 3 Zones. Ces noms aident à lire les réglages ; ils ne les modifient pas tout seuls.",expected:"Les noms correspondent aux réglages du projet fourni.",help:"Cherchez 2D Physics si les menus restent en anglais. Ne permutez pas les couches 1 et 2 : Coin et Portal recherchent déjà le joueur en couche 2."},
        {title:"Vérifier le joueur et les murs",action:"Ouvrez player.tscn : Player doit avoir Layer 2 et Mask 1. Dans Main, World doit avoir Layer 1 et Mask 2. Conservez ces réglages et les formes de collision. Lancez F5 pour vérifier que Player ne traverse pas World.",expected:"Le joueur appartient à Joueur et détecte les murs de Décor.",help:"La case 2 est la catégorie du joueur ; la case 1 de son masque est la catégorie qu’il recherche. Les deux rôles sont distincts."},
        {title:"Vérifier toutes les zones",action:"Ouvrez coin.tscn puis portal.tscn. Pour chaque racine Area2D, vérifiez Layer 3, Mask 2 et Monitoring actif. Si vous utilisez 06-jeu-final, vérifiez les mêmes réglages dans hazard.tscn. Gardez le test du groupe Player dans chaque fonction de détection.",expected:"Coin, Portal et Hazard continuent tous à détecter le même Player.",help:"Dans le code, collision_layer = 4 représente la case 3. collision_mask = 2 représente la case 2. Vérifiez les cases de l’inspecteur plutôt que de confondre numéro et valeur."},
        {title:"Ajouter un regard devant soi",action:"Dans la scène Player, ajoutez RayCast2D et nommez-le WallRay. Réglez Target Position à (64, 0), Enabled actif, Collision Mask couche 1 seulement et Exclude Parent actif.",expected:"Le rayon recherche le Décor à droite et ignore son parent Player.",help:"Le rayon détecte, il ne bloque pas. Activez Débogage > Formes de collision visibles pendant un test pour voir son repère."},
        {title:"Tester sans ralentir la console",action:"Attachez le code ci-dessous directement à WallRay. Approchez le joueur d’un mur situé à droite, puis éloignez-le. Le message change seulement lorsque la détection change.",expected:"Mur devant : true apparaît à l’approche, false quand le rayon ne touche plus.",help:"Le rayon possède une longueur de 64 unités. Il ne voit pas tout le niveau et il n’empêche pas lui-même le déplacement."}
      ],
      code:block("res://scripts/wall_ray.gd — à attacher à WallRay",`
extends RayCast2D
var was_blocked: bool = false

func _ready() -> void:
    enabled = true
    target_position = Vector2(64, 0)
    collision_mask = 0 # Nous partons d’un masque vide.
    set_collision_mask_value(1, true) # Chercher la couche 1 : Décor.
    exclude_parent = true

func _physics_process(_delta: float) -> void:
    var blocked: bool = is_colliding()
    if blocked != was_blocked:
        print("Mur devant : ", blocked)
        was_blocked = blocked
`,[[1,"Le script agit directement sur le nœud de rayon.","Godot"],[6,"La destination est relative au rayon : 64 unités à droite.","Godot"],[8,"Cette méthode reçoit le numéro de case 1, correspondant au Décor dans notre projet.","Godot"],[9,"Le corps parent est exclu des résultats.","Godot"],[12,"is_colliding indique si un objet autorisé croise le segment.","Godot"],[13,"On évite un message répété à chaque mise à jour physique.","Notre projet"]]),
      math:[{formula:"valeur de la couche n = 2^(n − 1)",explanation:"Un masque contient plusieurs interrupteurs binaires. Le premier vaut 1, le deuxième 2, le troisième 4. Dans l’inspecteur et set_collision_mask_value, vous utilisez le numéro affiché : 1, 2 ou 3. Si vous affectez directement collision_mask, vous utilisez la somme des valeurs.",example:"Couches 1 et 3 actives : 1 + 4 = 5. Pour éviter la confusion au début, cochez les cases ou utilisez set_collision_mask_value(3, true)."}],
      visual:"layers",capture:"editor-layers",
      recap:["Layer : qui je suis pour la physique. Mask : ce que je détecte.","Un groupe organise notre code, pas la détection physique.","Un rayon détecte sur un segment ; il ne crée pas un mur."],
      mistakes:[{symptom:"La zone ne réagit pas au joueur.",fix:"Vérifiez Monitoring, les CollisionShape2D et le masque qui doit inclure la couche du joueur."},{symptom:"Le rayon se détecte lui-même.",fix:"Laissez Exclude Parent actif et sélectionnez seulement les couches recherchées."},{symptom:"Je mets 3 dans collision_mask pour rechercher la couche 3.",fix:"La valeur 3 active les couches 1 et 2. Utilisez set_collision_mask_value(3, true) ou cochez la case 3."}],
      definitions:defs(27,[["Collision Layer","Ensemble de catégories physiques auxquelles un objet appartient.","World appartient à la couche Décor."],["Collision Mask","Ensemble de catégories que l’objet cherche à détecter.","Le masque de Hazard recherche Joueur."],["RayCast2D","Nœud qui détecte le premier objet autorisé le long d’un segment.","WallRay regarde 64 unités devant lui."],["Groupe et collision","Deux outils distincts : un groupe classe les nœuds pour le code ; les couches filtrent la physique.","Le masque détecte Player, puis is_in_group vérifie son rôle."]]),
      exercises:[
        ex(27,1,"Les interrupteurs du masque","Départ","Régler des couches par leur numéro sans calculer de masque.",["Créez une scène RayCast2D.","Écrivez un script qui vide son masque puis active les couches 1 et 3.","Affichez l’état de 1, 2 et 3, puis la valeur totale du masque."],"extends RayCast2D\n\nfunc _ready() -> void:\n    collision_mask = 0\n",`
extends RayCast2D

func _ready() -> void:
    collision_mask = 0
    set_collision_mask_value(1, true)
    set_collision_mask_value(3, true)
    print("Couche 1 : ", get_collision_mask_value(1))
    print("Couche 2 : ", get_collision_mask_value(2))
    print("Couche 3 : ", get_collision_mask_value(3))
    print("Masque : ", collision_mask)
`,["La méthode reçoit le numéro de la case.","1 et 3 correspondent aux valeurs 1 et 4 : le total affiché est 5."],["true, false, true puis Masque : 5."]),
        ex(27,2,"Le détecteur de caisse","Progression","Mesurer une détection réelle, pas deviner une proximité.",["Créez une scène Node2D. Ajoutez un RayCast2D nommé Ray à (0, 0).","Ajoutez StaticBody2D nommé Box à (40, 0), avec CollisionShape2D et RectangleShape2D de taille (20, 20). Gardez Box sur Layer 1.","Attachez le code à Node2D. Testez, puis placez Box à (200, 0)."],"extends Node2D\n\nfunc _ready() -> void:\n    # Réglez le rayon puis lisez son résultat.\n",`
extends Node2D

func _ready() -> void:
    var ray: RayCast2D = $Ray
    ray.target_position = Vector2(80, 0)
    ray.collision_mask = 1
    ray.force_raycast_update() # Nous lisons immédiatement après réglage.
    print("Caisse détectée : ", ray.is_colliding())
`,["Le rectangle croise le segment quand son centre est à 40.","force_raycast_update demande un calcul immédiat après notre changement.","À 200, la caisse est au-delà des 80 unités du rayon."],["À 40 : true. À 200 : false."]),
        ex(27,3,"Un badge n’est pas une collision","Défi","Vérifier un rôle logique indépendamment du moteur physique.",["Créez une scène Node nommée Registry.","Ajoutez deux enfants Node : Robot et Crate.","Ajoutez Robot au groupe Helpers par code. Énumérez ensuite les Helpers."],"extends Node\n\nfunc _ready() -> void:\n    # Ajoutez un groupe et consultez-le.\n",`
extends Node

func _ready() -> void:
    $Robot.add_to_group("Helpers")
    for helper in get_tree().get_nodes_in_group("Helpers"):
        print("Aide disponible : ", helper.name)
    print("Crate est une aide : ", $Crate.is_in_group("Helpers"))
`,["Les deux objets sont de simples Node, sans forme de collision.","Le groupe est donc bien une organisation logique.","Pour détecter une proximité, il faudrait ajouter un outil physique adapté."],["Robot est annoncé ; Crate est une aide : false."])
      ],
      quiz:{question:"Une zone a le bon test de groupe mais un masque vide. Que se passe-t-il ?",options:["Le groupe force la détection.","Elle ne détecte pas les corps : le test de groupe n’est pas atteint.","Elle détecte tous les objets."],answer:1,feedback:"Le filtre physique agit avant la logique de votre fonction."},
      sources:["https://docs.godotengine.org/en/stable/tutorials/physics/physics_introduction.html","https://docs.godotengine.org/en/stable/classes/class_raycast2d.html"]
    }),ch(28,{
      title:"Dessiner un niveau avec des tuiles",
      goal:"Construire un sol quadrillé dans une extension du projet avec TileMapLayer.",
      intro:["Placer cent images de sol une par une serait long et fragile. Un jeu de tuiles rassemble de petites images que l’on peint sur une grille. Godot nomme TileSet la ressource qui décrit ces images, et TileMapLayer le nœud qui contient les cases peintes.","Ce chapitre est une extension : faites une copie de Main nommée tile_test.tscn. Nous ajoutons seulement un sol décoratif. Les murs StaticBody2D du jeu gardent leurs collisions ; une image de pierre n’est pas automatiquement un obstacle. Nous utilisons TileMapLayer, pas l’ancien TileMap."],
      steps:[
        {title:"Observer l’image de tuiles",action:"Dans assets, ouvrez tiles.svg. L’image mesure 64 × 32 et contient deux tuiles de 32 × 32 côte à côte. Une tuile est une petite image réutilisable, pas un nœud complet.",expected:"Vous repérez les deux motifs qui pourront couvrir le sol.",help:"Ne découpez pas le fichier à la main. L’atlas le découpe en régions."},
        {title:"Créer la couche au bon endroit",action:"Ouvrez tile_test.tscn. Ajoutez un TileMapLayer nommé Floor sous Main. Dans l’arbre, déplacez Floor JUSTE APRÈS Background et AVANT World, WallVisualA, WallVisualB, WallVisualC, Player et les objets. L’ordre doit commencer par Background, Floor, World. Créez ensuite un TileSet et réglez Tile Size à (32, 32).",expected:"Le sol est au-dessus du fond, mais derrière les murs et le joueur.",help:"Placer Floor seulement avant Player n’est pas assez précis : il pourrait recouvrir les murs déjà dessinés avant lui. Tile Size définit la grille du monde ; Texture Region Size découpe l’image."},
        {title:"Créer l’atlas",action:"Dans le panneau TileSet, ajoutez une source Atlas ou glissez tiles.svg dans la liste des sources. Assignez cette texture si nécessaire. Réglez Texture Region Size à (32, 32), puis créez les deux cases de tuile. Pour le code d’exemple, donnez à cette source l’identifiant 0.",expected:"Deux tuiles sont sélectionnables dans l’atlas.",help:"Si Godot propose de créer automatiquement les tuiles depuis la texture, acceptez puis vérifiez les deux cases. Le numéro de source n’est pas une position dans l’image."},
        {title:"Peindre le sol",action:"Sélectionnez Floor puis l’onglet TileMap. Choisissez la première tuile et peignez un rectangle de sol. Choisissez l’autre pour faire un chemin. Lancez le jeu et vérifiez le contraste avec les cristaux.",expected:"Le sol se répète sans multiplier les Sprite2D dans l’arbre.",help:"Un TileMapLayer représente une couche. Un autre TileMapLayer peut servir aux détails sans mélanger les deux."},
        {title:"Relier une position à une case",action:"Attachez le script ci-dessous à Floor. Il ajoute une tuile en case (2, 3), puis affiche la case correspondant à la position locale (80, 16).",expected:"La tuile apparaît et la position correspond à la case (2, 0).",help:"Les coordonnées des cases sont des Vector2i entiers. Une position du monde doit d’abord être convertie en position locale avec to_local."}
      ],
      code:block("res://scripts/floor_test.gd — à attacher à Floor",`
extends TileMapLayer

func _ready() -> void:
    # Source 0, tuile située en colonne 0 / ligne 0 de l’atlas.
    set_cell(Vector2i(2, 3), 0, Vector2i(0, 0))
    var local_point: Vector2 = Vector2(80, 16)
    var cell: Vector2i = local_to_map(local_point)
    print("Case : ", cell)
    print("Centre local : ", map_to_local(cell))
`,[[1,"Le script utilise les fonctions du nœud de grille.","Godot"],[5,"Les arguments désignent la case du monde, la source puis la tuile de l’atlas.","Godot"],[6,"Cette position est locale à Floor, pas forcément globale.","Notre projet"],[7,"local_to_map convertit une position en coordonnées de case.","Godot"],[9,"map_to_local donne la position locale du centre de la case.","Godot"]]),
      math:[{formula:"5 colonnes × 3 lignes = 15 cases",explanation:"La multiplication compte les cases d’un rectangle : chaque ligne contient cinq cases et il y a trois lignes. Deux boucles imbriquées parcourent exactement cette organisation.",example:"Avec des cases de 32 unités, ce rectangle couvre 160 unités de large et 96 de haut."},{formula:"colonne = partie entière vers le bas de x / 32",explanation:"Diviser par la largeur d’une case indique dans quelle bande de la grille se trouve la position. local_to_map fait cette conversion pour nous en tenant compte du TileSet.",example:"x = 80 : 80 / 32 = 2,5 ; la colonne est 2. Les colonnes commencent à 0."}],
      visual:"tilemap",capture:"editor-tilemap",
      recap:["TileSet décrit les tuiles ; TileMapLayer place leurs occurrences.","Une case n’est pas une position en pixels.","Le dessin d’un mur ne crée pas sa collision automatiquement."],
      mistakes:[{symptom:"Aucune tuile n’apparaît avec set_cell.",fix:"Vérifiez la source ID 0, l’existence de la tuile d’atlas (0, 0) et le TileSet assigné."},{symptom:"Le sol recouvre les murs ou le personnage.",fix:"L’ordre des enfants de Main doit commencer par Background, Floor, World, puis les WallVisual et Player. Floor reste après le fond, avant tous les éléments du jeu."},{symptom:"Je peux traverser une tuile de pierre.",fix:"C’est normal tant qu’aucune collision n’est définie dans le TileSet. Dans ce chapitre, les murs restent des StaticBody2D."}],
      definitions:defs(28,[["Tuile","Petite image réutilisée sur une grille pour composer un décor.","Un carré de sol de 32 × 32."],["TileSet","Ressource qui décrit les tuiles disponibles et leurs propriétés.","Notre atlas contient deux motifs de sol."],["TileMapLayer","Nœud Godot qui contient une couche de cases peintes avec un TileSet.","Floor contient le sol du niveau."],["Vector2i","Paire de nombres entiers pour des coordonnées discrètes.","Vector2i(2, 3) désigne une colonne et une ligne."]]),
      exercises:[
        ex(28,1,"La case du robot","Départ","Convertir une position locale en coordonnées de grille.",["Créez une scène TileMapLayer avec un script.","Créez un TileSet vide par code et réglez sa taille de case à 32.","Convertissez (80, 16), puis (16, 80). Aucune texture n’est nécessaire pour cette conversion."],"extends TileMapLayer\n\nfunc _ready() -> void:\n    # Préparez la grille puis affichez deux cases.\n",`
extends TileMapLayer

func _ready() -> void:
    tile_set = TileSet.new()
    tile_set.tile_size = Vector2i(32, 32)
    print(local_to_map(Vector2(80, 16)))
    print(local_to_map(Vector2(16, 80)))
`,["TileSet.new crée une ressource en mémoire.","La taille de case suffit pour comprendre les coordonnées, même sans tuile peinte."],["(2, 0), puis (0, 2)."]),
        ex(28,2,"Préparer les plans de la serre","Progression","Lister toutes les cases d’un rectangle avec deux boucles.",["Créez une scène Node avec un script.","Parcourez trois lignes et cinq colonnes.","Ajoutez chaque Vector2i dans une liste puis affichez la taille et la dernière case."],"extends Node\nvar cells: Array[Vector2i] = []\n",`
extends Node
var cells: Array[Vector2i] = []

func _ready() -> void:
    for row in range(3):
        for column in range(5):
            cells.append(Vector2i(column, row))
    print("Nombre de cases : ", cells.size())
    print("Dernière case : ", cells[cells.size() - 1])
`,["La boucle extérieure choisit la ligne.","Pour chaque ligne, la boucle intérieure visite les cinq colonnes.","Ce sont des coordonnées préparées : rien n’est encore dessiné."],["15 cases ; dernière case (4, 2)."]),
        ex(28,3,"La serre apparaît","Défi","Créer un petit sol visible entièrement par code.",["Vérifiez que res://assets/tiles.svg est bien fourni dans le projet.","Créez une scène TileMapLayer et attachez le script.","Les lignes de préparation créent l’équivalent de l’atlas de l’inspecteur ; les deux boucles peignent le rectangle."],"extends TileMapLayer\n\nfunc _ready() -> void:\n    # Préparez l’atlas puis peignez 5 × 3 cases.\n",`
extends TileMapLayer

func _ready() -> void:
    tile_set = TileSet.new()
    tile_set.tile_size = Vector2i(32, 32)
    var atlas: TileSetAtlasSource = TileSetAtlasSource.new()
    atlas.texture = preload("res://assets/tiles.svg")
    atlas.texture_region_size = Vector2i(32, 32)
    atlas.create_tile(Vector2i(0, 0))
    tile_set.add_source(atlas, 0)
    for row in range(3):
        for column in range(5):
            set_cell(Vector2i(column, row), 0, Vector2i(0, 0))
`,["preload charge notre texture connue avant l’exécution.","create_tile rend utilisable la première région de l’atlas.","add_source attribue explicitement l’identifiant 0 utilisé par set_cell.","Chaque passage place une occurrence de cette même tuile."],["Un rectangle de quinze tuiles est visible au coin supérieur gauche."])
      ],
      quiz:{question:"À quoi sert Vector2i(2, 3) dans set_cell ?",options:["À choisir une case de la grille.","À fixer la vitesse du joueur.","À jouer le son numéro 3."],answer:0,feedback:"Ce sont des indices entiers de colonne et de ligne, pas des coordonnées de déplacement."},
      sources:["https://docs.godotengine.org/en/stable/tutorials/2d/using_tilemaps.html","https://docs.godotengine.org/en/stable/classes/class_tilemaplayer.html","https://docs.godotengine.org/en/stable/classes/class_tilesetatlassource.html"]
    }),ch(29,{
      title:"Donner le jeu à quelqu’un d’autre",
      goal:"Préparer un export Windows et comprendre ce qui change pour une version Web.",
      intro:["Jusqu’ici, Godot lance le jeu depuis son éditeur. Exporter fabrique une version destinée à quelqu’un qui n’a pas besoin de cet éditeur. Le projet source et le jeu exporté ne sont pas le même livrable : gardez toujours une copie de vos sources.","Nous visons d’abord Windows, puis nous découvrons les contraintes du Web. Les modèles d’export doivent correspondre à la version de Godot utilisée. Un export qui démarre sur votre poste n’est pas encore un export distribué testé : il faut aussi vérifier son dossier complet et son comportement hors de l’éditeur."],
      steps:[
        {title:"Préparer la scène de départ",action:"Ouvrez Projet > Paramètres du projet > Application > Run. Vérifiez que Main Scene pointe vers scenes/main.tscn. Appuyez sur F5 : le jeu complet doit démarrer, pas une scène de test.",expected:"Un lancement de projet ouvre Mission Lucioles avec le joueur, le HUD et les trois cristaux.",help:"F6 teste la scène courante ; F5 utilise la scène principale du projet."},
        {title:"Installer le bon modèle d’export",action:"Ouvrez Éditeur > Gérer les modèles d’export. Vérifiez la version affichée. Installez les modèles de la même version que votre Godot à partir de la source officielle. Ce téléchargement peut nécessiter une connexion.",expected:"Godot indique que les modèles nécessaires sont disponibles.",help:"Un modèle d’une autre version n’est pas un remplacement sûr. Ne téléchargez pas un exécutable inconnu proposé par un site tiers."},
        {title:"Créer l’export Windows",action:"Ouvrez Projet > Exporter. Ajoutez un préréglage Windows Desktop. Créez un dossier de sortie séparé du projet, par exemple Distribution/MissionLucioles. Exportez le projet vers MissionLucioles.exe.",expected:"Le dossier contient l’exécutable et, selon les options choisies, un fichier .pck associé.",help:"Si le .pck n’est pas incorporé à l’exécutable, il doit voyager avec lui. Ne distribuez pas seulement le .exe."},
        {title:"Faire un test de distribution",action:"Fermez le jeu lancé par Godot. Ouvrez l’export depuis son dossier, sans toucher aux sources. Jouez jusqu’au portail, testez Pause et Recommencer, puis fermez et relancez. Copiez le dossier entier vers un autre emplacement pour un second essai.",expected:"Le jeu fonctionne sans ouvrir l’éditeur et retrouve sa sauvegarde utilisateur.",help:"Un export non signé peut déclencher un avertissement Windows. Cela ne constitue pas à lui seul une preuve de virus ni une preuve d’innocuité ; distribuez uniquement votre build identifié."},
        {title:"Découvrir l’option Web",action:"Ajoutez éventuellement un préréglage Web. Utilisez le rendu Compatibility et exportez vers index.html. Gardez tous les fichiers produits ensemble et testez par un serveur HTTP adapté, pas en double-cliquant sur le HTML.",expected:"Le navigateur charge le jeu via une adresse Web ou locale HTTP.",help:"Le navigateur gère différemment le son, le stockage et certains raccourcis. Les exports multithread demandent une configuration serveur supplémentaire ; le mode monothread est plus simple pour ce premier essai."}
      ],
      code:block("res://scripts/build_info.gd — scène de vérification séparée",`
extends Node
const BUILD_VERSION: String = "1.0.0"

func _ready() -> void:
    print("Mission Lucioles — version ", BUILD_VERSION)
    print("Plateforme : ", OS.get_name())
    if OS.has_feature("editor"):
        print("Essai dans l’éditeur.")
    elif OS.has_feature("web"):
        print("Version Web : cliquer pour activer le son si nécessaire.")
    else:
        print("Version exportée hors éditeur.")
`,[[2,"Ce numéro est notre convention de version, pas une constante imposée par Godot.","Notre projet"],[6,"OS.get_name indique le système sur lequel le jeu tourne.","Godot"],[7,"Les fonctionnalités permettent d’adapter un message au contexte d’exécution.","Godot"],[9,"web identifie une version exécutée dans un navigateur.","Godot"],[12,"Ce message ne remplace pas un vrai test du jeu exporté.","Notre projet"]]),
      math:[{formula:"livraison complète = programme + ressources nécessaires",explanation:"Ce n’est pas une formule numérique : elle rappelle qu’un exécutable peut dépendre d’un paquet .pck ou que le Web produit plusieurs fichiers. Le bon test porte sur l’ensemble livré, pas sur un seul fichier choisi au hasard.",example:"Si le dossier d’export Windows contient MissionLucioles.exe et MissionLucioles.pck, copiez les deux dans le même dossier."}],
      visual:"export",capture:"editor-export",
      recap:["F5 vérifie la vraie scène principale.","Distribuez tous les fichiers de l’export, pas les seuls fichiers qui semblent importants.","Un export Web se teste avec un serveur et dans le navigateur cible."],
      mistakes:[{symptom:"L’export démarre sur un exercice isolé.",fix:"Corrigez Main Scene avant l’export et rejouez avec F5."},{symptom:"Le jeu exporté ne trouve pas ses ressources.",fix:"Conservez le .pck requis avec l’exécutable et vérifiez les chemins res://."},{symptom:"Le HTML Web reste vide en double-clic.",fix:"Servez les fichiers par HTTP avec la configuration requise. file:// ne reproduit pas les conditions d’un hébergement."}],
      definitions:defs(29,[["Export","Fabrication d’une version du jeu destinée à une plateforme.","Une version Windows peut se lancer sans l’éditeur Godot."],["Modèle d’export","Composant fourni par Godot pour produire un exécutable adapté à une plateforme et une version.","Le modèle Windows doit correspondre à notre Godot."],["Paquet .pck","Fichier qui rassemble les ressources d’un jeu Godot exporté.","Il peut accompagner MissionLucioles.exe."],["Serveur Web","Programme qui fournit les fichiers via HTTP ou HTTPS à un navigateur.","Il sert index.html et les autres fichiers exportés."]]),
      exercises:[
        ex(29,1,"Le bon message de lancement","Départ","Afficher une information adaptée à la plateforme.",["Dans une scène Node de test, affichez OS.get_name().","Ajoutez une condition sur la fonctionnalité web.","Lancez dans l’éditeur et lisez le résultat ; le code ne réalise pas l’export lui-même."],"extends Node\n\nfunc _ready() -> void:\n    # Affichez la plateforme et un message.\n",`
extends Node

func _ready() -> void:
    print("Système : ", OS.get_name())
    if OS.has_feature("web"):
        print("Bienvenue dans le navigateur.")
    else:
        print("Bienvenue dans l’application.")
`,["Le test est fait par le programme réellement lancé.","L’éditeur Windows suit la branche application, pas la branche Web."],["Sur le poste Windows : Système : Windows puis le message application."]),
        ex(29,2,"Une version identifiable","Progression","Afficher un numéro de build dans une interface.",["Créez une scène Label et attachez un script.","Déclarez une constante version et un nom de jeu.","Composez le texte du Label, puis changez la version avant un nouvel export."],"extends Label\nconst VERSION: String = \"1.0.0\"\n",`
extends Label
const VERSION: String = "1.0.0"
const GAME_TITLE: String = "Mission Lucioles"

func _ready() -> void:
    text = "%s — v%s" % [GAME_TITLE, VERSION]
`,["Les deux %s sont remplacés dans l’ordre par le titre et la version.","Afficher la version permet de savoir quel fichier a réellement été testé."],["Mission Lucioles — v1.0.0 apparaît dans le Label."]),
        ex(29,3,"Le mini-contrôle avant livraison","Défi","Rassembler plusieurs vérifications lisibles au lancement.",["Créez une scène Node nommée DeliveryCheck.","Ajoutez un Node enfant nommé Player puis un Label nommé CounterLabel.","Le script vérifie le fichier de texture fourni et les deux enfants. Retirez volontairement un enfant et relancez."],"extends Node\n\nfunc _ready() -> void:\n    # Rassemblez trois booléens dans un dictionnaire.\n",`
extends Node

func _ready() -> void:
    var checks: Dictionary = {
        "Texture du sol présente": ResourceLoader.exists("res://assets/tiles.svg"),
        "Player présent": has_node("Player"),
        "Compteur présent": has_node("CounterLabel")
    }
    var all_ok: bool = true
    for label in checks:
        var success: bool = checks[label]
        print(label, " : ", success)
        all_ok = all_ok and success
    print("Contrôles de structure : ", all_ok)
`,["ResourceLoader.exists vérifie une ressource du projet.","Le dictionnaire donne un nom compréhensible à chaque contrôle.","Ces tests de structure ne prouvent pas que le déplacement, le son ou la victoire fonctionnent : jouez aussi l’export."],["Trois true si tout existe ; le bilan devient false après retrait d’un enfant."])
      ],
      quiz:{question:"Le dossier exporté contient un .exe et un .pck séparé. Que faut-il donner ?",options:["Le .exe seul, toujours.","Le dossier avec les deux fichiers nécessaires.","Uniquement project.godot."],answer:1,feedback:"Un paquet non incorporé doit accompagner son exécutable."},
      sources:["https://docs.godotengine.org/en/stable/tutorials/export/exporting_projects.html","https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_windows.html","https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html"]
    }),ch(30,{
      title:"Votre mission : un jeu prêt à montrer",
      goal:"Terminer un mini-jeu personnel, vérifier ses règles et le présenter dans une version jouable.",
      intro:["Vous avez maintenant les briques d’un vrai petit jeu : déplacement, détection, compteur, interface, sons et victoire. Pour ce projet, copiez le dossier fourni 06-jeu-final dans un nouveau dossier Station-VotrePrenom. Gardez les autres projets intacts. L’objectif est de livrer un jeu court qui se comprend du départ à la fin, pas d’empiler des systèmes inachevés.","Dans cette variante de Mission Lucioles, les cristaux jouent le rôle de batteries et le portail représente une balise : les dessins sont conservés, puis les textes et la règle de fin sont adaptés. Mission obligatoire : transformer les textes en mission de réparation d’une station et ajouter la clé de test de l’exercice C30-E03. Trois batteries puis une clé permettent d’activer la balise. Les exercices E01 et E02 sont des laboratoires facultatifs, dans leurs scènes séparées : il n’est pas demandé de les mélanger au jeu sans préparation."],
      steps:[
        {title:"Créer votre copie de départ",action:"Copiez tout le dossier fourni 06-jeu-final vers Station-VotrePrenom, puis importez son project.godot dans Godot. Dans Projet > Paramètres du projet > Application > Config > Name, donnez-lui le nom Station de VotrePrénom. Lancez F5 pour vérifier le jeu avant de modifier quoi que ce soit.",expected:"La copie possède les scènes, images, sons et connexions du jeu final. Votre ancien projet reste intact.",help:"La mission visée est : trois batteries, puis la clé, puis la balise. Les noms internes Coin, Portal et GameManager restent en place."},
        {title:"Vérifier la chaîne du jeu",action:"Ouvrez la copie du projet. Suivez les responsabilités : Player se déplace ; Coin reconnaît le groupe Player ; GameManager compte ; HUD affiche ; Portal vérifie la règle puis lance win_game.",expected:"Chaque rôle a un emplacement identifiable et aucun HUD ne compte de son côté.",help:"Une fonction à un seul rôle est plus facile à vérifier. Ne réécrivez pas le compteur dans trois scripts différents."},
        {title:"Personnaliser les mots réellement affichés",action:"Dans hud.gd, changez seulement la chaîne de _on_coins_changed en Batteries : %d / %d. Dans _on_game_won, changez les textes de $VictoryPanel/VBox/Title et Message en Station réparée ! et Les batteries ont rallumé la balise. Dans hud.tscn, adaptez aussi TitleLabel et HelpLabel, en expliquant que la touche Entrée donne la clé de test.",expected:"Le compteur et la victoire utilisent votre thème, y compris après une mise à jour du score.",help:"Les valeurs Text du compteur et de la victoire sont réécrites par le script. Les changer uniquement dans l’inspecteur serait insuffisant. Ne supprimez aucune autre fonction de hud.gd."},
        {title:"Ajouter la règle de la clé",action:"Réalisez C30-E03 dans cette copie : le script complet de Portal ajoute has_key et vérifie la clé avant win_game. Il protège sa connexion, car portal.tscn contient déjà body_entered. Gardez E01 et E02 dans des scènes d’essai facultatives pour une future amélioration.",expected:"Trois batteries ne suffisent plus : la clé obtenue avec Entrée est également nécessaire.",help:"La touche Entrée est une aide de test annoncée au joueur, pas encore une scène Key. Ne présentez pas cette version comme une vraie clé à ramasser. Le corrigé E03 et le projet fourni forment la solution de référence."},
        {title:"Jouer les tests de fin",action:"Testez : portail à 0 batterie puis 2 (refus), 3 sans clé (refus), Entrée puis sortir et rentrer dans le portail (victoire), nouvelle entrée (pas de deuxième récompense), déplacement après victoire (arrêt), pause/reprise puis Recommencer. Recommencer doit remettre le compteur et has_key à leur état de départ. Exportez et rejouez le même parcours.",expected:"La victoire exige les trois batteries et la clé, se produit une fois et permet de recommencer proprement.",help:"La clé s’obtient dans le script de Portal et est recréée à false au rechargement. Une amélioration peut casser un comportement ancien : ces vérifications sont des tests de non-régression."},
        {title:"Livrer une version courte mais propre",action:"Préparez un dossier avec le jeu exporté complet, une image d’aperçu et un petit LIRE-MOI donnant l’objectif et les commandes. Gardez séparément votre projet source. Changez le numéro de version après une correction importante.",expected:"La personne qui reçoit le jeu sait le lancer, jouer et quitter.",help:"La réussite n’est pas la quantité de scripts. C’est une expérience terminée et compréhensible."}
      ],
      code:block("res://scripts/portal.gd — règle de fin de Mission Lucioles",`
extends Area2D

func _ready() -> void:
    if not body_entered.is_connected(_on_body_entered):
        body_entered.connect(_on_body_entered)

func _on_body_entered(body: Node2D) -> void:
    if not body.is_in_group("Player"):
        return # Le portail concerne seulement notre joueur.
    if not GameManager.has_all_coins():
        print("Il manque encore des cristaux.")
        return
    GameManager.win_game() # Le gestionnaire protège la victoire répétée.
`,[[4,"La scène fournie possède déjà la connexion. is_connected évite de la doubler.","Godot"],[5,"Une connexion n’est ajoutée que si elle manque.","Godot"],[7,"body est le corps qui vient d’entrer dans la zone.","Godot"],[8,"Player est le nom du groupe choisi dans notre projet.","Notre projet"],[10,"Le portail demande la règle au gestionnaire, sans posséder un deuxième compteur.","Notre projet"],[13,"win_game centralise la victoire : arrêter le joueur et prévenir le HUD.","Notre projet"]]),
      math:[{formula:"victoire = bon joueur ET objectif atteint ET partie non déjà gagnée",explanation:"La victoire dépend de plusieurs conditions logiques. Le portail vérifie le joueur et l’objectif ; GameManager empêche une victoire répétée. Répartir les contrôles par responsabilité évite des compteurs incohérents.",example:"Un objet décoratif dans Portal ne gagne pas. Player à 2/3 ne gagne pas. Player à 3/3 gagne une seule fois."}],
      visual:"project",capture:"game-victory",
      recap:["Une mission simple, finissable et lisible vaut mieux que dix systèmes inachevés.","Chaque script garde un rôle clair.","Testez aussi la copie exportée, pas seulement le projet dans l’éditeur."],
      mistakes:[{symptom:"Après personnalisation, un chemin de nœud ne fonctionne plus.",fix:"Cherchez les $Chemins utilisés avant de renommer les nœuds. Modifiez les chemins ou gardez les noms internes."},{symptom:"Une récompense est attribuée plusieurs fois.",fix:"Ajoutez un état won ou collected et testez-le avant d’attribuer la récompense."},{symptom:"Le projet final devient trop grand pour être terminé.",fix:"Revenez à une mission d’une minute. Ajoutez une seule amélioration vérifiable."}],
      definitions:defs(30,[["Responsabilité d’un script","Rôle précis confié à un fichier pour éviter les doublons et les contradictions.","HUD affiche ; GameManager compte."],["Refactoriser","Réorganiser du code sans changer le comportement attendu du jeu.","Extraire un calcul répété dans une fonction."],["Test de non-régression","Vérification qu’un ancien comportement fonctionne encore après une modification.","La pause marche encore après l’ajout d’un chrono."],["Prototype","Version courte qui permet de vérifier l’idée principale avant d’ajouter les détails.","Un niveau, trois objets et un portail suffisent pour tester la collecte."]]),
      exercises:[
        ex(30,1,"Une batterie ne compte qu’une fois","Départ","Empêcher une récompense répétée avec un identifiant unique.",["Créez une scène Node pour tester le gestionnaire de batteries.","Écrivez collect_battery(id) : si la clé existe dans le dictionnaire, n’ajoutez rien.","Appelez la fonction avec A, A et B. Vérifiez le total."],"extends Node\nvar collected: Dictionary = {}\nvar total: int = 0\n",`
extends Node
var collected: Dictionary = {}
var total: int = 0

func collect_battery(battery_id: String) -> void:
    if collected.has(battery_id):
        return # Cette batterie a déjà été comptée.
    collected[battery_id] = true
    total += 1
    print("Batteries : ", total)

func _ready() -> void:
    collect_battery("A")
    collect_battery("A")
    collect_battery("B")
    assert(total == 2)
`,["Le dictionnaire mémorise les identifiants, pas seulement un total.","Deux objets différents doivent avoir deux identifiants différents.","Cette fonction est un essai isolé ; pour l’intégrer, donnez ensuite un identifiant à chaque scène de batterie."],["Les messages annoncent 1 puis 2, jamais 3."]),
        ex(30,2,"La balise avant la fin du chrono","Progression","Créer un compte à rebours et une fin qui ne se déclenche qu’une fois.",["Dans une scène d’essai séparée, créez Control, un Label nommé TimeLabel placé en (24, 24) et un Button nommé FinishButton placé en (24, 80), Custom Minimum Size (220, 48).","Ajoutez Timer, Wait Time 1, One Shot désactivé, Autostart désactivé.","Attachez le script à Control. Le bouton simule l’arrivée à la balise. Testez un clic avant 10 secondes, puis une seconde partie sans cliquer. Ce laboratoire ne remplace pas le HUD du projet final."],"extends Control\nvar seconds_left: int = 10\nvar ended: bool = false\n",`
extends Control
var seconds_left: int = 10
var ended: bool = false

func _ready() -> void:
    $FinishButton.text = "Balise atteinte"
    $FinishButton.pressed.connect(_win)
    $Timer.timeout.connect(_tick)
    $TimeLabel.text = "Temps : %d s" % seconds_left
    $Timer.start()

func _tick() -> void:
    if ended:
        return
    seconds_left = maxi(0, seconds_left - 1)
    $TimeLabel.text = "Temps : %d s" % seconds_left
    if seconds_left == 0:
        _finish(false)

func _win() -> void:
    _finish(true)

func _finish(success: bool) -> void:
    if ended:
        return
    ended = true
    $Timer.stop()
    $FinishButton.disabled = true
    print("Mission réussie : ", success)
`,["Le Timer donne un rythme régulier ; il n’est pas créé à chaque image.","ended protège la fin contre les appels répétés.","Le bouton est un outil de test de la règle : dans le jeu, l’entrée du portail appellerait la même fonction de victoire."],["Clic à temps : true une fois. Sans clic : false une fois après 10 secondes."]),
        ex(30,3,"Le portail à deux conditions","Défi","Combiner la clé d’accès et les cristaux du vrai projet.",["Utilisez la copie Station-VotrePrenom du point de contrôle 06-jeu-final, avec son Autoload GameManager et le groupe Player. C’est l’amélioration obligatoire du projet final.","Remplacez uniquement scripts/portal.gd par ce script complet. Gardez CollisionShape2D, Mask 2 et Monitoring actifs. La connexion body_entered de portal.tscn reste en place : le code vérifie son existence au lieu de la doubler.","Entrez avec trop peu de batteries : refus. Récupérez trois batteries puis entrez : la clé manque. Appuyez sur Entrée pour simuler la clé, ressortez et rentrez dans le portail. Recommencez ensuite : le compteur et la clé doivent être remis à zéro."],"extends Area2D\nvar has_key: bool = false\n",`
extends Area2D
var has_key: bool = false

func _ready() -> void:
    if not body_entered.is_connected(_on_body_entered):
        body_entered.connect(_on_body_entered)

func _unhandled_input(event: InputEvent) -> void:
    if event.is_action_pressed("ui_accept"):
        has_key = true
        print("Clé de test obtenue.")

func _on_body_entered(body: Node2D) -> void:
    if not body.is_in_group("Player"):
        return
    if not GameManager.has_all_coins():
        print("Récupérez d’abord les batteries.")
        return
    if not has_key:
        print("La clé manque encore.")
        return
    GameManager.win_game()
`,["Deux refus distincts donnent une information utile au joueur.","Entrée est seulement une aide de test ; remplacez-la ensuite par une vraie scène Key qui annonce sa collecte.","body_entered se déclenche à l’entrée : obtenir la clé en restant dans la zone ne produit pas une nouvelle entrée.","GameManager conserve sa protection contre une double victoire."],["La victoire exige le joueur, les trois cristaux et la clé.","Après victoire, le HUD de Main apparaît et Player s’arrête."])
      ],
      quiz:{question:"Quelle est la meilleure dernière vérification ?",options:["Compter les lignes de code.","Jouer uniquement la première seconde.","Jouer la version exportée du départ à la fin, puis recommencer."],answer:2,feedback:"La livraison doit fonctionner comme une expérience complète, y compris la fin et le redémarrage."},
      sources:["https://docs.godotengine.org/en/stable/tutorials/best_practices/index.html","https://docs.godotengine.org/en/stable/tutorials/scripting/debug/overview_of_debugging_tools.html"]
    })
  ];
})();

// ─────────────────────────────────────────────────────────────
// LE REGISTRE OFFICIEL DES SESTOS
// Pour ajouter une photo : mets le fichier dans images/, puis ajoute
// une ligne { fichier, legende, desc } au bon Sesto.
// Pour ajouter un Sesto : copie un bloc au complet et change l'id.
// ─────────────────────────────────────────────────────────────
const SESTOS = [
  {
    id: "chris",
    nom: "Jean-Christophe",
    titre: "Sesto Typic",
    photos: [
      {
        fichier: "Chris_01.webp",
        legende: "Le Standard Sesto.",
        desc: "Le gars qui demande 'C'est quoi?' quand on explique le concept. Il EST le concept. L'étalon-or, la référence de base pour mesurer le niveau de sesterie ambiant. Fiable dans sa 'sestitude'.",
      },
      {
        fichier: "Chris_02.webp",
        legende: "Regard... Vide ?",
        desc: "Ce regard profond qui fixe l'infini... ou juste le mur d'en face parce qu'il a oublié ce qu'il cherchait en entrant dans la pièce. Un classique Sesto Typic.",
      },
      {
        fichier: "Chris_03.webp",
        legende: "Il pense (peut-être).",
        desc: "Est-ce qu'il réfléchit à la complexité de l'univers, à la recette de pâté chinois, ou à s'il a laissé le gaz ouvert ? Le mystère reste entier. Probablement la deuxième option.",
      },
    ],
  },
  {
    id: "dom",
    nom: "Jean-Dominique",
    titre: "Ultra Sess",
    photos: [
      {
        fichier: "Dom_01.webp",
        legende: "Le Big Bang originel.",
        desc: "Le Big Bang de la Society. L'étincelle initiale qui a tout démarré. On ne sait pas encore s'il faut le remercier ou lui envoyer la facture du psy collectif.",
      },
      {
        fichier: "Dom_02.webp",
        legende: "Attention, ça réfléchit fort.",
        desc: "L'Ultra Sess dans son habitat naturel : en pleine réflexion intense sur des concepts probablement... sesto.",
      },
      {
        fichier: "Dom_03.webp",
        legende: "La concentration est palpable.",
        desc: "Ce niveau de concentration ne peut signifier qu'une chose : une idée sesto de génie est sur le point d'émerger.",
      },
    ],
  },
  {
    id: "benito",
    nom: "Jean-Benîto",
    titre: "Sesto Fondateur",
    photos: [
      {
        fichier: "Benito_01.webp",
        legende: "Inventeur (par accident?).",
        desc: "Le Sesto Fondateur. A probablement découvert le mot 'sesto' en essayant de commander une poutine extra fromage sans bégayer. Mission accomplie... à moitié.",
      },
    ],
  },
  {
    id: "simon",
    nom: "Jean-Simon",
    titre: "Sesto MasterMind",
    photos: [
      {
        fichier: "Simon_01.webp",
        legende: "Le Créateur Visionnaire.",
        desc: "Le créateur de la SestoSociety. Celui qui a eu l'idée brillante de documenter tous ces moments de sesterie pour la postérité. Un visionnaire qui a transformé nos moments de honte en œuvres d'art.",
      },
      {
        fichier: "Simon_02.webp",
        legende: "L'Archiviste Suprême.",
        desc: "Le MasterMind derrière l'archive des Sestos. A passé des heures à collecter ces moments précieux tout en étant lui-même un Sesto de première classe. L'ironie ne lui échappe pas.",
      },
      {
        fichier: "Simon_03.webp",
        legende: "Le Webmaster Sesto.",
        desc: "Le jour où il a créé ce site, il a oublié son mot de passe juste après l'avoir configuré. 'C'est pas grave, je vais juste en créer un nouveau... comme le site.'",
      },
    ],
  },
  {
    id: "arthur",
    nom: "Jean-Arthur",
    titre: "Ti-Sess",
    photos: [
      {
        fichier: "Arthur_01.webp",
        legende: "Petit mais sesto.",
        desc: "La relève est là. Il apprend vite les rudiments de la sesterie, comme mettre ses souliers dans les mauvais pieds ou chercher ses lunettes alors qu'elles sont sur sa tête. Un prodige.",
      },
      {
        fichier: "Arthur_02.webp",
        legende: "Sesto en formation.",
        desc: "Ce sourire ? C'est juste avant de demander pour la 5ème fois si le micro-ondes peut réchauffer la crème glacée. Adorable... et un peu inquiétant pour l'avenir.",
      },
    ],
  },
  {
    id: "ben",
    nom: "Jean-Ben",
    titre: "Pépé-Sesto",
    photos: [
      {
        fichier: "Ben_01.webp",
        legende: "Sagesse & Sesterie.",
        desc: "Le Pépé-Sesto, la force tranquille. Il a l'expérience, la sagesse... et parfois, il cherche ses lunettes pendant 10 minutes alors qu'elles sont sur son nez. Une légende.",
      },
    ],
  },
  {
    id: "gilebert",
    nom: "Jean-Gilebert",
    titre: "Sesto Philosophe",
    photos: [
      {
        fichier: "Gilebert_01.webp",
        legende: "Méditation en camping.",
        desc: "Le Sesto Campeur par excellence. A passé 20 minutes à chercher pourquoi sa roulotte ne démarrait pas avant de réaliser qu'il était assis dans la mauvaise voiture. 'C'est pas ma faute, toutes les roulottes se ressemblent quand t'as oublié tes lunettes!'",
      },
      {
        fichier: "Gilebert_02.webp",
        legende: "Théories du camping.",
        desc: "A un jour expliqué pendant 15 minutes pourquoi les guimauves tombent toujours dans le feu de camp, avant de conclure que 'c'est une conspiration des fabricants de guimauves pour qu'on en achète plus'. Un génie incompris du camping sauvage.",
      },
      {
        fichier: "Gilebert_03.webp",
        legende: "Campeur philosophe.",
        desc: "Sa plus grande réalisation : avoir convaincu tout le monde au camping que sa roulotte était un modèle de luxe, alors qu'il avait juste mis des guirlandes lumineuses partout. 'Le luxe est dans l'œil de celui qui regarde, pas dans le prix payé!'",
      },
    ],
  },
  {
    id: "emilie",
    nom: "Jean-Emilie",
    titre: "Sestache Créative",
    photos: [
      {
        fichier: "Emilie_01.webp",
        legende: "Peintre distraite.",
        desc: "La Sestache Créative par excellence. A passé trois heures à chercher son pinceau alors qu'elle le tenait dans sa main. 'J'étais tellement concentrée sur la couleur parfaite pour ce mur que j'ai pas fait le lien!'",
      },
      {
        fichier: "Emilie_02.webp",
        legende: "Plâtrière enthousiaste.",
        desc: "A un jour appliqué du plâtre sur un mur déjà plâtré parce que 'on n'est jamais trop prudent'. Le client a fini par avoir un mur si épais qu'il a perdu 10cm de superficie dans sa pièce. 'Au moins, c'est solide!'",
      },
      {
        fichier: "Emilie_03.webp",
        legende: "Artiste du bâtiment.",
        desc: "A réussi à peindre une pièce entière dans la mauvaise couleur sans s'en rendre compte. 'Le client voulait bleu ciel, j'ai fait vert forêt... mais finalement, il a adoré! Je l'appelle ma technique de sérendipité créative.'",
      },
    ],
  },
];

// Collées devant le lien quand on partage une fiche
const INSULTES = [
  "Espèce de sesto qui met ses chaussettes dans le micro-ondes!",
  "T'es le genre de sesto qui cherche son téléphone pendant qu'il parle dedans!",
  "Quel sesto! Tu as déjà essayé de déverrouiller ta maison avec la télécommande de ta voiture?",
  "Sesto suprême! Tu mets probablement tes céréales dans le réfrigérateur et ton lait dans le placard!",
  "Gros sesto va! Tu as sûrement déjà envoyé un message à quelqu'un pour lui demander où était ton téléphone!",
  "Sesto de première classe! Tu as certainement déjà essayé de faire défiler une page dans un livre papier avec ton doigt!",
  "Sesto légendaire! Tu as mis tes lunettes sur ta tête et tu as passé une heure à les chercher!",
  "Sesto ultime! Tu as probablement déjà mis ton café dans le micro-ondes et tu l'as oublié trois fois de suite!",
  "Sesto cosmique! Tu as sûrement déjà essayé de prendre une photo d'un arc-en-ciel avec ta calculatrice!",
  "Sesto galactique! Tu as certainement déjà mis tes clés dans le congélateur en rangeant les courses!"
];

// Générateur de phrases
const PHRASES = [
  "J'ai mis mes chaussettes dans le micro-ondes pour les réchauffer... je me demande pourquoi ça sent le brûlé.",
  "J'ai cherché mon téléphone pendant 20 minutes... en utilisant la lampe torche de mon téléphone.",
  "Je viens de réaliser que j'ai mis du dentifrice sur ma brosse à cheveux ce matin.",
  "J'ai essayé de déverrouiller ma maison avec la télécommande de ma voiture.",
  "J'ai mis mes céréales dans le réfrigérateur et le lait dans le placard.",
  "J'ai envoyé un message à quelqu'un pour lui demander où était mon téléphone.",
  "J'ai essayé de faire défiler une page dans un livre papier avec mon doigt.",
  "J'ai mis mes lunettes sur ma tête et j'ai passé une heure à les chercher.",
  "J'ai mis mon café dans le micro-ondes pour le réchauffer et je l'ai oublié... trois fois de suite.",
  "J'ai essayé de prendre une photo d'un arc-en-ciel avec ma calculatrice.",
  "J'ai mis mes clés dans le congélateur en rangeant les courses.",
  "J'ai appelé mon ami pour lui dire que j'avais perdu mon téléphone.",
  "J'ai essayé de zoomer sur une photo dans un magazine papier.",
  "J'ai mis ma télécommande dans le réfrigérateur et mon beurre sur le canapé.",
  "J'ai essayé de déverrouiller ma porte d'entrée avec ma carte bancaire.",
  "J'ai tiré sur une porte où c'était écrit « Poussez ». Longtemps.",
  "J'ai dit « toi aussi » au serveur qui me souhaitait bon appétit.",
  "J'ai cherché mes clés partout. Elles étaient dans la porte. Depuis hier.",
  "J'ai salué quelqu'un de loin pendant une bonne minute. C'était un manteau.",
  "J'ai baissé la radio pour mieux voir l'adresse.",
  "J'ai fait une liste d'épicerie, je l'ai oubliée à la maison, pis j'ai acheté du papier pour en refaire une.",
  "J'ai soufflé sur ma crème glacée parce qu'elle avait l'air chaude.",
  "J'ai attendu dix minutes que la lumière change. C'était un stop."
];

// Quiz « Quel Sesto es-tu ? » : chaque réponse donne un point au Sesto nommé
const QUIZ = [
  { q: "Tu cherches tes lunettes. Où sont-elles ?", r: [
    ["Sur mon nez, depuis à matin", "ben"],
    ["Dans la roulotte. La mauvaise roulotte.", "gilebert"],
    ["Dans le gallon de peinture", "emilie"],
    ["C'est quoi, des lunettes ?", "chris"]] },
  { q: "Le micro-ondes sonne. Qu'est-ce qu'il y a dedans ?", r: [
    ["Ma crème glacée. Je l'aime tiède.", "arthur"],
    ["Je sais pas, mais j'y réfléchis fort", "dom"],
    ["Aucune idée, mais j'ai pris une photo pour les archives", "simon"],
    ["Un affaire que j'ai pas encore de mot pour", "benito"]] },
  { q: "Ton char part pas. Tu fais quoi ?", r: [
    ["Je réalise que c'est pas mon char", "gilebert"],
    ["J'essaie la télécommande de la TV", "arthur"],
    ["J'attends. Ça va se replacer.", "ben"],
    ["Je fixe le volant jusqu'à ce qu'un de nous deux cligne", "chris"]] },
  { q: "On te confie un secret de famille.", r: [
    ["J'en fais un site web", "simon"],
    ["J'y pense si fort que tout le monde le devine", "dom"],
    ["Je le répète, mais tout croche, fait que ça compte pas", "benito"],
    ["Je l'écris sur le mur, pis je repeins par-dessus", "emilie"]] },
  { q: "C'est quoi ta job au BBQ de famille ?", r: [
    ["Expliquer pourquoi les guimauves tombent dans le feu", "gilebert"],
    ["Repeindre le BBQ pendant qu'il est allumé", "emilie"],
    ["Apprendre. Je suis encore en formation.", "arthur"],
    ["Me concentrer sur la saucisse", "dom"]] },
  { q: "Dernière question. T'as compris les autres ?", r: [
    ["Oui, mais ça m'a pris une sieste", "ben"],
    ["Y'avait des questions ?", "chris"],
    ["C'est moi qui les ai écrites, pis j'ai eu 2 sur 6", "simon"],
    ["Quasiment. À moitié. Un tiers.", "benito"]] },
];

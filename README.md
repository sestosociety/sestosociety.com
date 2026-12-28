# Sesto Society

Site statique (GitHub Pages), aucune compilation. Ouvre `index.html` pour le voir en local. Les couleurs du trip et le téléchargement des images demandent un serveur ou le vrai site, à cause des navigateurs.

## Ajouter un sesto

**Par le site (le plus simple).** « Ajouter un sesto », sous le titre du Panthéon, ouvre la machine : tu choisis une photo (ou tu la glisses n'importe où sur la page, ou Ctrl+V), tu mets l'ovale sur la face, tu colles. La fiche est gardée dans ton navigateur. « Publier » la met en ligne pour tout le monde.

Publier demande **la clé du frigo**, une seule fois par appareil :

1. Dans la machine, « Publier pour tout le monde », puis le lien « la page des clés de GitHub », en étant connecté avec le compte `sestosociety`. Nom, durée (un an) et permission (`Contents: write`) sont déjà remplis.
2. Sous *Repository access* : *Only select repositories*, puis `sestosociety.com`. Rien d'autre.
3. *Generate token*, copier, coller dans la machine.

La clé peut seulement écrire dans ce dépôt-là. Quiconque l'a peut modifier le site : elle se prête comme une clé de maison, et s'annule sur la page des clés de GitHub.

**À la main.** Convertir la photo, puis ajouter une ligne au bon sesto dans `js/sestos.js` :

    ffmpeg -i images/Nom_01.png -vf "scale='min(900,iw)':-2" -quality 82 images/Nom_01.webp

**Avant de pousser du code :** la machine écrit directement dans le dépôt en ligne (`js/ajouts.js` et `images/ajouts/`). Il faut donc aller chercher ces fiches-là d'abord (`git pull`), sinon le push est refusé. Ne jamais forcer : ça effacerait les sestos ajoutés.

## Où est quoi

- `js/sestos.js` : les Sestos d'origine, les phrases, les insultes et le quiz.
- `js/ajouts.js` et `images/ajouts/` : les fiches publiées par la machine, une par ligne. On peut y corriger un mot à la main.
- `js/machine.js` et `css/machine.css` : la machine à sestos. `GRADES`, `LEGENDES` et `HISTOIRES` = les niaiseries proposées.
- `js/app.js` : le frigo (photos, panier, quiz, diplôme, élection).
- `js/sous-sol.js` : les widgets, le panneau électrique, les trophées et les événements surprises.
- `js/jeux.js` et `css/jeux.css` : les jeux de l'arcade. Un jeu = une entrée dans `JEUX`, avec ses six encres. Un élément de classe `forme` a des anneaux de couleur autour, et `brasser(0 à 1)` fait monter le fond et la musique.
- `js/sestodelique.js` : le fond liquide, le mot-symbole et le curseur de réalité. Tout suit une seule valeur, la « dose » : 0 = frigo ordinaire, 1 = plein trip. En CSS, c'est `--d`.
- `js/bruits.js` et `sons/` : les bruits, des vrais enregistrements. Un bruit = une entrée dans `BRUITS` : le début du nom de fichier et le nombre de versions (`prout-1.mp3` à `prout-12.mp3`). Ceux du frigo et de la cour sont dans `BRUITS_FRIGO` et `BRUITS_DEHORS` : ils se chargent seulement quand on y va. Pour en ajouter un, déposer les mp3 dans `sons/`, ajouter l'entrée, puis écrire l'auteur et la licence dans `sons/credits.txt` et dans « Qui a pété ? » (`index.html`). Les noms des auteurs doivent rester là : c'est la condition des licences.
- `js/porte.js` et `css/porte.css` : la porte du frigo. À 0 % de réalité, la poignée sort du bord droit de la page ; en tirant dessus, tout le site vire comme une porte et on voit en dedans. « Embarquer » ferme la porte derrière soi : c'est là que le party commence et que les deux jeux débarrent.
- `js/aventure.js` et `css/aventure.css` : la console des deux jeux du frigo (clavier, manette, pouces, dialogues, pause, sauvegarde).
- `js/zesto.js` : *La Légende du Sesto*, dans le frigo à bière. Le monde est peint par `peindreMonde()`, les pièces des donjons sont dans `SALLES`. (Le fichier garde son vieux nom, comme la sauvegarde.)
- `js/metrovania.js` : *Les Aventures du Sesto surgelé*, dans le congélateur. Une station = un appel à `R(...)`.
- `js/dehors.js` et `css/dehors.css` : ce qui arrive quand quelqu'un a toutes les sestrophées. Pour le voir sans les gagner : `Dehors.ouvrir()` dans la console du navigateur.
- `js/toune.js` : la musique. Chaque son est calculé une fois, puis joué avec deux secondes d'avance pour ne jamais accrocher.
- `js/dimension.js` et `js/affiche.js` : les bébelles en dessous du sous-sol.
- `js/sestosol.js` et `css/sestosol.css` : le sesto-sol, en dessous de toute. `TETES` = les têtes découpées dans les photos, `PAROLES` = ce qu'ils veulent dire pour vrai, `PITONS` = les effets de la zapette.
- `js/trip.js` : le Grand Trip. Une porte = une entrée dans `PORTES`.
- `js/mot.js` : les lettres du mot-symbole (police Oi), en tracés.
- `css/style.css` : la porte du frigo. `css/sous-sol.css` : le préfini. `css/sestodelique.css` : tout ce qui vibre.
- `css/croche.css` : la mise en page tout croche, pleine largeur. Où les choses vont, combien elles penchent (un paragraphe : jamais plus que 3 degrés), et les tas de photos selon leur nombre.
- `images/` : le site charge les `.webp`; les `.png` sont les originaux.

## Bon à savoir

- L'œil en haut est un curseur : à droite le frigo ordinaire, à gauche le plein trip, et tout ce qu'il y a entre les deux. Le bouton « Réalité » passe d'un bout à l'autre. Le navigateur se souvient du choix ; sans choix, la réalité baisse toute seule en descendant. Ceux qui demandent moins de mouvement ou plus de contraste ont une version calme automatiquement.
- Rien ne doit clignoter plus de trois fois par seconde. Si tu accélères une porte du trip ou un jeu, vérifie ça. C'est pour ça que le curseur a un frein, que les sestos descendent en parapluie, et que ce qui vire toute la page le fait d'un coup sec au lieu de glisser.
- Ne rien écrire en boucle sur la racine (`<html>`) : chaque valeur qui y change fait recalculer le style de toute la page, pis ça accroche. Mettre la valeur sur le morceau qui s'en sert. Même `--d` y va par crans de un sur cent.
- Toutes les feuilles de style s'appliquent à toute la page. Dans `css/jeux.css`, mettre le nom du jeu devant (`.duel .toi`, pas `.toi`), sinon un jeu change l'allure d'autre chose ailleurs.
- Sur un grand écran, `--loupe` (dans `css/croche.css`) grossit les jeux et les fenêtres. `offsetWidth` ne la voit pas : mesurer avec `getBoundingClientRect()`.
- Aucun cookie : ce que le site retient est dans la mémoire du navigateur, sous des clés `sesto…` (la clé du frigo aussi). Le bouton « Tout remettre à zéro », dans les sestrophées, efface tout ça, sauf les fiches collées sur le frigo (`frigoFiches`).
- Les dates (bas de page, affiches, diplôme, élection, calendrier sesto) se mettent à jour toutes seules.
- Liens directs : `#trip`, `#quiz`, `#dimension`, `#sestosol`, `#dom-2` (une photo).
- Mode ultra sesto : cinq clics sur le logo, ou taper « sesto » au clavier.

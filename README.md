# Sesto Society

Site statique (GitHub Pages), aucune compilation. Ouvre `index.html` pour le voir en local. Les couleurs du trip et le téléchargement des images demandent un serveur ou le vrai site, à cause des navigateurs.

## Où est quoi

- `js/sestos.js` : les Sestos, les phrases, les insultes et le quiz. C'est le seul fichier à toucher pour ajouter du contenu.
- `js/app.js` : le frigo (photos, panier, quiz, diplôme, élection).
- `js/sous-sol.js` : les widgets, le panneau électrique, les trophées et les événements surprises.
- `js/jeux.js` et `css/jeux.css` : les jeux de l'arcade. Un jeu = une entrée dans `JEUX`, avec ses six encres. Un élément de classe `forme` a des anneaux de couleur autour, et `brasser(0 à 1)` fait monter le fond et la musique.
- `js/sestodelique.js` : le fond liquide, le mot-symbole et la connexion à la réalité.
- `js/toune.js` : la musique, générée en direct.
- `js/dimension.js` et `js/affiche.js` : les bébelles en dessous du sous-sol.
- `js/trip.js` : le Grand Trip. Une porte = une entrée dans `PORTES`.
- `js/mot.js` : les lettres du mot-symbole (police Oi), en tracés.
- `css/style.css` : la porte du frigo. `css/sous-sol.css` : le préfini. `css/sestodelique.css` : tout ce qui vibre.
- `images/` : le site charge les `.webp`; les `.png` sont les originaux.

Convertir une nouvelle photo :

    ffmpeg -i images/Nom_01.png -vf "scale='min(900,iw)':-2" -quality 82 images/Nom_01.webp

## Bon à savoir

- Le bouton « Réalité » en haut remet le frigo ordinaire, et le navigateur s'en souvient. Ceux qui demandent moins de mouvement ou plus de contraste ont une version calme automatiquement.
- Rien ne doit clignoter plus de trois fois par seconde. Si tu accélères une porte du trip ou un jeu, vérifie ça.
- Aucun cookie : ce que le site retient est dans la mémoire du navigateur, sous des clés `sesto…`. Le bouton « Tout remettre à zéro », dans les sestrophées, efface tout ça.
- Les dates (bas de page, affiches, diplôme, élection, calendrier sesto) se mettent à jour toutes seules.
- Liens directs : `#trip`, `#quiz`, `#dimension`, `#dom-2` (une photo).
- Mode ultra sesto : cinq clics sur le logo, ou taper « sesto » au clavier.

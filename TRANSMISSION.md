# Transmission : La Juste Part (site + jeux)

État au 4 décembre 2026. Document de passation pour reprendre le projet avec un autre agent (Antigravity).

---

## 1. Le projet en bref

- **Porteur :** Hadrien Basch (GitHub `hbasch`), seul pour l'instant, collectif citoyen « La Juste Part ».
- **But :** remettre au premier plan l'impôt plancher sur les très grandes fortunes (2 % par an au-delà de 100 millions, dit « taxe Zucman »), en s'adressant aux 86 % de Français qui le soutiennent, avant la présidentielle 2027.
- **Point d'appui :** le Manifeste de Paris contre l'oligarchie internationale, porté par Gabriel Zucman (signature : https://parismanifesto.world/#signer).
- **Prochaine étape politique :** envoyer le jeu à Gabriel Zucman / l'Observatoire international de la fiscalité (communication@taxobservatory.eu) en lui demandant quelle action il veut voir à la fin.

## 2. Le dépôt et la mise en ligne

- Dépôt : https://github.com/hbasch/la_juste_part, branche `main`, publié tel quel par GitHub Pages (« Deploy from a branch », racine). Pas d'étape de build.
- Site : https://hbasch.github.io/la_juste_part/ (environ une minute de délai après un push ; forcer le rechargement avec Ctrl+Shift+R).
- Hadrien travaille sur PC Windows, sans smartphone. Il ne code pas ; il teste dans son navigateur et réagit en quelques mots.

### Arborescence utile

| Chemin | Rôle |
|---|---|
| `index.html` | Page d'accueil (7 décembre) : constat 46 % / 26 %, choix entre les 2 jeux, concept en 3 temps |
| `pendant-ce-temps/index.html` | Le jeu « Pendant ce temps » (tout le HTML, CSS et JS du jeu, sauf la 3D) |
| `pendant-ce-temps/diorama.js` | Scènes 3D du jeu (three.js 0.170 via import map jsdelivr) |
| `models/manifest.json` | Liste (vide) de modèles `.glb` qui remplaceraient les formes 3D (voir `SLOTS` dans `diorama.js`) |
| `reponses/index.html` | « Ils disent… Vous répondez » : 9 réponses sourcées aux objections |
| `site.css` | Styles de la page Réponses |
| `depenser/index.html` + `depenser/scene.js` | Défi « Qui arrivera à dépenser ? » (lié depuis l'accueil) |
| `jeu.html`, `reponses.html` | Redirections des anciennes adresses (`jeu.html` renvoie vers `pendant-ce-temps/`) |
| `cagnotte.html`, `excuses.html`, `quart-dheure.html`, `train-de-vie.html`, `solutions.html` | Anciennes pages, retirées de la navigation (gardées, pas supprimées) |

Navigation du site : « Le jeu », « Réponses », « Signer » (lien vers le manifeste).

## 3. Le jeu en ligne : « Pendant ce temps » (`index.html`)

**Concept :** 24 heures en environ 40 secondes. En haut, « lui » (la 1re fortune de France, 121,2 Md€) gagne de l'argent toutes les heures, même en dormant ; en bas, « toi », opérateur payé au SMIC (9,50 €/h, 7 heures payées sur 24).

- **Pointeuse** en haut : horloge + deux barres de 24 cases « heures qui rapportent » (lui 24, toi 7).
- **Deux rangées** : scène 3D à gauche, bande de papier thermique (police VT323) à droite. Lui : « 03H SOMMEIL +1 037 671,23 » ; toi : « 03H SOMMEIL 0,00 ».
- **Ton poste** : tapis roulant, on glisse les colis sur le scanner (ou barre espace). La détection se fait dans la boucle d'animation, pas dans `pointermove` (sinon le tactile rate des scans).
- **Puis** : bilan de la journée → pari sur le taux d'imposition des milliardaires (46 % vs 26 %, IPP) → « Caisse de l'État » avec la touche « LOI IMPÔT PLANCHER » (−2 424 000 000, tiroir qui s'ouvre) → bilan sur un an → fin avec « Signer le manifeste », partage, sources.
- **3D** (`diorama.js`) : style « maquette imprimée » (MeshToonMaterial à 2 tons, contours `EdgesGeometry` à l'encre, palette du site, soleil = disque rouge). La teinte jour/nuit est un calque CSS `.tint` en `mix-blend-mode: multiply` piloté par `lightAt()` dans `index.html` ; la fenêtre allumée le soir est un halo CSS `.glow` positionné en projetant la fenêtre 3D à l'écran. Le jeu appelle `window.S3D(heure, etatToi, tapisEnMarche)` à chaque image.
- **Mise en page** : colonne de 430 px sur téléphone ; à partir de 900 px, grille deux colonnes (scènes et tickets à gauche en grand, poste à droite).
- **Calcul** : rendement 7,5 %/an → `HOUR = 121,2e9 × 0,075 / 365 / 24 ≈ 1 037 671,23 €`.

**Critique en cours (canevas Claude Design, privé au compte d'origine) :** tout a le même poids ; le message « 24 h contre 7 h » est trop petit ; trop de rouge ; tickets répétitifs ; scènes 3D trop petites sur téléphone ; grand vide sous le panneau. Propositions : montants géants face à face avec leur barre de 24 h, une seule ligne de ticket en grand. Non appliqué.

**Remise en cause de fond par Hadrien :** « le travail n'est pas un jeu » (rendre le travail amusant contredit le message). D'où le prototype ci-dessous, qui fait jouer le milliardaire.

## 4. Le prototype : « Qui arrivera à dépenser ? » (`depenser/`)

URL : https://hbasch.github.io/la_juste_part/depenser/ — **c'est la piste retenue par Hadrien.**

- **Principe :** le joueur incarne la 1re fortune de France (121,2 Md€). Défi : faire descendre sa fortune le plus bas possible en un an. 52 secondes, 1 seconde = 1 semaine.
- **La fortune se reconstitue en continu** à 4 %/an (hypothèse prudente, assumée dans les sources) : `F += (F × 0,04 + extra) / 52 × dt`.
- **Achats illimités**, deux catégories :
  - *Dépenses* (font baisser la fortune) : superyacht 400 M€, jet 70 M€, voyage en orbite 50 M€, hélicoptère 15 M€, fête géante 10 M€, hypercar 3 M€.
  - *Placements* (ne font pas baisser : l'argent change de forme, et ça rapporte) : tableau de maître, immeuble à Paris, château, club de foot, journal national, île privée. Le premier achat d'un placement déclenche l'explication.
- Chaque achat est converti en **années de SMIC** (17 320 € net/an).
- **3D** (`scene.js`) : la fortune est une **pile de lingots** avec un cadre rouge et un drapeau au niveau du 1er janvier ; chaque achat apparaît (yachts sur la mer, jets sur la piste, hélicos, voitures, fusée, feu d'artifice, bâtiments) et des lingots volent de la pile vers l'objet. API : `window.V3.fortune(ratio)`, `.buy(id, kind)`, `.tax()`, `.reset()`. La logique du jeu est dans un script classique et appelle la 3D seulement si elle a chargé.
- **Défi :** score = de combien la fortune est descendue (en Md€), rang (« Rentier », « Petit joueur », « Flambeur », « Panier percé », « Légende de la dépense »), record en `localStorage`, bouton « Défier un ami » qui partage un lien `?defi=<score>` ; à l'ouverture de ce lien, l'intro affiche « On te défie : −X Md€. Fais mieux. »
- **Manche 2 :** « Et avec l'impôt plancher ? » : −2,42 Md€ en fin d'année (pluie de lingots rouges), puis bouton « Signer le manifeste ».
- **Message final :** pour seulement ne pas s'enrichir, il faudrait 13 superyachts par an (`ceil(121,2e9 × 0,04 / 400e6)`).

**État :** la dernière modification (défi, score, partage) a été poussée sans revue visuelle complète ; Hadrien signale que ça « bugge ». **À vérifier en premier** : intro avec et sans `?defi=`, fin de manche 1 (bloc score), bouton « Défier un ami », manche 2.

**Pistes pour rendre le jeu plus intéressant (proposées, non faites) :** offres flash quelques secondes ; coûts d'entretien (un yacht coûte ~10 %/an) ; jauge d'opinion publique (trop de dépenses voyantes → les journaux attaquent ; acheter le journal les fait taire).


### Règles du défi (version simplifiée, 4 décembre)

Hadrien a trouvé la version « carnet de commandes / scandale / holding » frustrante et irréaliste. Retirées. Il reste :

- **Achats immédiats**, sans délai ni limite de commandes : on peut cliquer comme un fou.
- **Stock du marché (7 décembre, relevé pour garder le plaisir de cliquer partout)** : yacht 4 en vente (+1 toutes les 2,5 sem., soit jusqu'à 24 dans l'année), jet 5 (+1/2), orbite 2 (+1/4), fête 5 (+1/1), mécénat 2 (+1/3). Hypercar et hélicoptère : illimités. Placements illimités. Carte grisée « rupture » sinon. Les sources disent que ces quantités sont volontairement généreuses (environ 23 yachts de plus de 70 m livrés dans le monde en 2024). Test automatique à fond (~6,7 clics/s, dépenses les plus chères en priorité) sur la 1re fortune : on finit à +1,2 Md€, le message tient.
- **Tampon « Oui, ce mode de vie est insoutenable. »** au 25e objet posé dans la scène (fusée, fête et don exclus), une fois par manche.
- **Revente** : yacht, jet, hélico, voiture se revendent ; la fortune ne perd que la décote (25 %, 20 %, 20 %, 10 %). Fête et orbite sont perdus à 100 %, mécénat à 40 %.
- **Rang** : calculé sur la part du rendement annuel « mangée » (perdu / (fortune × 4 %)). « Légende » seulement si la fortune baisse vraiment. En jouant à fond sur la 1re fortune, on finit environ +2 Md€ : c'est voulu, c'est le message. Les petites fortunes sont battables.
- **Entretien** : yacht 10 %/an, jet et hélico 5 %, voiture 3 %, prélevé chaque semaine (source : 10 à 15 % pour un yacht).
- **Mécénat** : don de 100 M€ dont 60 % remboursés par l'État (réduction d'impôt entreprise, 66 % pour un particulier, avec plafonds).
- **Placements** : ne font pas baisser la fortune, certains rapportent.
- **Événements identiques pour tous** : offres flash (méga-yacht 1,2 Md€ S6, tableau record 450 M€ S23 = placement piège, fête du siècle 60 M€ S41) ; Bourse +2 % S15, krach −3 % S30, Bourse +2 % S47 (illustratifs).
- **Règles affichées en une phrase** au démarrage.
- **Sons (8 décembre)** : 17 bruitages générés avec ElevenLabs (flow « La Juste Part · sons du défi », modèle text-to-sound v3), coupés, normalisés et compressés en mono 64 kb/s dans /sons (230 Ko au total). sons.js les charge au premier clic et garde les sons synthétisés en secours si un fichier manque. Ils servent au défi ; la cloche de fin sert aussi à « Pendant ce temps ».
- **Durée et rythme (8 décembre)** : la partie dure 3 ans (156 semaines, 1 seconde = 1 semaine, environ 2 min 40). HUD « Année X / 3 · sem. N », bilan à chaque fin d'année, impôt plancher prélevé chaque fin d'année en manche 2. Stocks élargis pour cliquer vite : yacht 12 (+1/sem.), jet 12 (+2/sem.), orbite 3 (+1/2 sem.), don 6 (+1/sem.), fête, hélico et voiture à volonté. Événements : 7 de plus par année (années 2 et 3), dont 2 offres flash. Côté 3D : plafond de 260 objets, la mer n'accepte plus de bateaux quand elle est pleine, les piles au sol sont limitées à 5 niveaux.
- **Placements (5 décembre)** : plus de pourcentage affiché (toute la fortune rapporte déjà 4 %, l'étiquette ne changeait rien). Les cartes disent « ta fortune ne baisse pas ». Seul le tableau (5 %) garde « rapporte plus que la Bourse ». Château (2 %/an) et île (5 %/an) ont un entretien.
- **Objets 3D (5 décembre)** : hublots, liseré, annexe et dôme pour le yacht ; hublots, winglets et train pour le jet ; rotor de queue ; voitures de couleurs variées avec pare-brise ; rez-de-chaussée commerçant et cheminées pour l'immeuble ; fenêtres et drapeau pour le château ; gradins, rayures et buts pour le stade ; 2e palmier, ponton et transats pour l'île.
- **Événements (5 décembre)** : 9 événements de Bourse identiques pour tous, dans les deux sens (résultats record +2,5 %, recul −1,5 %, hausse +2 %, rachat d'actions +1 %, guerre commerciale −2 %, krach −3 %, rebond +2,5 %, baisse des taux +1,5 %, fin d'année −1 %), espacés pour ne pas écraser les offres flash.
- **3D (5 décembre)** : anti z-fighting (profondeur logarithmique, near à 1, polygonOffset sur les matériaux pour les contours, socle aux profondeurs décalées, marquages surélevés), placement sans chevauchement (emprise par type, empilement quand le sol est plein), textures hachurées herbe/mer/terre, ombres douces, table sous la maquette.

Pistes réalistes non appliquées : payer en vendant des actions (flat tax 30 % sur la plus-value) ou en empruntant contre ses actions.

## Sons (7 décembre)

`sons.js` à la racine, partagé par les deux jeux : sons synthétisés à la volée en Web Audio (aucun fichier), passés dans un compresseur. Pendant ce temps : bip de scanner, buzzer colis raté, imprimante et pièces à chaque heure, pointeuse au début et à la fin du service, cloche de fin de journée, bon/faux au pari, caisse enregistreuse pour la loi. Défi : « ka-ching » à chaque achat plus un bruit par objet (corne de yacht, souffle de jet, pales d'hélico, moteur de voiture, pétards, fusée, carillon du don), coup de tampon pour les placements et pour « insoutenable », hausse/baisse de Bourse, alerte d'offre flash, caisse pour l'impôt, cloche de fin d'année. Chaque son a un délai minimal pour les clics en rafale.

## 5. Faits et sources (à garder exacts)

| Fait | Source |
|---|---|
| 1re fortune de France : 121,2 Md€ (Bernard Arnault et famille) ; les 500 plus grandes : 1 076 Md€ en 2026 (1 128 en 2025) | Challenges 2026 via https://fashionunited.fr/actualite/people/bernard-arnault-redevient-la-1ere-fortune-professionnelle-de-france-selon-challenges/2026070842308 |
| Rendement moyen des grandes fortunes ≈ 7,5 %/an net d'inflation sur longue période | Rapport Zucman pour le G20 (AFP) : https://telquel.ma/instant-t/2024/06/25/un-rapport-commande-par-le-g20-propose-un-impot-minimum-mondial-sur-les-plus-riches_1879829/ |
| Taux global : 46 % pour les 0,1 % les plus aisés, 26 % pour les milliardaires ; impôts personnels : ~35 % à 170 000 €/an, ~2 % pour les 378 plus riches | IPP, note n° 92 : https://www.ipp.eu/wp-content/uploads/2023/09/Note_IPP_92-OLD.pdf |
| 86 % de soutien (sondage Ifop commandé par le PS, à toujours préciser) | https://www.publicsenat.fr/actualites/politique/la-taxe-zucman-plebiscitee-par-86-des-francais-il-se-passe-un-truc-massif-et-transpartisan-dans-le-pays |
| Adopté par l'Assemblée en février 2025, rejeté par le Sénat ; ~1 800 foyers concernés | Public Sénat, Legifiscal |
| Rendement de l'impôt : 5 à 20 Md€ par an (toujours donner la fourchette) | Page Réponses `#rendement` |
| SMIC net ≈ 17 320 €/an | Observatoire des inégalités |

**À ne pas faire :** prêter des gains, achats ou citations inventés à une personne réelle (le personnage du jeu est « la 1re fortune de France », le nom n'apparaît que dans les sources) ; « les milliardaires paient deux fois moins que vous » ; comparer un taux de prélèvement à la source aux 2 % ; dire « gagner » pour une hausse de patrimoine sans préciser « en moyenne » ; citer 20 Md€ sans la fourchette 5 à 20. Les prix des objets du prototype sont des ordres de grandeur, dit dans les sources.

## 6. Règles de style

- **Typo française** : espaces insécables avant `%`, `:`, `?`, `!`, `€`, `»` et après `«` ; milliers séparés par des espaces insécables (fonction `nb()` dans `index.html`).
- **Polices** : VT323 (tout ce qui est « imprimé » : tickets, compteurs) et Archivo (texte). Google Fonts.
- **Palette** : encre `#1c1d20`, papier `#f7f6f1` / `#efe6d0`, rouge `#c4001a`, bleu république `#14228f`, jaune `#ffd23f`.
- **Le moins « fait par une IA » possible** : pas de dégradés décoratifs, pas de cartes arrondies génériques, pas d'emoji ; aplats, bords nets, ombres portées dures, références imprimées (tickets, pointeuse, affiche).
- Chaque chiffre a une source accessible dans le jeu.

## 7. Comment travailler avec Hadrien

- Proposer des idées avant de construire ; il valide ou réoriente en quelques mots. Simple d'abord, plus riche ensuite.
- Il veut du **vrai gameplay**, une **comparaison** claire, de la 3D si possible, et que ce soit compréhensible immédiatement.
- Il écrit vite, avec des fautes : lire l'intention. Réponses courtes, tutoiement, pas de flatterie, critique honnête bienvenue.
- Toujours tester avant de dire « c'est en ligne » ; donner le lien et rappeler Ctrl+Shift+R.

## 8. Tester en local

Pas de build. Servir le dossier (`python -m http.server` à la racine du dépôt) et ouvrir `http://localhost:8000/` et `http://localhost:8000/depenser/`. three.js et les polices viennent de CDN (jsdelivr, Google Fonts). Vérifier sur une largeur téléphone (390 × 844) et ordinateur (1400 × 900), et la console (aucune erreur attendue hors favicon).

## 9. Prochaines étapes suggérées

1. Corriger ce qui bugge dans `depenser/` (section 4) et le faire jouer à Hadrien.
2. Ajouter un peu de tension au défi (offres flash, entretien, opinion publique) si Hadrien le valide.
3. Décider si le défi remplace « Pendant ce temps » en page d'accueil, ou s'ajoute dans la navigation.
4. Carte de partage en image 9:16 pour les réseaux.
5. Envoyer le lien à l'équipe de Zucman avec la question sur l'action finale.

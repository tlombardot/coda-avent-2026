# Day 12 — Chapitre 12 : 404 : Mind Flayer not found (`<liminal-404>`)

> Défi issu du calendrier de l'Avent [Codadvent 2026](https://codadvent.fr/?day=12) (Coda).

## Contexte

Le Mind Flayer ne se bloque pas frontalement : il s'attarde lorsqu'un flux devient absurde, ludique et hermétique. Perturbé par l'**encapsulation** d'un **Web Component** isolé qui ne révèle aucune donnée exploitable et ne mène nulle part, il observe la page pendant que le rover poursuit sa mission.

## Concept — *The Backrooms* × *The Stanley Parable*

Cette page `404` embarque un jeu d'énigmes systémiques à la première personne entièrement encapsulé dans `<liminal-404>` (**Shadow DOM fermé** `mode: "closed"` avec champs privés `#shadow`) :

- **Rendu architectural Canvas 2D avec projection 3D** : couloirs, plinthes, portes latérales et boîtiers projetés mathématiquement en perspective sur les murs, grain photographique, néons 60Hz clignotants et faisceau de **lampe UV** dans l'obscurité.
- **Musique d'ambiance générative & Sound Design (Web Audio API)** : pad analogique lent à effet VHS, piano électrique / Rhodes à écho filtré, thème d'ascenseur ironique dans *La Ligne™*, drone sourd hors tension et bruitages filtrés (portes, pas sur moquette, tournevis, bande magnétique, tonalités DTMF).
- **Énigmes interconnectées sans assistanat** : aucun code donné gratuitement dans les dialogues ; il faut explorer 12 salles, observer les décors, gagner et combiner des objets d'inventaire (`Tournevis isolé`, `Lampe UV`, `Fusible 60Hz`, `Bande #401`, `Seau d'entretien`), et débloquer **6 fins**.

## Lancer la page

```bash
xdg-open index.html
# ou
python3 -m http.server 8124 --directory .
```

<details>
<summary><strong>Spoiler — Solution complète des 5 énigmes et des 6 fins</strong></summary>

### Solution complète pour s'évader réellement (Fins 5/6 et 6/6)

1. **Ouvrir le casier de la Salle de Pause (`5 - 3 - 1`)** :
   - Dans le **Placard d'entretien** (couloir central), le carnet de l'agent `#403` donne la règle de son cadenas sans chiffre : `(1) chaises en Salle de Projection`, `(2) numéro de la diapo figée`, `(3) plafonniers encore allumés aux Archives`.
   - En observant les scènes sous tension : **5** chaises autour de la table, **DIAPO 3 / 8** à l'écran, et **1** seul plafonnier intact sur 4 dans les **Archives (Niveau 0)** → entrer **`5 - 3 - 1`** sur le casier pour obtenir le **`TOURNEVIS ISOLÉ`** et le **Schéma d'Urgence**.
2. **Couper le secteur 60Hz et relever les 4 pochoirs UV (`7 - 4 - 9 - 2`)** :
   - Aller en Salle de Pause → Passerelle Technique → **Local Électrique**.
   - Dévisser l'armoire 60Hz avec le **Tournevis** : vous récupérez la **`LAMPE UV`** et pouvez **retirer le `FUSIBLE 60Hz`** (plongeant tout l'étage dans le noir).
   - Allumer la **`LAMPE UV`** dans l'inventaire et inspecter dans le noir les 4 salles dans l'ordre du schéma (`I. Poste 427` mur gauche = `7`, `II. Salle de Projection` toile = `4`, `III. Salle de Pause` mur droit = `9`, `IV. Archives` pilier gauche = `2`) → taper **`7492`** derrière le tableau du **Bureau de la Direction** pour descendre dans **La Régie**. *(Taper `2845` déclenche un clin d'œil à The Stanley Parable.)*
3. **Déjouer le leurre `200` et dissoudre la paroi (`204`)** :
   - Dans **La Régie**, activer l'écriture du statut mural sur la console et lire le **Manuel de Routage** : `200` n'est qu'un décor peint de courtoisie, `301` renvoie au Poste 427, et **`204`** (*No Content*) dissout la paroi.
   - Remonter au couloir central, dévisser la vitre du `4-0-4` avec le **Tournevis**, entrer **`2 - 0 - 4`** et valider pour ouvrir la brèche vers le **Sas d'Extraction**.
4. **Franchir le capteur d'agitation** :
   - La **Bande #401** (ramassée au pied d'un pilier dans les Archives et écoutée sur le magnétophone sous tension en Salle de Projection) raconte que la jauge ne baisse que dans l'immobilité complète et qu'une fausse alarme rouge tente de provoquer un réflexe.
   - Rester totalement immobile **5,5 secondes** devant le sas en ignorant le bandeau rouge de perte de signal.
5. **Couper l'alimentation vocale du Narrateur** :
   - Quand le Narrateur bloque le sas avec ses volets, repérer le câble jaune reliant le **Boîtier Relais Vocal** (mur gauche de La Régie) à sa barre de sous-titres.
   - Retirer d'abord le **`FUSIBLE 60Hz`** au Local Électrique pour éviter l'arc haute tension, revenir dans La Régie hors tension, dévisser le **Relais Vocal** avec le **Tournevis**, puis fermer la barre de sous-titres affaiblie via **`[×]`** pour révéler la trappe en béton cachée dessous.

### Les 6 fins

1. **L'Attente Administrative** : Attendre 3 fois au Poste 427.
2. **La Boucle Parfaite** : Suivre docilement le protocole jusqu'à l'interphone de la Direction 3 fois.
3. **Le Décor en Carton (`200 OK`)** : Valider `200` sur l'afficheur mural après déverrouillage Régie.
4. **Noclip (`Niveau -1`)** : Passer par-dessus la rambarde sur la Passerelle Technique.
5. **Hors du Shadow DOM (`204`)** : Évasion complète par la trappe sous les sous-titres.
6. **L'Évasion du Seau** : Réussir l'évasion complète en ayant gardé le seau du placard.

</details>

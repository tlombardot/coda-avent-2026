# Codadvent 2026

Mes solutions aux défis du calendrier de l'Avent [Codadvent](https://codadvent.fr/) (édition 2026 — Coda).

## Organisation du dépôt

Chaque dossier principal correspond à un jour (`day-XX/`), contient son propre `README.md` présentant le défi, et un sous-dossier par langage utilisé (`java/`, `csharp/`) ou les fichiers spécifiques au défi.

```text
.
├── day-00/
│   ├── README.md
│   ├── csharp/   # Solution C# (.NET 10 / xUnit)
│   └── java/     # Solution Java (Java 25 / JUnit 5)
├── day-01/
│   ├── README.md
│   ├── csharp/   # Solution C# (.NET 10 / xUnit)
│   └── java/     # Solution Java (Java 25 / JUnit 5)
├── day-02/
│   ├── README.md
│   └── java/     # Solution Java (Java 25 / JUnit 5)
├── day-03/
│   ├── README.md
│   ├── backup.sh
│   ├── backup.log
│   └── santa/    # Sauvegardes SQL générées
├── day-04/
│   ├── README.md
│   └── java/     # Solution Java (Java 25 / JUnit 5)
├── day-05/
│   └── README.md
├── day-06/
│   └── README.md
├── day-07/
│   ├── README.md
│   └── java/     # Solution Java (Java 25 / JUnit 5 / ApprovalTests)
├── day-08/
│   ├── README.md
│   └── example-mapping.md
├── day-09/
│   ├── README.md
│   └── java/     # Solution Java (Java 25 / JUnit 5)
├── day-10/
│   ├── MISSION.md
│   └── surveillance.log
├── day-11/       # Solution Java (Java 25 / JUnit 5) — Rover immuable (CQS / Pure functions)
├── day-12/       # Page 404 & Web Component <liminal-404> (Backrooms × Stanley Parable)
│   ├── README.md
│   ├── index.html
│   ├── styles.css
│   └── liminal-404.js
└── day-14/       # Solution Java (Java 25 / JUnit 5 / JMH) — Validation & performance
    └── README.md
```

---

## Récapitulatif des défis

| Jour | Chapitre | Projet / Sujet | Langages / Outils | Lien |
|---|---|---|---|---|
| **Day 00** | Chapitre 0 — Avant que tout commence | `SockMatch` | C#, Java | [day-00/](day-00/README.md) |
| **Day 01** | Chapitre 1 — Le message sous la surface | `ReadBinary` | C#, Java | [day-01/](day-01/README.md) |
| **Day 02** | Chapitre 2 — Le registre corrompu | `SantaRegistry` | Java | [day-02/](day-02/README.md) |
| **Day 03** | Chapitre 3 — Une histoire de sauvegarde | `backup.sh` | Bash / Cron | [day-03/](day-03/README.md) |
| **Day 04** | Chapitre 4 — Un rythme instable | `clochette` | Java | [day-04/](day-04/README.md) |
| **Day 05** | Chapitre 5 — Un classement sous influence | Requête classement elfes | SQL *(à venir)* | [day-05/](day-05/README.md) |
| **Day 06** | Chapitre 6 — Un système trop fragile… | Système `GQS` | *(à venir)* | [day-06/](day-06/README.md) |
| **Day 07** | Chapitre 7 — Une disparition ? | `workshops` | Java | [day-07/](day-07/README.md) |
| **Day 08** | Chapitre 8 — Les températures fracturées | `example-mapping` | Markdown | [day-08/](day-08/README.md) |
| **Day 09** | Chapitre 9 — Le détecteur de portails | `portal-detector` | Java | [day-09/](day-09/README.md) |
| **Day 10** | Chapitre 10 — La traque | Commandes Unix (`surveillance.log`) | Shell / Unix | [day-10/](day-10/MISSION.md) |
| **Day 11** | Chapitre 11 — Wall-U | `rover` | Java | [day-11/](day-11/) |
| **Day 12** | Chapitre 12 — 404 : Mind Flayer not found | `<liminal-404>` | HTML / CSS / Web Component | [day-12/](day-12/README.md) |
| **Day 14** | Chapitre 14 — Une histoire de performance… | `authentication` | Java / JMH | [day-14/](day-14/README.md) |

---

## Détail des jours

### Day 00 — Chapitre 0 : Avant que tout commence (`SockMatch`)

- **Contexte** : Avant le début de l'aventure, **SockMatch** — une startup permettant de retrouver la chaussette jumelle perdue au lavage — rencontre un bug critique : même lorsque deux chaussettes sont strictement identiques, l'application n'annonce jamais qu'elles forment une paire.
- **Mission** : Identifier le bug dans `SockMatcher` (score >= `100` avec bonus qualité `+5`) et le corriger sans modifier les tests.
- **Détails** : [day-00/README.md](day-00/README.md)
- **Implémentations** :
  - [`day-00/csharp/`](day-00/csharp)
  - [`day-00/java/`](day-00/java)

### Day 01 — Chapitre 1 : Le message sous la surface (`ReadBinary`)

- **Contexte** : Une enveloppe épaisse contenant une longue suite de `0` et de `1` est arrivée sur le bureau avec un indice : *« Chaque symbole a un numéro. Chaque numéro correspond à une lettre. Certaines vérités se lisent… caractère par caractère. »*
- **Mission** : Lire et décoder la suite binaire fournie (table ASCII / UTF-8) pour reconstituer le message complet en français.
- **Détails** : [day-01/README.md](day-01/README.md)
- **Implémentations** :
  - [`day-01/csharp/`](day-01/csharp)
  - [`day-01/java/`](day-01/java)

### Day 02 — Chapitre 2 : Le registre corrompu (`SantaRegistry`)

- **Contexte** : Le registre des enfants fonctionne encore et tous ses tests passent, mais le code a été altéré : les noms de classe, méthode et variables ont perdu tout sens (`A`, `B`, `x`, `y`, `z`...).
- **Mission** : Refactoriser et renommer tous les symboles pour redonner du sens au code, **sans modifier la logique**, **sans ajouter de commentaires** et **sans changer les tests**.
- **Détails** : [day-02/README.md](day-02/README.md)
- **Implémentation** :
  - [`day-02/java/`](day-02/java)

### Day 03 — Chapitre 3 : Une histoire de sauvegarde (`backup.sh`)

- **Contexte** : Le script de sauvegarde du registre des enfants `backup.sh` fonctionne mais n'est jamais exécuté automatiquement.
- **Mission** : Mettre en place une tâche planifiée (`cron` sous Linux) exécutant `backup.sh` tous les jours à 6h00 (UTC) en redirigeant les logs dans `backup.log`, sans modifier le script.
- **Détails** : [day-03/README.md](day-03/README.md)
- **Fichiers** :
  - [`day-03/backup.sh`](day-03/backup.sh)
  - [`day-03/backup.log`](day-03/backup.log)

### Day 04 — Chapitre 4 : Un rythme instable (`clochette`)

- **Contexte** : L'Upside Down perturbe le rythme des clochettes du traîneau du Père Noël. Les lutins ont sauvé un enregistrement de référence des 10 000 premiers sons.
- **Mission** : Générer pour chaque clochette de `1` à `n` la séquence de sons (`DING`, `DONG`, `CLANG` séparés par `-`) et la valider face à l'enregistrement de référence.
- **Détails** : [day-04/README.md](day-04/README.md)
- **Implémentation** :
  - [`day-04/java/`](day-04/java)

### Day 05 — Chapitre 5 : Un classement sous influence

- **Contexte** : Les tableaux de performance des ateliers du Père Noël sont fragmentés et ne sont plus fiables.
- **Mission** : Écrire une requête SQL retournant pour chaque atelier le top 3 des elfes par `total_score` décroissant (`SUM(quantity * quality_score)`) ainsi que leur `last_production_date`.
- **Détails** : [day-05/README.md](day-05/README.md)

### Day 06 — Chapitre 6 : Un système trop fragile…

- **Contexte** : Le système de numération **Glacial Quantifier Symbols (GQS)** (base 5 équilibrée : `☃`, `❄`, `0`, `*`, `✦`) s'effondre dès qu'une ligne corrompue apparaît.
- **Mission** : Rendre le parsing GQS robuste pour isoler les lignes invalides sans interrompre le traitement et calculer la moyenne des valeurs valides.
- **Détails** : [day-06/README.md](day-06/README.md)

### Day 07 — Chapitre 7 : Une disparition ? (`workshops`)

- **Contexte** : Le lutin Tiko a disparu et les journaux indiquent qu'il s'est déconnecté avant de se connecter : l'émetteur d'événements subit une anomalie temporelle alors que tous les tests passent.
- **Mission** : Identifier et corriger l'anomalie temporelle provoquant l'incohérence de la chronologie des événements.
- **Détails** : [day-07/README.md](day-07/README.md)
- **Implémentation** :
  - [`day-07/java/`](day-07/java)

### Day 08 — Chapitre 8 : Les températures fracturées (`example-mapping`)

- **Contexte** : Les capteurs thermiques remontent des séquences de trois mesures associées à 5 états supposés (`DORMANT`, `RÉVEIL`, `OUVERTURE`, `STABLE`, `DANGER`).
- **Mission** : Formaliser les règles, exemples concrets et zones d'incertitude via l'**Example Mapping** à partir des 5 User Stories, sans coder.
- **Détails** : [day-08/README.md](day-08/README.md)
- **Livrable** :
  - [`day-08/example-mapping.md`](day-08/example-mapping.md)

### Day 09 — Chapitre 9 : Le détecteur de portails (`portal-detector`)

- **Contexte** : Suite à l'Example Mapping du Chapitre 8, les lutins ont formalisé les règles permettant de classer les séquences de températures en 5 états (`DORMANT`, `RÉVEIL`, `OUVERTURE`, `STABLE`, `DANGER`).
- **Mission** : Lire le fichier `measures`, détecter l'état de chaque séquence et compter le nombre de séquences par état.
- **Détails** : [day-09/README.md](day-09/README.md)
- **Implémentation** :
  - [`day-09/java/`](day-09/java)

### Day 10 — Chapitre 10 : La traque (`surveillance.log`)

- **Contexte** : L'Upside Down perturbe tout programme complexe ou persistant ; seules les commandes Unix stateless (`grep`, `cut`, `sort`, `uniq`, `wc`, `head`, `tail`) restent fiables.
- **Mission** : Fournir les commandes Unix permettant d'identifier les ouvertures (`DANGER`), localiser les zones impactées, mesurer l'ampleur et analyser la chronologie dans `surveillance.log`.
- **Livrable** :
  - [`day-10/MISSION.md`](day-10/MISSION.md)

### Day 11 — Chapitre 11 : Wall-U (`rover`)

- **Contexte** : Le rover d'exploration envoyé dans l'Upside Down a un comportement non déterministe à cause d'effets de bord cachés (ex. `getPosition()` qui modifie `x`) et d'un mélange entre commandes et lectures.
- **Mission** : Purifier le code du rover en appliquant le principe **CQS** et des **fonctions pures** (`Rover`, `Position` et `Direction` immuables) jusqu'à faire passer `RoverTruthTests` au vert.
- **Implémentation** :
  - [`day-11/`](day-11/)

### Day 12 — Chapitre 12 : 404 : Mind Flayer not found (`<liminal-404>`)

- **Contexte** : Le Mind Flayer s'attarde et perd prise face à une page `404` ludique, absurde et encapsulée dans un **Web Component** hermétique.
- **Mission** : Créer la page `404` du rover avec un Web Component encapsulé (`Shadow DOM` fermé) sans exposer aucune donnée exploitable — ici sous la forme d'un escape game méta mêlant *The Backrooms* et *The Stanley Parable*.
- **Détails** : [day-12/README.md](day-12/README.md)
- **Implémentation** :
  - [`day-12/index.html`](day-12/index.html)

### Day 14 — Chapitre 14 : Une histoire de performance… (`authentication`)

- **Contexte** : La validation des codes d'authentification du traîneau (`ELF-XX00-XX00-XX00[X|Z]`) est appelée des millions de fois par minute mais souffre de boucles redondantes et d'une forte complexité cognitive.
- **Mission** : Refactorer `Sleigh.isValidCode` avec une regex pré-compilée et le contrôle de parité de la somme des chiffres, valider les **`499 718`** codes valides du fichier `codes`, et mesurer les performances avec **JMH**.
- **Détails** : [day-14/README.md](day-14/README.md)
- **Implémentation** :
  - [`day-14/`](day-14/)

---

## Lancer les tests

### Java (Maven + JUnit 5)
Se placer dans le dossier `java/` du jour souhaité :
```bash
cd day-00/java
mvn test
```

### C# (.NET 10 + xUnit)
Se placer dans le dossier `csharp/` du jour souhaité :
```bash
cd day-00/csharp
dotnet test
```

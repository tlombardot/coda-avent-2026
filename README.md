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
└── day-08/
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

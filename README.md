# Codadvent 2026

Mes solutions aux défis du calendrier de l'Avent [Codadvent](https://codadvent.fr/) (édition 2026 — Coda).

## Organisation du dépôt

Chaque dossier principal correspond à un jour (`day-XX/`) et contient un sous-dossier par langage utilisé (`java/`, `csharp/`).

```text
.
├── day-00/
│   ├── csharp/   # Solution C# (.NET 10 / xUnit)
│   └── java/     # Solution Java (Java 25 / JUnit 5)
├── day-01/
│   ├── csharp/   # Solution C# (.NET 10 / xUnit)
│   └── java/     # Solution Java (Java 25 / JUnit 5)
├── day-02/
│   └── java/     # Solution Java (Java 25 / JUnit 5)
```

---

## Récapitulatif des défis

| Jour | Chapitre | Projet | Langages | Lien |
|---|---|---|---|---|
| **Day 00** | Chapitre 0 — Avant que tout commence | `SockMatch` | C#, Java | [day-00/](day-00) |
| **Day 01** | Chapitre 1 — Le message sous la surface | `ReadBinary` | C#, Java | [day-01/](day-01) |
| **Day 02** | Chapitre 2 — Le registre corrompu | `SantaRegistry` | Java | [day-02/](day-02) |

---

## Détail des jours

### Day 00 — Chapitre 0 : Avant que tout commence (`SockMatch`)

- **Contexte** : Avant le début de l'aventure, **SockMatch** — une startup permettant de retrouver la chaussette jumelle perdue au lavage — rencontre un bug critique : même lorsque deux chaussettes sont strictement identiques, l'application n'annonce jamais qu'elles forment une paire.
- **Règle métier** :
  - Motif identique : `25` pts, couleur identique : `20` pts, matière identique : `20` pts.
  - Taille : jusqu'à `20` pts (`-4` pts par pointure d'écart).
  - Pouvoir chauffant : jusqu'à `15` pts (`-3` pts par point d'écart).
  - Bonus qualité : `+5` pts si les 5 caractéristiques correspondent strictement (soit `105` pts au maximum).
  - Deux chaussettes forment une paire dès que le score atteint **`100` ou plus**.
- **Mission** : Identifier le bug dans `SockMatcher` (qui testait `== 100` au lieu de `>= 100`, ou qui ne prenait pas en compte le bonus) et le corriger sans modifier les tests.
- **Implémentations** :
  - [`day-00/csharp/`](day-00/csharp)
  - [`day-00/java/`](day-00/java)

### Day 01 — Chapitre 1 : Le message sous la surface (`ReadBinary`)

- **Contexte** : Une enveloppe épaisse contenant une longue suite de `0` et de `1` est arrivée sur le bureau avec un indice : *« Chaque symbole a un numéro. Chaque numéro correspond à une lettre. Certaines vérités se lisent… caractère par caractère. »*
- **Mission** : Lire et décoder la suite binaire fournie (table ASCII / UTF-8) pour reconstituer le message complet en français.
- **Implémentations** :
  - [`day-01/csharp/`](day-01/csharp)
  - [`day-01/java/`](day-01/java)

### Day 02 — Chapitre 2 : Le registre corrompu (`SantaRegistry`)

- **Contexte** : Le registre des enfants (qui détermine qui reçoit un cadeau ou un morceau de charbon) fonctionne encore et tous ses tests passent, mais le code a été altéré : les noms de classe, méthode et variables ont perdu tout sens (`A`, `B`, `x`, `y`, `z`...).
- **Mission** : Refactoriser et renommer tous les symboles (`SantaRegistry`, `isWellBehaved`, `childBehavior`, etc.) pour redonner du sens au code, **sans modifier la logique**, **sans ajouter de commentaires** et **sans changer les tests**.
- **Implémentation** :
  - [`day-02/java/`](day-02/java)

---

## Lancer les tests

### Java (Maven + JUnit 5)
Se placer dans le dossier `java/` du jour souhaité :
```powershell
cd day-00/java
mvn test
```

### C# (.NET 10 + xUnit)
Se placer dans le dossier `csharp/` du jour souhaité :
```powershell
cd day-00/csharp
dotnet test
```

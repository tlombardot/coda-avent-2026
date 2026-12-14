# Day 14 — Chapitre 14 : Une histoire de performance… (`authentication`)

> Défi issu du calendrier de l'Avent [Codadvent 2026](https://codadvent.fr/?day=14) (Coda).

## Contexte

Pour que le traîneau fonctionne correctement, un système valide les **codes d'authentification** des millions de fois par minute. L'implémentation initiale fonctionne mais présente beaucoup de conditions redondantes, une complexité cognitive élevée et des performances catastrophiques.

## Règles de validation

Un code est **valide** si :

- Il commence par `ELF-`.
- Il contient **exactement 3 blocs** séparés par `-`.
- Chaque bloc contient **2 lettres majuscules** suivies de **2 chiffres** (`[A-Z]{2}\d{2}`).
- Le dernier bloc se termine par une **lettre de contrôle** (`X` ou `Z`) :
  - Somme de tous les chiffres du code **paire** → `X`
  - Somme de tous les chiffres du code **impaire** → `Z`

## Mission

- Refactorer `Sleigh.isValidCode` pour la rendre plus lisible, maintenable et performante (`Pattern` pré-compilé + calcul de la somme des chiffres).
- Garantir le même comportement fonctionnel (notamment **`499 718`** codes valides sur le million de lignes du fichier `src/test/resources/codes`).
- Démontrer le gain de performance à l'aide d'un benchmark **JMH** (`SleighBenchmark`).

## Contenu du dossier

- [`src/main/java/authentication/Sleigh.java`](src/main/java/authentication/Sleigh.java) — Validation refactorée des codes.
- [`src/test/java/authentication/SleighTest.java`](src/test/java/authentication/SleighTest.java) — Tests unitaires paramétrés + validation complète sur `codes`.
- [`src/test/java/authentication/SleighBenchmark.java`](src/test/java/authentication/SleighBenchmark.java) — Benchmark JMH sur 1 000 000 de codes (~70–84 ms/op).

## Lancer les tests

```bash
mvn test
```

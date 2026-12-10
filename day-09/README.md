# Day 09 — Chapitre 9 : Le détecteur de portails (`portal-detector`)

> Défi issu du calendrier de l'Avent [Codadvent 2026](https://codadvent.fr/?day=9) (Coda).

## Contexte

Suite à l'Example Mapping du Chapitre 8, les lutins ont clarifié les règles permettant de déterminer l'état d'une zone à partir d'une séquence de **3 mesures de température**, afin de construire un détecteur de portails vers l'Upside Down.

## Règles de détection

Pour chaque séquence de 3 valeurs (`delta = max - min`) :

- **Constante** :
  - Toutes les valeurs `<= 0` → `DORMANT`
  - Toutes les valeurs `> 0` → `STABLE`
- **Croissance détectée** :
  - `delta <= 10` → `RÉVEIL`
  - `delta > 10` → `OUVERTURE`
- **Chute brutale** :
  - Première valeur positive (`> 0`) et dernière valeur `<= première valeur - 6` → `DANGER`
- **Par défaut** : si aucune règle ne s'applique → `STABLE`

## Mission

- Lire le fichier d'entrée [`java/measures`](java/measures) contenant les séquences de températures.
- Détecter l'état de chaque séquence selon les règles ci-dessus.
- Afficher le nombre de séquences dans chaque état (`DANGER`, `DORMANT`, `OUVERTURE`, `RÉVEIL`, `STABLE`).

## Implémentation

- [`java/`](java/) — Java (Java 25 / JUnit 5 / AssertJ)

## Lancer les tests

```bash
cd java && mvn test
```

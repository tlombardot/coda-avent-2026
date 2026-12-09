# Day 04 — Chapitre 4 : Un rythme instable (`clochette`)

> Défi issu du calendrier de l'Avent [Codadvent 2026](https://codadvent.fr/?day=4) (Coda).

## Contexte

Les clochettes du traîneau du Père Noël ne sonnent plus comme avant : l'Upside Down perturbe les séquences rythmiques. Or, le vol du traîneau repose sur une séquence précise de sons émis par les clochettes. Si le rythme est faux, les rennes se désynchronisent et le traîneau reste cloué au sol.

Avant que les perturbations ne s'intensifient, les lutins ont sauvé un enregistrement fiable contenant les 10 000 premiers sons attendus.

## Règles d'émission des sons

Pour chaque numéro de clochette `n` (de `1` à `n`, avec `1 <= n <= 10 000`) :

| Condition | Son émis |
|---|---|
| `n` est strictement supérieur au précédent | `DING` |
| `n` est pair | `DONG` |
| `n` est un multiple de 4 | `CLANG` |

Si plusieurs règles s'appliquent, les sons sont concaténés, séparés par `-`, dans l'ordre strict : **`DING` -> `DONG` -> `CLANG`**.

## Mission

Écrire un programme qui génère le son exact émis par chaque clochette pour une séquence numérotée de `1` à `n` et le valider à l'aide de l'enregistrement de référence des 10 000 premiers sons.

## Implémentation

- [`java/`](java/) — Java (Java 25 / JUnit 5 / AssertJ)

## Lancer les tests

```bash
cd java && mvn test
```

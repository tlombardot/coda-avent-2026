# Day 08 — Chapitre 8 : Les températures fracturées (`example-mapping`)

> Défi issu du calendrier de l'Avent [Codadvent 2026](https://codadvent.fr/?day=8) (Coda).

## Contexte

Les capteurs thermiques de l'atelier enregistrent des variations de température impossibles sous forme de séquences de trois mesures successives. Ce n'est pas la température brute qui compte, mais son évolution :

| Séquence | État observé |
|---|---|
| stable | `DORMANT` |
| en hausse | `RÉVEIL` |
| forte hausse | `OUVERTURE` |
| stable élevée | `STABLE` |
| inversion brutale | `DANGER` |

Ces états ne sont pas encore confirmés : ils sont déduits.

## Mission

Formaliser les règles métier sans écrire de code à l'aide de l'**Example Mapping**, à partir des 5 User Stories fournies :

- Identifier ce qui fait varier l'état d'une zone.
- Regrouper les séquences par comportement avec des exemples concrets et des contre-exemples.
- Faire ressortir les questions ouvertes et les zones d'incertitude.

## Contenu du dossier

- [`example-mapping.md`](example-mapping.md) — Formalisation des 5 User Stories (règles, exemples et questions ouvertes).

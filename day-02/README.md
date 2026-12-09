# Day 02 — Chapitre 2 : Le registre corrompu (`SantaRegistry`)

> Défi issu du calendrier de l'Avent [Codadvent 2026](https://codadvent.fr/?day=2) (Coda).

## Contexte

À l'atelier, le registre des enfants — celui qui décide qui recevra un cadeau ou un morceau de charbon — continue de fonctionner et tous ses tests automatisés passent. Pourtant, quelque chose l'a altéré de l'intérieur :

- Les noms de classe, de méthodes et de variables ne veulent plus rien dire (`A`, `B`, `x`, `y`, `z`...).
- La structure est devenue difficile à suivre et le sens du code s'est effacé.

Les tests sont devenus la seule barrière fiable qui garantit le comportement attendu.

## Mission

Redonner du sens au code en renommant tout ce qui est nécessaire (classe, méthodes, variables...), **sans jamais modifier ce qu'il fait**.

### Interdictions

- Ne pas modifier la logique.
- Ne pas ajouter de commentaires.
- Ne pas changer les tests.

## Implémentation

- [`java/`](java/) — Java (Java 25 / JUnit 5)

## Lancer les tests

```bash
cd java && mvn test
```

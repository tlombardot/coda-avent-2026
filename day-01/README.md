# Day 01 — Chapitre 1 : Le message sous la surface (`ReadBinary`)

> Défi issu du calendrier de l'Avent [Codadvent 2026](https://codadvent.fr/?day=1) (Coda).

## Contexte

Une enveloppe épaisse, jaunie par le temps, sans timbre ni adresse d'expéditeur, t'attend sur ton bureau avec une seule phrase écrite à la main :

> « Ce message n'est pas destiné à tout le monde. »

À l'intérieur se trouve une feuille contenant uniquement une longue suite de `0` et de `1`, accompagnée d'un indice dans la marge : *« Chaque symbole a un numéro. Chaque numéro correspond à une lettre. Certaines vérités se lisent… caractère par caractère. »*

## Mission

- Décoder la suite binaire fournie.
- Utiliser la table ASCII / UTF-8 pour convertir chaque groupe de bits.
- Reconstituer le message final en français.

## Implémentations

- [`csharp/`](csharp/) — C# (.NET 10 / xUnit)
- [`java/`](java/) — Java (Java 25 / JUnit 5)

## Lancer les tests

```bash
# Java
cd java && mvn test

# C#
cd csharp && dotnet test
```

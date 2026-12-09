# Day 00 — Chapitre 0 : Avant que tout commence (`SockMatch`)

> Défi issu du calendrier de l'Avent [Codadvent 2026](https://codadvent.fr/?day=0) (Coda).

## Contexte

Avant de rejoindre l'aventure, tu dépannes encore quelques clients. Le dernier en date est **SockMatch**, une startup qui a développé une application permettant de retrouver la chaussette jumelle perdue au lavage.

En scannant une chaussette solitaire, l'application compare son motif, sa couleur, sa matière, sa taille et son pouvoir chauffant avec le reste du stock pour calculer un score de compatibilité. Le fondateur signale un bug critique : même lorsque deux chaussettes sont strictement identiques, l'application n'annonce jamais qu'elles forment une paire.

## Règle métier

Le score de compatibilité additionne des points selon les caractéristiques comparées entre deux chaussettes :

- **Motif** identique : `25` points
- **Couleur** identique : `20` points
- **Matière** identique : `20` points
- **Taille** : jusqu'à `20` points (`-4` points par pointure d'écart)
- **Pouvoir chauffant** (échelle de 1 à 10) : jusqu'à `15` points (`-3` points par point d'écart)
- **Bonus qualité** : `+5` points si les 5 caractéristiques correspondent strictement (soit `105` points au maximum)

Deux chaussettes forment une paire dès que le score atteint **`100` ou plus**.

## Mission

- Lancer les tests fournis : l'un d'eux reproduit le bug signalé par le client et échoue.
- Identifier la cause du bug dans `SockMatcher` et corriger le code **sans modifier les tests**.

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

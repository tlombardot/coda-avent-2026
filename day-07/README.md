# Day 07 — Chapitre 7 : Une disparition ? (`workshops`)

> Défi issu du calendrier de l'Avent [Codadvent 2026](https://codadvent.fr/?day=7) (Coda).

## Contexte

Un poste est vide ce matin : le lutin **Tiko** ne répond plus. Les registres indiquent une chose impossible : selon le système, Tiko s'est déconnecté avant de se connecter.

Depuis l'ouverture de micro-brèches avec l'Upside Down, certaines machines semblent désynchronisées : des événements arrivent avant leur cause, des actions sont datées dans le futur et des durées deviennent incohérentes. Pourtant, l'émetteur d'événements relié au poste de Tiko semble fonctionner et tous les tests automatisés passent.

## Mission

Identifier et corriger l'anomalie temporelle qui provoque l'incohérence des événements :

- Lire le code du service d'émission d'événements.
- Comprendre pourquoi la chronologie des événements devient incohérente.
- Corriger le problème et fiabiliser les tests (notamment via l'injection d'une horloge/timer testable et ApprovalTests).

## Implémentation

- [`java/`](java/) — Java (Java 25 / JUnit 5 / AssertJ / ApprovalTests)

## Lancer les tests

```bash
cd java && mvn test
```

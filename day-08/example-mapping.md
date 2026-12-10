# Example Mapping — Chapitre 8 : Les températures fracturées


## User Story 1 — Comprendre l'état DORMANT

En tant que lutin analyste
Je veux identifier quand une zone est considérée comme dormante

Afin de savoir quand elle ne représente aucun danger immédiat

### Régle

- Les trois mesures de la séquence sont identiques (`T1 == T2 == T3`, donc `delta = 0`).
- Les températures restent froides / inactives (`T < 0 ou T <= 0`).

### Exemples

- `-12, -12, -12` -> `DORMANT`.
- `-5, -5, -5` -> `DORMANT`.
- *Contre-exemple* : `6, 6, 6` -> pas `DORMANT`, car la température est élevée.

### Questions

- Que faire si une zone froide a une variation très légère (ex. `-12, -11, -12`) ?
- Est-ce que l'état `DORMANT` prend en compte la température égale à 0 (`T <= 0 ?`) ?

---

## User Story 2 — Détecter un réveil progressif

En tant que lutin de surveillance
Je veux reconnaître une montée progressive de température

Afin d'anticiper une activité imminente

### Régle

- La séquence est strictement croissante (`T1 < T2 < T3`).
- L'écart total (`delta = max - min = T3 - T1`) reste modéré, sous un seuil critique (`delta <= 10 ou delta < 10 ?`).

### Exemples

- `-12, -8, -4` -> `REVEIL` (`delta = 8`).
- `-6, -3, 0` -> `REVEIL` (`delta = 6`).
- `1, 3, 5` -> `REVEIL` (`delta = 4`).
- *Contre-exemple* : `-4, 0, 8` -> pas `REVEIL` (`delta = 12`, trop élevé -> `OUVERTURE`).

### Questions

- Quelle est la limite exacte entre `REVEIL` et `OUVERTURE` (`delta <= 10` ou `delta < 10`) ?
- Une séquence avec deux chiffre identique et un plus grans(ex. `-4, -4, 0`) ça compte comme `RÉVEIL` ?
- Si la température est négative ou positives ça influence l'état `RÉVEIL` ?

---

## User Story 3 — Identifier une ouverture imminente

En tant que lutin de sécurité
Je veux détecter une hausse rapide et continue de température
Afin de savoir qu’une ouverture est possible

### Régle

- La séquence est croissante (`T1 < T2 < T3`).
- L'écart total dépasse le seuil critique (`delta > 10 ou delta >= 10`).

### Exemples

- `-4, 0, 8` -> `OUVERTURE` (`delta = 12`).
- `-10, 0, 5` -> `OUVERTURE` (`delta = 15`).
- `5, 10, 20` -> `OUVERTURE` (`delta = 15`).
- *Cas limite* : `-4, 0, 6` (`delta = 10`) -> On ne sait pas s'il est en `OUVERTURE` ou en `REVEIL`.

### Questions

- Pour `delta = 10`, l'état est-il `RÉVEIL` ou `OUVERTURE` ?
- Un chiffre plus grand que sur la dernière mesure uniquement (ex. `-5, -5, 10`) cela déclenche `OUVERTURE` ?

---

## User Story 4 — Reconnaître une stabilité active

En tant que responsable de l’atelier
Je veux différencier une zone stable froide d’une zone stable active

Afin de ne pas confondre sécurité et activité contrôlée

### Régle

- Les trois mesures sont constantes (`T1 == T2 == T3`, `delta = 0`).
- La température est strictement positive (`T > 0 ou T >= 0 ?`).

### Exemples

- `6, 6, 6` -> `STABLE`.
- `10, 10, 10` -> `STABLE`.
- `3, 3, 3` -> `STABLE`.
- *Contre-exemple* : `-12, -12, -12` -> `DORMANT` (constante mais `<= 0`).

### Questions

- À partir de quelle valeur une température constante on peut dire que l'état est stable (`> 0` plus haut ? ou `>= 0` ? etc...) ?
- Une légèr changement autour d'une valeur positive (ex. `6, 7, 6`) est-elle bien classée en tant que `STABLE` ?

---

## User Story 5 — Alerter en cas de danger

En tant que lutin en première ligne
Je veux être alerté lors d’une inversion brutale de température

Afin de déclencher une procédure d’urgence

### Régle

- La zone démarre avec une température positive (`T1 > 0 ?`).
- La température chute brutalement sur la fin de la séquence (`T3 <= T1 - 6`).

### Exemples

- `6, 0, -6` -> `DANGER` (`T1 = 6 > 0`, chute de `12`).
- `9, 5, -1` -> `DANGER` (`T1 = 9 > 0`, chute de `10`).
- `10, 5, 0` -> `DANGER` (`T1 = 10 > 0`, chute de `10`).
- *Contre-exemple* : `-2, -5, -8` -> pas `DANGER` (`T1 <= 0`, pas d'activité positive initiale).

### Questions

- Quel est l'écart minimal exact qui caractérise une chute brutale (`>= 6` ou autre ?) ?
- Faut-il obligatoirement passer sous 0, ou une chute entre deux valeurs positives (`15, 10, 5`) ferai quand même l'état `DANGER` ?
- Faut-t-il que ça commence à une température positive ? Avec des température négative cela déclencherai aussi l'état `DANGER` ?



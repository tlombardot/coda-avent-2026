
## Identifier les ouvertures de portail (DANGER)

```shell
grep "DANGER" surveillance.log
```

## Localiser les zones impactées : même une zone touchée une seule fois est une menace potentielle

```shell
grep "DANGER" surveillance.log | cut -d " " -f 2 | sort -u
```

## Mesurer l’ampleur : quantifier précisément le phénomène en comptant le nombre total d’ouvertures et leur répartition par zone

*Nombre total d'ouverture*

```shell
grep -c "DANGER" surveillance.log
```

*Repartition par zone*

```shell
grep "DANGER" surveillance.log | cut -d " " -f 2 | sort | uniq -c | sort -rn
```

## Comprendre la chronologie : malgré les distorsions temporelles, identifier la première et la dernière apparition d’un portail ainsi que les zones les plus instables dans le temps

*Première apparition*
```shell
grep "DANGER" surveillance.log | sort | head -n 1
```

*Dernière apparition*
```shell
grep "DANGER" surveillance.log | sort | tail -n 1
```

*Zones les plus instables*

```shell
grep -E "DANGER|OUVERTURE" surveillance.log | cut -d " " -f 2 | sort | uniq -c | sort -rn | head -n 5
```
# Day 03 — Chapitre 3 : Une histoire de sauvegarde (`backup.sh`)

> Défi issu du calendrier de l'Avent [Codadvent 2026](https://codadvent.fr/?day=3) (Coda).

## Contexte

Après avoir stabilisé le code du registre la veille, les lutins réalisent que l'Upside Down ne se contente pas d'altérer le code : il corrompt, efface et fait disparaître les données. Si le registre des enfants disparaît, Noël est annulé.

Un script de sauvegarde `backup.sh` existe déjà et fonctionne correctement, mais il n'est jamais exécuté automatiquement.

## Mission

Mettre en place un job automatique (tâche `cron` sous Linux) qui :

- S'exécute tous les jours à **6h00 du matin (UTC)** (moment où l'activité de l'Upside Down est la plus faible).
- Lance le script de sauvegarde [`backup.sh`](backup.sh).
- Écrit les logs dans [`backup.log`](backup.log) afin que les lutins puissent vérifier que la sauvegarde a bien résisté aux perturbations.

### Interdictions

- Ne pas modifier le script `backup.sh`.
- Ne pas lancer le script manuellement.

## Contenu du dossier

- [`backup.sh`](backup.sh) — Script Bash de sauvegarde du registre des enfants.
- [`backup.log`](backup.log) — Journal d'exécution des sauvegardes.
- [`santa/backups/`](santa/backups/) — Fichiers `.sql` générés par les sauvegardes.

## Solution (tâche `cron`)

1. Ouvrir l'éditeur de tâches planifiées :
   ```bash
   crontab -e
   ```

2. Ajouter la tâche pour exécuter `backup.sh` tous les jours à **6h00 UTC** avec redirection des logs et erreurs vers `backup.log` :
   ```cron
   CRON_TZ=UTC
   0 6 * * * cd /ledossierday03 && ./backup.sh >> backup.log 2>&1
   ```

3. Vérifier que le job est bien enregistré et que le service `cron` tourne :
   ```bash
   crontab -l
   sudo service cron status
   ```

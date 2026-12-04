#!/usr/bin/env bash

set -euo pipefail

BACKUP_DIR="santa/backups"
TIMESTAMP=$(date -u +"%Y-%m-%d_%H-%M-%S")
BACKUP_FILE="${BACKUP_DIR}/children_db_backup_${TIMESTAMP}.sql"

echo "Début de la sauvegarde du registre des enfants (UTC: ${TIMESTAMP})"
echo "Vérification des perturbations dimensionnelles en cours..."
echo "Communication stable avec notre monde. L'Upside Down reste contenu."

if [ ! -d "$BACKUP_DIR" ]; then
    echo "Le dossier de sauvegarde n'existe pas."
    echo "Création d'un point d'ancrage pour éviter toute intrusion de l'Upside Down..."
    mkdir -p "$BACKUP_DIR"
fi

# Simulation de dump de base de données
echo "-- Santa Children Database Backup" > "$BACKUP_FILE"
echo "-- Generated at ${TIMESTAMP} UTC" >> "$BACKUP_FILE"
echo "-- Dimension check: REAL WORLD ✔" >> "$BACKUP_FILE"
echo "" >> "$BACKUP_FILE"

echo "CREATE TABLE children (name VARCHAR(255), behavior VARCHAR(10));" >> "$BACKUP_FILE"
echo "INSERT INTO children VALUES ('Alice', 'sage');" >> "$BACKUP_FILE"
echo "INSERT INTO children VALUES ('Bob', 'pas sage');" >> "$BACKUP_FILE"
echo "INSERT INTO children VALUES ('Charlie', 'sage');" >> "$BACKUP_FILE"

# Simulation du temps de sauvegarde
sleep 2

echo "Registre scellé. Aucune activité détectée."
echo "Sauvegarde terminée avec succès : $BACKUP_FILE"

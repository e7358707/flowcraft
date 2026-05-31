#!/bin/bash
# backup.sh — Backup diario de flowcraft.db con retención de 7 días.
#
# Instalar:
#   sudo cp backup.sh /usr/local/bin/flowcraft-backup
#   sudo chmod +x /usr/local/bin/flowcraft-backup
#
# Luego habilitar el timer systemd (ver flowcraft-backup.timer).

set -e

DB_PATH="/var/www/flowcraft/backend/flowcraft.db"
BACKUP_DIR="/var/backups/flowcraft"
KEEP_DAYS=7

mkdir -p "$BACKUP_DIR"

TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
DEST="$BACKUP_DIR/flowcraft_$TIMESTAMP.db"

# sqlite3 .backup hace un checkpoint limpio antes de copiar
sqlite3 "$DB_PATH" ".backup '$DEST'"

# Comprimir
gzip "$DEST"
echo "Backup guardado: ${DEST}.gz"

# Eliminar backups de más de KEEP_DAYS días
find "$BACKUP_DIR" -name "flowcraft_*.db.gz" -mtime +$KEEP_DAYS -delete
echo "Backups retenidos (últimos $KEEP_DAYS días):"
ls -lh "$BACKUP_DIR"

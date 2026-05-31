#!/bin/bash
# update.sh — FlowCraft: actualización rápida (código + frontend + reinicio).
#
# Uso:
#   chmod +x update.sh
#   sudo ./update.sh
#
# No toca nginx, certbot, paquetes del sistema ni .env.
# Corre desde el directorio raíz del proyecto.

set -e

APP_DIR="/var/www/flowcraft"
BACKEND_DIR="$APP_DIR/backend"
FRONTEND_DIST="$APP_DIR/dist"
SOURCE_DIR="$(cd "$(dirname "$0")" && pwd)"

echo ""
echo "======================================================"
echo "  FlowCraft — Actualización"
echo "  Fuente : $SOURCE_DIR"
echo "======================================================"
echo ""

# ── 1. Backend ────────────────────────────────────────────────────────────────
echo ">>> [1/4] Copiando backend..."
rsync -a --no-perms --exclude='__pycache__' --exclude='*.pyc' --exclude='.testdeps' \
    --exclude='node_modules' --exclude='dist' --exclude='.env' \
    "$SOURCE_DIR/" "$BACKEND_DIR/"

# ── 2. Python deps ────────────────────────────────────────────────────────────
echo ">>> [2/4] Actualizando dependencias Python..."
"$APP_DIR/venv/bin/pip" install --quiet --upgrade pip
"$APP_DIR/venv/bin/pip" install --quiet -r "$BACKEND_DIR/requirements.txt"

# ── 3. Frontend ───────────────────────────────────────────────────────────────
echo ">>> [3/4] Actualizando frontend..."
if [ -d "$SOURCE_DIR/dist" ]; then
    rsync -a --delete "$SOURCE_DIR/dist/" "$FRONTEND_DIST/"
    echo "    Frontend copiado desde dist/ pre-compilado"
else
    cd "$SOURCE_DIR"
    npm install --silent
    npm run build --silent
    rsync -a --delete "$SOURCE_DIR/dist/" "$FRONTEND_DIST/"
    echo "    Frontend compilado y copiado"
fi

# ── 4. Reinicio ───────────────────────────────────────────────────────────────
echo ">>> [4/4] Reiniciando servicio..."
chmod 750 "$BACKEND_DIR"
chown -R www-data:www-data "$APP_DIR"
systemctl restart flowcraft
sleep 2

if systemctl is-active --quiet flowcraft; then
    echo "    flowcraft.service activo"
else
    echo "    ERROR: el servicio no arrancó. Logs:"
    journalctl -u flowcraft -n 30 --no-pager
    exit 1
fi

echo ""
echo "======================================================"
echo "  Actualización completada"
echo "  Logs : journalctl -u flowcraft -f"
echo "======================================================"

#!/bin/bash
# deploy.sh — FlowCraft: despliegue completo en VPS Ubuntu 22.04
#
# Uso:
#   chmod +x deploy.sh
#   sudo ./deploy.sh tudominio.com tu@email.com
#
# Corre desde el directorio raíz del proyecto (donde está este archivo).

set -e

DOMAIN="${1:-yourdomain.com}"
EMAIL="${2:-admin@yourdomain.com}"
APP_DIR="/var/www/flowcraft"
BACKEND_DIR="$APP_DIR/backend"
FRONTEND_DIST="$APP_DIR/dist"
SOURCE_DIR="$(cd "$(dirname "$0")" && pwd)"   # directorio del proyecto

echo ""
echo "======================================================"
echo "  FlowCraft — Despliegue en producción"
echo "  Dominio : $DOMAIN"
echo "  Email   : $EMAIL"
echo "  Fuente  : $SOURCE_DIR"
echo "======================================================"
echo ""

# ── 1. Sistema ────────────────────────────────────────────────────────────────
echo ">>> [1/10] Actualizando sistema..."
apt-get update -qq
apt-get install -y -qq \
    python3.11 python3.11-venv python3-pip \
    nginx certbot python3-certbot-nginx \
    git curl ufw \
    2>/dev/null

# ── 2. Node.js 20 LTS ─────────────────────────────────────────────────────────
echo ">>> [2/10] Instalando Node.js 20 LTS..."
if ! command -v node &>/dev/null || [[ "$(node -v)" != v20* ]]; then
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash - 2>/dev/null
    apt-get install -y nodejs 2>/dev/null
fi
echo "    node $(node -v) — npm $(npm -v)"

# ── 3. Directorios ────────────────────────────────────────────────────────────
echo ">>> [3/10] Creando directorios..."
mkdir -p "$BACKEND_DIR" "$FRONTEND_DIST"
id -u www-data &>/dev/null || useradd -r -s /bin/false www-data

# ── 4. Backend ────────────────────────────────────────────────────────────────
echo ">>> [4/10] Copiando backend..."
rsync -a --exclude='__pycache__' --exclude='*.pyc' --exclude='.testdeps' \
    --exclude='node_modules' --exclude='dist' --exclude='.env' \
    "$SOURCE_DIR/" "$BACKEND_DIR/"

# ── 5. Python virtualenv ──────────────────────────────────────────────────────
echo ">>> [5/10] Instalando dependencias Python..."
python3.11 -m venv "$APP_DIR/venv"
"$APP_DIR/venv/bin/pip" install --quiet --upgrade pip
"$APP_DIR/venv/bin/pip" install --quiet -r "$BACKEND_DIR/requirements.txt"

# ── 6. Frontend build ─────────────────────────────────────────────────────────
echo ">>> [6/10] Compilando frontend..."
cd "$SOURCE_DIR"
npm install --silent
npm run build --silent
# Copy dist to serve location
rsync -a --delete "$SOURCE_DIR/dist/" "$FRONTEND_DIST/"
echo "    Frontend listo en $FRONTEND_DIST"

# ── 7. .env ───────────────────────────────────────────────────────────────────
if [ ! -f "$BACKEND_DIR/.env" ]; then
    echo ">>> [7/10] Generando .env de producción..."
    JWT_SECRET=$(python3 -c "import secrets; print(secrets.token_hex(32))")
    cat > "$BACKEND_DIR/.env" << ENVEOF
JWT_SECRET=$JWT_SECRET
FLOWCRAFT_DB=$BACKEND_DIR/flowcraft.db
FLOWCRAFT_BASE_URL=https://$DOMAIN
CORS_ORIGINS=https://$DOMAIN
INVITE_CODE=
ANTHROPIC_API_KEY=
CONTENT_BOT_PATH=$APP_DIR/content_bot
# Social OAuth app credentials (credentials per-user go to the vault)
TWITTER_CLIENT_ID=
TWITTER_CLIENT_SECRET=
INSTAGRAM_APP_ID=
INSTAGRAM_APP_SECRET=
TIKTOK_CLIENT_KEY=
TIKTOK_CLIENT_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
SLACK_CLIENT_ID=
SLACK_CLIENT_SECRET=
# Failure notifications: set token+chat_id to receive Telegram alerts on scheduled flow failures
FLOWCRAFT_NOTIFY_TELEGRAM_TOKEN=
FLOWCRAFT_NOTIFY_TELEGRAM_CHAT_ID=
ENVEOF
    echo ""
    echo "  *** .env generado en $BACKEND_DIR/.env"
    echo "  *** Edita ese archivo con tus API keys antes de continuar."
    echo "  *** Luego corre: systemctl restart flowcraft"
    echo ""
else
    echo ">>> [7/10] .env ya existe, conservando."
fi

# ── 8. Permisos ───────────────────────────────────────────────────────────────
echo ">>> [8/10] Ajustando permisos..."
chown -R www-data:www-data "$APP_DIR"
chmod 750 "$BACKEND_DIR"
chmod 600 "$BACKEND_DIR/.env" 2>/dev/null || true
chmod -R 755 "$FRONTEND_DIST"

# ── 9. Nginx ──────────────────────────────────────────────────────────────────
echo ">>> [9/10] Configurando Nginx..."

# Temporal HTTP-only para que Certbot valide el dominio
cat > /etc/nginx/sites-available/flowcraft << NGINXEOF
server {
    listen 80;
    server_name $DOMAIN www.$DOMAIN;
    location /.well-known/acme-challenge/ { root /var/www/certbot; }
    location / { return 301 https://\$host\$request_uri; }
}
NGINXEOF
ln -sf /etc/nginx/sites-available/flowcraft /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

# Certificado SSL
certbot --nginx \
    -d "$DOMAIN" \
    -d "www.$DOMAIN" \
    --email "$EMAIL" \
    --agree-tos \
    --non-interactive \
    --redirect \
    2>/dev/null || echo "    Certbot: usando certificado existente o falla manual"

# Config completa con SSL y CSP correcta para el dominio real
sed "s/yourdomain.com/$DOMAIN/g" "$BACKEND_DIR/nginx.conf" \
    > /etc/nginx/sites-available/flowcraft
nginx -t && systemctl reload nginx

# ── 10. Systemd ───────────────────────────────────────────────────────────────
echo ">>> [10/10] Instalando servicio systemd..."
sed "s|/var/www/flowcraft|$APP_DIR|g" "$BACKEND_DIR/flowcraft.service" \
    > /etc/systemd/system/flowcraft.service

systemctl daemon-reload
systemctl enable flowcraft
systemctl restart flowcraft

# Backup diario
cp "$BACKEND_DIR/backup.sh" /usr/local/bin/flowcraft-backup
chmod +x /usr/local/bin/flowcraft-backup
cp "$BACKEND_DIR/flowcraft-backup.service" /etc/systemd/system/
cp "$BACKEND_DIR/flowcraft-backup.timer"   /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now flowcraft-backup.timer

sleep 2

if systemctl is-active --quiet flowcraft; then
    echo "    flowcraft.service activo"
else
    echo "    ERROR: el servicio no arrancó. Logs:"
    journalctl -u flowcraft -n 30 --no-pager
    exit 1
fi

# Firewall
ufw --force enable
ufw allow ssh
ufw allow 'Nginx Full'

# ── Resumen ───────────────────────────────────────────────────────────────────
echo ""
echo "======================================================"
echo "  FlowCraft desplegado"
echo "======================================================"
echo ""
echo "  URL      : https://$DOMAIN"
echo "  Frontend : $FRONTEND_DIST"
echo "  Backend  : $BACKEND_DIR"
echo "  Logs     : journalctl -u flowcraft -f"
echo "  Restart  : systemctl restart flowcraft"
echo "  Redeploy : sudo ./deploy.sh $DOMAIN $EMAIL"
echo ""
echo "  Próximos pasos:"
echo "  1. Editar $BACKEND_DIR/.env con tus API keys"
echo "  2. systemctl restart flowcraft"
echo "  3. Visitar https://$DOMAIN"
echo "======================================================"

#!/usr/bin/env bash
# Emissão inicial dos certificados Let's Encrypt e ativação do HTTPS no nginx.
# Executar no servidor Linux com DNS apontando para este host (portas 80/443 abertas).
#
# Uso:
#   export CERTBOT_EMAIL=admin@amapadev.com.br
#   ./scripts/init-letsencrypt.sh
#
# Teste (staging Let's Encrypt, sem rate limit):
#   export CERTBOT_STAGING=1
#   ./scripts/init-letsencrypt.sh

set -euo pipefail

COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.prod.yml}"
DOMAIN_PRIMARY="${DOMAIN_PRIMARY:-mqs.amapadev.com.br}"
DOMAIN_API="${DOMAIN_API:-mqs-api.amapadev.com.br}"
EMAIL="${CERTBOT_EMAIL:?Defina CERTBOT_EMAIL (ex: admin@amapadev.com.br)}"
STAGING="${CERTBOT_STAGING:-0}"

CONF_DIR="nginx/conf.d"
BOOTSTRAP="${CONF_DIR}/bootstrap-http.conf"
WEB_SSL="${CONF_DIR}/mqs-web.conf.disabled"
API_SSL="${CONF_DIR}/mqs-api.conf.disabled"
WEB_ACTIVE="${CONF_DIR}/mqs-web.conf"
API_ACTIVE="${CONF_DIR}/mqs-api.conf"

staging_arg=""
if [ "$STAGING" = "1" ]; then
  staging_arg="--staging"
  echo ">> Modo staging Let's Encrypt"
fi

echo ">> Subindo stack (bootstrap HTTP apenas)..."
docker compose -f "$COMPOSE_FILE" up -d db api web nginx

echo ">> Aguardando nginx..."
sleep 3

echo ">> Solicitando certificado para ${DOMAIN_PRIMARY} e ${DOMAIN_API}..."
docker compose -f "$COMPOSE_FILE" run --rm --entrypoint certbot certbot certonly \
  --webroot \
  --webroot-path=/var/www/certbot \
  --email "$EMAIL" \
  --agree-tos \
  --no-eff-email \
  $staging_arg \
  -d "$DOMAIN_PRIMARY" \
  -d "$DOMAIN_API"

echo ">> Ativando vhosts HTTPS..."
mv -f "$WEB_SSL" "$WEB_ACTIVE"
mv -f "$API_SSL" "$API_ACTIVE"
mv -f "$BOOTSTRAP" "${BOOTSTRAP}.disabled"

echo ">> Recarregando nginx..."
docker compose -f "$COMPOSE_FILE" exec nginx nginx -s reload

echo ">> Concluído."
echo "   Frontend: https://${DOMAIN_PRIMARY}"
echo "   API:      https://${DOMAIN_API}"
echo ""
echo "Renovação automática: serviço certbot no docker-compose.prod.yml"

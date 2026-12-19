#!/usr/bin/env bash
# Muda o relógio do servidor (POST /demo/clock, só Gestor). Pede a palavra-passe sem a mostrar nem guardar.
#   bash scripts/relogio-servidor.sh 2026-10-15     → relógio simulado nessa data (abre a janela de adesão RN-04)
#   bash scripts/relogio-servidor.sh real           → volta ao tempo real
# Não liga o replay: as adesões contam na campanha real (PRODUCTION).
set -euo pipefail
API="${API_URL:-https://api.13.140.175.150.sslip.io/api/v1}"
EMAIL="${GESTOR_EMAIL:-gestor@nossa.ao}"
ALVO="${1:-2026-10-15}"

read -r -s -p "Palavra-passe do Gestor (${EMAIL}): " PASS; echo
TOKEN=$(curl -sf -X POST "$API/auth/login" -H "Content-Type: application/json" \
  --data "$(E="$EMAIL" P="$PASS" python3 -c 'import json,os; print(json.dumps({"email":os.environ["E"],"password":os.environ["P"]}))')" \
  | python3 -c 'import json,sys; print(json.load(sys.stdin)["accessToken"])') || { echo "Entrada falhou: confirme a palavra-passe."; exit 1; }
unset PASS

if [ "$ALVO" = "real" ]; then BODY='{"mode":"REAL"}'; else BODY="{\"mode\":\"SIMULATED\",\"isoDate\":\"${ALVO}T09:00:00.000Z\"}"; fi
curl -sf -X POST "$API/demo/clock" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" --data "$BODY" >/dev/null
echo "Relógio do servidor agora:"
curl -sf "$API/demo/clock" -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

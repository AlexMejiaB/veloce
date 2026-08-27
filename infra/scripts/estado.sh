#!/usr/bin/env bash
#
# Foto de la pila: qué contenedores viven, qué color enruta nginx y qué URL
# tiene el túnel ahora mismo.
#
#   uso: infra/scripts/estado.sh

source "$(dirname "${BASH_SOURCE[0]}")/comun.sh"

echo "── contenedores ─────────────────────────────────────────"
compose ps --format 'table {{.Name}}\t{{.Status}}\t{{.Ports}}' 2>/dev/null || compose ps

echo
echo "── enrutado ─────────────────────────────────────────────"
echo "  color activo en nginx : $(color_activo)"
for c in azul verde; do
  p="$(puerto_de "$c")"
  s="$(curl -fsS --max-time 2 "http://127.0.0.1:$p/api/salud" 2>/dev/null || echo '—')"
  printf '  %-5s (%s)          : %s\n' "$c" "$p" "$s"
done
echo "  borde  ($PUERTO_BORDE)          : $(curl -fsS --max-time 3 "http://127.0.0.1:$PUERTO_BORDE/api/salud" 2>/dev/null || echo '—')"

echo
echo "── túnel ────────────────────────────────────────────────"
URL="$(url_tunel)"
echo "  ${URL:-sin URL (¿arrancó veloce-tunel?)}"
[ -n "$URL" ] && echo "  http $(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "$URL/api/salud")"

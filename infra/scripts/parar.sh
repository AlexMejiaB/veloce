#!/usr/bin/env bash
#
# Apaga la pila. Sin --todo deja la base en pie, que es lo que suele quererse
# entre sesiones de trabajo.
#
#   uso: infra/scripts/parar.sh [--todo]

source "$(dirname "${BASH_SOURCE[0]}")/comun.sh"

if [ "${1:-}" = "--todo" ]; then
  info "apagando todo, incluida la base (los datos siguen en el volumen)"
  compose down
else
  info "apagando app, nginx y túnel; la base sigue arriba"
  compose stop veloce-azul veloce-verde veloce-nginx veloce-tunel 2>/dev/null || true
fi
ok "listo"

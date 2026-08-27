#!/usr/bin/env bash
#
# Despliegue azul/verde sin cortar el servicio ni cambiar la URL pública.
#
#   1. construye la imagen del color inactivo
#   2. lo levanta y espera a que su /api/salud responda
#   3. conmuta el upstream de nginx y recarga
#   4. apaga el color viejo
#
# Si la salud no llega, el color nuevo se apaga y el viejo sigue sirviendo: un
# despliegue fallido no deja el sitio caído.
#
# Aviso: los dos colores comparten la misma base. Una migración que borre o
# renombre columnas rompe al color viejo mientras conviven — despliega esos
# cambios en dos pasos (añadir, migrar, luego quitar).
#
#   uso: infra/scripts/desplegar.sh [--sin-migrar] [--conservar-viejo]

source "$(dirname "${BASH_SOURCE[0]}")/comun.sh"

MIGRAR=1
CONSERVAR=0
for arg in "$@"; do
  case "$arg" in
    --sin-migrar)      MIGRAR=0 ;;
    --conservar-viejo) CONSERVAR=1 ;;
    *) err "opción desconocida: $arg"; exit 2 ;;
  esac
done

ACTUAL="$(color_activo)"
DESTINO="$(contrario_de "$ACTUAL")"
PUERTO="$(puerto_de "$DESTINO")"

info "activo: $ACTUAL → desplegando en: $DESTINO"

info "construyendo imagen veloce-ai:$DESTINO"
compose build "veloce-$DESTINO"

if [ "$MIGRAR" = 1 ]; then
  info "aplicando migraciones (prisma migrate deploy)"
  ( cd "$RAIZ" && pnpm db:deploy )
fi

info "levantando veloce-$DESTINO"
compose up -d --force-recreate "veloce-$DESTINO"

info "esperando salud en 127.0.0.1:$PUERTO/api/salud"
if ! esperar_salud "$PUERTO" 120; then
  err "veloce-$DESTINO no pasó la sonda de salud; no se conmuta nada"
  compose logs --tail 40 "veloce-$DESTINO" || true
  compose stop "veloce-$DESTINO" || true
  err "sigue sirviendo $ACTUAL"
  exit 1
fi
ok "veloce-$DESTINO responde sano"

info "conmutando nginx hacia $DESTINO"
escribir_activo "$DESTINO"
if ! compose exec -T veloce-nginx nginx -t; then
  err "config de nginx inválida; se revierte el archivo"
  escribir_activo "$ACTUAL"
  compose stop "veloce-$DESTINO" || true
  exit 1
fi
compose exec -T veloce-nginx nginx -s reload

# Comprobación de que el borde ya sirve el color nuevo, no sólo que recargó.
sleep 1
SIRVIENDO="$(curl -fsS --max-time 5 "http://127.0.0.1:$PUERTO_BORDE/api/salud" | grep -oE '"color":"[a-z]+"' | cut -d'"' -f4 || true)"
if [ "$SIRVIENDO" != "$DESTINO" ]; then
  err "el borde sigue sirviendo '$SIRVIENDO'; revirtiendo a $ACTUAL"
  escribir_activo "$ACTUAL"
  compose exec -T veloce-nginx nginx -s reload
  exit 1
fi
ok "el borde sirve $DESTINO"

if [ "$CONSERVAR" = 0 ]; then
  info "apagando veloce-$ACTUAL"
  compose stop "veloce-$ACTUAL"
else
  info "veloce-$ACTUAL queda encendido (--conservar-viejo)"
fi

URL="$(url_tunel)"
ok "desplegado en $DESTINO — ${URL:-túnel sin arrancar}"

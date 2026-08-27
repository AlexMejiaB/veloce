# Infraestructura: azul/verde detrás de un túnel

La URL pública no cambia al desplegar. Cambia sólo si se reinicia el túnel o si
se cae la máquina — que es exactamente el trato de un *quick tunnel* de
Cloudflare.

```
                       ┌──────────────┐
   internet ──HTTPS──▶ │  cloudflared │  (veloce-tunel, sin puertos publicados)
                       └──────┬───────┘
                              │ http://veloce-nginx:80
                       ┌──────▼───────┐
                       │    nginx     │  127.0.0.1:8080
                       └──────┬───────┘
                   upstream activo (uno de los dos)
                    ┌─────────┴─────────┐
              ┌─────▼─────┐       ┌─────▼─────┐
              │veloce-azul│       │veloce-verde│   :3001 / :3002 en localhost
              └─────┬─────┘       └─────┬─────┘
                    └─────────┬─────────┘
                       ┌──────▼────────┐
                       │veloce-postgres│  127.0.0.1:5433
                       └───────────────┘
```

**Por qué la URL sobrevive:** el túnel apunta a nginx, no a la aplicación.
Desplegar levanta el color inactivo y recarga nginx; cloudflared nunca se entera.

## Uso

```bash
infra/scripts/arrancar.sh      # primer arranque de toda la pila
infra/scripts/desplegar.sh     # construye el color inactivo y conmuta
infra/scripts/revertir.sh      # vuelve al color anterior (sin reconstruir)
infra/scripts/estado.sh        # contenedores, color activo y URL del túnel
infra/scripts/parar.sh         # apaga app/nginx/túnel  (--todo incluye la base)
```

Opciones de `desplegar.sh`:

| bandera | efecto |
|---|---|
| `--sin-migrar` | no corre `prisma migrate deploy` antes de conmutar |
| `--conservar-viejo` | deja encendido el color anterior (revertir es instantáneo) |

## Cómo conmuta

1. Construye `veloce-ai:<color-inactivo>` desde el árbol de trabajo.
2. Aplica migraciones contra la base compartida.
3. Levanta el color inactivo y **espera a que `/api/salud` responda 200** — esa
   ruta comprueba también la conexión a Postgres, porque un proceso que arrancó
   pero no alcanza la base no está listo para recibir tráfico.
4. Reescribe `nginx/activo.conf`, valida con `nginx -t` y recarga.
5. Confirma que el borde ya sirve el color nuevo; si no, revierte solo.
6. Apaga el color viejo.

Si la salud no llega, **no se conmuta nada**: se apaga el color nuevo y el
viejo sigue sirviendo. Un despliegue fallido no deja el sitio caído.

Medido en una conmutación real: 60 de 60 peticiones a la URL pública
respondieron 200 mientras cambiaba el color.

## Lo que hay que tener en cuenta

- **Los dos colores comparten la misma base.** Una migración que borre o
  renombre una columna rompe al color viejo mientras conviven. Esos cambios van
  en dos pasos: primero añadir y migrar, y quitar en el despliegue siguiente.
- **La imagen se etiqueta por color** (`veloce-ai:azul`, `veloce-ai:verde`), así
  que el color inactivo conserva la versión anterior. Por eso `revertir.sh` no
  reconstruye nada.
- **Reiniciar `veloce-tunel` sortea una URL nueva.** `restart: unless-stopped`
  lo revive si se cae, pero con otra dirección. Para una URL permanente hace
  falta una cuenta de Cloudflare y un túnel con nombre:

  ```bash
  TUNNEL_TOKEN=... docker compose -f infra/docker-compose.yml \
    --profile fijo up -d veloce-tunel-fijo
  ```

  Ese servicio ya está definido; sólo falta el token.
- **Nada se expone salvo por el túnel.** Postgres, nginx y los dos colores
  publican sus puertos en `127.0.0.1`, no en `0.0.0.0`.
- **El `.env` se comparte** con el `next dev` del host: compose lo lee y sólo
  pisa `DATABASE_URL`, porque dentro de la red la base es `veloce-postgres:5432`
  y no `127.0.0.1:5433`.

## Requisitos

podman rootless con su socket activo, que es contra lo que habla compose:

```bash
systemctl --user enable --now podman.socket
```

Los scripts exportan `DOCKER_HOST` apuntando a ese socket; no hace falta
configurar nada más.

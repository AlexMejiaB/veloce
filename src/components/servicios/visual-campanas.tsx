"use client";

import { useId, useState } from "react";

/**
 * Panel de resultados de campañas, del recuadro 5 del mockup.
 *
 * Es una sola serie, así que no lleva leyenda: el título dice qué se está
 * viendo. Sólo se rotula el último punto — un número sobre cada punto no lo
 * lee nadie. El rojo lo llevan la línea y el marcador; las cifras y los ejes
 * van en tinta de texto, nunca del color de la serie.
 *
 * Las cifras son un ejemplo, y la página lo dice: publicarlas como resultado
 * auditado de un cliente sería una afirmación que no podemos sostener.
 */

const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const VENTAS = [
  412_000, 468_000, 441_000, 523_000, 587_000, 561_000, 649_000, 712_000, 803_000, 918_000,
  1_064_000, 1_247_890,
];

const KPIS = [
  { etiqueta: "Inversión (MXN)", valor: "$143,750", delta: "+28%" },
  { etiqueta: "Ventas generadas (MXN)", valor: "$1,247,890", delta: "+34%" },
  { etiqueta: "ROAS", valor: "8.7x", delta: "+32%" },
];

const SOCIOS = [
  { nombre: "Meta", detalle: "Business Partner" },
  { nombre: "Google", detalle: "Partner" },
  { nombre: "TikTok", detalle: "Marketing Partner" },
];

// Coordenadas en el sistema del viewBox. Se reserva banda inferior para el eje:
// un contenedor que se la come deja los meses cortados.
const ANCHO = 720;
const ALTO = 260;
const MARGEN = { arriba: 16, derecha: 58, abajo: 30, izquierda: 22 };
const TRAMA = {
  ancho: ANCHO - MARGEN.izquierda - MARGEN.derecha,
  alto: ALTO - MARGEN.arriba - MARGEN.abajo,
};

const MAXIMO = 1_300_000;
const x = (i: number) => MARGEN.izquierda + (i / (VENTAS.length - 1)) * TRAMA.ancho;
const y = (v: number) => MARGEN.arriba + (1 - v / MAXIMO) * TRAMA.alto;

const linea = VENTAS.map((v, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
const area = `${linea} L ${x(VENTAS.length - 1).toFixed(1)} ${(MARGEN.arriba + TRAMA.alto).toFixed(1)} L ${x(0).toFixed(1)} ${(MARGEN.arriba + TRAMA.alto).toFixed(1)} Z`;

const REJILLA = [0, 325_000, 650_000, 975_000, 1_300_000];

function miles(v: number): string {
  return v === 0 ? "$0" : `$${(v / 1000).toFixed(0)}K`;
}

export function VisualCampanas() {
  const idDegradado = useId();
  const [activo, setActivo] = useState<number | null>(null);

  function alMover(e: React.MouseEvent<SVGSVGElement>) {
    const caja = e.currentTarget.getBoundingClientRect();
    const proporcion = (e.clientX - caja.left) / caja.width;
    const enTrama = (proporcion * ANCHO - MARGEN.izquierda) / TRAMA.ancho;
    const i = Math.round(enTrama * (VENTAS.length - 1));
    setActivo(i >= 0 && i < VENTAS.length ? i : null);
  }

  return (
    <div className="border border-borde-tenue bg-carbon">
      <ul className="grid grid-cols-1 gap-px bg-borde-tenue sm:grid-cols-3">
        {KPIS.map((k) => (
          <li key={k.etiqueta} className="bg-carbon p-5">
            <p className="text-[0.65rem] font-semibold tracking-[0.1em] text-papel/45 uppercase">
              {k.etiqueta}
            </p>
            <p className="mt-2 text-2xl font-bold text-papel">{k.valor}</p>
            <p className="mt-1 text-[0.7rem] font-semibold text-papel/60">
              <span className="text-marca">▲</span> {k.delta} vs. trimestre anterior
            </p>
          </li>
        ))}
      </ul>

      <div className="border-t border-borde-tenue p-5">
        <p className="text-[0.65rem] font-semibold tracking-[0.1em] text-papel/45 uppercase">
          Ventas generadas por mes
        </p>

        <svg
          viewBox={`0 0 ${ANCHO} ${ALTO}`}
          className="mt-4 w-full touch-none"
          role="img"
          aria-label="Ventas generadas por mes, de enero a diciembre, con tendencia al alza."
          onMouseMove={alMover}
          onMouseLeave={() => setActivo(null)}
        >
          <defs>
            <linearGradient id={idDegradado} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff3131" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#ff3131" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Rejilla de un paso sobre el fondo, sólida y de un pixel. */}
          {REJILLA.map((v) => (
            <g key={v}>
              <line
                x1={MARGEN.izquierda}
                x2={MARGEN.izquierda + TRAMA.ancho}
                y1={y(v)}
                y2={y(v)}
                stroke="#262626"
                strokeWidth="1"
              />
              <text
                x={MARGEN.izquierda + TRAMA.ancho + 8}
                y={y(v) + 4}
                fill="#9a9a9a"
                fontSize="11"
                fontWeight="500"
              >
                {miles(v)}
              </text>
            </g>
          ))}

          <path d={area} fill={`url(#${idDegradado})`} />
          <path
            d={linea}
            fill="none"
            stroke="#ff3131"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Cruz y punto del mes bajo el cursor. */}
          {activo !== null && (
            <g>
              <line
                x1={x(activo)}
                x2={x(activo)}
                y1={MARGEN.arriba}
                y2={MARGEN.arriba + TRAMA.alto}
                stroke="#404040"
                strokeWidth="1"
              />
              <circle cx={x(activo)} cy={y(VENTAS[activo])} r="5" fill="#ff3131" stroke="#101010" strokeWidth="2" />
            </g>
          )}

          {/* Sólo el último punto lleva rótulo fijo. */}
          <circle
            cx={x(VENTAS.length - 1)}
            cy={y(VENTAS[VENTAS.length - 1])}
            r="5"
            fill="#ff3131"
            stroke="#101010"
            strokeWidth="2"
          />

          {MESES.map((m, i) => (
            <text
              key={m}
              x={x(i)}
              y={ALTO - 8}
              fill={activo === i ? "#ffffff" : "#6b6b6b"}
              fontSize="11"
              fontWeight="500"
              textAnchor="middle"
            >
              {m}
            </text>
          ))}
        </svg>

        <p className="mt-3 h-5 text-xs text-papel/60" aria-live="polite">
          {activo !== null
            ? `${MESES[activo]}: $${VENTAS[activo].toLocaleString("es-MX")} MXN`
            : `Diciembre: $${VENTAS[VENTAS.length - 1].toLocaleString("es-MX")} MXN`}
        </p>
      </div>

      <ul className="grid grid-cols-1 gap-px border-t border-borde-tenue bg-borde-tenue sm:grid-cols-3">
        {SOCIOS.map((s) => (
          <li key={s.nombre} className="bg-carbon px-5 py-4 text-center">
            <p className="text-sm font-bold text-papel">{s.nombre}</p>
            <p className="mt-0.5 text-[0.65rem] tracking-[0.1em] text-papel/45 uppercase">
              {s.detalle}
            </p>
          </li>
        ))}
      </ul>

      <p className="border-t border-borde-tenue px-5 py-3 text-[0.7rem] text-papel/40">
        Cifras de ejemplo de una cuenta tipo, no de un cliente en particular.
      </p>
    </div>
  );
}

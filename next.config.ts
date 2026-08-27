import type { NextConfig } from "next";

const enDesarrollo = process.env.NODE_ENV !== "production";

/**
 * Cabeceras de seguridad aplicadas a todas las respuestas.
 *
 * La CSP de producción no lleva 'unsafe-eval' y sólo permite el frame de
 * Calendly, que es el único tercero embebido en la landing.
 *
 * En desarrollo, y sólo ahí, se añade 'unsafe-eval': React en modo desarrollo
 * usa eval() para reconstruir los stacks de error entre servidor y cliente, y
 * sin el permiso la consola se llena de avisos. En producción React nunca lo
 * usa, así que el build sigue saliendo con la política estricta.
 */
const csp = [
  "default-src 'self'",
  // Next inyecta estilos en línea; los scripts se permiten sólo del propio origen.
  "style-src 'self' 'unsafe-inline'",
  `script-src 'self' 'unsafe-inline'${enDesarrollo ? " 'unsafe-eval'" : ""}`,
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-src https://calendly.com https://*.calendly.com",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const cabeceras = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig: NextConfig = {
  // No revelar el framework ni su versión.
  poweredByHeader: false,
  reactStrictMode: true,

  // La imagen de Docker copia .next/standalone: Next empaqueta ahí su propio
  // server.js con sólo las dependencias que el build alcanzó.
  output: "standalone",

  // Sólo en desarrollo: permite servir /_next/* cuando la app se ve por un
  // túnel de Cloudflare en lugar de localhost.
  allowedDevOrigins: ["*.trycloudflare.com"],

  async headers() {
    return [{ source: "/:path*", headers: cabeceras }];
  },
};

export default nextConfig;

import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Sonda de salud del despliegue azul/verde.
 *
 * nginx no conmuta hacia un color hasta que esta ruta responde 200: un proceso
 * que arrancó pero no alcanza Postgres no está listo para recibir tráfico, y
 * conmutar hacia él dejaría el sitio caído hasta el siguiente despliegue.
 */
export async function GET() {
  const color = process.env.COLOR_DESPLIEGUE ?? "desconocido";

  try {
    await db.$queryRaw`SELECT 1`;
    return NextResponse.json({ estado: "ok", color, base: "ok" });
  } catch {
    return NextResponse.json(
      { estado: "degradado", color, base: "sin-conexion" },
      { status: 503 },
    );
  }
}

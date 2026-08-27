"use client";

import { useActionState } from "react";
import { FileText, Trash2, Upload } from "lucide-react";
import {
  borrarDocumento,
  guardarProveedorLlm,
  guardarTextoDocumento,
  subirDocumento,
  type EstadoDocumento,
} from "@/lib/acciones/documentos";

const inicial: EstadoDocumento = {};
const campo = "w-full border border-borde bg-papel px-4 py-2.5 text-sm";

const TIPOS = [
  { id: "BRIEFING", nombre: "Brief del negocio" },
  { id: "BRANDING", nombre: "Manual de marca" },
  { id: "CATALOGO", nombre: "Catálogo o tarifario" },
  { id: "POLITICAS", nombre: "Políticas" },
  { id: "OTRO", nombre: "Otro" },
];

function Aviso({ estado }: { estado: EstadoDocumento }) {
  if (!estado.ok && !estado.error) return null;
  return (
    <p className={`mt-2 text-xs font-semibold ${estado.error ? "text-marca-oscuro" : "text-apagado"}`}>
      {estado.error ?? estado.ok}
    </p>
  );
}

export function SubirDocumento({ tenantId }: { tenantId: string }) {
  const [estado, accion, pendiente] = useActionState(subirDocumento, inicial);

  return (
    <form action={accion} className="border border-borde bg-papel p-6">
      <h2 className="titular text-lg">Subir documento</h2>
      <p className="mt-1 text-xs text-apagado">
        PDF, TXT, Markdown o CSV, hasta 10 MB. Del PDF se extrae el texto automáticamente; lo que
        alimenta al agente es ese texto, no el archivo.
      </p>

      <input type="hidden" name="tenantId" value={tenantId} />
      <div className="mt-5 grid gap-3 sm:grid-cols-2 sm:items-end">
        <div>
          <label htmlFor="tipo" className="block text-xs font-bold tracking-[0.12em] uppercase">
            Tipo
          </label>
          <select id="tipo" name="tipo" defaultValue="BRIEFING" className={`${campo} mt-2`}>
            {TIPOS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nombre}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="archivo" className="block text-xs font-bold tracking-[0.12em] uppercase">
            Archivo
          </label>
          <input
            id="archivo"
            type="file"
            name="archivo"
            required
            accept=".pdf,.txt,.md,.csv,application/pdf,text/plain,text/markdown,text/csv"
            className="mt-2 w-full text-xs file:mr-2 file:border file:border-borde file:bg-papel file:px-3 file:py-2 file:text-xs"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={pendiente}
        className="mt-5 inline-flex items-center gap-2 bg-marca px-6 py-2.5 text-xs font-bold tracking-[0.12em] text-papel uppercase hover:bg-marca-oscuro disabled:opacity-50"
      >
        <Upload className="size-3.5" aria-hidden="true" />
        {pendiente ? "Procesando…" : "Subir"}
      </button>
      <Aviso estado={estado} />
    </form>
  );
}

export function EditarDocumento({
  tenantId,
  documento,
}: {
  tenantId: string;
  documento: {
    id: string;
    tipo: string;
    nombre: string;
    texto: string | null;
    activo: boolean;
    caracteres: number;
  };
}) {
  const [guardado, guardar, guardando] = useActionState(guardarTextoDocumento, inicial);
  const [borrado, borrar] = useActionState(borrarDocumento, inicial);

  return (
    <article className="border border-borde bg-papel p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <FileText className="mt-0.5 size-4 shrink-0 text-marca" aria-hidden="true" />
          <div>
            <p className="text-sm font-bold">{documento.nombre}</p>
            <p className="mt-0.5 text-[0.65rem] tracking-[0.12em] text-apagado uppercase">
              {TIPOS.find((t) => t.id === documento.tipo)?.nombre ?? documento.tipo} ·{" "}
              {documento.caracteres.toLocaleString("es-MX")} caracteres ·{" "}
              {documento.activo ? (
                <span className="font-bold text-marca">alimenta al agente</span>
              ) : (
                "apagado"
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={`/api/documento/${documento.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[0.65rem] font-bold tracking-[0.12em] text-apagado uppercase hover:text-marca"
          >
            Descargar
          </a>
          <form action={borrar}>
            <input type="hidden" name="tenantId" value={tenantId} />
            <input type="hidden" name="documentoId" value={documento.id} />
            <button
              type="submit"
              aria-label="Eliminar documento"
              className="text-apagado hover:text-marca"
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>

      <form action={guardar} className="mt-5">
        <input type="hidden" name="tenantId" value={tenantId} />
        <input type="hidden" name="documentoId" value={documento.id} />

        <label
          htmlFor={`texto-${documento.id}`}
          className="block text-xs font-bold tracking-[0.12em] uppercase"
        >
          Texto que lee el agente
        </label>
        <textarea
          id={`texto-${documento.id}`}
          name="texto"
          rows={8}
          defaultValue={documento.texto ?? ""}
          placeholder="Si el PDF venía escaneado, pega aquí su contenido."
          className={`${campo} mt-2 font-mono text-xs`}
        />
        <p className="mt-1 text-xs text-apagado">
          Recorta lo que no deba influir al agente. Del texto activo sólo entran al prompt los
          primeros 4,000 caracteres de cada documento, para no desplazar a los datos verificados.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="activo"
              defaultChecked={documento.activo}
              className="size-4 accent-[#ff3131]"
            />
            Alimentar al agente con este documento
          </label>
          <button
            type="submit"
            disabled={guardando}
            className="border border-tinta px-5 py-2 text-xs font-bold tracking-[0.12em] uppercase hover:bg-tinta hover:text-papel disabled:opacity-50"
          >
            {guardando ? "Guardando…" : "Guardar"}
          </button>
        </div>
        <Aviso estado={guardado.ok || guardado.error ? guardado : borrado} />
      </form>
    </article>
  );
}

export function Proveedor({
  tenantId,
  baseUrl,
  tieneClave,
}: {
  tenantId: string;
  baseUrl: string | null;
  tieneClave: boolean;
}) {
  const [estado, accion, pendiente] = useActionState(guardarProveedorLlm, inicial);

  return (
    <form action={accion} className="border border-borde bg-papel p-6">
      <h2 className="titular text-lg">Proveedor de IA</h2>
      <p className="mt-1 text-xs text-apagado">
        Déjalo vacío para usar el del sistema. Con proveedor propio, el consumo se cobra a la
        cuenta del cliente, no a la nuestra.
      </p>

      <input type="hidden" name="tenantId" value={tenantId} />

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="llmBaseUrl" className="block text-xs font-bold tracking-[0.12em] uppercase">
            URL del proveedor
          </label>
          <input
            id="llmBaseUrl"
            name="llmBaseUrl"
            defaultValue={baseUrl ?? ""}
            placeholder="https://generativelanguage.googleapis.com/v1beta/openai"
            className={`${campo} mt-2`}
          />
          <p className="mt-1 text-xs text-apagado">
            Cualquier API con forma de OpenAI: Gemini, OpenRouter, vLLM.
          </p>
        </div>

        <div>
          <label htmlFor="llmClave" className="block text-xs font-bold tracking-[0.12em] uppercase">
            Llave
          </label>
          <input
            id="llmClave"
            name="llmClave"
            type="password"
            autoComplete="off"
            placeholder={tieneClave ? "Hay una llave guardada — escribe para reemplazarla" : "sk-…"}
            className={`${campo} mt-2`}
          />
          <p className="mt-1 text-xs text-apagado">
            Se cifra en reposo y nunca se muestra de vuelta. Vacío deja la guardada como está.
          </p>
        </div>

        {tieneClave && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="borrarClave" className="size-4 accent-[#ff3131]" />
            Eliminar el proveedor propio y volver al del sistema
          </label>
        )}
      </div>

      <button
        type="submit"
        disabled={pendiente}
        className="mt-5 border border-tinta px-6 py-2.5 text-xs font-bold tracking-[0.12em] uppercase hover:bg-tinta hover:text-papel disabled:opacity-50"
      >
        {pendiente ? "Guardando…" : "Guardar proveedor"}
      </button>
      <Aviso estado={estado} />
    </form>
  );
}

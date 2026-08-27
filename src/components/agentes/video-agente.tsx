"use client";

import { useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

/**
 * El agente entrando en escena, en el hueco donde antes estaba su foto.
 *
 * El video LLEVA VOZ: el agente se presenta hablando, con subtítulos quemados.
 * Eso hace que el botón de sonido no sea un adorno — sin él sólo se ve gesticular.
 *
 * Arranca mudo porque no hay alternativa: todo navegador bloquea el autoplay
 * con sonido y devolvería una promesa rechazada. El botón lo activa y devuelve
 * el video al principio — quien pide sonido quiere el mensaje entero, no lo que
 * quede de él.
 *
 * No hace bucle a propósito. La secuencia termina con el agente sentado
 * mirando a cámara, y ese plano sostenido es el remate; volver a empezar lo
 * rompería.
 */
export function VideoAgente() {
  const video = useRef<HTMLVideoElement>(null);
  const [conSonido, setConSonido] = useState(false);

  async function alternarSonido() {
    const v = video.current;
    if (!v) return;

    if (conSonido) {
      v.muted = true;
      setConSonido(false);
      return;
    }

    v.muted = false;
    v.currentTime = 0;
    try {
      await v.play();
      setConSonido(true);
    } catch {
      // Si el navegador lo rechaza igualmente, se deja como estaba en vez de
      // enseñar un botón que miente sobre su estado.
      v.muted = true;
      setConSonido(false);
    }
  }

  return (
    <div className="relative">
      <video
        ref={video}
        autoPlay
        muted
        playsInline
        preload="metadata"
        poster="/video/agente-poster.webp"
        aria-label="El agente de Veloce entra, saluda y se presenta"
        className="w-full object-cover"
      >
        <source src="/video/agente.webm" type="video/webm" />
        <source src="/video/agente.mp4" type="video/mp4" />
      </video>

      <button
        type="button"
        onClick={alternarSonido}
        aria-pressed={conSonido}
        className="absolute right-3 bottom-3 inline-flex items-center gap-2 bg-tinta/75 px-3.5 py-2.5 text-[0.65rem] font-bold tracking-[0.12em] text-papel uppercase backdrop-blur transition-colors hover:bg-marca"
      >
        {conSonido ? (
          <>
            <Volume2 className="size-3.5" aria-hidden="true" />
            Sonido
          </>
        ) : (
          <>
            <VolumeX className="size-3.5" aria-hidden="true" />
            Activar sonido
          </>
        )}
      </button>
    </div>
  );
}

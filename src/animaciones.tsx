import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import type { Escena, MovimientoNombre } from "./tipos";

// Fuente gratuita (Montserrat, licencia OFL). Se descarga al renderizar.
const { fontFamily } = loadFont("normal", { weights: ["800"], subsets: ["latin"] });

export const ANIMACIONES_2D = [
  "fade_in", "fade_in_desde_abajo", "slide_izquierda", "slide_derecha",
  "slide_arriba", "zoom_in", "zoom_out", "rebote", "pulso", "typewriter",
] as const;

export const ANIMACIONES_3D = [
  "rotacion_3d_y", "flip_3d_x", "cubo_3d", "profundidad_3d",
  "giro_3d_continuo", "flotante_3d",
] as const;

export const ANIMACIONES = [...ANIMACIONES_2D, ...ANIMACIONES_3D] as const;
export type AnimacionNombre = (typeof ANIMACIONES)[number];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Transformación de la cámara sobre la imagen de escena. p va de 0 a 1 durante la escena.
export function transformarMovimiento(nombre: MovimientoNombre, p: number, frame: number, fps: number): string {
  switch (nombre) {
    case "zoom": return `scale(${1 + 0.15 * p})`;
    case "zoom_out": return `scale(${1.15 - 0.15 * p})`;
    case "paneo_izq": return `translateX(${4 - 8 * p}%) scale(1.1)`;
    case "paneo_der": return `translateX(${-4 + 8 * p}%) scale(1.1)`;
    case "subir": return `translateY(${5 - 10 * p}%) scale(1.1)`;
    case "bajar": return `translateY(${-5 + 10 * p}%) scale(1.1)`;
    case "rotar": return `rotate(${-2 + 4 * p}deg) scale(1.1)`;
    case "temblor": {
      const s = frame / fps;
      return `translate(${Math.sin(s * 9) * 0.6}%, ${Math.cos(s * 11) * 0.5}%) scale(1.08)`;
    }
    case "fijo": return "none";
    default: return "none";
  }
}

export function estiloAnimacion(
  nombre: AnimacionNombre,
  frame: number,
  fps: number,
  duracionFrames: number,
): React.CSSProperties {
  const salida = Math.max(1, Math.round(fps * 0.4));
  const opacidad =
    interpolate(frame, [0, fps * 0.3], [0, 1], clamp) *
    interpolate(frame, [duracionFrames - salida, duracionFrames], [1, 0], clamp);

  const t = spring({ frame, fps, config: { damping: 200 } });
  const seg = frame / fps;

  switch (nombre) {
    case "fade_in":
      return { opacity: opacidad };
    case "fade_in_desde_abajo":
      return { opacity: opacidad, transform: `translateY(${interpolate(t, [0, 1], [90, 0])}px)` };
    case "slide_izquierda":
      return { opacity: opacidad, transform: `translateX(${interpolate(t, [0, 1], [-900, 0])}px)` };
    case "slide_derecha":
      return { opacity: opacidad, transform: `translateX(${interpolate(t, [0, 1], [900, 0])}px)` };
    case "slide_arriba":
      return { opacity: opacidad, transform: `translateY(${interpolate(t, [0, 1], [-400, 0])}px)` };
    case "zoom_in":
      return { opacity: opacidad, transform: `scale(${interpolate(t, [0, 1], [0.3, 1])})` };
    case "zoom_out":
      return { opacity: opacidad, transform: `scale(${interpolate(t, [0, 1], [1.8, 1])})` };
    case "rebote": {
      const r = spring({ frame, fps, config: { damping: 8, stiffness: 160 } });
      return { opacity: opacidad, transform: `scale(${interpolate(r, [0, 1], [0, 1])})` };
    }
    case "pulso": {
      const latido = 1 + 0.05 * Math.sin(seg * Math.PI * 2 * 1.5);
      return { opacity: opacidad, transform: `scale(${(0.9 + 0.1 * t) * latido})` };
    }
    case "typewriter":
      return { opacity: opacidad };
    case "rotacion_3d_y":
      return { opacity: opacidad, transform: `rotateY(${interpolate(t, [0, 1], [90, 0])}deg)`, backfaceVisibility: "hidden" };
    case "flip_3d_x":
      return { opacity: opacidad, transform: `rotateX(${interpolate(t, [0, 1], [90, 0])}deg)`, backfaceVisibility: "hidden" };
    case "cubo_3d":
      return {
        opacity: opacidad,
        transform: `translateY(${interpolate(t, [0, 1], [120, 0])}px) rotateX(${interpolate(t, [0, 1], [-90, 0])}deg)`,
        transformOrigin: "50% 100%",
      };
    case "profundidad_3d":
      return {
        opacity: opacidad,
        transform: `translateZ(${interpolate(t, [0, 1], [-900, 0])}px) rotateX(${interpolate(t, [0, 1], [20, 0])}deg)`,
      };
    case "giro_3d_continuo":
      return { opacity: opacidad, transform: `rotateY(${(seg * 90) % 360}deg)` };
    case "flotante_3d":
      return {
        opacity: opacidad,
        transform: `rotateX(${8 * Math.sin(seg * 1.2)}deg) rotateY(${10 * Math.cos(seg * 0.9)}deg) translateY(${6 * Math.sin(seg * 2)}px)`,
      };
    default:
      return { opacity: opacidad };
  }
}

export const EscenaAnimada: React.FC<{ escena: Escena }> = ({ escena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duracionFrames = Math.max(1, Math.round(escena.duracion * fps));
  const p = Math.min(1, frame / duracionFrames);

  let mostrado = escena.texto;
  if (escena.animacion === "typewriter") {
    const n = Math.floor(interpolate(frame, [0, duracionFrames * 0.6], [0, escena.texto.length], clamp));
    mostrado = escena.texto.slice(0, n);
  }

  const estilo = estiloAnimacion(escena.animacion, frame, fps, duracionFrames);

  return (
    <AbsoluteFill style={{ backgroundColor: escena.color_fondo, overflow: "hidden" }}>
      {escena.imagen ? (
        <>
          <AbsoluteFill>
            <Img
              src={escena.imagen}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: transformarMovimiento(escena.movimiento, p, frame, fps),
              }}
            />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(0,0,0,0.75), rgba(0,0,0,0) 55%)" }} />
        </>
      ) : null}
      <AbsoluteFill style={{ perspective: 1000, justifyContent: "center", alignItems: "center", padding: 80 }}>
        <div
          style={{
            ...estilo,
            transformStyle: "preserve-3d",
            color: escena.color_texto,
            fontSize: escena.cta ? 104 : 84,
            fontWeight: 800,
            fontFamily: `${fontFamily}, "DejaVu Sans", Arial, sans-serif`,
            textAlign: "center",
            lineHeight: 1.15,
            textShadow: "0 4px 20px rgba(0,0,0,0.6)",
            maxWidth: 920,
          }}
        >
          {mostrado}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

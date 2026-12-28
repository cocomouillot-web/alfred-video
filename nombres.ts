import { ANIMACIONES, type AnimacionNombre } from "./animaciones";
import type { Escena, Guion, MovimientoNombre } from "./tipos";

export const ANIMACION_ES: Record<AnimacionNombre, string> = {
  fade_in: "Fundido de aparición",
  fade_in_desde_abajo: "Fundido desde abajo",
  slide_izquierda: "Deslizamiento hacia la izquierda",
  slide_derecha: "Deslizamiento hacia la derecha",
  slide_arriba: "Deslizamiento hacia arriba",
  zoom_in: "Zoom de entrada",
  zoom_out: "Zoom de salida",
  rebote: "Rebote",
  pulso: "Pulso",
  typewriter: "Máquina de escribir",
  rotacion_3d_y: "Rotación 3D",
  flip_3d_x: "Volteo 3D",
  cubo_3d: "Cubo 3D",
  profundidad_3d: "Profundidad 3D",
  giro_3d_continuo: "Giro 3D continuo",
  flotante_3d: "Flotante 3D",
};

export const MOVIMIENTOS: MovimientoNombre[] = ["zoom","zoom_out","paneo_izq","paneo_der","subir","bajar","rotar","temblor","fijo"];

const normalizar = (s: string) =>
  s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// Acepta el nombre técnico o el nombre en español, sin distinguir mayúsculas ni tildes.
export function resolverAnimacion(entrada: string | undefined): AnimacionNombre | null {
  if (!entrada || !entrada.trim()) return "fade_in";
  const n = normalizar(entrada);
  for (const nombre of ANIMACIONES) {
    if (normalizar(nombre) === n || normalizar(ANIMACION_ES[nombre]) === n) return nombre;
  }
  return null;
}

export type ResultadoValidacion = { guion: Guion | null; errores: string[] };

const esColor = (c: string) => /^#[0-9a-fA-F]{6}$/.test(c);

// Valida el guion y encadena las escenas: cada una empieza cuando termina la anterior.
export function validarGuion(entrada: any): ResultadoValidacion {
  const errores: string[] = [];
  if (!entrada || typeof entrada !== "object") {
    return { guion: null, errores: ["El guion no es un objeto válido"] };
  }

  const genero = entrada.voz?.genero ?? "femenino";
  if (genero !== "femenino" && genero !== "masculino") {
    errores.push(`Voz: el género "${genero}" no es válido (usá femenino o masculino)`);
  }

  const colorFondo = String(entrada.color_fondo ?? "#0B1F3A");
  if (!esColor(colorFondo)) errores.push("El color de fondo debe ser #RRGGBB");

  const crudas: any[] = Array.isArray(entrada.escenas) ? entrada.escenas : [];
  if (crudas.length === 0) errores.push("El guion no tiene escenas");

  const escenas: Escena[] = [];
  let cursor = 0;
  crudas.forEach((e, i) => {
    const etiqueta = `Escena ${i + 1}`;
    const texto = String(e?.texto ?? e?.texto_en_pantalla ?? "").trim();
    if (!texto) errores.push(`${etiqueta}: falta el texto en pantalla`);

    const duracion = Number(e?.duracion);
    if (!(duracion > 0)) errores.push(`${etiqueta}: la duración debe ser mayor a 0`);

    const animacion = resolverAnimacion(e?.animacion);
    if (!animacion) errores.push(`${etiqueta}: animación desconocida "${e?.animacion}"`);

    const color = String(e?.color_texto ?? "#FFFFFF");
    if (!esColor(color)) errores.push(`${etiqueta}: el color de texto debe ser #RRGGBB`);

    const fondo = String(e?.color_fondo ?? colorFondo);
    if (!esColor(fondo)) errores.push(`${etiqueta}: el color de fondo debe ser #RRGGBB`);

    const movimiento = String(e?.movimiento ?? "zoom") as MovimientoNombre;
    if (!MOVIMIENTOS.includes(movimiento)) errores.push(`${etiqueta}: movimiento desconocido "${movimiento}"`);

    const dur = duracion > 0 ? duracion : 0;
    escenas.push({
      id: Number(e?.id ?? i + 1),
      inicio: cursor,
      duracion: dur,
      texto,
      voz_en_off: String(e?.voz_en_off ?? "").trim(),
      animacion: animacion ?? "fade_in",
      color_texto: color,
      color_fondo: fondo,
      cta: Boolean(e?.cta),
      imagen: String(e?.imagen ?? ""),
      movimiento: MOVIMIENTOS.includes(movimiento) ? movimiento : "zoom",
    });
    cursor += dur;
  });

  if (errores.length > 0) return { guion: null, errores };

  return {
    guion: {
      titulo: String(entrada.titulo ?? "Sin título"),
      formato: "9:16",
      fps: 30,
      color_fondo: colorFondo,
      voz: { idioma: "es", genero },
      escenas,
    },
    errores: [],
  };
}

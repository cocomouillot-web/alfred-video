import type { AnimacionNombre } from "./animaciones";

export type Escena = {
  id: number;
  inicio: number;        // segundos; el servidor lo calcula encadenando las duraciones
  duracion: number;      // segundos
  texto: string;         // texto en pantalla
  voz_en_off: string;    // texto que se lee en voz alta (puede estar vacío)
  animacion: AnimacionNombre;
  color_texto: string;   // "#RRGGBB"
  color_fondo: string;   // "#RRGGBB" fondo de esta escena
  cta: boolean;          // llamada a la acción: texto más grande
  imagen: string;        // URL de la imagen de la escena (opcional, vacío = sin imagen)
  movimiento: MovimientoNombre;
};

export type MovimientoNombre =
  | "zoom" | "zoom_out" | "paneo_izq" | "paneo_der"
  | "subir" | "bajar" | "rotar" | "temblor" | "fijo";

export type Guion = {
  titulo: string;
  formato: string;
  fps: number;
  color_fondo: string;
  voz: { idioma: "es"; genero: "femenino" | "masculino" };
  escenas: Escena[];
};

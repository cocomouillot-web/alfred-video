import React from "react";
import { Composition } from "remotion";
import { Video, type VideoProps } from "./Video";
import { validarGuion } from "./nombres";
import type { Guion } from "./tipos";
import ejemplo from "../ejemplos/prueba_alfred.json";

const GUION_INICIAL = validarGuion(ejemplo).guion as Guion;

const calcularMetadata = async ({ props }: { props: VideoProps }) => {
  const fin = Math.max(0, ...props.guion.escenas.map((e) => e.inicio + e.duracion));
  return {
    durationInFrames: Math.max(1, Math.ceil(fin * props.guion.fps)),
    fps: props.guion.fps,
    width: 1080,
    height: 1920,
  };
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Video"
    component={Video}
    calculateMetadata={calcularMetadata}
    durationInFrames={300}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{ guion: GUION_INICIAL, audios: {} }}
  />
);

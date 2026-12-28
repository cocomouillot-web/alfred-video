import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { EscenaAnimada } from "./animaciones";
import type { Guion } from "./tipos";

export type VideoProps = {
  guion: Guion;
  audios: Record<number, string>; // id de escena -> nombre de archivo en la carpeta pública
};

export const Video: React.FC<VideoProps> = ({ guion, audios }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: guion.color_fondo }}>
      {guion.escenas.map((e) => (
        <Sequence
          key={`v${e.id}`}
          from={Math.round(e.inicio * fps)}
          durationInFrames={Math.max(1, Math.round(e.duracion * fps))}
        >
          <EscenaAnimada escena={e} />
        </Sequence>
      ))}
      {guion.escenas.map((e) =>
        audios[e.id] ? (
          <Sequence key={`a${e.id}`} from={Math.round(e.inicio * fps)}>
            <Audio src={staticFile(audios[e.id])} />
          </Sequence>
        ) : null,
      )}
    </AbsoluteFill>
  );
};

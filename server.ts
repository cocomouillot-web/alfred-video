import express from "express";
import path from "node:path";
import fs from "node:fs";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { validarGuion, ANIMACION_ES } from "./src/nombres";
import { ANIMACIONES } from "./src/animaciones";
import type { Guion } from "./src/tipos";

type Job = {
  id: string;
  estado: "en_cola" | "generando_voz" | "renderizando" | "listo" | "error";
  progreso: number;
  url?: string;
  advertencias: string[];
  error?: string;
};

const jobs = new Map<string, Job>();
const app = express();
app.use(express.json({ limit: "2mb" }));
app.use(express.static("public"));
app.use("/out", express.static("out"));

app.get("/api/config", (_req, res) => {
  res.json({
    animaciones: ANIMACIONES.map((a) => ({ id: a, nombre: ANIMACION_ES[a] })),
    generos: ["femenino", "masculino"],
  });
});

app.post("/api/validar", (req, res) => {
  const { guion, errores } = validarGuion(req.body);
  res.status(errores.length ? 400 : 200).json({ ok: errores.length === 0, errores, duracion: guion ? guion.escenas.reduce((s, e) => s + e.duracion, 0) : null });
});

app.post("/api/render", (req, res) => {
  const { guion, errores } = validarGuion(req.body);
  if (!guion) return res.status(400).json({ errores });
  const job: Job = { id: randomUUID(), estado: "en_cola", progreso: 0, advertencias: [] };
  jobs.set(job.id, job);
  runJob(job, guion);
  res.json({ id: job.id });
});

app.get("/api/jobs/:id", (req, res) => {
  const job = jobs.get(req.params.id);
  if (!job) return res.status(404).json({ error: "No existe el trabajo" });
  res.json(job);
});

function generarVoces(guion: Guion, dir: string): Promise<{ audios: Record<number, string>; advertencias: string[] }> {
  return new Promise((resolve, reject) => {
    const entrada = path.join(dir, "guion.json");
    fs.writeFileSync(entrada, JSON.stringify(guion));
    const p = spawn("python3", [path.resolve("scripts/voces.py"), entrada, dir]);
    let out = "";
    let err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (code) => {
      if (code !== 0) return reject(new Error(`Falló la generación de voz: ${err.trim()}`));
      const data = JSON.parse(out || "{}") as Record<string, { archivo: string; duracion: number }>;
      const audios: Record<number, string> = {};
      const advertencias: string[] = [];
      for (const e of guion.escenas) {
        const v = data[String(e.id)];
        if (!v) {
          if (e.voz_en_off) advertencias.push(`Escena ${e.id}: no se generó la voz`);
          continue;
        }
        audios[e.id] = v.archivo;
        if (v.duracion > e.duracion + 0.05) {
          advertencias.push(
            `Escena ${e.id}: la voz dura ${v.duracion.toFixed(1)} s y la escena ${e.duracion} s; se pisa con la siguiente`,
          );
        }
      }
      resolve({ audios, advertencias });
    });
  });
}

async function runJob(job: Job, guion: Guion) {
  const dir = path.resolve("jobs", job.id, "public");
  fs.mkdirSync(dir, { recursive: true });
  try {
    job.estado = "generando_voz";
    const voces = await generarVoces(guion, dir);
    job.advertencias = voces.advertencias;

    job.estado = "renderizando";
    const serveUrl = await bundle({
      entryPoint: path.resolve("src/index.ts"),
      publicDir: dir,
    });
    const inputProps = { guion, audios: voces.audios };
    const composition = await selectComposition({ serveUrl, id: "Video", inputProps });

    fs.mkdirSync("out", { recursive: true });
    await renderMedia({
      composition,
      serveUrl,
      codec: "h264",
      outputLocation: path.resolve("out", `${job.id}.mp4`),
      inputProps,
      onProgress: ({ progress }) => {
        job.progreso = Math.round(progress * 100);
      },
    });
    job.progreso = 100;
    job.url = `/out/${job.id}.mp4`;
    job.estado = "listo";
  } catch (err) {
    job.estado = "error";
    job.error = err instanceof Error ? err.message : String(err);
  }
}

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`Editor de video Alfred en http://localhost:${port}`));

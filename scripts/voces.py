# Genera una voz por escena con edge-tts (gratis) y devuelve la duración de cada audio.
# Uso: python3 scripts/voces.py <guion.json> <carpeta_publica>
import asyncio
import json
import os
import subprocess
import sys

import edge_tts

VOCES = {"femenino": "es-AR-ElenaNeural", "masculino": "es-AR-TomasNeural"}


def duracion(ruta: str) -> float:
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", ruta],
        capture_output=True, text=True, check=True,
    )
    return float(r.stdout.strip())


async def main(entrada: str, carpeta: str) -> None:
    with open(entrada, encoding="utf-8") as f:
        guion = json.load(f)
    voz = VOCES.get(guion.get("voz", {}).get("genero", "femenino"), VOCES["femenino"])
    resultado = {}
    for e in guion["escenas"]:
        texto = (e.get("voz_en_off") or "").strip()
        if not texto:
            continue
        nombre = f"escena_{e['id']}.mp3"
        ruta = os.path.join(carpeta, nombre)
        await edge_tts.Communicate(texto, voz).save(ruta)
        resultado[str(e["id"])] = {"archivo": nombre, "duracion": duracion(ruta)}
    print(json.dumps(resultado))


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1], sys.argv[2]))

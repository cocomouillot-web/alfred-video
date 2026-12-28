# Editor de video Alfred

Genera videos verticales (9:16, 1080x1920, 30 fps) a partir de un guion por escenas:
texto animado (2D y 3D), voz en off en español (edge-tts, gratis) y fuente Montserrat.

## Uso local
    npm install
    pip install edge-tts   # y tener ffmpeg instalado
    npm start              # abrir http://localhost:3000

## Despliegue en Railway
Conectar el repositorio de GitHub. Railway usa el Dockerfile automáticamente.
La primera renderización tarda más porque Remotion descarga Chromium.

## Estructura
- `src/animaciones.tsx`: 16 animaciones (10 en 2D y 6 en 3D).
- `src/nombres.ts`: nombres en español y validación del guion.
- `src/Video.tsx` y `src/Root.tsx`: composición de Remotion.
- `scripts/voces.py`: genera la voz de cada escena.
- `server.ts`: API y render en segundo plano.
- `public/index.html`: interfaz.

## Pendiente
- Subtítulos palabra por palabra.
- Música de fondo.

## Cómo se usa
1. Abrí la app. Escribí o pegá el guion (un párrafo = una escena).
2. Tocá "Generar escenas", ajustá texto, voz, duración, animación, imagen y movimiento de cada escena.
3. Tocá "Unir y renderizar". El servidor genera la voz de cada escena, arma el video y lo muestra.
4. "Exportar" descarga el MP4 final.

## Probar la API sin la interfaz
    curl -s -X POST localhost:3000/api/validar -H "Content-Type: application/json" -d @ejemplos/prueba_alfred.json

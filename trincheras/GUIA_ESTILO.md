# Guía de estilo y método (base para videos nuevos)

Formato: vertical 1080x1920, 30 fps, 2D vectorial animado (SVG + Remotion). Nada de 3D ni imágenes generadas.

## Estilo
- Contornos finos en un tono oscuro del mismo color, nunca negro puro. Color base + banda de sombra lateral + línea fina de brillo (`Shape` en `src/kit.tsx`).
- Dos mundos: ESCENA (ilustración documental semirrealista, colores apagados) e INTERIOR / ANÁLISIS (azul casi negro con grilla, `Tactical`, contornos luminosos con `Glow`). Los colores con significado se definen para cada tema.
- Texto: solo una palabra clave o un dato, chico y en mayúsculas (`Label`). Sin subtítulos completos.
- Nada queda quieto: deriva lenta, partículas, parpadeos, líneas que se dibujan solas.
- Transición principal: "portal", zoom a un punto del plano y el siguiente se abre ahí con bordes difusos (`src/Film.tsx`). No abrir el portal sobre una cara.
- Sin sangre explícita ni heridas abiertas.

## Archivos
- `src/kit.tsx`: utilidades, paletas, fondo, lluvia, etiquetas. `src/Soldier.tsx`, `src/Boot.tsx`: personajes y objetos.
- `src/S01..S09.tsx`: planos; cada uno recibe `t` en segundos. `src/plan.ts`: duración de cada plano. `src/Film.tsx`: montaje.
- `npm install`; `./stills.sh COMP:cuadro ...` saca cuadros a `out/`; `./render.sh COMP salida.mp4 CUADROS [escala] [voz.mp3]` hace el render y suma la voz.

## Método (el usuario aprueba cada paso)
1. Guion en español con gancho en los primeros 3 segundos. Verificar datos y marcar los dudosos.
2. Lista de planos de 3 a 6 segundos.
3. Tres cuadros fijos de estilo.
4. Animar los primeros 20 segundos y después el resto.
- La voz la aporta el usuario en audio. Los cortes y los datos en pantalla se ajustan a sus pausas y palabras (ffmpeg silencedetect + faster-whisper).
- Revisar siempre hojas de cuadros, las transiciones y una detección de cuadros negros o congelados antes de entregar.

# Instrucciones para las sesiones que arman videos de mascotas (serie "Felicidades, tienes un…")

> **Tanda 31–38 (diciembre 2026): usa el FORMATO NUEVO** (sección "Formato nuevo" al final de este archivo): pantalla limpia sin `Ranura`, sin `Confeti`, sin `Sello` ni `NombreFlecha`; subtítulo chico, `Rotulo` en las ideas clave ("Ese es su…"), efectos visuales en cada frase y `<id>_efectos.json` con unos 25 sonidos. Referencia: `Armadillo.tsx`, composición `armadilloIlustrado`. Guiones en `entregas/guiones_mascotas_4.md` (las notas entre corchetes dicen qué mostrar). Todo lo demás de este archivo (calidad, recipientes, tío vestido, render HQ, verificación) sigue igual. Registra la composición final con `id="<id>"`, ya en formato nuevo.

Repositorio: este mismo. Rama base: `claude/festive-ptolemy-z514cv`. Trabaja y sube **solo a tu rama propia** (te la indico en el mensaje inicial). No abras pull requests. Escribe en español neutro con "tú".

## Qué hay que hacer

Armar el video de cada animal que te toca y renderizarlo en calidad máxima. El guion de cada animal está en `entregas/guiones_mascotas_3.md` (sección con su número). El audio **ya está limpio y alineado**:

- `motion/voces/<id>.mp3` (voz limpia), `motion/src/data/<id>.json` (tiempos de cada palabra, escenas y efectos de sonido), `motion/guiones/<id>.json`.
- Los `.wav` de `motion/public/<id>/` no están en git: regenéralos así (desde `motion/`):
  ```
  npm ci
  ffmpeg -v error -y -i voces/<id>.mp3 -ac 1 -ar 48000 -c:a pcm_s16le voces/<id>.wav
  python3 herramientas/alinear.py <id>
  git checkout src/data/<id>.json guiones/<id>.json   # el json ya está corregido a mano: no lo cambies
  python3 herramientas/musica.py <id>
  ```
  **No** ejecutes `limpiar_voz.py` (necesita Whisper y ya está hecho).

## Referencias de código (léelas antes de empezar)

- `motion/src/ilustra/Megalodon.tsx`: **la referencia principal**, el último video aprobado. Copia su estructura: `ev` con tiempos de palabras (`T('palabra', n)`), función `tramo(t)` que decide la escena, una `Escena*` por ambiente, cámaras con `orb`/`orbP`/`poseCamara` y `tele(cam, k)`, capa 2D con `Ranura` (íconos a izquierda y derecha), `crearSubtitulo` con palabras en rojo, `NombreFlecha` al decir el nombre, `Sello` final y `Confeti`.
- `motion/src/ilustra/Cacatua.tsx`, `Coati.tsx`, `Titi.tsx`, `Kinkaju.tsx`: otros videos de la serie.
- `motion/src/ilustra/acabado.tsx` (acabado dibujado: `ConAcabado`, `LucesSuaves`, `PostAO`, `Tio2`, `cajaR`, `capsula`, `toro`, texturas), `kit.tsx` (`P`, `G`, `esf`, `cil`, `cuerpoSecciones`, `r`, `ventana`, `lerp`…), `mascotas.tsx` (`ICONOS`, `Ranura`, `Sello`, `Confeti`, `Sprite`, `Halo`, texturas), `Fenec.tsx` (`Sala`, `tele`), `Capibara.tsx` (`Patio`), `selva.tsx`.
- En `Megalodon.tsx` está `TioBuzo`: un ejemplo de cómo vestir al tío según el viaje.
- Registra tu composición en `motion/src/Root.tsx` (igual que las demás: `id="<id>"`).

## Reglas de calidad que el usuario pidió (todas obligatorias)

1. **Nada cortado en la pantalla vertical.** El animal, el tío y el recipiente tienen que entrar completos en cada plano (formato 1080×1920: el ancho visible es angosto; aleja la cámara o pon el objeto en diagonal). Revisa cada plano.
2. **El animal llega en un recipiente adecuado** (jaula, caja de transporte, terrario, tanque con agua…), nunca suelto en la mano del tío.
3. **El tío se viste según el viaje** cuando suma coherencia (abrigo para el frío, ropa de playa, etc.). Escríbelo como variante del tío, igual que `TioBuzo`.
4. **Al decir el nombre del animal**: aparece una flecha corta que apunta al animal y el nombre salta con rebote (`NombreFlecha` en `Megalodon.tsx`), con un **sonido característico** de ese animal en vez de la moneda: agrega una función nueva en `motion/herramientas/musica.py` (mira `abismo` y `crack`), regístrala en `SFX`, y cambia el sfx del primer beat en `guiones/<id>.json` **y** `src/data/<id>.json`; luego vuelve a correr `musica.py <id>`.
5. **Cada frase del guion se ve en pantalla.** Si dice que algo se rompe, se ensucia, se escapa, crece o se cae, se ve pasar, y si conviene, suena (crea el efecto como `crack`).
6. **Coherencia entre escenas:** si algo se rompió o cambió, sigue así en las escenas siguientes.
7. Mismo acabado dibujado que la serie (`ConAcabado`, `tele(cam, 1.9)` en interiores).

## Cómo revisar mientras armas

Desde `motion/`:
```
export REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
npx tsc --noEmit -p . 2>&1 | grep -i <Archivo>
node herramientas/fotogramas.mjs <id> <carpeta> 0.3 1.0 2.5 4.0 ...   # cuadros sueltos en esos segundos
```
Une los cuadros en una hoja (`ffmpeg -i ... -vf "scale=240:-1,tile=8x1"`) y míralos. Revisa **todos** los párrafos, corrige encuadres, poses y orientación del animal (que mire a cámara cuando corresponda).

## Render final (calidad máxima)

En `motion/out/cola4.sh` reemplaza la variable `LISTA` solo por tu animal, con el número que te tocó: `LISTA="<id>:<id>:<NN>_Mascotas_<Nombre>"`. Luego, desde `motion/`:
```
setsid nohup bash out/cola4_loop.sh > /dev/null 2>&1 < /dev/null &
```
Renderiza en trozos de 360 cuadros (`--scale=2 --crf=14`) y al final arma `entregas/videos/<NN>_Mascotas_<Nombre>.mp4` (1080×1920, loudnorm). Progreso en `out/cola4.log`.

**Importante:** el contenedor se apaga si no tienes ninguna tarea propia corriendo en segundo plano, y eso mata el render. Mientras renderiza, mantén siempre una espera en segundo plano (Bash con `run_in_background`, timeout máximo) que salga cuando aparezca `ARMADO`, `FALLO` o `FIN` en `out/cola4.log` o a los ~115 minutos, y vuelve a lanzarla cada vez que termine. Si el contenedor se reinició (el loop no corre): borra `out/<id>_tmp.mp4` y el `.txt` de la parte incompleta y relanza el loop.

## Al terminar cada video

1. Verifica: `ffprobe` (1080×1920, duración igual al audio), `ffmpeg -af ebur128` (≈ −14 a −16 LUFS), y busca tramos negros:
   `ffmpeg -i V.mp4 -vf "fps=5,crop=1080:200:0:200,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-" -f null -` (marca YAVG < 60; si es una escena oscura a propósito, está bien). Si hay un tramo negro por error, re-renderiza ese rango y empálmalo con trim + concat.
2. Haz una hoja de cuadros de todo el video y mírala.
3. `git add -f entregas/videos/<NN>_Mascotas_<Nombre>.mp4`, commit (incluye también el .tsx, Root.tsx, musica.py y los json) y push a **tu** rama. Borra `out/<id>_hq*.mp4`.
4. Si te tocan dos animales, el audio del segundo puede llegar después a la rama base: `git fetch origin claude/festive-ptolemy-z514cv && git merge --no-edit FETCH_HEAD`, y sigue igual.

Termina con un resumen corto: qué video(s) quedaron, dónde están y cualquier cosa que no se pudo hacer.

## Formato nuevo (desde el armadillo, diciembre 2026): pantalla limpia + efectos en cada frase

Referencia: `motion/src/ilustra/Armadillo.tsx`, composición `armadilloIlustrado` (rama `ArmadilloBase` con `ilustrado`).

**Pantalla**
- Sin los círculos de íconos de abajo (`Ranura`), sin confeti y sin sello grande.
- Lienzo 3D con `filter: FILTRO_ILUSTRADO` y `<Papel />` encima (de `serieExtras.tsx`).
- Subtítulo chico de a 2 palabras: `crearSubtituloChico(datos)`.
- Rótulo de la idea clave con `<Rotulo chico="su" grande="escudo" />` (azul con borde blanco; rojo para el remate final).
- `<ConAcabado ilustrado>` en la escena.

**Efectos visuales** (`motion/src/ilustra/efectos.tsx`): toda frase tiene que mostrar algo.
- 3D (dentro de la escena): `Polvo` (pasos, golpes, frenadas), `Aliento` (resoplidos), `Calor` (ondas sobre lámparas o sol).
- 2D (encima): `Impacto` (golpes, cierres, mordidas), `LineasVel` (correr, pasar rápido), `Cota` (medidas reales del animal), `Tinte` (azul frío / naranja calor).
- Revisar con `hoja.sh` que cada efecto caiga sobre el animal y no choque con el subtítulo (y ≈ 1290).

**Efectos de sonido**
- Lista en `motion/guiones/<id>_efectos.json`: `[efecto, palabra, n, desfase, ganancia]` o `[efecto, "@segundos", ...]`.
- `python3 herramientas/efectos.py <id>` → `public/<id>/efectos.wav`; en el video: `<Audio src={staticFile('<id>/efectos.wav')} volume={0.55} />`.
- Efectos disponibles: paso, pasos, carton, olfateo, bufido, lamida, crujido, clank, chispas, viento, castaneo, clic, calido, frenada, temblor, pop, thud, whoosh. Apuntar a unos 25 por video.

**Prueba en baja calidad**: `setsid nohup out/baja.sh <composicion> <nombre> &` → `entregas/borradores/<nombre>.mp4` (por partes, sobrevive reinicios).

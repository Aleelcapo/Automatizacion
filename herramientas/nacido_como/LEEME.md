# "¿Y si hubieras nacido como…?"

Escenas 2D/2.5D dibujadas por código (Canvas) y renderizadas a 1080p, 30 fps.

- `base.js`: utilidades reutilizables (cámara, luz, lluvia, etiquetas, viñeta)
- `batman.js`: escenas y montaje de la prueba
- `sonido.py`: efectos y música sintetizados
- `render.js`: exporta el video, o cuadros sueltos con `--cuadros`

```bash
python3 sonido.py audio.wav && node render.js salida.mp4 audio.wav
```

Requiere Node con Playwright, ffmpeg y Python con numpy. Fuentes Alegreya: licencia OFL (`fuentes/LICENSE`).

## Video vertical sincronizado con la voz (1080x1920)

- `personajes.js`: personajes cabezones paramétricos (pelo, ropa, gesto, accesorios), manos y globos
- `alinear.py`: une el guion con la transcripción por palabra y genera `narracion.js`
- `vertical.js`: escenas, subtítulos y montaje; los tiempos salen de palabras del guion (`P('perla', desde)`)
- `sonido_vertical.py`: voz + música + efectos sincronizados
- `render_tramos.sh`: render en paralelo por tramos

```bash
python3 alinear.py guion.md palabras.json            # palabras.json: [[inicio, fin, "palabra"], ...]
python3 sonido_vertical.py voz48k_mono.wav mezcla.wav
./render_tramos.sh vertical.html /tmp/tramos TOTAL_DE_CUADROS
```

### Hacer otro personaje

Lo común está en `comun.js` (fondos, luz, subtítulos, montaje) y `sonido_base.py` (sintetizadores y mezcla). Cada video agrega lo suyo:

| | Batman | Spider-Man |
|---|---|---|
| Página | `vertical.html` | `spiderman.html` |
| Escenas | `vertical.js` | `spiderman.js` |
| Tiempos | `narracion.js` | `narracion_spiderman.js` |
| Sonido | `sonido_vertical.py` | `sonido_spiderman.py` |

`alinear.py` acepta el guion para ElevenLabs tal cual (quita los `[tonos]`), el archivo de salida, el texto donde cortar y las pausas `palabra:desde:segundos`:

```bash
python3 alinear.py ../../entregas/SpiderMan_guion_completo.txt palabras.json narracion_spiderman.js 'Si nadie supiera' problema:91:1.2 ben:100:1.2 alcanzas:170.5:2.4
```

### Personajes con volumen (`heroe.js`)

Cabezas que giran, cuerpo articulado, rostros que hablan y ciudad en perspectiva. Ejemplo completo con un héroe original: `farol.html`, `farol.js`, `narracion_farol.js` y `sonido_farol.py`.

### Futbolistas (`futbol.js`)

Caras en caricatura, camisetas sin escudos, pelota, estadios y copas genéricas. Video de Messi: `messi.html`, `messi.js`, `narracion_messi.js` y `sonido_messi.py` (usa `sonido_futbol.py`). Láminas de caras: `caras.html`.

Estilo 2D plano: `plano.js` (brazos, piernas y manos nuevos, poses con arrastre). Video de Neymar: `neymar.html`, `neymar.js`, `narracion_neymar.js` y `sonido_neymar.py`. Prueba de movimiento: `prueba_brazos.html`.

Versión mejorada: `neymar_pro.html` y `messi_pro.html` (caras en `caras2d.js`, planos y transiciones en `director.js`, `neymar_dir.js` y `messi_pro.js`). El sonido se genera con `PRO=1`.

`pintura.js` da el acabado pintado (telas, pliegues, césped, tierra, casas, sombras de contacto) y el movimiento con peso. Se carga después de `director.js`.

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

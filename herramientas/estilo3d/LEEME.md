# Estilo 3D pintado
Personajes propios en 3D con acabado de dibujo (sombra en tonos, tinta y borde blanco), estadio con público y rótulos grandes.

- `esculpir.py modelo/`: esculpe cuerpo, cabezas, pelos y ropa (requiere numpy y scikit-image) y los guarda con huesos.
- `motor.js`: pintura, cara dibujada, esqueleto y movimientos (carrera, barrida, patada, festejo, brazos cruzados).
- `estadio.js`: estadio y potrero. `rotulos.js`: títulos, etiquetas, impactos y transiciones. `gente.js`: personajes.
- `messi3d.js`: prueba con los primeros 17 s de Messi. `ficha.js` y `cara.js`: hojas de control.
- Cuadros sueltos: `node render.js --cuadros carpeta messi3d 1.5 3`. Video: `DESDE=0 HASTA=147 node render.js p0.mp4 messi3d`.
- Sonido: `python3 sonido_messi3d.py voz48.wav salida.wav`.

Son caricaturas: sin escudos, marcas ni imitación de voz. three.js (MIT) y la letra Poppins (OFL) van en `lib/`.

## Foto en Blender
`blender_foto.js` arma la pose, `node blender_saca.js carpeta` saca mallas y color, `blender_prepara.py carpeta` hace las hebras de pelo, `blender_escena.py carpeta render.png porcentaje muestras` renderiza con Cycles (`pip install bpy`, Python 3.13) y `blender_junta.py carpeta render.png salida.jpg` suma el estadio. La cámara está escrita en `blender_foto.js` y en `blender_escena.py`: tienen que coincidir. El color se proyecta desde la cámara, así que por ahora sirve para fotos, no para mover la cámara.

## Música de los videos de futbolistas
El usuario quiere **su canción** ("Feet Don't Fail Me Now", de Joy Crookes) en todos los videos, no la música propia. El archivo lo manda él y no se guarda en el repositorio. Entregar siempre también la versión sin música y recordar el riesgo de derechos. Estribillo en 34,81 s, parte tranquila de 143,1 a 160,1 s y vuelta fuerte en 160,13 s: en Dybala la canción empieza en 29,79 s. Mezcla: `mezclar_cancion.sh`.

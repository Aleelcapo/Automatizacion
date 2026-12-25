# Piloto sin motores
Voz del narrador: `audio/voz/piloto_narrador.mp3`. Voces de personajes provisorias (Piper): `audio/voces.py`. Mezcla, efectos y música: `audio/mezcla.py` (genera `piloto_tiempos.json` para sincronizar).
Los diálogos son inventados; el caso que inspira el video es Air Transat 236 (2001).

## Cámara (referencia: video 3D del usuario; solo cámara, no estilo)
- Pocos cortes y cámara siempre en movimiento: usar `Layer`/`Cam` de `src/kit.tsx` (capas con profundidad).
- Subir o bajar siguiendo la acción; plano cenital mirando al vacío con leve giro.
- Empuje lento a la cara cuando alguien habla; de la cara a plano general sin corte.
- Cierre con alejamiento grande.
- Más adelante: decisiones A/B en pantalla. Por ahora la historia va sin decisiones.

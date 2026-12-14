# Serie: "Sobrevive en Project Zomboid paso a paso"

Vídeos **propios**, con **tu gameplay** grabado por ti. Cada vídeo explica **una sola cosa**,
paso a paso, en formato vertical 9:16 (Shorts / TikTok / Reels) de 45 a 75 s, con voz narrada y
subtítulos. Se montan con las mismas herramientas que los vídeos del ajolote (`herramientas/render.py`).

> Importante: no usamos clips de otros creadores (como el del streamer de la captura).
> Solo tu partida, tu voz o la voz generada, y tus textos.

## Por qué "una parte específica"
Los directos de 7 horas funcionan para quien ya sigue al streamer. Para crecer desde cero, rinden
mejor los vídeos cortos que resuelven **una duda concreta** que la gente busca:
"¿qué hago el primer día?", "¿cómo barricado una casa?", "¿cómo guardo agua?".

## Temporada 1: "Tu primera semana"
| # | Título del vídeo | Qué enseña | Qué grabar |
|---|------------------|------------|------------|
| 1 | Los primeros 10 minutos | Qué hacer nada más aparecer en la casa | Inicio de partida nueva, saqueo de la casa inicial |
| 2 | Saquea una cocina como un profesional | Qué coger, qué dejar, el peso | Abrir armarios/nevera, transferir al inventario |
| 3 | Agua antes de que la corten | Llenar botellas, ollas, bañera | Rellenar recipientes en un fregadero |
| 4 | No hagas ruido | Cómo atraes zombis (correr, ventanas, alarmas) | Zombis reaccionando a ruido, agacharse |
| 5 | Tu primera base | Elegir casa, cerrar cortinas, barricadas | Barricar ventanas con tablas |
| 6 | Pelea sin morir | Empujar, retroceder, no rodearte | Combate cuerpo a cuerpo contra 1–3 zombis |
| 7 | Comida que no se pudre | Latas, abrelatas, cocinar | Inventario de comida, cocinar algo |
| 8 | Heridas: rasguño vs mordisco | Vendajes, desinfectar | Panel de salud, vendarse |
| 9 | Coche: tu mejor amigo | Llaves, gasolina, ruido | Encontrar llaves, arrancar coche |
| 10 | Lo que aprendí en mi primera semana | Resumen de la serie | Mejores momentos de los 9 anteriores |

Después, un **vídeo resumen de 2 minutos** uniendo los mejores pasos (como el del ajolote).

## Formato de cada vídeo
1. **Gancho (0–3 s):** el error o el peligro. "Si haces esto el primer día, mueres."
2. **Pasos numerados (3–55 s):** de 3 a 5 pasos, cada uno con su clip y un texto grande en pantalla ("PASO 1").
3. **Cierre (55–65 s):** el consejo clave + "En el siguiente: ...".

## Cómo grabar (para que la edición sea fácil)
- Graba con **OBS** a 1080p 30 o 60 fps, **sin facecam y sin música** (se añaden después si quieres).
- Sube la **escala de la interfaz** del juego y acerca el **zoom**: en vertical todo se ve más pequeño.
- Haz cada acción **despacio y 2 veces**: así hay material de sobra para elegir.
- Juega como **el personaje en el centro**: el recorte vertical sigue el centro de la pantalla.
- Apunta el **minuto** en que haces cada paso (o di "paso uno" en voz alta y lo detecto con la transcripción).
- Un archivo por episodio: `src/ep01.mp4`, `src/ep02.mp4`...

## Cómo se monta
1. Pones tu grabación en `zombie/src/ep01.mp4`.
2. Yo detecto los cortes y momentos (`herramientas/cuts.py`, `transcribe.py`).
3. Relleno el EDL (`zombie/edl/ep01.json`) con el guion y el minuto de cada clip.
4. `render.py` genera el MP4 vertical con voz, subtítulos `.srt` y el guion `.txt` en `zombie/entregas/`.

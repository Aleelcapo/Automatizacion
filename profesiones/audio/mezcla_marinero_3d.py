"""Sonido del marinero en 3D: la mezcla de la muestra más los vuelos de cámara."""
import pathlib
src = (pathlib.Path(__file__).parent / "mezcla_marinero_vida.py").read_text(); i = src.rindex("P.cierra()")
exec(src[:i]); P.nombre = "marinero_3d"
put(fx, whoosh(.45), 5.92, .42); put(fx, whoosh(.6, False), 10.92, .45); put(fx, rompe(1.), 12.5, .3, -.3); put(fx, whoosh(.8), 15.8, .3, .3)
P.cierra()

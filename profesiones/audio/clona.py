"""Genera frases con las voces de la serie (Qwen3-TTS, Apache 2.0). uso: clona.py <modelo Base> <carpeta salida> <letra> <tomas> clave=frase ..."""
import sys, time, subprocess, pathlib, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(2)
REF = {"A": "¡No puedo parar, estoy subiendo muy rápido! Espera... ya pasó. Estoy bien. Creo que no fue nada.", "B": "¡Vienes muy rápido, frena ahora! Escúchame bien: respira, no te detengas. Ya vamos por ti.",
       "C": "¡Se quedó pegado, hay que sacarlo de ahí! ¡Rápido, por favor! Aquí está, lo tengo.", "N": "Lo primero, no contengas la respiración. Al subir, el aire de tus pulmones se expande. Si lo retienes, pueden romperse. Incluso subiendo un solo metro.",
       "D": "¿Por qué no se oye nada? Hace un momento todo estaba bien. Dime que vamos a llegar."}
mod, out, L, n = sys.argv[1], pathlib.Path(sys.argv[2]), sys.argv[3], int(sys.argv[4]); fr = [a.split("=", 1) for a in sys.argv[5:]]
wav = f"{out}/ref_{L}.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(pathlib.Path(__file__).parent / f"voz/muestras/{L}.mp3"), "-ac", "1", "-ar", "24000", wav], check=True)
m = Qwen3TTSModel.from_pretrained(mod, device_map="cpu", dtype=torch.bfloat16); p = m.create_voice_clone_prompt(ref_audio=wav, ref_text=REF[L])
for i in range(n):
    torch.manual_seed(100 + i); t = time.time(); ws, sr = m.generate_voice_clone(text=[f for _, f in fr], language=["Spanish"] * len(fr), voice_clone_prompt=p, max_new_tokens=170)
    for (k, _), w in zip(fr, ws): sf.write(out / f"{L}_{k}_{i}.wav", w, sr)
    print(L, i, "%.0f s" % (time.time() - t), flush=True)

import json, sys, subprocess, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('small', device='cpu', compute_type='int8')
segs, info = m.transcribe(np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32)/32768, language='es', word_timestamps=True, initial_prompt=open('guion.txt').read())
w = [dict(w=x.word.strip(), s=round(x.start,3), e=round(x.end,3)) for s in segs for x in s.words]
json.dump(w, open('palabras.json','w'), ensure_ascii=False, indent=0)
print(' '.join(x['w'] for x in w)); print(w[-1])

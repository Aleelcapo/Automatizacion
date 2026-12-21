import json, os, asyncio, subprocess, numpy as np, edge_tts, wave
V, R, SR, GAP = 'es-MX-JorgeNeural', '+22%', 48000, 0.16
beats = json.load(open('guion60.json'))
async def tts(text, mp3):
    c = edge_tts.Communicate(text, V, rate=R, proxy=os.environ.get('HTTPS_PROXY'), boundary='WordBoundary')
    w = []
    with open(mp3, 'wb') as f:
        async for ch in c.stream():
            if ch['type'] == 'audio': f.write(ch['data'])
            elif ch['type'] == 'WordBoundary': w.append([ch['offset']/1e7, (ch['offset']+ch['duration'])/1e7, ch['text']])
    return w
out, t0, allw = [], 0.4, []
out.append(np.zeros(int(SR*t0), np.float32))
for b in beats:
    mp3 = f"voz/{b['id']}.mp3"
    for i in range(5):
        try: w = asyncio.run(tts(b['t'], mp3)); break
        except Exception as e: print('retry', e)
    raw = subprocess.run(['ffmpeg','-v','error','-i',mp3,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    a = np.frombuffer(raw, np.float32)
    # trim trailing silence
    nz = np.where(np.abs(a) > 0.01)[0]; a = a[:nz[-1]+int(.05*SR)]
    b['s'] = round(t0, 3); b['e'] = round(t0 + len(a)/SR, 3)
    b['w'] = [[round(t0+s,3), round(t0+e,3), x] for s,e,x in w]
    out += [a, np.zeros(int(SR*GAP), np.float32)]
    t0 += len(a)/SR + GAP
out.append(np.zeros(int(SR*0.8), np.float32))
a = np.concatenate(out); a = a/np.abs(a).max()*0.89
with wave.open('voz/voz.wav','wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((a*32767).astype(np.int16).tobytes())
json.dump(dict(dur=round(len(a)/SR,3), beats=beats), open('timing.json','w'), ensure_ascii=False, indent=1)
print('dur', len(a)/SR)

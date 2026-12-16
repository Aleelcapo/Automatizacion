"""Genera voz.mp3 + palabras.json (tiempos por palabra) con edge-tts. Uso: python3 tts.py guion.txt VOZ RATE"""
import certifi, ssl, sys, os, json, asyncio
certifi.where = lambda: os.environ.get('SSL_CERT_FILE', '/root/.ccr/ca-bundle.crt')
import edge_tts
txt = open(sys.argv[1]).read().strip()
voz = sys.argv[2] if len(sys.argv) > 2 else 'es-MX-JorgeNeural'
rate = sys.argv[3] if len(sys.argv) > 3 else '+0%'
async def main():
    c = edge_tts.Communicate(txt, voz, rate=rate, boundary='WordBoundary', proxy=os.environ.get('HTTPS_PROXY'))
    ws = []
    with open('voz.mp3', 'wb') as f:
        async for ch in c.stream():
            if ch['type'] == 'audio': f.write(ch['data'])
            elif ch['type'] == 'WordBoundary':
                ws.append({'t': ch['text'], 's': ch['offset'] / 1e7, 'e': (ch['offset'] + ch['duration']) / 1e7})
    json.dump(ws, open('palabras.json', 'w'), ensure_ascii=False, indent=0)
    print(len(ws), 'palabras, fin', ws[-1]['e'])
asyncio.run(main())

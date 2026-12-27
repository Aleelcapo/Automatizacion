"""Alinea el guion (.md) con las palabras de la transcripción y genera narracion.js.
Uso: python3 alinear.py guion palabras.json [salida.js] [texto donde cortar] [palabra:desde:silencio ...]
El guion puede ser .md (líneas "> ") o .txt para ElevenLabs (se quitan los [tonos])."""
import sys,re,json,difflib,unicodedata
nz=lambda s:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
arg=sys.argv[3:];SAL=arg[0] if arg else 'narracion.js';CORTE=arg[1] if len(arg)>1 else 'Si hubieras sido tú';PAUSAS=arg[2:] or ['casa:81:3.8','luz:235:1.3']
texto=open(sys.argv[1]).read()
g=re.sub(r'\[[^\]]*\]',' ',texto) if sys.argv[1].endswith('.txt') else ' '.join(l[2:].strip() for l in texto.splitlines(True) if l.startswith('> ') and l.strip()!='> …')
g=g.split(CORTE)[0]
G=[w for w in g.split() if nz(w)];W=[w for w in json.load(open(sys.argv[2])) if nz(w[2])]
T=[None]*len(G)
for op,a,b,c,d in difflib.SequenceMatcher(None,[nz(x) for x in G],[nz(x[2]) for x in W],autojunk=False).get_opcodes():
    if op=='equal':
        for i in range(b-a):T[a+i]=W[c+i][:2]
    elif op=='replace':
        s,e=W[c][0],W[d-1][1]
        for i in range(b-a):T[a+i]=[s+(e-s)*i/(b-a),s+(e-s)*(i+1)/(b-a)]
for i in range(len(T)):
    if T[i] is None:p=T[i-1][1] if i else 0;T[i]=[p,p+.12]
words=[[round(a,2),round(b,2),w] for (a,b),w in zip(T,G)]
# silencios añadidos: [segundo de la narración original, duración]
fin=lambda w,desde:next(x for x in words if x[0]>=desde and nz(x[2])==w)[1]
INS=[[round(fin(w,float(d))+.13,2),float(s)] for w,d,s in (q.split(':') for q in PAUSAS)]
open(SAL,'w').write('var PAL='+json.dumps(words,ensure_ascii=False)+';\nvar INS='+json.dumps(INS)+';\nvar INI=0.5;\n')
print(len(G),'palabras de guion,',len(W),'transcritas',INS)

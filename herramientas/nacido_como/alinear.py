"""Alinea el guion (.md) con las palabras de la transcripción y genera narracion.js.
Uso: python3 alinear.py guion.md palabras.json"""
import sys,re,json,difflib,unicodedata
nz=lambda s:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
g=' '.join(l[2:].strip() for l in open(sys.argv[1]) if l.startswith('> ') and l.strip()!='> …').split('Si hubieras sido tú')[0]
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
INS=[[round(fin('casa',81)+.12,2),3.8],[round(fin('luz',235)+.15,2),1.3]]
open('narracion.js','w').write('var PAL='+json.dumps(words,ensure_ascii=False)+';\nvar INS='+json.dumps(INS)+';\nvar INI=0.5;\n')
print(len(G),len(W),INS,[w for w in words if 80<w[0]<84 or w[0]>271])

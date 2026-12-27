#!/bin/bash
# Hoja de control: un cuadro en el medio (o al 70%) de cada plano. uso: ./ver.sh Andes out/c.png [seg...]
set -e; C=$1; O=$2; shift 2
npx tsc --noEmit -p . | head -20; timeout 90 npx remotion bundle src/index.ts --out-dir=out/bundle_v --log=error 2>&1 | head -5
T="$@"; [ -n "$T" ] || T=$(python3 - "$C" <<'P'
import re,sys
s=open(f'src/{sys.argv[1]}.tsx').read(); c=[float(x) for x in re.search(r'_CUTS = \[([^\]]+)\]',s)[1].split(',')]
o=[]
for a,b in zip(c,c[1:]): o+=[a+(b-a)*.68] if b-a<3.2 else [a+(b-a)*.35,a+(b-a)*.82]
print(*[round(x,2) for x in o])
P
)
rm -f $O; echo $T; timeout 150 bash /tmp/claude-0/s/956125020928/scratchpad/sheet2.sh $C $O 9 $T 2>&1 | cut -c1-300

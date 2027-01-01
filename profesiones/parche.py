# ayuda para parchar archivos: cada reemplazo tiene que aparecer exactamente una vez; recién escribe si todo dio bien
def rp(*l):
    def f(t):
        for a,b in l:
            assert t.count(a)==1,(t.count(a),a[:110]); t=t.replace(a,b)
        return t
    return f
def ed(p,*l):
    s=rp(*l)(open(p).read()); open(p,'w').write(s)
def plano(p,ini,*l):
    s=open(p).read(); a=s.index("{ini: %s,"%ini); b=s.find("\n  {ini:",a+5); b=s.index("\n];",a) if b<0 else b
    n=s[:a]+rp(*l)(s[a:b])+s[b:]; open(p,'w').write(n)

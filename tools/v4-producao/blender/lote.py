import sys,os
# uso: lote.py -- script W H SAMP pasta N [inicio fim]
a=sys.argv[sys.argv.index('--')+1:]
script,W,H,S,pasta,N=a[0],a[1],a[2],a[3],a[4],int(a[5])
i0=int(a[6]) if len(a)>6 else 0;i1=int(a[7]) if len(a)>7 else N
src=open(script).read()
os.makedirs(pasta,exist_ok=True)
for i in range(i0,i1):
    out=f'{pasta}/f{i:03d}.png'
    if os.path.exists(out):continue
    sys.argv=['x','--',W,H,S,out,str(i/N)]
    exec(compile(src,script,'exec'),{'__name__':'__main__'})

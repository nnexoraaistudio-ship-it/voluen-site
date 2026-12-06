"""Geometria única das transições onduladas do site (usada pela home e pelas páginas internas)."""
import math

# Transições entre capítulos: UMA geometria compartilhada. A borda da superfície e as três linhas
# são gerados pela mesma função periódica (período 1440), então nunca se separam nem saem de sincronia.
VB_H = 120
def _y(x, base, esc, off):
    th = 2*math.pi*x/1440
    v = .62*math.sin(th+.4) + .28*math.sin(2*th+1.9) + .10*math.sin(3*th+.7)
    return base + off - esc*26*v
def _curva(base, esc, off, x0=0, x1=2880, passo=24):
    pts = [(x, _y(x, base, esc, off)) for x in range(x0, x1+1, passo)]
    d = f"M{pts[0][0]} {pts[0][1]:.1f}"
    for i in range(1, len(pts)):  # suavização: curvas cúbicas por Catmull-Rom
        p0 = pts[max(i-2, 0)]; p1 = pts[i-1]; p2 = pts[i]; p3 = pts[min(i+1, len(pts)-1)]
        c1 = (p1[0]+(p2[0]-p0[0])/6, p1[1]+(p2[1]-p0[1])/6); c2 = (p2[0]-(p3[0]-p1[0])/6, p2[1]-(p3[1]-p1[1])/6)
        d += f"C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]} {p2[1]:.1f}"
    return d
_borda = _curva(62, 1, 0)
DEFS_ONDA = ('<svg class="vsm-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>'
  f'<path id="vsm-w-b" d="{_borda}"/>'
  f'<path id="vsm-w-f" d="{_borda}V{VB_H}H0Z"/>'
  f'<path id="vsm-w-l2" d="{_curva(62, .78, 11)}"/>'
  f'<path id="vsm-w-l3" d="{_curva(62, 1.18, 24)}"/>'
  '</defs></svg>')
def divisor():
    return ('<div class="vsm-ond" aria-hidden="true"><svg viewBox="0 0 2880 120" preserveAspectRatio="none" focusable="false">'
            '<use href="#vsm-w-f" class="f"/><use href="#vsm-w-l3" class="l3"/><use href="#vsm-w-l2" class="l2"/><use href="#vsm-w-b" class="l"/></svg></div>')


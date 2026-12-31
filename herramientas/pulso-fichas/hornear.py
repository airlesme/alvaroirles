"""Hornea las fichas de Pulso en todos los estilos y las deja en public/apps/pulso/fichas/.

    pip install playwright pillow && playwright install chromium
    python hornear.py            # todo (unos diez minutos)
    python hornear.py codice     # solo un estilo

Al terminar cada estilo escribe <estilo>/<ficha>.webp, <estilo>/d.webp (dorso) y
<estilo>/mini.webp. Con todos hechos, `python hornear.py --juntar` rehace
siluetas.json y muestras.webp.
"""
import base64, json, os, sys
from playwright.sync_api import sync_playwright
AQUI = os.path.dirname(os.path.abspath(__file__)); APPS = os.path.join(AQUI, '../../public/apps')
JUEGO, TRES, SALE, TMP = APPS + '/pulso', APPS + '/comun/three-0.180.0', APPS + '/pulso/fichas', os.path.join(AQUI, '.tmp')
ESTILOS = ['claustro', 'orfebre', 'fundicion', 'codice', 'esencia']
TIPOS = {'js': 'text/javascript', 'html': 'text/html', 'webp': 'image/webp'}

def ruta(r):
    q = r.request.url.split('horno.test/')[1].split('?')[0]
    f = f'{JUEGO}/{q[6:]}' if q.startswith('juego/') else f'{TRES}/{q[6:]}' if q.startswith('three/') else f'{AQUI}/{q}'
    return r.fulfill(path=f, content_type=TIPOS.get(f.split('.')[-1], 'text/plain')) if os.path.exists(f) else r.fulfill(status=404)

def guarda(f, u): open(f, 'wb').write(base64.b64decode(u.split(',')[1]))

def hornea(estilos, extra=None):
    os.makedirs(TMP, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(); c = b.new_context()
        if extra: c.route('**/*', extra)
        c.route('http://horno.test/**', ruta); g = c.new_page(); g.on('pageerror', lambda e: print('ERROR', e))
        g.goto('http://horno.test/horno.html'); g.wait_for_function('window.listo', timeout=180000)
        for e in estilos:
            os.makedirs(f'{SALE}/{e}', exist_ok=True); sil = None
            for k in [*range(32), None]:
                r = g.evaluate('([e,c])=>pieza(e,c)', [e, k]); sil = r['sil']; guarda(f"{SALE}/{e}/{'d' if k is None else k}.webp", r['hoja'])
            guarda(f'{SALE}/{e}/mini.webp', g.evaluate('minis()')); guarda(f'{TMP}/{e}.png', g.evaluate('muestra()')); json.dump(sil, open(f'{TMP}/{e}.json', 'w')); print(e, 'listo', flush=True)
        b.close()

def junta():
    from PIL import Image
    json.dump({e: json.load(open(f'{TMP}/{e}.json')) for e in ESTILOS}, open(f'{SALE}/siluetas.json', 'w'), separators=(',', ':'))
    m = Image.new('RGBA', (192 * 5, 384))
    for i, e in enumerate(ESTILOS):
        a = Image.open(f'{TMP}/{e}.png').convert('RGBA'); m.paste(a.crop((0, 0, 192, 192)), (i * 192, 0)); m.paste(a.crop((192, 0, 384, 192)), (i * 192, 192))
    m.save(f'{SALE}/muestras.webp', quality=86)

if __name__ == '__main__':
    if '--juntar' not in sys.argv: hornea(sys.argv[1:] or ESTILOS)
    if len(sys.argv) == 1 or '--juntar' in sys.argv: junta()

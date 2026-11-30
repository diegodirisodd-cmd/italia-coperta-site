"""PNG 16 bit -> AVIF (principale) + WebP (riserva) per il sito, senza banding sul gradiente.

- Il render esce a 16 bit; qui si passa a 8 bit con dithering triangolare (+-1 LSB) piu' una grana di
  luminanza leggerissima: cosi' il gradiente nero->blu non si spezza in fasce.
- AVIF: la codifica AV1 tende a "pulire" il rumore e a far tornare le fasce; per questo usiamo la sintesi
  della grana di AV1 (il codificatore misura la grana e il browser la ricrea in decodifica, a costo quasi nullo).
- La qualita' e' scelta per stare nel budget complessivo della serie (prima una stima su 15 fotogrammi,
  poi la codifica completa, poi una correzione se si sfora).
- Scrive anche poster, immagini statiche (riduci movimento), manifest.json e anteprima.html.
"""
import io
import json
import time

import bpy
import numpy as np

from .config import LAVORO, SERIES, TOTAL_FRAMES, USCITA

# byte complessivi per serie: (obiettivo AVIF, massimo WebP)
BUDGET = {"desktop": (4_200_000, 5_700_000), "mobile": (2_500_000, 3_000_000)}
POSTER_MAX = {"desktop": 60_000, "mobile": 32_000}
STATICI = (54, 80, 116)  # uno per didascalia: "Il telo che copre l'Italia", "Dal 1950", "Cuciti a mano"
GRANA_LSB = 1.0       # ampiezza (livelli 0-255) della grana morbida, solo nelle zone scure
GRANA_SIGMA = 1.0     # px: abbastanza grossa da sopravvivere alla codifica AV1 (il rumore pixel per pixel no)
GRANA_AV1 = "6"


def leggi16(path):
    """Valori display (0..1, gia' con AgX) del PNG a 16 bit, come float32 HxWx3 (riga 0 in alto)."""
    img = bpy.data.images.load(str(path), check_existing=False)
    img.colorspace_settings.name = "Non-Color"
    w, h = img.size
    a = np.empty(w * h * 4, np.float32)
    img.pixels.foreach_get(a)
    bpy.data.images.remove(img)
    return a.reshape(h, w, 4)[::-1, :, :3]


def a8bit(f, seme):
    """16 -> 8 bit: dithering triangolare +-1 LSB + grana di luminanza morbida pesata sulle zone scure.

    Misurato su un fotogramma vero (desktop 1): il solo dithering pixel per pixel viene cancellato dall'AV1
    a qualita' 60 e le fasce tornano; la grana morbida (sigma 1 px, 1 livello) le spezza con +20% di peso.
    Nelle zone chiare il disegno del camion basta a coprire le fasce, quindi li' niente grana.
    """
    from PIL import Image, ImageFilter
    rng = np.random.default_rng(seme)
    v = f * 255.0
    tpdf = rng.random(v.shape, np.float32) - rng.random(v.shape, np.float32)
    n = rng.normal(0, 1, v.shape[:2]).astype(np.float32)
    im = Image.fromarray(np.clip(n * 40 + 128, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(GRANA_SIGMA))
    g = np.asarray(im).astype(np.float32) - 128
    g *= GRANA_LSB / (g.std() + 1e-6)
    lum = f @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    peso = np.clip((0.45 - lum) / 0.25, 0, 1)
    return np.clip(np.round(v + tpdf + (g * peso)[..., None]), 0, 255).astype(np.uint8)


def _avif(img, q):
    b = io.BytesIO()
    img.save(b, "AVIF", quality=q, speed=6, subsampling="4:2:0",
             advanced=[("denoise-noise-level", GRANA_AV1), ("enable-chroma-deltaq", "1")])
    return b.getvalue()


def _webp(img, q):
    b = io.BytesIO()
    img.save(b, "WEBP", quality=q, method=6)
    return b.getvalue()


def _scegli_qualita(imgs, enc, budget, q_hi, q_lo):
    """Qualita' piu' alta la cui stima (media sul campione x 150) sta nel budget."""
    lo, hi = q_lo, q_hi
    best = q_lo
    while lo <= hi:
        q = (lo + hi) // 2
        stima = sum(len(enc(i, q)) for i in imgs) / len(imgs) * TOTAL_FRAMES
        if stima <= budget * 0.97:
            best, lo = q, q + 1
        else:
            hi = q - 1
    return best


def _blur(a, s=8.0):
    r = int(3 * s)
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / s) ** 2)
    k /= k.sum()
    a = np.apply_along_axis(lambda x: np.convolve(np.pad(x, r, mode="edge"), k, "valid"), 0, a)
    return np.apply_along_axis(lambda x: np.convolve(np.pad(x, r, mode="edge"), k, "valid"), 1, a)


def banding(src16, dati):
    """Errore a bassa frequenza (in livelli 0-255) tra sorgente 16 bit e file decodificato, sulla zona di
    sfondo in alto a sinistra: sopra ~0,5 livelli le fasce iniziano a vedersi."""
    from PIL import Image
    dec = np.asarray(Image.open(io.BytesIO(dati)).convert("RGB")).astype(np.float32)
    h, w = dec.shape[:2]
    zona = (slice(0, h // 4), slice(0, w // 3))
    s = src16[zona].mean(2) * 255
    d = dec[zona].mean(2)
    return float(np.abs(_blur(s) - _blur(d)).max())


def codifica(serie_lista=("desktop", "mobile")):
    from PIL import Image
    out = USCITA / "sito"
    rapporto = {}
    for serie in serie_lista:
        w, h = SERIES[serie]
        src = LAVORO / "frames" / serie
        mancanti = [i for i in range(1, TOTAL_FRAMES + 1) if not (src / f"{i:04d}.png").exists()]
        if mancanti:
            raise SystemExit(f"{serie}: mancano {len(mancanti)} fotogrammi (es. {mancanti[:5]}). Rilancia il render.")
        dest = out / serie
        dest.mkdir(parents=True, exist_ok=True)
        t0 = time.time()
        campione = list(range(1, TOTAL_FRAMES + 1, 10))
        cimg = {i: Image.fromarray(a8bit(leggi16(src / f"{i:04d}.png"), i)) for i in campione}
        b_avif, b_webp = BUDGET[serie]
        q_a = _scegli_qualita(list(cimg.values()), _avif, b_avif, 80, 20)
        q_w = _scegli_qualita(list(cimg.values()), _webp, b_webp, 90, 35)
        print(f"[hero3d] {serie}: qualita' AVIF {q_a}, WebP {q_w}")
        for passata in range(3):
            tot_a = tot_w = 0
            max_a = max_w = 0
            for i in range(1, TOTAL_FRAMES + 1):
                f16 = leggi16(src / f"{i:04d}.png")
                img = Image.fromarray(a8bit(f16, i))
                da, dw = _avif(img, q_a), _webp(img, q_w)
                (dest / f"{i:04d}.avif").write_bytes(da)
                (dest / f"{i:04d}.webp").write_bytes(dw)
                tot_a += len(da)
                tot_w += len(dw)
                max_a, max_w = max(max_a, len(da)), max(max_w, len(dw))
                if i == 1:
                    poster = img
                    rapporto.setdefault(serie, {})["banding_avif_livelli"] = round(banding(f16, da), 2)
                    rapporto[serie]["banding_webp_livelli"] = round(banding(f16, dw), 2)
                    rapporto[serie]["banding_senza_dither_livelli"] = round(
                        banding(f16, _avif(Image.fromarray(np.clip(np.round(f16 * 255), 0, 255).astype(np.uint8)), q_a)), 2)
                if i in STATICI:
                    n = STATICI.index(i) + 1
                    (out / f"statici-{serie}-{n}.webp").write_bytes(_entro(img, POSTER_MAX[serie]))
            ok_a, ok_w = tot_a <= b_avif * 1.05, tot_w <= b_webp
            if ok_a and ok_w:
                break
            if not ok_a:
                q_a -= 3
            if not ok_w:
                q_w -= 3
            print(f"[hero3d] {serie}: fuori budget (AVIF {tot_a / 1e6:.2f} MB, WebP {tot_w / 1e6:.2f} MB), ripeto")
        (out / f"poster-{serie}.webp").write_bytes(_entro(poster, POSTER_MAX[serie]))
        rapporto[serie].update({
            "qualita_avif": q_a, "qualita_webp": q_w,
            "avif_mb": round(tot_a / 1e6, 2), "webp_mb": round(tot_w / 1e6, 2),
            "avif_max_kb": max_a // 1000, "webp_max_kb": max_w // 1000,
            "poster_kb": (out / f"poster-{serie}.webp").stat().st_size // 1000,
            "minuti": round((time.time() - t0) / 60, 1),
        })
        print(f"[hero3d] {serie}: {rapporto[serie]}")
    manifest = {"frames": TOTAL_FRAMES, "desktop": {"w": 1920, "h": 1080}, "mobile": {"w": 1080, "h": 1440},
                "formats": ["avif", "webp"]}
    (out / "manifest.json").write_text(json.dumps(manifest) + "\n", encoding="utf-8")
    (USCITA / "rapporto-codifica.json").write_text(json.dumps(rapporto, indent=2), encoding="utf-8")
    anteprima()
    return rapporto


def _entro(img, limite):
    q = 88
    while True:
        b = io.BytesIO()
        img.save(b, "WEBP", quality=q, method=6)
        if b.tell() <= limite or q <= 40:
            return b.getvalue()
        q -= 3


def anteprima():
    """Pagina locale per scorrere la sequenza come sul sito (si apre con doppio clic)."""
    html = """<!doctype html><meta charset="utf-8"><title>Anteprima hero</title>
<style>body{margin:0;background:#000;color:#fff;font:14px system-ui}#b{position:fixed;top:8px;left:8px;z-index:2;
background:#0009;padding:8px 12px;border-radius:8px}canvas{position:sticky;top:0;width:100vw;height:100vh;display:block}
#s{height:600vh}</style>
<div id="b">Scorri per animare &middot; <label><input type="radio" name="s" value="desktop" checked> desktop</label>
<label><input type="radio" name="s" value="mobile"> telefono</label> &middot;
<label><input type="radio" name="f" value="avif" checked> AVIF</label><label><input type="radio" name="f" value="webp"> WebP</label>
&middot; fotogramma <span id="n">1</span></div>
<div id="s"><canvas id="c"></canvas></div>
<script>
const c=document.getElementById('c'),x=c.getContext('2d'),N=150;let imgs=[],serie='desktop',fmt='avif';
function carica(){imgs=[];for(let i=1;i<=N;i++){const im=new Image();im.src=`sito/${serie}/${String(i).padStart(4,'0')}.${fmt}`;
im.onload=()=>{if(i===1)disegna()};imgs.push(im)}}
function disegna(){const s=document.getElementById('s'),p=Math.min(1,Math.max(0,scrollY/(s.offsetHeight-innerHeight)));
const i=Math.min(N-1,Math.round(p*(N-1))),im=imgs[i];document.getElementById('n').textContent=i+1;
c.width=innerWidth*devicePixelRatio;c.height=innerHeight*devicePixelRatio;if(!im||!im.complete)return;
const k=Math.max(c.width/im.width,c.height/im.height),w=im.width*k,h=im.height*k;x.drawImage(im,(c.width-w)/2,(c.height-h)/2,w,h)}
addEventListener('scroll',()=>requestAnimationFrame(disegna));addEventListener('resize',disegna);
document.querySelectorAll('input').forEach(r=>r.onchange=()=>{serie=document.querySelector('[name=s]:checked').value;
fmt=document.querySelector('[name=f]:checked').value;carica()});carica();
</script>"""
    (USCITA / "anteprima.html").write_text(html, encoding="utf-8")

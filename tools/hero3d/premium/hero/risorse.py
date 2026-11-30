"""Download dell'HDRI CC0 da Poly Haven e installazione di Pillow (AVIF/WebP) nel Python di Blender.

Avviene sul PC di chi renderizza (qui nel cloud quei siti non sono raggiungibili). Tutto finisce in
cartelle ignorate da git: lavoro/hdri e .pydeps.
"""
import json
import subprocess
import sys
import urllib.request

from .config import LAVORO, PYDEPS

UA = {"User-Agent": "hero3d-render/1.0"}


def _scarica(url, dest):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=120) as r, open(dest, "wb") as f:
        while True:
            b = r.read(1 << 20)
            if not b:
                break
            f.write(b)


RISERVE = ("studio_small_09", "studio_small_08", "photo_studio_loft_hall", "brown_photostudio_02")


def hdri(nome, ris="4k"):
    """Primo HDRI disponibile fra quello scelto e alcune riserve (tutti CC0 di Poly Haven)."""
    for n in [nome] + [r for r in RISERVE if r != nome]:
        p = _hdri(n, ris)
        if p:
            return p
    return None


def _hdri(nome, ris):
    """Ritorna il percorso del file .hdr (scaricato una volta sola) o None se non si riesce."""
    d = LAVORO / "hdri"
    d.mkdir(parents=True, exist_ok=True)
    dest = d / f"{nome}_{ris}.hdr"
    if dest.exists() and dest.stat().st_size > 100_000:
        return dest
    urls = []
    try:
        req = urllib.request.Request(f"https://api.polyhaven.com/files/{nome}", headers=UA)
        with urllib.request.urlopen(req, timeout=60) as r:
            urls.append(json.load(r)["hdri"][ris]["hdr"]["url"])
    except Exception as e:  # noqa: BLE001
        print(f"[hero3d] API Poly Haven non raggiungibile ({e}), provo il link diretto")
    urls.append(f"https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/{ris}/{nome}_{ris}.hdr")
    for u in urls:
        try:
            print(f"[hero3d] scarico HDRI {u}")
            _scarica(u, dest)
            if dest.stat().st_size > 100_000:
                (d / "LICENZA.txt").write_text(
                    f"{nome}: Poly Haven, https://polyhaven.com/a/{nome}\nLicenza CC0 1.0 (pubblico dominio), "
                    "uso commerciale libero, nessuna attribuzione richiesta.\n", encoding="utf-8")
                return dest
        except Exception as e:  # noqa: BLE001
            print(f"[hero3d] download fallito: {e}")
    if dest.exists():
        dest.unlink()
    return None


def pillow():
    """Importa Pillow con AVIF; se manca lo installa in .pydeps (una volta sola)."""
    if str(PYDEPS) not in sys.path:
        sys.path.insert(0, str(PYDEPS))
    try:
        from PIL import features
        if features.check("avif") and features.check("webp"):
            return True
    except ImportError:
        pass
    print("[hero3d] installo Pillow (AVIF + WebP) nel Python di Blender...")
    py = sys.executable
    subprocess.run([py, "-m", "ensurepip", "--upgrade"], check=False)
    subprocess.run([py, "-m", "pip", "install", "--upgrade", "--target", str(PYDEPS), "pillow>=11.3"], check=True)
    for m in [m for m in sys.modules if m == "PIL" or m.startswith("PIL.")]:
        del sys.modules[m]
    from PIL import features
    if not features.check("avif"):
        raise SystemExit("Pillow installato ma senza AVIF: aggiorna Blender (serve Python 3.11+).")
    return True

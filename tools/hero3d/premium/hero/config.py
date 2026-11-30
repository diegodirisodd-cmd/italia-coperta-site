"""Costanti e impostazioni della pipeline "hero premium" (strada A: modello acquistato + render fotorealistico).

Le impostazioni modificabili dall'utente stanno in impostazioni.json, accanto a pipeline.py.
"""
import json
import re
from pathlib import Path

PREMIUM = Path(__file__).resolve().parent.parent
REPO = PREMIUM.parents[2]
MODELLO_DIR = PREMIUM / "modello"
LAVORO = PREMIUM / "lavoro"
USCITA = PREMIUM / "uscita"
ASSETS = PREMIUM / "assets"
PYDEPS = PREMIUM / ".pydeps"

TOTAL_FRAMES = 150
SERIES = {"desktop": (1920, 1080), "mobile": (1080, 1440)}

# Palette del sito.
ROSSO = (0xE3 / 255, 0x19 / 255, 0x19 / 255)
BLU = (0x35 / 255, 0x33 / 255, 0xCD / 255)

# Coreografia (fotogrammi). Le didascalie del sito cadono su questi intervalli:
# 24-57 "Il telo che copre l'Italia", 62-87 "Dal 1950", 93-123 "Cuciti a mano", 128-150 CTA.
TELO_APERTO_FINO = 8        # il telo raccolto sul davanti resta fermo (fotogramma 1 = poster)
TELO_CHIUSO_A = 54          # il telo ha raggiunto il palo posteriore
TELO_ASSESTATO_A = 62       # fine del rimbalzo, pieghe sparite
TENSIONE = (64, 104)        # onda dei cricchetti dal davanti al retro
TENSIONE_PER_CRICCHETTO = 10  # fotogrammi di una singola tensione (tre colpi di leva)

DEFAULTS = {
    "modello": "auto",
    "fronte": "auto",
    "alto": "auto",
    "lunghezza_m": "auto",
    "sovrapposizione_m": 1.3,
    # Aspetto di riferimento (immagine approvata da Diego): trattore blu metallizzato, telo blu notte con il
    # logo verso il retro, fascia rifrangente bianca, portale posteriore rosso, porte e telaio in alluminio.
    "colore_cabina": "#2A3A9C",
    "colore_telo": "#1C2B5C",
    "colore_cinghie": "#18244C",
    "colore_portale": "#B3141B",
    "colore_telaio": "#2A2C30",
    "logo_u": 0.8,
    "sfondo": "scuro",
    "hdri": "studio_small_09",
    "hdri_risoluzione": "4k",
    "hdri_intensita": 0.6,
    "hdri_rotazione": 120,
    "camera_distanza": 1.0,
    "campioni": 128,
    "motion_blur": 0.25,
    "carico": True,
    "telo": {"y": "auto", "z": "auto", "x": "auto"},
    "regole": [],
}


def impostazioni() -> dict:
    """impostazioni.json sopra ai valori di default (le chiavi assenti restano di default)."""
    cfg = json.loads(json.dumps(DEFAULTS))
    f = PREMIUM / "impostazioni.json"
    if f.exists():
        dati = json.loads(f.read_text(encoding="utf-8"))
        for k, v in dati.items():
            if k.startswith("_"):
                continue
            if isinstance(v, dict) and isinstance(cfg.get(k), dict):
                cfg[k].update(v)
            else:
                cfg[k] = v
    return cfg


def hex_rgb(h: str):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def lin(c):
    """sRGB 0..1 -> lineare."""
    return tuple((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def safe(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_")

"""Pipeline hero premium, da lanciare DENTRO Blender (lo fa RENDERIZZA.bat):

  blender -b --factory-startup -P pipeline.py -- --fase preparazione
  blender -b --factory-startup -P pipeline.py -- --fase render
  blender -b --factory-startup -P pipeline.py -- --fase codifica

preparazione = Pillow + HDRI + import del modello + ispezione + scene desktop/telefono + render di prova.
render       = 150 fotogrammi per serie, riprendibile (salta quelli gia' fatti).
codifica     = AVIF + WebP + poster + manifest in uscita/sito, pronti per public/sequenze/hero.

Opzioni utili per le prove: --serie desktop|mobile, --campioni N, --scala 50, --fotogrammi 1,54,100
"""
import argparse
import hashlib
import json
import os
import shutil
import sys
import time
from pathlib import Path

import bpy
import mathutils

sys.path.insert(0, str(Path(__file__).resolve().parent))
from hero import ambiente, camera, codifica, materiali, modello, risorse, telo  # noqa: E402
from hero.config import LAVORO, SERIES, TOTAL_FRAMES, USCITA, impostazioni  # noqa: E402

PROVA = (1, 30, 54, 80, 97, 116, 126, 150)

COLORI_RUOLO = {
    "vernice": (0.15, 0.3, 0.9), "vetro": (0.4, 0.9, 1.0), "pneumatico": (0.05, 0.05, 0.05),
    "cerchio": (0.8, 0.8, 0.8), "cromo": (1, 1, 1), "luce_ant": (1, 1, 0.3), "luce_post": (1, 0.2, 0.1),
    "specchio": (0.6, 1, 1), "telaio": (0.35, 0.35, 0.35), "plastica": (0.12, 0.12, 0.12),
    "alluminio": (0.65, 0.65, 0.7), "alluminio_porte": (0.75, 0.7, 0.6), "portale": (0.9, 0.05, 0.05),
    "interni": (0.4, 0.2, 0.1), "tetto_telo": (0.95, 0.95, 0.8), "originale": (1.0, 0.0, 1.0),
}


def log(msg):
    print(f"[hero3d] {msg}", flush=True)


def _camera():
    bpy.ops.object.camera_add()
    cam = bpy.context.object
    cam.name = "Camera"
    cam.data.sensor_fit = "AUTO"
    cam.data.clip_start = 0.02
    cam.data.clip_end = 400
    bpy.context.scene.camera = cam
    return cam


def ispezione(info, cfg):
    """Report dei ruoli + render "a colori di ruolo" (magenta = materiale originale, da controllare)."""
    d = USCITA / "ispezione"
    d.mkdir(parents=True, exist_ok=True)
    righe = [
        f"File: {', '.join(info['file'])}",
        f"Scala applicata: {info['scala']}  ·  Dimensioni (L x lungh. x alt.): {info['dimensioni_m']} m",
        f"Muso del trattore: {info['fronte']}",
        f"Telo laterale: y {info['telo']['y0']:.2f}..{info['telo']['y1']:.2f}  z {info['telo']['z0']:.2f}.."
        f"{info['telo']['z1']:.2f}  x {info['telo']['x']:.2f}  ({info['telo']['da']})",
        "",
        "Pezzi NASCOSTI (marchi, targhe, telo/cinghie/cricchetti originali sostituiti dai nostri):",
    ]
    oggetti = info["oggetti"]
    for o in sorted(oggetti, key=lambda o: (o["ruolo"], o.name)):
        if o.hide_render:
            righe.append(f"  - [{o['ruolo']}] {o['chiave']}")
    righe += ["", "Tutti i pezzi visibili (ruolo | percorso | oggetto | materiale | facce):"]
    for o in sorted(oggetti, key=lambda o: (o["ruolo"], o.name)):
        if not o.hide_render:
            righe.append(f"  {o['ruolo']:<16} {o['chiave']}  ({len(o.data.polygons)})")
    righe += ["", "Se un pezzo ha il ruolo sbagliato aggiungi una regola in impostazioni.json, per esempio:",
              '  "regole": [["parte_del_nome", "vernice"], ["altro_nome", "nascondi"]]',
              "Ruoli: " + ", ".join(sorted(set(COLORI_RUOLO) | modello.NASCOSTI))]
    (d / "ruoli.txt").write_text("\n".join(righe), encoding="utf-8")

    # render a colori di ruolo
    salvati = {o: list(o.data.materials) for o in oggetti}
    cache = {}
    for o in oggetti:
        r = o["ruolo"]
        if r not in cache:
            m, nt, p = materiali.nuovo(f"ISP_{r}")
            materiali.imposta(p, **{"Base Color": COLORI_RUOLO.get(r, (1, 0, 1)), "Roughness": 0.6})
            cache[r] = m
        o.data.materials.clear()
        o.data.materials.append(cache[r])
    scn = bpy.context.scene
    w = bpy.data.worlds.new("Isp")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.8, 0.8, 0.8, 1)
    scn.world = w
    cam = _camera()
    mn, mx = modello.bbox([o for o in oggetti if not o.hide_render])
    c = (mn + mx) / 2
    scn.render.engine = "CYCLES"
    ambiente.dispositivo()
    scn.cycles.samples = 16
    scn.render.resolution_x, scn.render.resolution_y = 1280, 720
    scn.render.image_settings.file_format = "JPEG"
    viste = {
        "fianco_sinistro": (c.x - 30, c.y, 2.2),
        "tre_quarti_anteriore": (c.x - 16, mn.y - 12, 4),
        "tre_quarti_posteriore": (c.x - 14, mx.y + 12, 4.5),
        "fianco_destro": (c.x + 30, c.y, 2.2),
    }
    for nome, loc in viste.items():
        cam.location = loc
        cam.rotation_mode = "QUATERNION"
        cam.rotation_quaternion = (mathutils.Vector((c.x, c.y, 1.8)) - mathutils.Vector(loc)).to_track_quat("-Z", "Y")
        cam.data.lens = 30
        scn.render.filepath = str(d / f"{nome}.jpg")
        bpy.ops.render.render(write_still=True)
    for o, mats in salvati.items():
        o.data.materials.clear()
        for m in mats:
            o.data.materials.append(m)
    bpy.data.objects.remove(cam)
    log(f"ispezione scritta in {d}")


def firma():
    """Impronta di impostazioni + modello + codice: se non cambia, la scena (e i fotogrammi gia' fatti) restano validi."""
    h = hashlib.sha1()
    base = Path(__file__).resolve().parent
    for f in [base / "impostazioni.json", base / "pipeline.py", *sorted((base / "hero").glob("*.py"))]:
        if f.exists():
            h.update(f.read_bytes())
    for f in modello.trova_file(impostazioni()):
        st = f.stat()
        h.update(f"{f.name}{st.st_size}{int(st.st_mtime)}".encode())
    return h.hexdigest()


def costruisci(cfg, campioni, prova_scala, fotogrammi_prova, serie_lista, forza=False):
    impronta = firma()
    file_firma = LAVORO / "firma.txt"
    pronte = all((LAVORO / f"scena_{s}.blend").exists() for s in serie_lista)
    if not forza and pronte and file_firma.exists() and file_firma.read_text() == impronta:
        log("scena gia' pronta e nulla e' cambiato: salto la preparazione (i fotogrammi gia' fatti restano validi)")
        return
    if (LAVORO / "frames").exists():
        log("impostazioni o modello cambiati: cancello i fotogrammi vecchi")
        shutil.rmtree(LAVORO / "frames")
    risorse.pillow()
    hdri = risorse.hdri(cfg["hdri"], cfg["hdri_risoluzione"])
    if hdri is None and not os.environ.get("HERO3D_PROVA"):
        raise SystemExit("Non riesco a scaricare l'HDRI da polyhaven.com: controlla la connessione e riprova.")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    info = modello.prepara(cfg)
    ispezione(info, cfg)
    conta = materiali.applica(info["oggetti"], cfg)
    log(f"ruoli: {conta}")
    zona = info["telo"]
    teli = telo.costruisci(zona, cfg)
    mn, mx = modello.bbox([o for o in info["oggetti"] if not o.hide_render])
    centro = (mn + mx) / 2
    ambiente.mondo(cfg, hdri)
    ambiente.pavimento(cfg, centro)
    ambiente.luci(centro, zona)
    camera._LOGO_U[0] = cfg["logo_u"]
    cam = _camera()
    rapporti = {}
    for serie in serie_lista:
        w, h = SERIES[serie]
        if cam.animation_data:
            cam.animation_data_clear()
        if cam.data.animation_data:
            cam.data.animation_data_clear()
        keys = camera.punti_controllo(serie, zona, info, teli["sx"], cfg.get("camera_distanza", 1.0))
        rapporti[serie] = camera.anima(serie, keys, cam)
        ambiente.impostazioni_render(cfg, serie, w, h, campioni)
        dev = ambiente.dispositivo()
        out = ambiente.salva(serie)
        log(f"scena {serie} salvata ({out}), dispositivo {dev}; scatti camera: {rapporti[serie]['scatti'] or 'nessuno'}")
        if fotogrammi_prova:
            render_prova(serie, fotogrammi_prova, prova_scala)
    USCITA.mkdir(parents=True, exist_ok=True)
    (USCITA / "camera.json").write_text(json.dumps(rapporti, indent=1), encoding="utf-8")
    file_firma.write_text(impronta)
    (USCITA / "modello.json").write_text(json.dumps(
        {k: v for k, v in info.items() if k != "oggetti"}, indent=1, default=str), encoding="utf-8")


def render_prova(serie, fotogrammi, scala):
    scn = bpy.context.scene
    d = USCITA / "prova"
    d.mkdir(parents=True, exist_ok=True)
    camp = scn.cycles.samples
    scn.cycles.samples = 32
    scn.render.resolution_percentage = scala
    scn.render.image_settings.color_depth = "8"
    for f in fotogrammi:
        t = time.time()
        scn.frame_set(f)
        scn.render.filepath = str(d / f"{serie}_{f:04d}.png")
        bpy.ops.render.render(write_still=True)
        log(f"prova {serie} {f:04d} in {time.time() - t:.1f}s")
    scn.cycles.samples = camp
    scn.render.resolution_percentage = 100
    scn.render.image_settings.color_depth = "16"
    _foglio_provini(serie, fotogrammi)


def _foglio_provini(serie, fotogrammi):
    from PIL import Image, ImageDraw
    d = USCITA / "prova"
    imgs = [Image.open(d / f"{serie}_{f:04d}.png").convert("RGB") for f in fotogrammi]
    w, h = imgs[0].size
    cols = 4 if serie == "desktop" else 4
    rows = (len(imgs) + cols - 1) // cols
    foglio = Image.new("RGB", (cols * w, rows * h), (20, 20, 20))
    for i, (im, f) in enumerate(zip(imgs, fotogrammi)):
        x, y = (i % cols) * w, (i // cols) * h
        foglio.paste(im, (x, y))
        ImageDraw.Draw(foglio).text((x + 12, y + 10), f"{f}", fill=(255, 255, 0))
    foglio.save(d / f"provini_{serie}.jpg", quality=88)


def render_completo(serie_lista, campioni, scala, solo):
    for serie in serie_lista:
        bpy.ops.wm.open_mainfile(filepath=str(LAVORO / f"scena_{serie}.blend"))
        scn = bpy.context.scene
        dev = ambiente.dispositivo()
        if campioni:
            scn.cycles.samples = campioni
        scn.render.resolution_percentage = scala
        out = LAVORO / "frames" / serie
        out.mkdir(parents=True, exist_ok=True)
        t0, fatti = time.time(), 0
        elenco = solo or range(1, TOTAL_FRAMES + 1)
        for f in elenco:
            target = out / f"{f:04d}.png"
            if target.exists():
                continue
            t = time.time()
            scn.frame_set(f)
            scn.render.filepath = str(target)
            bpy.ops.render.render(write_still=True)
            fatti += 1
            resto = (len(elenco) - elenco.index(f) - 1) if isinstance(elenco, list) else (TOTAL_FRAMES - f)
            media = (time.time() - t0) / fatti
            log(f"{serie} {f:04d}/{TOTAL_FRAMES} in {time.time() - t:.1f}s ({dev}) - mancano ~{resto * media / 60:.0f} min")
        log(f"{serie} completata in {(time.time() - t0) / 60:.1f} minuti")


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--fase", choices=["preparazione", "render", "codifica", "tutto"], default="preparazione")
    ap.add_argument("--serie", choices=list(SERIES) + ["entrambe"], default="entrambe")
    ap.add_argument("--campioni", type=int, default=0)
    ap.add_argument("--scala", type=int, default=100)
    ap.add_argument("--scala-prova", type=int, default=50)
    ap.add_argument("--fotogrammi", default="")
    ap.add_argument("--senza-prova", action="store_true")
    ap.add_argument("--forza", action="store_true", help="ricostruisce la scena anche se nulla e' cambiato")
    a = ap.parse_args(argv)
    cfg = impostazioni()
    serie = list(SERIES) if a.serie == "entrambe" else [a.serie]
    solo = [int(x) for x in a.fotogrammi.split(",") if x] or None
    if a.fase in ("preparazione", "tutto"):
        costruisci(cfg, a.campioni or cfg["campioni"], a.scala_prova, None if a.senza_prova else (solo or PROVA), serie, a.forza)
    if a.fase in ("render", "tutto"):
        render_completo(serie, a.campioni, a.scala, solo)
    if a.fase in ("codifica", "tutto"):
        risorse.pillow()
        codifica.codifica(serie)


if __name__ == "__main__":
    main()

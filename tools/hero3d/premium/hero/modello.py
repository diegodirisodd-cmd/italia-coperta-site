"""Import e preparazione del modello acquistato, qualunque sia il formato o la convenzione dell'autore.

Passi:
1. import (.blend, .glb/.gltf, .fbx, .obj; uno o due file: trattore + semirimorchio);
2. trasformazioni applicate, istanze rese indipendenti, empties/luci/camere del modello tolti;
3. ogni mesh separata per materiale: ogni oggetto ha un solo materiale, cosi' le regole lavorano anche
   sui modelli "tutto in un pezzo";
4. orientamento canonico: Z in alto, ruote a terra (z = 0), muso del trattore verso -Y, asse del veicolo
   su X = 0; unita' in metri;
5. a ogni pezzo un ruolo (vernice, vetro, pneumatico, ...) con regole sul nome di oggetto/materiale/genitori.
   I ruoli decidono il materiale fotorealistico e cosa nascondere (marchi, targhe, telo/cinghie originali).
"""
import math
import re

import bpy
import mathutils
import numpy as np

from .config import MODELLO_DIR

FORMATI = (".blend", ".glb", ".gltf", ".fbx", ".obj")

# Regole di default: la prima che corrisponde vince. Si confrontano con "percorso | oggetto | materiale" in minuscolo.
# Le regole di impostazioni.json ("regole": [["regex", "ruolo"], ...]) vengono prima di queste.
_B = r"(?:^|[^a-z])"  # inizio parola
_E = r"(?:[^a-z]|$)"  # fine parola
MARCHI = (
    "krone|schmitz|cargobull|kogel|kögel|wielton|fliegl|schwarzmuller|schwarzmüller|kassbohrer|kässbohrer|lamberet|"
    "chereau|lecitrailer|tirsan|sommer|feldbinder|kaessbohrer|scania|volvo|iveco|mercedes|benz|actros|renault|"
    "stralis|magnum|daf|" + _B + "man" + _E + "|" + _B + "tgx" + _E + "|" + _B + "xf" + _E
)
REGOLE_DEFAULT = [
    (MARCHI, "nascondi"),
    (r"logo|badge|emblem|brand|marchio|scritta|decal|sticker|lettering|licen[cs]e|targa|number.?plate|numberplate|kennzeichen", "nascondi"),
    (r"curtain|tarp|telo|tendone|teli|plane[^t]|plane$|canvas|sider" + _B + "cover" + _E, "telo_modello"),
    (r"strap|cinghi|gurt|lashing", "cinghia_modello"),
    (r"ratchet|buckle|cricchett|tension(er)?|spanner|tenditor", "cricchetto_modello"),
    (r"(tail|rear|back|stop|brake|post|rück|rueck|red).{0,12}(light|lamp|luc|fanal)|(light|lamp|luc|fanal).{0,12}(tail|rear|back|stop|post|red)", "luce_post"),
    (r"head.?light|head.?lamp|faro|fari|fanal|lamp|light|luce|luci|blinker|indicator|freccia|scheinwerfer", "luce_ant"),
    (r"mirror.?glass|specchio.?vetro|spiegelglas|" + _B + "mirror" + _E + "|specchi", "specchio"),
    (r"glass|vetro|vetri|window|windshield|windscreen|finestr|parabrezza|cristall|scheibe|glas" + _E, "vetro"),
    (r"tire|tyre|pneumat|gomma|gomme|reifen|rubber|tread|battistrada", "pneumatico"),
    (r"rim|cerchi|wheel|ruota|ruote|felge|hub|mozzo|nut|bullon", "cerchio"),
    (r"chrome|cromo|cromat|chrom", "cromo"),
    (r"interior|interno|interni|seat|sedil|dashboard|cruscott|steering|volante|cockpit", "interni"),
    (r"(trailer|semi|rimorch|auflieger).{0,20}roof|roof.{0,20}(trailer|semi|rimorch)|tetto.{0,12}(semi|rimorch)", "tetto_telo"),
    (r"portal|rear.?frame|rear.?post|corner.?post|portale|montante.?post|heckrahmen|heckportal", "portale"),
    (r"door|porta|porte|tür|tuer|bulkhead|front.?wall|frontwand|parete", "alluminio_porte"),
    (r"chassis|frame|telaio|rahmen|axle|assale|suspension|sospens|fuel|tank|serbatoi|landing|zampe|underrun|paraincastro", "telaio"),
    (r"cab|cabin|cabina|kabine|body|carrozz|door|porta|bumper|paraurti|fender|parafang|paint|vernice|lack|deflector|spoiler", "vernice"),
    (r"plastic|plastica|grille|griglia|calandra|kunststoff|black|nero|trim|guarniz", "plastica"),
    (r"alu|allumin|metal|steel|acciaio|inox|stahl|rail|guida|profil|post|stanti|montant", "alluminio"),
    (r"roof|tetto", "tetto_telo"),
]
NASCOSTI = {"nascondi", "telo_modello", "cinghia_modello", "cricchetto_modello"}


def trova_file(cfg) -> list:
    if cfg["modello"] != "auto":
        files = [MODELLO_DIR / f for f in (cfg["modello"] if isinstance(cfg["modello"], list) else [cfg["modello"]])]
    else:
        files = sorted(p for p in MODELLO_DIR.iterdir() if p.suffix.lower() in FORMATI)
    if not files:
        raise SystemExit(
            f"Nessun modello in {MODELLO_DIR}. Copia li' il file del camion (.blend, .glb, .gltf, .fbx o .obj)."
        )
    if len(files) > 2:
        raise SystemExit(f"Trovati {len(files)} modelli in {MODELLO_DIR}: lasciane uno (o due: trattore + semirimorchio).")
    return files


def _importa(path) -> list:
    prima = set(bpy.data.objects)
    ext = path.suffix.lower()
    if ext in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=str(path))
    elif ext == ".fbx":
        bpy.ops.import_scene.fbx(filepath=str(path))
    elif ext == ".obj":
        bpy.ops.wm.obj_import(filepath=str(path), forward_axis="NEGATIVE_Z", up_axis="Y")
    elif ext == ".blend":
        with bpy.data.libraries.load(str(path), link=False) as (src, dst):
            dst.objects = list(src.objects)
        for o in dst.objects:
            if o is not None:
                bpy.context.scene.collection.objects.link(o)
    return [o for o in bpy.data.objects if o not in prima]


def _percorso(o):
    nomi, p = [], o
    while p is not None:
        nomi.append(p.name)
        p = p.parent
    return "/".join(reversed(nomi))


def _cuoci(objs) -> list:
    """Trasformazioni applicate ai dati, istanze rese uniche, niente gerarchie; tolti i non-mesh."""
    mesh = []
    for o in objs:
        if o.type in ("CURVE", "SURFACE", "META", "FONT") and o.data is not None:
            dg = bpy.context.evaluated_depsgraph_get()
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
            nuovo = bpy.data.objects.new(o.name, me)
            nuovo.matrix_world = o.matrix_world
            bpy.context.scene.collection.objects.link(nuovo)
            nuovo["percorso"] = _percorso(o)
            mesh.append(nuovo)
        elif o.type == "MESH":
            o["percorso"] = _percorso(o)
            mesh.append(o)
    for o in mesh:
        if o.data.users > 1:
            o.data = o.data.copy()
        # modificatori (mirror, array...) applicati
        if o.modifiers:
            dg = bpy.context.evaluated_depsgraph_get()
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
            o.modifiers.clear()
            o.data = me
        mw = o.matrix_world.copy()
        o.parent = None
        o.data.transform(mw)
        o.matrix_world = mathutils.Matrix.Identity(4)
    for o in objs:
        if o not in mesh and o.name in bpy.data.objects:
            bpy.data.objects.remove(o, do_unlink=True)
    return mesh


def _separa_per_materiale(objs) -> list:
    out = []
    for o in objs:
        if len(o.data.materials) <= 1 or len(o.data.polygons) == 0:
            out.append(o)
            continue
        bpy.ops.object.select_all(action="DESELECT")
        bpy.context.view_layer.objects.active = o
        o.select_set(True)
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.mesh.separate(type="MATERIAL")
        bpy.ops.object.mode_set(mode="OBJECT")
        out.extend(bpy.context.selected_objects)
    for o in out:
        # resta solo lo slot usato
        usati = {p.material_index for p in o.data.polygons}
        if len(o.data.materials) > 1 and len(usati) == 1:
            m = o.data.materials[usati.pop()]
            o.data.materials.clear()
            o.data.materials.append(m)
            for p in o.data.polygons:
                p.material_index = 0
    return out


def _coords(o):
    n = len(o.data.vertices)
    co = np.empty(n * 3, np.float64)
    o.data.vertices.foreach_get("co", co)
    co = co.reshape(n, 3)
    mw = np.array(o.matrix_world)
    return co @ mw[:3, :3].T + mw[:3, 3]


def bbox(objs):
    """Dai vertici (non da bound_box, che resta vecchio finche' il depsgraph non si aggiorna)."""
    mn, mx = np.full(3, np.inf), np.full(3, -np.inf)
    for o in objs:
        if o.type == "MESH" and len(o.data.vertices):
            c = _coords(o)
            mn, mx = np.minimum(mn, c.min(0)), np.maximum(mx, c.max(0))
    return mathutils.Vector(mn), mathutils.Vector(mx)


def _trasforma(objs, m):
    for o in objs:
        o.data.transform(m)
        o.data.update()


def assegna_ruoli(objs, regole_extra):
    regole = [(re.compile(r, re.I), ruolo) for r, ruolo in regole_extra] + [
        (re.compile(r, re.I), ruolo) for r, ruolo in REGOLE_DEFAULT
    ]
    for o in objs:
        mat = o.data.materials[0].name if o.data.materials and o.data.materials[0] else ""
        chiave = f"{o.get('percorso', o.name)} | {o.name} | {mat}".lower()
        ruolo = "originale"
        for rx, r in regole:
            if rx.search(chiave):
                ruolo = r
                break
        o["ruolo"] = ruolo
        o["chiave"] = chiave


def _centroide(objs):
    tot, n = mathutils.Vector(), 0
    for o in objs:
        for v in o.data.vertices[:: max(1, len(o.data.vertices) // 200)]:
            tot += v.co
            n += 1
    return tot / n if n else None


def prepara(cfg) -> dict:
    files = trova_file(cfg)
    gruppi = []
    for f in files:
        objs = _cuoci(_importa(f))
        objs = _separa_per_materiale(objs)
        assegna_ruoli(objs, cfg["regole"])
        gruppi.append((f, objs))
    tutti = [o for _, g in gruppi for o in g]

    # 1) unita': la lunghezza deve venire plausibile (complessivo ~16,5 m)
    mn, mx = bbox(tutti)
    d = mx - mn
    lung = max(d)
    if cfg["lunghezza_m"] != "auto":
        s = float(cfg["lunghezza_m"]) / lung
    else:
        attesa = 16.5 if len(gruppi) == 1 else 15.0
        s = min((1, 0.01, 0.001, 0.0254, 0.1, 100), key=lambda k: abs(math.log(lung * k / attesa)))

    # 2) assi: lunghezza = dimensione maggiore; alto = la maggiore delle altre due (un bilico e' alto ~4 m
    #    e largo 2,55); verso l'alto = dalla parte opposta alle ruote; muso = dalla parte dei vetri/fari.
    i_l = int(np.argmax(d))
    altri = [i for i in range(3) if i != i_l]
    i_a = max(altri, key=lambda i: d[i])
    c = (mn + mx) / 2

    def asse(i, segno):
        v = np.zeros(3)
        v[i] = segno
        return v

    if cfg.get("alto", "auto") != "auto":
        alto = asse("XYZ".index(cfg["alto"][1]), 1 if cfg["alto"][0] == "+" else -1)
    else:
        ruote = _centroide([o for o in tutti if o["ruolo"] in ("pneumatico", "cerchio")])
        alto = asse(i_a, -1 if (ruote is not None and ruote[i_a] > c[i_a]) else 1)
    origine_fronte = "impostazioni.json"
    if cfg["fronte"] != "auto":
        f = cfg["fronte"]
        avanti = asse("XYZ".index(f[1]), 1 if f[0] == "+" else -1)
    else:
        vetri = _centroide([o for o in tutti if o["ruolo"] in ("vetro", "luce_ant")])
        if vetri is not None:
            avanti = asse(i_l, -1 if (vetri[i_l] - mn[i_l]) < (mx[i_l] - vetri[i_l]) else 1)
            origine_fronte = "posizione dei vetri e dei fari"
        else:
            avanti = asse(i_l, -1)
            origine_fronte = "nessun vetro riconosciuto: presunto (controlla l'ispezione)"
    # base nuova: Z = alto, Y = -avanti (muso verso -Y), X = Y x Z (rotazione propria, niente specchi)
    Z = alto
    Y = -avanti
    X = np.cross(Y, Z)
    R = mathutils.Matrix((list(X), list(Y), list(Z))).to_4x4()
    _trasforma(tutti, R @ mathutils.Matrix.Scale(s, 4))

    # 4) due file: il trattore (quello con i vetri) davanti, il semirimorchio dietro, sovrapposti sulla ralla
    if len(gruppi) == 2:
        def ha_vetri(g):
            return any(o["ruolo"] == "vetro" for o in g[1])
        gruppi.sort(key=lambda g: not ha_vetri(g))
        trattore, semi = gruppi[0][1], gruppi[1][1]
        tmn, tmx = bbox(trattore)
        smn, smx = bbox(semi)
        dy = (tmx.y - cfg["sovrapposizione_m"]) - smn.y
        dx = -(smn.x + smx.x) / 2 + (tmn.x + tmx.x) / 2
        _trasforma(semi, mathutils.Matrix.Translation((dx, dy, tmn.z - smn.z)))

    # 5) a terra e centrato
    mn, mx = bbox(tutti)
    _trasforma(tutti, mathutils.Matrix.Translation((-(mn.x + mx.x) / 2, 0, -mn.z)))
    for o in tutti:
        o.data.update()

    col = bpy.data.collections.new("Modello")
    bpy.context.scene.collection.children.link(col)
    for o in tutti:
        for c in list(o.users_collection):
            c.objects.unlink(o)
        col.objects.link(o)
        if o["ruolo"] in NASCOSTI:
            o.hide_render = True
            o.hide_viewport = True
        for p in o.data.polygons:
            p.use_smooth = p.use_smooth  # invariato: rispettiamo lo shading dell'autore

    mn, mx = bbox([o for o in tutti if not o.hide_render])
    info = {
        "file": [f.name for f in files],
        "scala": s,
        "fronte": origine_fronte,
        "dimensioni_m": [round(mx.x - mn.x, 2), round(mx.y - mn.y, 2), round(mx.z - mn.z, 2)],
        "y_muso": mn.y,
        "y_coda": mx.y,
        "z_tetto": mx.z,
        "oggetti": tutti,
    }
    info["telo"] = zona_telo(tutti, cfg, info)
    return info


def _vertici(objs, filtro=None, passo=1):
    for o in objs:
        for v in o.data.vertices[::passo]:
            if filtro is None or filtro(v.co):
                yield v.co


def zona_telo(objs, cfg, info) -> dict:
    """Rettangolo del telo laterale lato camera (X negativo), in metri: y0..y1, z0..z1 e piano x."""
    tc = cfg["telo"]
    originali = [o for o in objs if o["ruolo"] == "telo_modello"]
    sx = [o for o in originali if bbox([o])[0].x < 0]
    if sx:
        mn, mx = bbox(sx)
        z = (mn.z, mx.z)
        y = (mn.y, mx.y)
        x = mn.x
        da = "telo originale del modello"
    else:
        y1 = info["y_coda"] - 0.08
        y = (y1 - 13.42, y1)
        z = (1.42, info["z_tetto"] - 0.13)
        x = None
        da = "stima (nessun telo riconosciuto nel modello)"
    visibili = [o for o in objs if not o.hide_render and o["ruolo"] not in ("pneumatico", "cerchio")]
    if x is None:
        zm = (z[0] + z[1]) / 2
        xs = sorted(v.x for v in _vertici(visibili, lambda c: abs(c.z - zm) < 0.6 and y[0] < c.y < y[1], 3))
        x = xs[max(0, len(xs) // 50)] if xs else -1.27
    y = tuple(tc["y"]) if tc["y"] != "auto" else y
    z = tuple(tc["z"]) if tc["z"] != "auto" else z
    x = float(tc["x"]) if tc["x"] != "auto" else x
    return {"y0": y[0], "y1": y[1], "z0": z[0], "z1": z[1], "x": x, "da": da}

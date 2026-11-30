"""Materiali fotorealistici (Cycles, Principled BSDF) per ruolo, piu' quelli dei pezzi che costruiamo noi
(telo in PVC, cinghie, cricchetti, carico).

Dove il materiale dell'autore ha una normal map, la teniamo (dettagli di stampaggio, battistrada scolpito...).
"""
import math

import bpy

from .config import hex_rgb, lin


# ---------------------------------------------------------------------------- utilita' nodi
def nodo(nt, tipo, x=0, y=0, **inputs):
    n = nt.nodes.new(tipo)
    n.location = (x, y)
    for k, v in inputs.items():
        n.inputs[k].default_value = v
    return n


def link(nt, a, b):
    nt.links.new(a, b)


def nuovo(nome):
    m = bpy.data.materials.get(nome)
    if m is None:
        m = bpy.data.materials.new(nome)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nodo(nt, "ShaderNodeOutputMaterial", 600, 0)
    p = nodo(nt, "ShaderNodeBsdfPrincipled", 300, 0)
    link(nt, p.outputs[0], out.inputs["Surface"])
    return m, nt, p


def imposta(p, **kv):
    for k, v in kv.items():
        if isinstance(v, tuple) and len(v) == 3:
            v = (*v, 1.0)
        p.inputs[k].default_value = v


def math_(nt, op, a=None, b=None, x=0, y=0, val=None):
    n = nt.nodes.new("ShaderNodeMath")
    n.operation = op
    n.location = (x, y)
    for i, s in enumerate((a, b)):
        if s is None:
            continue
        if isinstance(s, (int, float)):
            n.inputs[i].default_value = s
        else:
            link(nt, s, n.inputs[i])
    if val is not None:
        n.inputs[1].default_value = val
    return n.outputs[0]


def _normal_map_originale(mat):
    """(immagine, uv_map) della normal map del materiale dell'autore, se c'e'."""
    if not mat or not mat.use_nodes:
        return None
    for n in mat.node_tree.nodes:
        if n.type == "NORMAL_MAP":
            for l in n.inputs["Color"].links:
                if l.from_node.type == "TEX_IMAGE" and l.from_node.image:
                    return l.from_node.image, n.uv_map
    return None


def _aggiungi_normal_map(nt, p, nm):
    if not nm:
        return
    img, uv = nm
    t = nodo(nt, "ShaderNodeTexImage", -500, -400)
    t.image = img
    img.colorspace_settings.name = "Non-Color"
    n = nodo(nt, "ShaderNodeNormalMap", -200, -400)
    n.uv_map = uv
    link(nt, t.outputs["Color"], n.inputs["Color"])
    link(nt, n.outputs["Normal"], p.inputs["Normal"])


def _rumore(nt, scala, x=-700, y=0, coord="Object", dettaglio=2.0):
    tc = nodo(nt, "ShaderNodeTexCoord", x - 200, y)
    nz = nodo(nt, "ShaderNodeTexNoise", x, y, Scale=scala, Detail=dettaglio)
    link(nt, tc.outputs[coord], nz.inputs["Vector"])
    return nz.outputs["Fac"]


def vicino(nt, forza, x=-400, y=-900, da=1.2, a=3.5):
    """Forza del bump che si spegne con la distanza dalla camera: i micro-dettagli (trama, cuciture, scaglie)
    da lontano andrebbero in aliasing e il denoiser li trasformerebbe in macchie."""
    cd = nodo(nt, "ShaderNodeCameraData", x - 200, y)
    mr = nodo(nt, "ShaderNodeMapRange", x, y)
    mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = da, a
    mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = forza, 0.0
    link(nt, cd.outputs["View Distance"], mr.inputs["Value"])
    return mr.outputs["Result"]


def _variazione_rugosita(nt, p, r0, r1, scala=2.0):
    """Rugosita' non uniforme (ditate, polvere): il riflesso non e' piu' 'plastica da render'."""
    f = _rumore(nt, scala)
    mr = nodo(nt, "ShaderNodeMapRange", 0, -200)
    mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = 0.35, 0.65
    mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = r0, r1
    link(nt, f, mr.inputs["Value"])
    link(nt, mr.outputs["Result"], p.inputs["Roughness"])


# ---------------------------------------------------------------------------- materiali per ruolo
def vernice(colore, nome="IC_Vernice", metallizzata=True):
    """Pastello o metallizzato (scaglie: rumore fine sulla normale della base, sotto il trasparente)."""
    m, nt, p = nuovo(nome)
    imposta(p, **{"Base Color": lin(colore), "Roughness": 0.32 if metallizzata else 0.3, "Coat Weight": 1.0,
                  "Coat Roughness": 0.035, "Coat IOR": 1.5, "Metallic": 0.45 if metallizzata else 0.0})
    if metallizzata:
        sc = _rumore(nt, 4000.0, y=-650, dettaglio=0.0)
        bs = nodo(nt, "ShaderNodeBump", 0, -650, Strength=0.25, Distance=0.0002)
        link(nt, vicino(nt, 0.25, da=1.0, a=4.0), bs.inputs["Strength"])
        link(nt, sc, bs.inputs["Height"])
        link(nt, bs.outputs["Normal"], p.inputs["Normal"])
    # buccia d'arancia del trasparente: bump debolissimo e ampio solo sul coat
    f = _rumore(nt, 140.0, dettaglio=1.0)
    b = nodo(nt, "ShaderNodeBump", 0, -350, Strength=0.035, Distance=0.002)
    link(nt, f, b.inputs["Height"])
    link(nt, b.outputs["Normal"], p.inputs["Coat Normal"])
    return m


def telaio(colore, nm=None):
    m, nt, p = nuovo("IC_Telaio")
    imposta(p, **{"Base Color": lin(colore), "Coat Weight": 0.25, "Coat Roughness": 0.3})
    _variazione_rugosita(nt, p, 0.38, 0.55, 3.0)
    _aggiungi_normal_map(nt, p, nm)
    return m


def vetro():
    m, nt, p = nuovo("IC_Vetro")
    imposta(p, **{"Base Color": (0.86, 0.92, 0.9), "Roughness": 0.0, "IOR": 1.52, "Transmission Weight": 1.0})
    return m


def specchio():
    m, nt, p = nuovo("IC_Specchio")
    imposta(p, **{"Base Color": (0.92, 0.92, 0.92), "Metallic": 1.0, "Roughness": 0.0})
    return m


def cromo():
    m, nt, p = nuovo("IC_Cromo")
    imposta(p, **{"Base Color": (0.95, 0.95, 0.96), "Metallic": 1.0})
    _variazione_rugosita(nt, p, 0.03, 0.09, 6.0)
    return m


def alluminio(nm=None):
    m, nt, p = nuovo("IC_Alluminio")
    imposta(p, **{"Base Color": (0.86, 0.87, 0.88), "Metallic": 1.0, "Anisotropic": 0.45})
    _variazione_rugosita(nt, p, 0.25, 0.31, 1.5)
    _aggiungi_normal_map(nt, p, nm)
    return m


def cerchio(nm=None):
    m, nt, p = nuovo("IC_Cerchio")
    imposta(p, **{"Base Color": (0.9, 0.91, 0.92), "Metallic": 1.0, "Coat Weight": 0.6, "Coat Roughness": 0.05})
    _variazione_rugosita(nt, p, 0.14, 0.24, 5.0)
    _aggiungi_normal_map(nt, p, nm)
    return m


def plastica(nm=None):
    m, nt, p = nuovo("IC_Plastica")
    imposta(p, **{"Base Color": (0.018, 0.018, 0.02)})
    _variazione_rugosita(nt, p, 0.45, 0.62, 8.0)
    if not nm:
        f = _rumore(nt, 900.0, y=-400, dettaglio=0.0)
        b = nodo(nt, "ShaderNodeBump", 0, -400, Strength=0.08, Distance=0.0005)
        link(nt, vicino(nt, 0.08), b.inputs["Strength"])
        link(nt, f, b.inputs["Height"])
        link(nt, b.outputs["Normal"], p.inputs["Normal"])
    _aggiungi_normal_map(nt, p, nm)
    return m


def interni():
    m, nt, p = nuovo("IC_Interni")
    imposta(p, **{"Base Color": (0.03, 0.03, 0.032), "Roughness": 0.65})
    return m


def tetto_telo():
    m, nt, p = nuovo("IC_TettoTelo")
    imposta(p, **{"Base Color": (0.82, 0.83, 0.82), "Roughness": 0.42, "Coat Weight": 0.2,
                  "Subsurface Weight": 0.08})
    return m


def luce_anteriore():
    m, nt, p = nuovo("IC_FaroAnt")
    imposta(p, **{"Base Color": (0.9, 0.9, 0.92), "Metallic": 1.0, "Roughness": 0.08, "Coat Weight": 1.0,
                  "Coat Roughness": 0.0})
    return m


def luce_posteriore():
    m, nt, p = nuovo("IC_FanaleRosso")
    imposta(p, **{"Base Color": (0.55, 0.015, 0.012), "Roughness": 0.05, "Transmission Weight": 0.5,
                  "Coat Weight": 1.0, "Coat Roughness": 0.0, "Emission Color": (1.0, 0.05, 0.03),
                  "Emission Strength": 0.15})
    return m


def pneumatico(nm=None):
    """Gomma con battistrada procedurale (coordinate Generated: ogni pneumatico e' un oggetto a se').

    Asse ruota = X. Angolo attorno all'asse e raggio normalizzato dal bbox del singolo pneumatico.
    Il disegno (3 scanalature circonferenziali + lamelle a zig-zag) sta solo sulla fascia esterna.
    """
    m, nt, p = nuovo("IC_Pneumatico")
    imposta(p, **{"Base Color": (0.022, 0.022, 0.024), "Sheen Weight": 0.15, "Sheen Roughness": 0.6})
    _variazione_rugosita(nt, p, 0.72, 0.86, 10.0)
    if nm:
        _aggiungi_normal_map(nt, p, nm)
        return m
    tc = nodo(nt, "ShaderNodeTexCoord", -1600, -300)
    sep = nodo(nt, "ShaderNodeSeparateXYZ", -1400, -300)
    link(nt, tc.outputs["Generated"], sep.inputs[0])
    cy = math_(nt, "SUBTRACT", sep.outputs["Y"], 0.5, -1200, -250)
    cz = math_(nt, "SUBTRACT", sep.outputs["Z"], 0.5, -1200, -350)
    ang = math_(nt, "ARCTAN2", cz, cy, -1000, -300)
    r = math_(nt, "SQRT", math_(nt, "ADD", math_(nt, "MULTIPLY", cy, cy), math_(nt, "MULTIPLY", cz, cz)), None, -900, -400)
    r = math_(nt, "MULTIPLY", r, 2.0, -800, -400)
    # lamelle: 64 attorno, sfasate a zig-zag sulla larghezza
    zig = math_(nt, "PINGPONG", sep.outputs["X"], 0.25, -1000, -150)
    a = math_(nt, "MULTIPLY_ADD", ang, 64 / (2 * math.pi), -800, -200)
    a.node.inputs[2].default_value = 0.0
    a = math_(nt, "ADD", a, math_(nt, "MULTIPLY", zig, 1.6), -700, -200)
    fr = math_(nt, "FRACT", a, None, -600, -200)
    lam = math_(nt, "GREATER_THAN", fr, 0.14, -500, -200)
    # 3 scanalature circonferenziali
    g = None
    for i, gx in enumerate((0.28, 0.5, 0.72)):
        d = math_(nt, "ABSOLUTE", math_(nt, "SUBTRACT", sep.outputs["X"], gx), None, -800, -500 - 60 * i)
        s = math_(nt, "GREATER_THAN", d, 0.035, -650, -500 - 60 * i)
        g = s if g is None else math_(nt, "MULTIPLY", g, s)
    h = math_(nt, "MULTIPLY", lam, g, -400, -300)
    fascia = math_(nt, "GREATER_THAN", r, 0.9, -500, -450)
    # fuori dalla fascia esterna niente disegno (h = 1)
    inv = math_(nt, "SUBTRACT", 1.0, fascia, -400, -450)
    h = math_(nt, "MAXIMUM", h, inv, -250, -350)
    b = nodo(nt, "ShaderNodeBump", 0, -400, Strength=0.9, Distance=0.012)
    link(nt, h, b.inputs["Height"])
    link(nt, b.outputs["Normal"], p.inputs["Normal"])
    return m


# ---------------------------------------------------------------------------- nostri pezzi
def pvc_telo(img_colore, img_maschera, lung_m, alt_m, nome="IC_PVC"):
    """PVC spalmato lucido. UV del telo: u 0..1 dal davanti al retro, v 0..1 dal basso all'alto.

    - colore: grafica (blu notte, logo ufficiale, fascia rifrangente, angolari) da texture;
    - riflesso: lucido ma non a specchio, con rugosita' che varia (aloni, polvere sul fondo);
    - trama del tessuto in poliestere sotto la spalmatura, visibile solo nei primi piani;
    - orlo inferiore con doppia cucitura (si vede nei dettagli "cuciti a mano");
    - lato interno: rosso pieno piu' scuro, niente logo a specchio.
    """
    m, nt, p = nuovo(nome)
    imposta(p, **{"Coat Weight": 0.45, "Coat Roughness": 0.1, "Coat IOR": 1.48, "Specular IOR Level": 0.55})
    uv = nodo(nt, "ShaderNodeUVMap", -1800, 0)
    uv.uv_map = "UVTelo"
    col = nodo(nt, "ShaderNodeTexImage", -1300, 200)
    col.image = img_colore
    col.interpolation = "Cubic"
    msk = nodo(nt, "ShaderNodeTexImage", -1300, -100)
    msk.image = img_maschera
    img_maschera.colorspace_settings.name = "Non-Color"
    link(nt, uv.outputs["UV"], col.inputs["Vector"])
    link(nt, uv.outputs["UV"], msk.inputs["Vector"])
    # coordinate in metri sul telo
    sep = nodo(nt, "ShaderNodeSeparateXYZ", -1500, -500)
    link(nt, uv.outputs["UV"], sep.inputs[0])
    um = math_(nt, "MULTIPLY", sep.outputs["X"], lung_m, -1300, -450)
    vm = math_(nt, "MULTIPLY", sep.outputs["Y"], alt_m, -1300, -550)
    # orlo inferiore: doppia cucitura a 25 e 33 mm dal bordo, punti da 4 mm ogni 6 mm
    punti = math_(nt, "LESS_THAN", math_(nt, "FRACT", math_(nt, "MULTIPLY", um, 1 / 0.006)), 0.66, -1000, -450)
    righe = None
    for i, hv in enumerate((0.025, 0.033, alt_m - 0.03)):
        d = math_(nt, "ABSOLUTE", math_(nt, "SUBTRACT", vm, hv), None, -1100, -650 - 60 * i)
        s = math_(nt, "LESS_THAN", d, 0.0008, -950, -650 - 60 * i)
        righe = s if righe is None else math_(nt, "MAXIMUM", righe, s)
    cuciture = math_(nt, "MULTIPLY", punti, righe, -800, -550)
    # trama del poliestere: due onde incrociate a passo 1,1 mm
    tr = None
    for i, coord in enumerate((um, vm)):
        s = math_(nt, "SINE", math_(nt, "MULTIPLY", coord, 2 * math.pi / 0.0011), None, -1000, -850 - 60 * i)
        tr = s if tr is None else math_(nt, "ADD", tr, s)
    altezza = math_(nt, "ADD", math_(nt, "MULTIPLY", tr, 0.08), math_(nt, "MULTIPLY", cuciture, -1.0), -600, -700)
    bump = nodo(nt, "ShaderNodeBump", -300, -650, Strength=0.12, Distance=0.0008)
    link(nt, vicino(nt, 0.12, da=0.8, a=2.5), bump.inputs["Strength"])
    link(nt, altezza, bump.inputs["Height"])
    link(nt, bump.outputs["Normal"], p.inputs["Normal"])
    # colore: filo un po' piu' chiaro sulle cuciture; retro rosso scuro
    filo = nodo(nt, "ShaderNodeMix", -700, 250)
    filo.data_type = "RGBA"
    filo.inputs["B"].default_value = (*lin((0.62, 0.64, 0.7)), 1)  # filo grigio chiaro
    link(nt, math_(nt, "MULTIPLY", cuciture, vicino(nt, 1.0, -900, 600, 1.5, 4.0)), filo.inputs["Factor"])
    link(nt, col.outputs["Color"], filo.inputs["A"])
    geo = nodo(nt, "ShaderNodeNewGeometry", -700, 450)
    retro = nodo(nt, "ShaderNodeMix", -450, 300)
    retro.data_type = "RGBA"
    retro.inputs["B"].default_value = (0.012, 0.016, 0.03, 1)  # interno: blu scurissimo, niente logo
    link(nt, geo.outputs["Backfacing"], retro.inputs["Factor"])
    link(nt, filo.outputs["Result"], retro.inputs["A"])
    link(nt, retro.outputs["Result"], p.inputs["Base Color"])
    # rugosita': PVC lucido 0,16-0,26 con aloni; fascia rifrangente 0,1 e un po' metallica
    f = _rumore(nt, 0.6, -900, 0, "Object", 2.0)
    mr = nodo(nt, "ShaderNodeMapRange", -600, 0)
    mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = 0.3, 0.7
    mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = 0.18, 0.24
    link(nt, f, mr.inputs["Value"])
    rug = nodo(nt, "ShaderNodeMix", -300, 50)
    rug.data_type = "FLOAT"
    rug.inputs["B"].default_value = 0.1
    link(nt, msk.outputs["Color"], rug.inputs["Factor"])
    link(nt, mr.outputs["Result"], rug.inputs["A"])
    link(nt, rug.outputs["Result"], p.inputs["Roughness"])
    met = math_(nt, "MULTIPLY", msk.outputs["Color"], 0.55, -300, -150)
    link(nt, met, p.inputs["Metallic"])
    return m


def cinghia(colore=(0.014, 0.014, 0.016)):
    """Nastro in poliestere (colore del telo, come nel riferimento) a trama diagonale con due cuciture grigie (UV: u larghezza 0..1, v metri)."""
    m, nt, p = nuovo("IC_Cinghia")
    imposta(p, **{"Base Color": colore, "Roughness": 0.62, "Sheen Weight": 0.6,
                  "Sheen Roughness": 0.35, "Sheen Tint": (0.6, 0.6, 0.65)})
    uv = nodo(nt, "ShaderNodeUVMap", -1500, 0)
    uv.uv_map = "UVCinghia"
    sep = nodo(nt, "ShaderNodeSeparateXYZ", -1300, 0)
    link(nt, uv.outputs["UV"], sep.inputs[0])
    u, v = sep.outputs["X"], sep.outputs["Y"]
    # trama a spina diagonale, passo 1,4 mm (larghezza nastro 50 mm)
    diag = math_(nt, "ADD", math_(nt, "MULTIPLY", u, 0.05), v, -1100, -200)
    tr = math_(nt, "SINE", math_(nt, "MULTIPLY", diag, 2 * math.pi / 0.0014), None, -900, -200)
    # cuciture a 4 mm dai bordi: punti da 5 mm ogni 7 mm
    punti = math_(nt, "LESS_THAN", math_(nt, "FRACT", math_(nt, "MULTIPLY", v, 1 / 0.007)), 0.7, -900, -400)
    righe = None
    for i, uu in enumerate((0.09, 0.91)):
        d = math_(nt, "ABSOLUTE", math_(nt, "SUBTRACT", u, uu), None, -1100, -500 - 60 * i)
        s = math_(nt, "LESS_THAN", d, 0.022, -950, -500 - 60 * i)
        righe = s if righe is None else math_(nt, "MAXIMUM", righe, s)
    cuc = math_(nt, "MULTIPLY", punti, righe, -700, -450)
    col = nodo(nt, "ShaderNodeMix", -400, 200)
    col.data_type = "RGBA"
    col.inputs["A"].default_value = (*colore, 1)
    col.inputs["B"].default_value = (0.32, 0.32, 0.34, 1)
    link(nt, math_(nt, "MULTIPLY", cuc, vicino(nt, 1.0, -900, 600, 1.5, 4.0)), col.inputs["Factor"])
    link(nt, col.outputs["Result"], p.inputs["Base Color"])
    h = math_(nt, "ADD", math_(nt, "MULTIPLY", tr, 0.1), math_(nt, "MULTIPLY", cuc, 0.6), -500, -300)
    b = nodo(nt, "ShaderNodeBump", -250, -300, Strength=0.35, Distance=0.0012)
    link(nt, vicino(nt, 0.35, da=0.8, a=2.5), b.inputs["Strength"])
    link(nt, h, b.inputs["Height"])
    link(nt, b.outputs["Normal"], p.inputs["Normal"])
    return m


def acciaio_inox():
    m, nt, p = nuovo("IC_Inox")
    imposta(p, **{"Base Color": (0.8, 0.8, 0.82), "Metallic": 1.0, "Anisotropic": 0.55})
    _variazione_rugosita(nt, p, 0.16, 0.28, 30.0)
    return m


def gomma_impugnatura():
    m, nt, p = nuovo("IC_Impugnatura")
    imposta(p, **{"Base Color": lin((0.62, 0.05, 0.05)), "Roughness": 0.5, "Sheen Weight": 0.2})
    f = _rumore(nt, 1400.0, y=-400, dettaglio=0.0)
    b = nodo(nt, "ShaderNodeBump", 0, -400, Strength=0.15, Distance=0.0004)
    link(nt, vicino(nt, 0.15), b.inputs["Strength"])
    link(nt, f, b.inputs["Height"])
    link(nt, b.outputs["Normal"], p.inputs["Normal"])
    return m


def cartone_filmato():
    m, nt, p = nuovo("IC_Carico")
    imposta(p, **{"Coat Weight": 1.0, "Coat IOR": 1.45})
    f = _rumore(nt, 4.0, -900, 200, "Object", 4.0)
    cr = nodo(nt, "ShaderNodeValToRGB", -600, 200)
    cr.color_ramp.elements[0].color = (*lin((0.45, 0.31, 0.18)), 1)
    cr.color_ramp.elements[1].color = (*lin((0.62, 0.46, 0.3)), 1)
    link(nt, f, cr.inputs["Fac"])
    link(nt, cr.outputs["Color"], p.inputs["Base Color"])
    imposta(p, Roughness=0.7)
    # film estensibile: riflesso a strisce orizzontali
    tc = nodo(nt, "ShaderNodeTexCoord", -1100, -300)
    w = nodo(nt, "ShaderNodeTexWave", -900, -300, Scale=6.0, Distortion=4.0, Detail=3.0)
    w.bands_direction = "Z"
    link(nt, tc.outputs["Object"], w.inputs["Vector"])
    mr = nodo(nt, "ShaderNodeMapRange", -600, -300)
    mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = 0.03, 0.22
    link(nt, w.outputs["Fac"], mr.inputs["Value"])
    link(nt, mr.outputs["Result"], p.inputs["Coat Roughness"])
    return m


def legno_pallet():
    m, nt, p = nuovo("IC_Pallet")
    f = _rumore(nt, 9.0, -900, 200, "Object", 6.0)
    cr = nodo(nt, "ShaderNodeValToRGB", -600, 200)
    cr.color_ramp.elements[0].color = (*lin((0.5, 0.38, 0.24)), 1)
    cr.color_ramp.elements[1].color = (*lin((0.7, 0.57, 0.4)), 1)
    link(nt, f, cr.inputs["Fac"])
    link(nt, cr.outputs["Color"], p.inputs["Base Color"])
    imposta(p, Roughness=0.8)
    return m


def pianale():
    m, nt, p = nuovo("IC_Pianale")
    imposta(p, **{"Base Color": lin((0.16, 0.09, 0.05)), "Coat Weight": 0.3, "Coat Roughness": 0.25})
    _variazione_rugosita(nt, p, 0.35, 0.55, 2.0)
    return m


# ---------------------------------------------------------------------------- applicazione
def applica(objs, cfg):
    """Sostituisce il materiale di ogni pezzo secondo il suo ruolo. Ritorna {ruolo: numero di pezzi}."""
    cache = {}

    def per(ruolo, nm):
        chiave = (ruolo, nm[0].name if nm else None)
        if chiave in cache:
            return cache[chiave]
        fabbrica = {
            "vernice": lambda: vernice(hex_rgb(cfg["colore_cabina"])),
            "portale": lambda: vernice(hex_rgb(cfg["colore_portale"]), "IC_Portale", metallizzata=False),
            "alluminio_porte": lambda: alluminio(nm),
            "telaio": lambda: telaio(hex_rgb(cfg["colore_telaio"]), nm),
            "vetro": vetro,
            "specchio": specchio,
            "cromo": cromo,
            "alluminio": lambda: alluminio(nm),
            "cerchio": lambda: cerchio(nm),
            "plastica": lambda: plastica(nm),
            "interni": interni,
            "tetto_telo": tetto_telo,
            "luce_ant": luce_anteriore,
            "luce_post": luce_posteriore,
            "pneumatico": lambda: pneumatico(nm),
        }.get(ruolo)
        m = fabbrica() if fabbrica else None
        if m is not None and nm:
            m = m.copy()  # materiale con la normal map di quel pezzo
        cache[chiave] = m
        return m

    conta = {}
    for o in list(objs):
        r = o["ruolo"]
        conta[r] = conta.get(r, 0) + 1
        if o.hide_render or r == "originale":
            continue
        orig = o.data.materials[0] if o.data.materials else None
        nm = _normal_map_originale(orig)
        if r == "pneumatico" and not nm:
            for pezzo in _separa_parti(o):
                pezzo.data.materials.clear()
                pezzo.data.materials.append(per(r, None))
            continue
        m = per(r, nm)
        if m is not None:
            o.data.materials.clear()
            o.data.materials.append(m)
    return conta


def _separa_parti(o):
    """Un oggetto per pneumatico, con l'origine al centro: serve alle coordinate Generated del battistrada."""
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    # gli import glTF/FBX staccano i vertici agli spigoli vivi: prima li riunisco, se no ogni faccia e' un "pezzo"
    bpy.ops.mesh.remove_doubles(threshold=0.0005)
    bpy.ops.mesh.separate(type="LOOSE")
    bpy.ops.object.mode_set(mode="OBJECT")
    parti = list(bpy.context.selected_objects)
    for pz in parti:
        pz["ruolo"] = "pneumatico"
    return parti

"""Il nostro telo laterale (sostituisce quello del modello): PVC con pieghe vere, cinghie, cricchetti.

Racconto (lato camera, X negativo):
- fotogrammi 1-8: telo raccolto sul davanti a fisarmonica, si vede il carico sul pianale (fotogramma 1 = poster);
- 8-54: il telo scorre sulla guida fino al palo posteriore, le pieghe si distendono e il logo si compone;
- 54-62: si assesta (resta un po' lasco tra una cinghia e l'altra);
- 64-114: onda dei cricchetti dal davanti al retro: tre colpi di leva ciascuno, il telo si tende
  e compaiono le pieghe di trazione attorno agli attacchi.
Lato destro: telo gia' chiuso e teso, fermo (serve solo per riflessi e scorci).

La geometria e' una funzione analitica pos(u, v, t) del punto di tessuto (u lungo il telo dal davanti,
v dal basso): le shape key (una ogni 2 fotogrammi, interpolazione lineare) la campionano, quindi il motion blur
di deformazione di Cycles funziona e lo stesso punto di tessuto resta lo stesso vertice (niente pieghe che
"scivolano"). I cricchetti sono posati con la stessa funzione.
"""
import math

import bpy
import mathutils
import numpy as np

from . import cricchetto, materiali
from .config import (
    ASSETS, LAVORO, TELO_APERTO_FINO, TELO_ASSESTATO_A, TELO_CHIUSO_A, TENSIONE, TENSIONE_PER_CRICCHETTO,
    hex_rgb, lin,
)

PASSO_CINGHIE = 0.65      # m
LARGH_CINGHIA = 0.05      # m
RISOLUZIONE = 0.035       # m tra due vertici del telo
D0 = 0.24                 # frazione di lunghezza occupata dal telo raccolto
V_FASCIA = 0.17          # altezza della fascia bassa (frazione): ci stanno cinghie e cricchetti
V_CRICCHETTO = 0.085      # altezza del cricchetto sul telo (frazione), nella fascia bassa come nel riferimento
LASCO = 0.03              # m di pancia tra le cinghie a telo chiuso e non teso
TESO = 0.01               # m di pancia residua a telo teso
APERTURA_LEVA = math.radians(105)


def _smooth(x):
    x = np.clip(x, 0.0, 1.0)
    return x * x * (3 - 2 * x)


# ---------------------------------------------------------------------------- grafica
def texture(zona, cfg, lato):
    """Grafica del telo come nell'immagine di riferimento. `lato` -1 sinistro (X negativo), +1 destro.

    Nella texture l'asse x va da sinistra a destra come lo vede chi guarda quel fianco da fuori:
    sul fianco sinistro (visto da X negativo) a sinistra c'e' il retro, sul destro il davanti.
    Il logo sta verso il retro su entrambi i fianchi (logo_u = posizione dal davanti).
    """
    from PIL import Image, ImageDraw

    L, H = zona["y1"] - zona["y0"], zona["z1"] - zona["z0"]
    W = 8192
    Hpx = round(W * H / L)
    ppm = W / L
    telo = tuple(round(c * 255) for c in hex_rgb(cfg["colore_telo"]))
    img = Image.new("RGB", (W, Hpx), telo)
    mask = Image.new("L", (W, Hpx), 0)
    d, dm = ImageDraw.Draw(img), ImageDraw.Draw(mask)
    # fascia bassa (sormonta il longherone, ci stanno i cricchetti): stesso blu, appena piu' scuro per l'usura
    y_fascia = round(Hpx * 0.83)
    scuro = tuple(round(c * 0.9) for c in telo)
    d.rectangle([0, y_fascia, W, Hpx], fill=scuro)
    # linea rifrangente tratteggiata bianca sopra la fascia (segnalazione di contorno)
    y0r, y1r = round(Hpx * 0.795), round(Hpx * 0.795 + 0.05 * ppm)
    x = round(0.06 * ppm)
    while x < W - 0.06 * ppm:
        x1 = x + round(0.25 * ppm)
        d.rectangle([x, y0r, x1, y1r], fill=(236, 239, 243))
        dm.rectangle([x, y0r, x1, y1r], fill=255)
        x = x1 + round(0.06 * ppm)
    # angolari rifrangenti in alto ai due estremi
    for lato_x in (0, 1):
        bx = round(0.1 * ppm) if lato_x == 0 else W - round(0.1 * ppm)
        by = round(0.1 * ppm)
        braccio, sp = round(0.28 * ppm), round(0.05 * ppm)
        sx = 1 if lato_x == 0 else -1
        for rect in ([bx, by, bx + sx * braccio, by + sp], [bx, by, bx + sx * sp, by + braccio]):
            r = [min(rect[0], rect[2]), rect[1], max(rect[0], rect[2]), rect[3]]
            d.rectangle(r, fill=(236, 239, 243))
            dm.rectangle(r, fill=255)
    # logo ufficiale (dal file SVG del sito, rasterizzato in assets/logo-telo.png)
    logo = Image.open(ASSETS / "logo-telo.png").convert("RGBA")
    logo = logo.crop(logo.getbbox())
    lh = round(Hpx * 0.66)
    logo = logo.resize((round(logo.width * lh / logo.height), lh), Image.LANCZOS)
    u_logo = cfg["logo_u"] if lato > 0 else 1 - cfg["logo_u"]
    img.paste(logo, (round(u_logo * W - logo.width / 2), round(Hpx * 0.06)), logo)

    LAVORO.mkdir(parents=True, exist_ok=True)
    nome = "sx" if lato < 0 else "dx"
    pc, pm = LAVORO / f"telo_{nome}.png", LAVORO / f"telo_{nome}_mask.png"
    img.save(pc)
    mask.save(pm)
    ic = bpy.data.images.load(str(pc), check_existing=False)
    im = bpy.data.images.load(str(pm), check_existing=False)
    ic.pack()
    im.pack()
    return ic, im


# ---------------------------------------------------------------------------- funzione del tessuto
class Telo:
    def __init__(self, zona, lato, animato):
        self.y0, self.z0 = zona["y0"], zona["z0"]
        self.L = zona["y1"] - zona["y0"]
        self.H = zona["z1"] - zona["z0"]
        self.lato = lato
        self.x0 = zona["x"] if lato < 0 else -zona["x"]
        self.animato = animato
        self.n = max(4, round(self.L / PASSO_CINGHIE))
        self.uk = (np.arange(self.n) + 0.5) / self.n
        self.p_m = self.L / (2 * self.n)  # mezza piega = mezzo passo: le cinghie cadono sui nodi
        rng = np.random.default_rng(7 if lato < 0 else 11)
        self.r_piega = rng.uniform(0.8, 1.15, 2 * self.n + 4)
        self._tab = self._tabella_ampiezza()
        # cricchetto "eroe" per il macro: il quarto dal retro
        self.k_eroe = self.n - 4
        t0, t1 = TENSIONE
        self.t_k = np.array([
            t0 + (t1 - TENSIONE_PER_CRICCHETTO - t0) * (k / self.k_eroe) if k <= self.k_eroe
            else t1 - TENSIONE_PER_CRICCHETTO + (k - self.k_eroe) * 3.0
            for k in range(self.n)
        ])

    def _tabella_ampiezza(self):
        """Ampiezza della piega per frazione d: la lunghezza d'arco di mezza piega deve restare p_m."""
        s = np.linspace(0, 1, 128)
        ds = []
        for d in np.linspace(0.15, 1.0, 120):
            lam = self.p_m * d
            lo, hi = 0.0, self.p_m
            for _ in range(40):
                a = (lo + hi) / 2
                x = a * np.abs(np.sin(np.pi * s)) ** 0.9
                y = s * lam
                lung = np.sum(np.hypot(np.diff(x), np.diff(y)))
                lo, hi = (a, hi) if lung < self.p_m else (lo, a)
            ds.append((d, min(a, 0.17)))
        return np.array(ds)

    # stato nel tempo
    def d(self, t):
        if not self.animato:
            return 1.0
        s = (t - TELO_APERTO_FINO) / (TELO_CHIUSO_A - TELO_APERTO_FINO)
        return D0 + (1 - D0) * float(_smooth(s))

    def tensione(self, t):
        """0..1 per cinghia: tre colpi di leva, ogni colpo tira un terzo."""
        if not self.animato:
            return np.ones(self.n)
        s = np.clip((t - self.t_k) / TENSIONE_PER_CRICCHETTO, 0, 1)
        return _smooth(s * 1.05)

    def leva(self, t):
        """Angolo della leva per cinghia: tre pompate e chiusura."""
        if not self.animato:
            return np.zeros(self.n)
        s = np.clip((t - self.t_k) / TENSIONE_PER_CRICCHETTO, 0, 1)
        ang = APERTURA_LEVA * np.abs(np.sin(3 * np.pi * s)) ** 0.8
        return np.where((s > 0) & (s < 1), ang, 0.0)

    def pos(self, U, V, t, sporgenza=0.0):
        U, V = np.asarray(U, float), np.asarray(V, float)
        d = self.d(t)
        dd = (self.d(t + 0.5) - self.d(t - 0.5)) * self.L      # m/fotogramma di avanzamento del bordo
        a = float(np.interp(d, self._tab[:, 0], self._tab[:, 1])) if d < 0.999 else 0.0
        Hm = V * self.H
        um = U * self.L
        phi = um / self.p_m
        r = self.r_piega[np.clip(np.floor(phi).astype(int), 0, len(self.r_piega) - 1)]
        pieghe = a * r * np.abs(np.sin(np.pi * phi)) ** 0.9 * (0.8 + 0.2 * (1 - V))
        y = self.y0 + um * d - 0.35 * (1 - V) ** 1.5 * U * dd
        # pancia tra le cinghie, che cala con la tensione di quelle due cinghie
        T = self.tensione(t)
        s = U * self.n - 0.5
        j = np.floor(s).astype(int)
        fr = s - j
        Tl = np.where(j < 0, 1.0, T[np.clip(j, 0, self.n - 1)])
        Tr = np.where(j + 1 >= self.n, 1.0, T[np.clip(j + 1, 0, self.n - 1)])
        Tp = 0.5 * (Tl + Tr)
        chiuso = float(_smooth((d - 0.9) / 0.1))
        pancia = chiuso * (LASCO * (1 - Tp) + TESO * Tp) * np.sin(np.pi * fr) * np.sin(np.pi * np.clip(V, 0, 1)) ** 0.7
        # orlo: lasco sporge in fuori, teso viene tirato contro il longherone
        orlo = chiuso * 0.03 * (1 - Tp) * (1 - np.clip(V, 0, 1)) ** 4
        # pieghe di trazione a raggiera attorno all'attacco della cinghia piu' vicina
        k = np.clip(np.round(U * self.n - 0.5).astype(int), 0, self.n - 1)
        du = (U - self.uk[k]) * self.L
        dv = Hm - V_CRICCHETTO * self.H
        rr = np.hypot(du, dv)
        ang = np.arctan2(dv, du)
        trazione = chiuso * 0.004 * T[k] * np.exp(-rr / 0.45) * _smooth((rr - 0.05) / 0.12) * np.sin(ang * 28)
        # irregolarita' del tessuto e cedimento tra i rulli in alto
        rumore = 0.0025 * np.sin(um * 2.1 + Hm * 1.3) * np.sin(Hm * 3.7 - um * 0.7)
        cedimento = 0.006 * np.sin(np.pi * phi) ** 2 * _smooth((V - 0.94) / 0.06) * (1 - 0.6 * Tp)
        x = self.x0 + self.lato * (pieghe + pancia + orlo + trazione + rumore + sporgenza)
        z = self.z0 + Hm - cedimento
        return x, y, z

    def frame_cricchetto(self, k, t):
        """Posizione e orientamento (matrice 3x3: X uscente, Y lungo il telo, Z su) del cricchetto k."""
        e = 1e-3
        u, v = self.uk[k], V_CRICCHETTO
        p = np.array(self.pos(u, v, t, 0.003)).ravel()
        pu = np.array(self.pos(u + e, v, t)).ravel() - np.array(self.pos(u - e, v, t)).ravel()
        pv = np.array(self.pos(u, v + e, t)).ravel() - np.array(self.pos(u, v - e, t)).ravel()
        zz = mathutils.Vector(pv).normalized()
        yy = mathutils.Vector(pu).normalized()
        xx = yy.cross(zz).normalized()
        if xx.x * self.lato < 0:
            xx = -xx
        yy = zz.cross(xx).normalized()
        m = mathutils.Matrix((xx, yy, zz)).transposed()
        return mathutils.Vector(p), m


# ---------------------------------------------------------------------------- mesh
def _mesh(t: Telo, nome, mat_pvc, mat_cinghia):
    nu = max(8, round(t.L / RISOLUZIONE))
    nv = max(8, round(t.H / RISOLUZIONE))
    gu, gv = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1))
    U = [gu.ravel()]
    V = [gv.ravel()]
    S = [np.zeros(gu.size)]
    facce, mat_idx, uv_t, uv_c = [], [], [], []
    for j in range(nv):
        for i in range(nu):
            a = j * (nu + 1) + i
            q = (a, a + 1, a + nu + 2, a + nu + 1)
            facce.append(q if t.lato > 0 else q[::-1])
            mat_idx.append(0)
    base = gu.size
    # cinghie: solo nella fascia bassa come nel riferimento (niente nastri sopra il logo),
    # da v = -0.02 (risvolto sotto l'orlo) all'altezza della fascia
    hw = LARGH_CINGHIA / 2 / t.L
    rows = np.linspace(-0.02, V_FASCIA, max(4, round(V_FASCIA * nv) + 2))
    for k in range(t.n):
        uu = np.array([t.uk[k] - hw, t.uk[k] + hw])
        cu, cv = np.meshgrid(uu, rows)
        U.append(cu.ravel())
        V.append(cv.ravel())
        S.append(np.full(cu.size, 0.0022))
        off = base
        for j in range(len(rows) - 1):
            a = off + j * 2
            q = (a, a + 1, a + 3, a + 2)
            facce.append(q if t.lato > 0 else q[::-1])
            mat_idx.append(1)
        base += cu.size
    t._U, t._V, t._S = np.concatenate(U), np.concatenate(V), np.concatenate(S)
    x, y, z = t.pos(t._U, t._V, 1, t._S)
    me = bpy.data.meshes.new(nome)
    me.from_pydata(np.stack([x, y, z], 1).tolist(), [], facce)
    me.materials.append(mat_pvc)
    me.materials.append(mat_cinghia)
    me.polygons.foreach_set("material_index", mat_idx)
    me.polygons.foreach_set("use_smooth", [True] * len(facce))
    lt, lc = me.uv_layers.new(name="UVTelo"), me.uv_layers.new(name="UVCinghia")
    vi = np.empty(len(me.loops), int)
    me.loops.foreach_get("vertex_index", vi)
    uu, vv = t._U[vi], t._V[vi]
    ut = 1 - uu if t.lato < 0 else uu
    lt.data.foreach_set("uv", np.stack([ut, np.clip(vv, 0, 1)], 1).ravel())
    # cinghia: u attraverso il nastro (0..1), v in metri lungo il nastro
    k = np.clip(np.round(uu * t.n - 0.5).astype(int), 0, t.n - 1)
    across = np.clip((uu - (t.uk[k] - hw)) / (2 * hw), 0, 1)
    lc.data.foreach_set("uv", np.stack([across, vv * t.H], 1).ravel())
    me.update()
    return me


def _shape_keys(ob, t: Telo, fotogrammi):
    ob.shape_key_add(name="Basis", from_mix=False)
    chiavi = []
    for f in fotogrammi[1:]:
        k = ob.shape_key_add(name=f"f{f:03d}", from_mix=False)
        x, y, z = t.pos(t._U, t._V, f, t._S)
        k.data.foreach_set("co", np.stack([x, y, z], 1).ravel())
        chiavi.append((f, k))
    prec = fotogrammi[0]
    for i, (f, k) in enumerate(chiavi):
        succ = chiavi[i + 1][0] if i + 1 < len(chiavi) else None
        for ff, val in ((prec, 0.0), (f, 1.0)) + (((succ, 0.0),) if succ else ()):
            k.value = val
            k.keyframe_insert("value", frame=ff)
        prec = f
    ad = ob.data.shape_keys.animation_data
    if ad and ad.action:
        from .camera import fcurves
        for fc in fcurves(ad.action):
            for kp in fc.keyframe_points:
                kp.interpolation = "LINEAR"


def costruisci(zona, cfg):
    col = bpy.data.collections.new("TeloDiRiso")
    bpy.context.scene.collection.children.link(col)
    inox = materiali.acciaio_inox()
    grip = materiali.gomma_impugnatura()
    corpo, leva = cricchetto.costruisci(inox, grip)
    mat_c = materiali.cinghia(lin(hex_rgb(cfg["colore_cinghie"])))
    L, H = zona["y1"] - zona["y0"], zona["z1"] - zona["z0"]
    teli = {}
    fine = int(TENSIONE[1] + 12)
    for lato, nome in ((-1, "sx"), (1, "dx")):
        animato = lato < 0
        ic, im = texture(zona, cfg, lato)
        pvc = materiali.pvc_telo(ic, im, L, H, nome=f"IC_PVC_{nome}")
        t = Telo(zona, lato, animato)
        me = _mesh(t, f"Telo_{nome}", pvc, mat_c)
        ob = bpy.data.objects.new(f"Telo_{nome}", me)
        col.objects.link(ob)
        if animato:
            _shape_keys(ob, t, [1] + list(range(TELO_APERTO_FINO, fine + 1, 2)))
        else:
            x, y, z = t.pos(t._U, t._V, fine, t._S)
            me.vertices.foreach_set("co", np.stack([x, y, z], 1).ravel())
            me.update()
        # cricchetti
        for k in range(t.n):
            c, lv = cricchetto.istanza(f"Cricchetto_{nome}_{k:02d}", corpo, leva, col)
            frames = [1] + list(range(TELO_APERTO_FINO, fine + 1, 2)) if animato else [fine]
            if animato:  # nella finestra della tensione chiavi a ogni fotogramma (la leva e' veloce)
                frames = sorted(set(frames) | set(range(int(t.t_k[k]) - 1, int(t.t_k[k] + TENSIONE_PER_CRICCHETTO) + 2)))
            for f in frames:
                p, m = t.frame_cricchetto(k, f)
                T = float(t.tensione(f)[k])
                # sciolto: il cricchetto pende un po' in fuori dal telo; teso: aderisce
                inclina = mathutils.Matrix.Rotation(math.radians(9) * (1 - T) * (1 if animato else 0), 3, "Y")
                q = (m @ inclina).to_quaternion()
                c.location = p
                c.rotation_quaternion = q
                lv.rotation_euler = (0, float(t.leva(f)[k]), 0)
                if animato:
                    c.keyframe_insert("location", frame=f)
                    c.keyframe_insert("rotation_quaternion", frame=f)
                    lv.keyframe_insert("rotation_euler", frame=f)
        teli[nome] = t
    _palo_posteriore(teli["sx"], col, inox)
    if cfg["carico"]:
        _carico(zona, col)
    return teli


def _palo_posteriore(t: Telo, col, inox):
    """Palo tenditelo sul bordo posteriore del telo sinistro: scorre con il telo."""
    bpy.ops.mesh.primitive_cylinder_add(radius=0.018, depth=t.H + 0.05, vertices=24)
    palo = bpy.context.object
    palo.name = "PaloTenditelo"
    for c in list(palo.users_collection):
        c.objects.unlink(palo)
    col.objects.link(palo)
    palo.data.materials.append(inox)
    for p in palo.data.polygons:
        p.use_smooth = True
    for f in [1] + list(range(TELO_APERTO_FINO, TELO_ASSESTATO_A + 2, 2)):
        x, y, z = t.pos(np.array([1.0]), np.array([0.5]), f, 0.0)
        palo.location = (float(x[0]) + t.lato * 0.02, float(y[0]) + 0.01, t.z0 + t.H / 2)
        palo.keyframe_insert("location", frame=f)


def _carico(zona, col):
    """Pallet con colli filmati sul pianale: si vedono solo a telo aperto."""
    rng = np.random.default_rng(3)
    legno, scatola, pian = materiali.legno_pallet(), materiali.cartone_filmato(), materiali.pianale()
    larg = abs(zona["x"]) * 2 - 0.1
    z_pian = zona["z0"] + 0.1
    bpy.ops.mesh.primitive_cube_add(size=1)
    p = bpy.context.object
    p.name = "Pianale"
    p.scale = (larg, zona["y1"] - zona["y0"], 0.04)
    p.location = (0, (zona["y0"] + zona["y1"]) / 2, z_pian - 0.02)
    p.data.materials.append(pian)
    oggetti = [p]
    h_max = zona["z1"] - z_pian - 0.15
    y = zona["y0"] + 0.1
    while y + 1.2 < zona["y1"] - 0.05:
        for xc in (-0.82, 0.0, 0.82):
            if abs(xc) + 0.4 > larg / 2:
                continue
            bpy.ops.mesh.primitive_cube_add(size=1)
            pl = bpy.context.object
            pl.scale = (0.8, 1.2, 0.144)
            pl.location = (xc, y + 0.6, z_pian + 0.072)
            pl.data.materials.append(legno)
            h = float(rng.uniform(0.9, min(1.75, h_max)))
            bpy.ops.mesh.primitive_cube_add(size=1)
            bx = bpy.context.object
            bx.scale = (0.78 - rng.uniform(0, 0.04), 1.18 - rng.uniform(0, 0.05), h)
            bx.location = (xc + rng.uniform(-0.01, 0.01), y + 0.6, z_pian + 0.144 + h / 2)
            bx.rotation_euler.z = rng.uniform(-0.015, 0.015)
            bx.data.materials.append(scatola)
            b = bx.modifiers.new("Smusso", "BEVEL")
            b.width, b.segments = 0.02, 3
            oggetti += [pl, bx]
        y += 1.22
    for o in oggetti:
        for c in list(o.users_collection):
            c.objects.unlink(o)
        col.objects.link(o)

"""Percorso camera continuo (nessuno stacco), separato per desktop e telefono.

I punti di controllo sono espressi rispetto al telo, non in metri assoluti, cosi' valgono per qualunque modello:
  P(u, z, d) = punto a distanza d (m) fuori dal fianco sinistro, alla quota z (m), alla frazione u della
  lunghezza del telo (0 = davanti, 1 = retro; negativo = verso il muso del trattore).
Interpolazione Catmull-Rom non uniforme sui fotogrammi (velocita' continua), poi una leggera media mobile
gaussiana; una chiave a OGNI fotogramma (lineare), cosi' il motion blur legge il movimento vero.
controlla() misura il movimento a schermo fotogramma per fotogramma e segnala gli scatti.
"""
import math

import bpy
import mathutils
import numpy as np

from .config import TOTAL_FRAMES
from .telo import V_CRICCHETTO


def fcurves(action):
    """Blender 5: f-curve nei layer/strip/channelbag; fallback per le versioni vecchie."""
    if hasattr(action, "fcurves") and action.fcurves:
        return list(action.fcurves)
    out = []
    for layer in getattr(action, "layers", []):
        for strip in layer.strips:
            for cb in strip.channelbags:
                out.extend(cb.fcurves)
    return out


def punti_controllo(serie, zona, info, telo_sx, zoom=1.0):
    """(fotogramma, camera, mira, focale mm, f-stop, (shift_x, shift_y)).

    Lo shift dell'obiettivo sposta l'inquadratura senza cambiare la prospettiva: su desktop il camion sta nei
    2/3 destri (testi a sinistra), sul telefono nei 2/3 bassi (testi in alto). Dal fianco sinistro il retro del
    semirimorchio e' a sinistra dello schermo e il muso a destra; il logo (verso il retro) resta a destra della mira.
    `zoom` (impostazioni.json "camera_distanza") allontana/avvicina solo le inquadrature larghe.
    """
    L = zona["y1"] - zona["y0"]
    H = zona["z1"] - zona["z0"]
    x0, y0, z0 = zona["x"], zona["y0"], zona["z0"]
    um = (info["y_muso"] - y0) / L

    def P(u, z, d):
        if d > 2.5:
            d *= zoom
        return (x0 - d, y0 + u * L, z)

    ue = float(telo_sx.uk[telo_sx.k_eroe])  # cricchetto del macro
    zr = z0 + V_CRICCHETTO * H
    ze = z0 + H * 0.5
    zl = z0 + H * 0.62                      # centro del logo
    ul = cfg_logo_u()
    if serie == "desktop":
        return [
            (1, P(um - 0.5, 2.0, 10.5), P(0.18, 1.95, 0), 30, 11, (-0.06, 0)),
            (8, P(um - 0.47, 1.98, 10.1), P(0.19, 1.95, 0), 30, 11, (-0.06, 0)),
            (30, P(0.05, 1.9, 8.0), P(0.45, 2.2, 0), 28, 11, (-0.08, 0)),
            (54, P(0.72, 1.9, 7.4), P(0.9, ze, 0), 30, 11, (-0.06, 0)),
            (66, P(0.74, 1.45, 4.6), P(0.83, zr + 0.35, 0), 34, 8, (-0.05, 0)),
            (84, P(ue + 0.03, 1.3, 2.0), P(ue + 0.01, zr + 0.05, 0), 42, 5.6, (-0.03, 0)),
            (97, P(ue + 0.012, zr + 0.1, 0.8), P(ue, zr, -0.02), 50, 2.8, (0, 0)),
            (106, P(ue + 0.004, zr + 0.14, 0.7), P(ue, zr + 0.02, -0.02), 50, 2.8, (0, 0)),
            (118, P(ue - 0.012, zr + 0.45, 1.6), P(ue - 0.01, zr + 0.4, 0), 45, 5.6, (-0.02, 0)),
            (131, P(0.5, zl + 0.1, 5.0), P(ul, zl, 0), 36, 8, (-0.08, 0)),
            (150, P(um - 0.55, 2.4, 11.0), P(0.2, 2.0, 0), 30, 11, (-0.06, 0)),
        ]
    return [
        (1, P(um - 0.45, 1.6, 6.0), P(-0.05, 2.25, 0), 24, 11, (0, 0.1)),
        (8, P(um - 0.43, 1.6, 5.8), P(-0.04, 2.25, 0), 24, 11, (0, 0.1)),
        (30, P(0.15, 1.5, 5.8), P(0.45, 2.4, 0), 22, 11, (0, 0.1)),
        (54, P(0.72, 1.5, 6.0), P(0.88, 2.5, 0), 24, 11, (0, 0.1)),
        (66, P(0.76, 1.3, 3.6), P(0.83, zr + 0.5, 0), 28, 8, (0, 0.08)),
        (84, P(ue + 0.02, 1.25, 1.7), P(ue, zr + 0.15, 0), 34, 5.6, (0, 0.06)),
        (97, P(ue + 0.008, zr + 0.08, 0.75), P(ue, zr + 0.02, -0.02), 40, 2.8, (0, 0.04)),
        (106, P(ue + 0.003, zr + 0.12, 0.66), P(ue, zr + 0.04, -0.02), 40, 2.8, (0, 0.04)),
        (118, P(ue - 0.012, zr + 0.45, 1.5), P(ue - 0.01, zr + 0.42, 0), 34, 5.6, (0, 0.03)),
        (131, P(0.52, zl - 0.2, 4.6), P(ul, zl + 0.05, 0), 28, 8, (0, 0.05)),
        (150, P(um - 0.5, 1.7, 6.4), P(-0.03, 2.15, 0), 24, 11, (0, -0.02)),
    ]


_LOGO_U = [0.8]


def cfg_logo_u():
    return _LOGO_U[0]


def _catmull_rom(ts, vals, t):
    """Catmull-Rom non uniforme (Barry-Goldman) con nodi = fotogrammi: C1 nel tempo."""
    ts = np.asarray(ts, float)
    vals = np.asarray(vals, float)
    i = int(np.clip(np.searchsorted(ts, t) - 1, 0, len(ts) - 2))
    i0, i1, i2, i3 = max(i - 1, 0), i, i + 1, min(i + 2, len(ts) - 1)
    t0, t1, t2, t3 = ts[i0], ts[i1], ts[i2], ts[i3]
    p0, p1, p2, p3 = vals[i0], vals[i1], vals[i2], vals[i3]
    if i0 == i1:
        t0, p0 = t1 - (t2 - t1), p1 - (p2 - p1)
    if i3 == i2:
        t3, p3 = t2 + (t2 - t1), p2 + (p2 - p1)
    a1 = (t1 - t) / (t1 - t0) * p0 + (t - t0) / (t1 - t0) * p1
    a2 = (t2 - t) / (t2 - t1) * p1 + (t - t1) / (t2 - t1) * p2
    a3 = (t3 - t) / (t3 - t2) * p2 + (t - t2) / (t3 - t2) * p3
    b1 = (t2 - t) / (t2 - t0) * a1 + (t - t0) / (t2 - t0) * a2
    b2 = (t3 - t) / (t3 - t1) * a2 + (t - t1) / (t3 - t1) * a3
    return (t2 - t) / (t2 - t1) * b1 + (t - t1) / (t2 - t1) * b2


def _smussa(arr, sigma=2.0):
    """Media mobile gaussiana lungo i fotogrammi; estremi fermi (il poster resta il fotogramma 1)."""
    r = int(3 * sigma)
    w = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2)
    w /= w.sum()
    pad = np.concatenate([np.repeat(arr[:1], r, 0), arr, np.repeat(arr[-1:], r, 0)])
    out = np.stack([np.convolve(pad[:, c], w, mode="valid") for c in range(arr.shape[1])], 1)
    return out


def campiona(keys, total=TOTAL_FRAMES):
    ts = [k[0] for k in keys]
    # posizione e mira in scala logaritmica della distanza? no: interpolo camera e mira direttamente,
    # la focale in log (lo zoom percepito e' moltiplicativo)
    canali = np.array([[*k[1], *k[2], math.log(k[3]), math.log(k[4]), *k[5]] for k in keys])
    fr = np.arange(1, total + 1, dtype=float)
    s = np.array([_catmull_rom(ts, canali, f) for f in fr])
    s = _smussa(s, 1.6)
    return fr, s[:, 0:3], s[:, 3:6], np.exp(s[:, 6]), np.exp(s[:, 7]), s[:, 8:10]


def anima(serie, keys, cam):
    fr, pos, mira, focale, fstop, shift = campiona(keys)
    cam.rotation_mode = "QUATERNION"
    cam.data.dof.use_dof = True
    q_prec = None
    for i, f in enumerate(fr.astype(int)):
        p, m = mathutils.Vector(pos[i]), mathutils.Vector(mira[i])
        q = (m - p).to_track_quat("-Z", "Y")
        if q_prec is not None and q.dot(q_prec) < 0:
            q.negate()
        q_prec = q
        cam.location = p
        cam.rotation_quaternion = q
        cam.data.lens = float(focale[i])
        cam.data.dof.aperture_fstop = float(fstop[i])
        cam.data.dof.focus_distance = (m - p).length
        cam.data.shift_x, cam.data.shift_y = float(shift[i][0]), float(shift[i][1])
        cam.data.keyframe_insert("shift_x", frame=f)
        cam.data.keyframe_insert("shift_y", frame=f)
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_quaternion", frame=f)
        cam.data.keyframe_insert("lens", frame=f)
        cam.data.dof.keyframe_insert("aperture_fstop", frame=f)
        cam.data.dof.keyframe_insert("focus_distance", frame=f)
    for ob in (cam, cam.data):
        ad = ob.animation_data
        if ad and ad.action:
            for fc in fcurves(ad.action):
                for kp in fc.keyframe_points:
                    kp.interpolation = "LINEAR"
    return controlla(pos, mira, focale, serie)


def controlla(pos, mira, focale, serie):
    """Movimento a schermo per fotogramma, in frazione del campo visivo orizzontale.

    Somma di: rotazione della direzione di vista, traslazione rispetto alla distanza dal soggetto, zoom.
    Uno stacco (come il vecchio salto 95-105) appare come un picco isolato molto sopra i vicini.
    """
    sens = 36.0
    out = []
    for i in range(1, len(pos)):
        d0 = mira[i - 1] - pos[i - 1]
        d1 = mira[i] - pos[i]
        cosang = np.dot(d0, d1) / (np.linalg.norm(d0) * np.linalg.norm(d1))
        rot = math.acos(max(-1.0, min(1.0, cosang)))
        dist = np.linalg.norm(d1)
        tr = np.linalg.norm(pos[i] - pos[i - 1]) / max(dist, 0.05)
        fov = 2 * math.atan(sens / 2 / focale[i])
        zoom = abs(math.log(focale[i] / focale[i - 1]))
        out.append((rot + tr) / fov + zoom)
    out = np.array(out)
    picchi = []
    for i in range(len(out)):
        vic = np.concatenate([out[max(0, i - 6):i], out[i + 1:i + 7]])
        if out[i] > 0.08 and out[i] > 2.5 * np.median(vic):
            picchi.append(i + 2)
    rapporto = {
        "serie": serie,
        "movimento_max_per_fotogramma": round(float(out.max()), 4),
        "fotogramma_max": int(out.argmax()) + 2,
        "movimento_medio": round(float(out.mean()), 4),
        "max_salto_fra_fotogrammi_vicini": round(float(np.abs(np.diff(out)).max()), 4),
        "scatti": picchi,
        "per_fotogramma": [round(float(x), 4) for x in out],
    }
    return rapporto

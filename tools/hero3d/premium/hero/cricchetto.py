"""Cricchetto tenditore in acciaio inox (circa 16 cm), costruito a mano con bmesh: si vede in macro.

Assi locali: Z lungo la cinghia (verso l'alto), X uscente dal telo, Y lungo il telo.
Due oggetti: "corpo" (piastre, rocchetto, ruote dentate, gancio) e "leva" (con impugnatura rossa),
con l'origine sul perno del rocchetto: la leva ruota attorno a Y.
"""
import math

import bmesh
import bpy
import mathutils

PERNO = mathutils.Vector((0.0, 0.0, 0.0))  # il perno e' l'origine del cricchetto
X_PERNO = 0.016                             # distanza del perno dal telo


def _estrudi_profilo(bm, punti_zx, y0, spess):
    """Profilo nel piano (z, x) estruso lungo Y da y0 a y0+spess."""
    vs0 = [bm.verts.new((x, y0, z)) for z, x in punti_zx]
    vs1 = [bm.verts.new((x, y0 + spess, z)) for z, x in punti_zx]
    bm.faces.new(vs0[::-1])
    bm.faces.new(vs1)
    n = len(punti_zx)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((vs0[i], vs0[j], vs1[j], vs1[i]))


def _arco(cz, cx, r, a0, a1, n):
    return [(cz + r * math.cos(a0 + (a1 - a0) * i / n), cx + r * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]


def _ruota_dentata(bm, y0, spess, r=0.017, denti=12):
    pts = []
    for i in range(denti):
        a = 2 * math.pi * i / denti
        passo = 2 * math.pi / denti
        # dente a sega: sale dritto, scende inclinato (e' un cricchetto)
        pts.append((r * 0.78 * math.cos(a), X_PERNO + r * 0.78 * math.sin(a)))
        pts.append((r * math.cos(a + passo * 0.12), X_PERNO + r * math.sin(a + passo * 0.12)))
        pts.append((r * 0.95 * math.cos(a + passo * 0.4), X_PERNO + r * 0.95 * math.sin(a + passo * 0.4)))
    _estrudi_profilo(bm, pts, y0, spess)


def _cilindro(bm, raggio, y0, y1, cz=0.0, cx=X_PERNO, seg=20):
    m = mathutils.Matrix.Translation((cx, (y0 + y1) / 2, cz)) @ mathutils.Matrix.Rotation(math.pi / 2, 4, "X")
    r = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=raggio, radius2=raggio, depth=y1 - y0, matrix=m)
    for f in {f for v in r["verts"] for f in v.link_faces}:
        if len(f.verts) == 4:
            f.smooth = True


def _scatola(bm, c, dim):
    m = mathutils.Matrix.Translation(c) @ mathutils.Matrix.Diagonal((*dim, 1))
    bmesh.ops.create_cube(bm, size=1.0, matrix=m)


def _oggetto(nome, bm, materiali, bevel=0.0):
    me = bpy.data.meshes.new(nome)
    bm.to_mesh(me)
    bm.free()
    for m in materiali:
        me.materials.append(m)
    ob = bpy.data.objects.new(nome, me)
    if bevel:
        b = ob.modifiers.new("Smusso", "BEVEL")
        b.width, b.segments, b.limit_method = bevel, 2, "ANGLE"
        b.harden_normals = False
    return ob


def costruisci(inox, impugnatura):
    """Ritorna (mesh_corpo, mesh_leva) da usare come dati condivisi da tutti i cricchetti."""
    # ---- corpo
    bm = bmesh.new()
    lato = [(-0.07, 0.002)] + _arco(-0.055, 0.016, 0.014, math.pi, math.pi * 1.5, 4)[1:] + [(-0.02, 0.006)] + \
        _arco(0.0, X_PERNO, 0.012, -math.pi * 0.9, math.pi * 0.55, 8) + [(0.025, 0.002)]
    lato = [(z, max(0.0015, x)) for z, x in lato]
    for y0 in (-0.025, 0.022):
        _estrudi_profilo(bm, lato, y0, 0.003)
    _scatola(bm, (0.001, 0.0, -0.03), (0.002, 0.05, 0.1))               # piastra di base sulla cinghia
    _cilindro(bm, 0.0075, -0.026, 0.026)                                 # rocchetto
    for y0 in (-0.03, 0.027):
        _ruota_dentata(bm, y0, 0.0025)
    _cilindro(bm, 0.003, -0.032, 0.032, cz=-0.06, cx=0.008)              # perno del gancio
    # nottolino (molla che blocca i denti)
    _estrudi_profilo(bm, [(-0.03, 0.006), (-0.012, 0.02), (-0.009, 0.017), (-0.026, 0.004)], -0.012, 0.024)
    corpo = _oggetto("Cricchetto_corpo", bm, [inox]).data

    # gancio a J sotto (passa sotto il longherone): tubo piegato
    cu = bpy.data.curves.new("GancioCurva", "CURVE")
    cu.dimensions = "3D"
    sp = cu.splines.new("POLY")
    pts = [(0.008, 0, -0.06), (0.01, 0, -0.085), (0.008, 0, -0.105), (-0.002, 0, -0.118), (-0.014, 0, -0.112),
           (-0.018, 0, -0.098)]
    sp.points.add(len(pts) - 1)
    for p, co in zip(sp.points, pts):
        p.co = (*co, 1)
    cu.bevel_depth, cu.bevel_resolution = 0.0035, 3
    tmp = bpy.data.objects.new("tmp", cu)
    bpy.context.scene.collection.objects.link(tmp)
    dg = bpy.context.evaluated_depsgraph_get()
    gancio = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg))
    bpy.data.objects.remove(tmp)
    bm = bmesh.new()
    bm.from_mesh(corpo)
    for dy in (-0.018, 0.018):
        g = gancio.copy()
        g.transform(mathutils.Matrix.Translation((0, dy, 0)))
        bm.from_mesh(g)
        bpy.data.meshes.remove(g)
    bm.to_mesh(corpo)
    bm.free()
    for p in corpo.polygons:
        p.material_index = 0

    # ---- leva (origine sul perno, chiusa = distesa verso l'alto lungo la cinghia)
    bm = bmesh.new()
    prof = _arco(0.0, X_PERNO, 0.011, -math.pi * 0.5, math.pi * 0.5, 6) + [(0.115, 0.03), (0.118, 0.022), (0.03, 0.006)]
    prof = [(z, x - X_PERNO) for z, x in prof]
    for y0 in (-0.0205, 0.0175):
        _estrudi_profilo(bm, prof, y0, 0.003)
    _scatola(bm, (0.015, 0.0, 0.11), (0.006, 0.044, 0.008))             # traversino
    nleva = len(bm.faces)
    m = mathutils.Matrix.Translation((0.019, 0.0, 0.1)) @ mathutils.Matrix.Diagonal((0.013, 0.047, 0.04, 1))
    r = bmesh.ops.create_cube(bm, size=1.0, matrix=m)                    # impugnatura in gomma, arrotondata
    spigoli = list({e for v in r["verts"] for e in v.link_edges})
    bmesh.ops.bevel(bm, geom=spigoli, offset=0.0045, segments=4, affect="EDGES", profile=0.5)
    bm.faces.ensure_lookup_table()
    for i, f in enumerate(bm.faces):
        f.material_index = 1 if i >= nleva else 0
        if i >= nleva:
            f.smooth = True
    leva = _oggetto("Cricchetto_leva", bm, [inox, impugnatura]).data
    return corpo, leva


def istanza(nome, corpo, leva, collezione, bevel=0.0007):
    c = bpy.data.objects.new(nome, corpo)
    lv = bpy.data.objects.new(nome + "_leva", leva)
    for ob in (c, lv):
        collezione.objects.link(ob)
        b = ob.modifiers.new("Smusso", "BEVEL")
        b.width, b.segments, b.limit_method = bevel, 2, "ANGLE"
    lv.parent = c
    lv.location = (X_PERNO, 0, 0)
    c.rotation_mode = "QUATERNION"
    return c, lv

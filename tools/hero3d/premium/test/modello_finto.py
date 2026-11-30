"""Modello FINTO di bilico (scatole e cilindri) per collaudare la pipeline senza il modello vero.

Imita un modello comprato: nomi in inglese, in centimetri, muso verso +X, un marchio da nascondere,
il telo originale e le cinghie da sostituire. Uso:
  python3 tools/hero3d/premium/test/modello_finto.py  -> scrive modello/finto_test.glb
"""
import math
import sys
from pathlib import Path

import bpy

OUT = Path(__file__).resolve().parents[1] / "modello" / "finto_test.glb"


def mat(nome, col):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*col, 1)
    return m


def box(nome, c, dim, m, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c)
    o = bpy.context.object
    o.name = nome
    o.scale = dim
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments = bevel, 3
    o.data.materials.append(m)
    return o


def ruota(nome, x, y, r=0.5, w=0.36):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=w, vertices=48, location=(x, y, r), rotation=(0, math.pi / 2, 0))
    t = bpy.context.object
    t.name = f"{nome}_Tyre"
    t.data.materials.append(M["gomma"])
    bpy.ops.mesh.primitive_cylinder_add(radius=r * 0.58, depth=w + 0.01, vertices=32, location=(x, y, r),
                                        rotation=(0, math.pi / 2, 0))
    c = bpy.context.object
    c.name = f"{nome}_Rim"
    c.data.materials.append(M["cerchio"])


bpy.ops.wm.read_factory_settings(use_empty=True)
M = {
    "cab": mat("CabPaint_Blue", (0.05, 0.1, 0.5)), "vetro": mat("Glass_Windshield", (0.1, 0.1, 0.1)),
    "gomma": mat("Rubber", (0.02, 0.02, 0.02)), "cerchio": mat("Wheel_Rim_Metal", (0.7, 0.7, 0.7)),
    "telaio": mat("Chassis_Black", (0.03, 0.03, 0.03)), "logo": mat("Volvo_Badge", (0.8, 0.8, 0.8)),
    "telo": mat("Curtain_Fabric", (0.1, 0.1, 0.3)), "tetto": mat("Trailer_Roof_White", (0.9, 0.9, 0.9)),
    "alu": mat("Aluminium_Rail", (0.7, 0.7, 0.72)), "porta": mat("Rear_Door_Alu", (0.6, 0.6, 0.6)),
    "portale": mat("Rear_Frame_Red", (0.6, 0.02, 0.02)), "faro": mat("Headlight_Lens", (1, 1, 1)),
    "post": mat("Tail_Light_Red", (1, 0, 0)), "strap": mat("Strap_Webbing", (0.1, 0.1, 0.1)),
    "grill": mat("Grille_Plastic", (0.02, 0.02, 0.02)),
}
# assi: costruisco con muso verso -Y in metri, poi giro e scalo come farebbe un autore "diverso"
# trattore
box("Cab_Body", (0, -5.1, 2.35), (2.45, 2.2, 2.3), M["cab"], 0.12)
box("Cab_Roof_Deflector", (0, -4.9, 3.75), (2.4, 1.6, 0.5), M["cab"], 0.15)
box("Windshield", (0, -6.21, 2.75), (2.2, 0.03, 1.1), M["vetro"])
box("Side_Window_L", (-1.235, -5.6, 2.8), (0.02, 0.8, 0.7), M["vetro"])
box("Grille", (0, -6.22, 1.75), (1.6, 0.04, 0.8), M["grill"])
box("Volvo_Logo_Front", (0, -6.25, 2.1), (0.5, 0.02, 0.12), M["logo"])
box("Headlight_L", (-0.95, -6.22, 1.25), (0.4, 0.05, 0.18), M["faro"])
box("Headlight_R", (0.95, -6.22, 1.25), (0.4, 0.05, 0.18), M["faro"])
box("Bumper", (0, -6.15, 0.95), (2.45, 0.25, 0.35), M["cab"], 0.05)
box("Tractor_Chassis_Frame", (0, -3.6, 0.95), (0.9, 5.4, 0.3), M["telaio"])
box("Fuel_Tank", (-0.95, -3.4, 0.85), (0.5, 1.4, 0.6), M["alu"], 0.08)
for i, y in enumerate((-5.4, -1.6)):
    for s in (-1, 1):
        ruota(f"Tractor_Wheel_{i}{'LR'[s > 0]}", s * 1.05, y)
# semirimorchio (13,6 m), frontale a y = -1.9
Y0, Y1 = -1.9, 11.7
box("Trailer_Chassis", (0, (Y0 + Y1) / 2, 1.0), (1.0, 13.6, 0.35), M["telaio"])
box("Trailer_Floor", (0, (Y0 + Y1) / 2, 1.3), (2.55, 13.6, 0.12), M["alu"])
box("Side_Rail_L", (-1.26, (Y0 + Y1) / 2, 1.28), (0.06, 13.6, 0.22), M["alu"])
box("Side_Rail_R", (1.26, (Y0 + Y1) / 2, 1.28), (0.06, 13.6, 0.22), M["alu"])
box("Front_Wall", (0, Y0 + 0.03, 2.65), (2.55, 0.06, 2.6), M["alu"])
box("Trailer_Roof", (0, (Y0 + Y1) / 2, 3.98), (2.55, 13.6, 0.06), M["tetto"])
box("Top_Rail_L", (-1.26, (Y0 + Y1) / 2, 3.9), (0.08, 13.6, 0.12), M["alu"])
box("Top_Rail_R", (1.26, (Y0 + Y1) / 2, 3.9), (0.08, 13.6, 0.12), M["alu"])
box("Curtain_Left", (-1.27, (Y0 + Y1) / 2, 2.62), (0.01, 13.5, 2.42), M["telo"])
box("Curtain_Right", (1.27, (Y0 + Y1) / 2, 2.62), (0.01, 13.5, 2.42), M["telo"])
for k in range(4):
    box(f"Strap_{k:02d}", (-1.28, Y0 + 1 + k * 0.65, 2.6), (0.01, 0.05, 2.4), M["strap"])
box("Rear_Doors", (0, Y1 - 0.02, 2.62), (2.4, 0.04, 2.5), M["porta"])
box("Rear_Frame_Post_L", (-1.24, Y1, 2.62), (0.1, 0.12, 2.7), M["portale"])
box("Rear_Frame_Post_R", (1.24, Y1, 2.62), (0.1, 0.12, 2.7), M["portale"])
box("Tail_Light_L", (-0.9, Y1 + 0.05, 0.95), (0.35, 0.05, 0.14), M["post"])
box("Underrun_Guard_L", (-1.15, 4.0, 0.75), (0.05, 6.0, 0.25), M["alu"])
for i, y in enumerate((7.9, 9.2, 10.5)):
    for s in (-1, 1):
        ruota(f"Trailer_Axle{i}_{'LR'[s > 0]}", s * 1.05, y)
box("Krone_Lettering", (-1.29, 9.0, 3.6), (0.01, 1.2, 0.25), M["logo"])
# l'autore "diverso": muso verso +X e centimetri
import mathutils  # noqa: E402
G = mathutils.Matrix.Rotation(math.pi / 2, 4, "Z") @ mathutils.Matrix.Scale(100, 4)
for o in bpy.data.objects:
    o.matrix_world = G @ o.matrix_world
OUT.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(OUT), export_format="GLB", export_apply=True)
print("scritto", OUT, file=sys.stderr)

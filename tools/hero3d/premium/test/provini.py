"""Provini veloci da una scena gia' costruita (per regolare inquadrature e materiali).

python3 tools/hero3d/premium/test/provini.py desktop 1,54,97 35 32 /percorso/uscita
"""
import sys
from pathlib import Path

import bpy

serie, fot, scala, camp, out = sys.argv[-5:]
base = Path(__file__).resolve().parents[1]
bpy.ops.wm.open_mainfile(filepath=str(base / "lavoro" / f"scena_{serie}.blend"))
scn = bpy.context.scene
scn.cycles.samples = int(camp)
scn.render.resolution_percentage = int(scala)
scn.render.image_settings.color_depth = "8"
scn.render.use_persistent_data = True
Path(out).mkdir(parents=True, exist_ok=True)
for f in [int(x) for x in fot.split(",")]:
    scn.frame_set(f)
    scn.render.filepath = str(Path(out) / f"{serie}_{f:04d}.png")
    bpy.ops.render.render(write_still=True)

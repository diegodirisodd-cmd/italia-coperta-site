"""Mondo (HDRI CC0 per luce e riflessi), pavimento con ombre di contatto, luci da studio, impostazioni Cycles.

La camera NON vede l'HDRI: vede il gradiente del sito (sfondo "scuro", nero -> blu) oppure uno studio grigio
chiaro come nell'immagine di riferimento (sfondo "chiaro"). Riflessi e luce invece vengono dall'HDRI.
"""
import math

import bpy
import mathutils

from . import materiali
from .config import BLU, LAVORO, TOTAL_FRAMES, lin
from .materiali import link, nodo


def _sfondo(nt, cfg, x=-600, y=300):
    """Colore visto dalla camera: gradiente orizzontale in coordinate finestra."""
    tc = nodo(nt, "ShaderNodeTexCoord", x - 600, y)
    sep = nodo(nt, "ShaderNodeSeparateXYZ", x - 400, y)
    link(nt, tc.outputs["Window"], sep.inputs[0])
    ramp = nodo(nt, "ShaderNodeValToRGB", x - 200, y)
    if cfg["sfondo"] == "chiaro":
        link(nt, sep.outputs["Y"], ramp.inputs["Fac"])
        ramp.color_ramp.elements[0].color = (*lin((0.70, 0.69, 0.68)), 1)
        ramp.color_ramp.elements[1].color = (*lin((0.86, 0.85, 0.85)), 1)
    else:
        link(nt, sep.outputs["X"], ramp.inputs["Fac"])
        ramp.color_ramp.elements[0].color = (0, 0, 0, 1)
        ramp.color_ramp.elements[1].color = (*[c * 0.55 for c in lin(BLU)], 1)
    return ramp.outputs["Color"]


def mondo(cfg, hdri_path):
    w = bpy.data.worlds.new("Studio")
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out = nodo(nt, "ShaderNodeOutputWorld", 400, 0)
    mix = nodo(nt, "ShaderNodeMixShader", 200, 0)
    lp = nodo(nt, "ShaderNodeLightPath", -100, 300)
    amb = nodo(nt, "ShaderNodeBackground", 0, -100)
    if hdri_path and hdri_path.exists():
        tc = nodo(nt, "ShaderNodeTexCoord", -800, -100)
        mp = nodo(nt, "ShaderNodeMapping", -600, -100)
        mp.inputs["Rotation"].default_value = (0, 0, math.radians(cfg.get("hdri_rotazione", 120)))
        env = nodo(nt, "ShaderNodeTexEnvironment", -350, -100)
        env.image = bpy.data.images.load(str(hdri_path), check_existing=True)
        link(nt, tc.outputs["Generated"], mp.inputs["Vector"])
        link(nt, mp.outputs["Vector"], env.inputs["Vector"])
        link(nt, env.outputs["Color"], amb.inputs["Color"])
        amb.inputs["Strength"].default_value = cfg["hdri_intensita"]
    else:
        print("[hero3d] ATTENZIONE: HDRI assente, uso un ambiente neutro (solo per prove).")
        amb.inputs["Color"].default_value = (0.06, 0.065, 0.08, 1)
        amb.inputs["Strength"].default_value = 1.0
    bg = nodo(nt, "ShaderNodeBackground", 0, 200)
    link(nt, _sfondo(nt, cfg), bg.inputs["Color"])
    link(nt, lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
    link(nt, amb.outputs[0], mix.inputs[1])
    link(nt, bg.outputs[0], mix.inputs[2])
    link(nt, mix.outputs[0], out.inputs["Surface"])


def pavimento(cfg, centro):
    """Resina/cemento lisciato: riflesso morbido (non uno specchio), ombre di contatto vere dalle luci.

    Lontano dal camion sfuma nel colore dello sfondo visto dalla camera: niente linea d'orizzonte.
    """
    bpy.ops.mesh.primitive_plane_add(size=400, location=(centro.x, centro.y, 0))
    fl = bpy.context.object
    fl.name = "Pavimento"
    m, nt, p = materiali.nuovo("IC_Pavimento")
    chiaro = cfg["sfondo"] == "chiaro"
    materiali.imposta(p, **{"Base Color": (0.42, 0.42, 0.41) if chiaro else (0.018, 0.018, 0.022),
                            "Specular IOR Level": 0.35})
    materiali._variazione_rugosita(nt, p, 0.36, 0.46, 0.25)
    # micro-rugosita' del cemento
    f = materiali._rumore(nt, 60.0, -700, -500, "Object", 8.0)
    b = nodo(nt, "ShaderNodeBump", 0, -500, Strength=0.05, Distance=0.002)
    link(nt, f, b.inputs["Height"])
    link(nt, b.outputs["Normal"], p.inputs["Normal"])
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    tc = nodo(nt, "ShaderNodeTexCoord", -900, 500)
    mp = nodo(nt, "ShaderNodeMapping", -700, 500)
    mp.inputs["Scale"].default_value = (1 / 34, 1 / 34, 1)
    gr = nodo(nt, "ShaderNodeTexGradient", -500, 500)
    gr.gradient_type = "SPHERICAL"
    link(nt, tc.outputs["Object"], mp.inputs["Vector"])
    link(nt, mp.outputs["Vector"], gr.inputs["Vector"])
    em = nodo(nt, "ShaderNodeEmission", -100, 400)
    link(nt, _sfondo(nt, cfg, -200, 700), em.inputs["Color"])
    mix = nodo(nt, "ShaderNodeMixShader", 400, 200)
    sm = nodo(nt, "ShaderNodeMapRange", -250, 550)
    sm.interpolation_type = "SMOOTHERSTEP"
    sm.inputs["From Min"].default_value, sm.inputs["From Max"].default_value = 0.0, 0.55
    sm.inputs["To Min"].default_value, sm.inputs["To Max"].default_value = 1.0, 0.0
    link(nt, gr.outputs["Fac"], sm.inputs["Value"])
    link(nt, sm.outputs["Result"], mix.inputs["Fac"])
    link(nt, p.outputs[0], mix.inputs[1])
    link(nt, em.outputs[0], mix.inputs[2])
    for l in list(out.inputs["Surface"].links):
        nt.links.remove(l)
    link(nt, mix.outputs[0], out.inputs["Surface"])
    fl.data.materials.append(m)


def _area(nome, loc, mira, dim, energia, colore=(1, 1, 1), forma="RECTANGLE", dim_y=None):
    bpy.ops.object.light_add(type="AREA", location=loc)
    l = bpy.context.object
    l.name = nome
    l.data.shape = forma
    l.data.size = dim
    l.data.size_y = dim_y or dim
    l.data.energy = energia
    l.data.color = colore
    l.rotation_euler = (mathutils.Vector(mira) - mathutils.Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return l


def luci(centro, zona):
    """Softbox da studio: key ampia e calda davanti-sinistra, top enorme (ombre di contatto morbide),
    rim fredda dietro per staccare la sagoma, striscia lunga che disegna una linea di luce su cabina e telo."""
    c = (centro.x, centro.y, 1.8)
    _area("Key", (centro.x - 11, centro.y - 9, 7.5), c, 6, 2600, (1.0, 0.96, 0.9), dim_y=4)
    top = _area("Top", (centro.x, centro.y, 11), (centro.x, centro.y, 0), 10, 2200, dim_y=22)
    top.visible_glossy = True
    _area("Rim", (centro.x + 7, centro.y + 14, 9), c, 5, 5200, (0.72, 0.8, 1.0))
    s = _area("Striscia", (zona["x"] - 9, centro.y, 5.2), (zona["x"], centro.y, 2.6), 0.5, 700, dim_y=24)
    s.visible_diffuse = False
    s.visible_camera = False


def impostazioni_render(cfg, serie, w, h, campioni):
    scn = bpy.context.scene
    scn.render.engine = "CYCLES"
    scn.render.resolution_x, scn.render.resolution_y = w, h
    scn.render.resolution_percentage = 100
    scn.frame_start, scn.frame_end = 1, TOTAL_FRAMES
    cy = scn.cycles
    cy.samples = campioni
    cy.use_adaptive_sampling = True
    cy.adaptive_threshold = 0.015
    cy.use_denoising = True
    cy.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    cy.denoising_prefilter = "ACCURATE"
    cy.max_bounces = 10
    cy.glossy_bounces = 6
    cy.transmission_bounces = 10
    cy.transparent_max_bounces = 12
    cy.caustics_reflective = False
    cy.caustics_refractive = False
    cy.blur_glossy = 0.6
    cy.sample_clamp_indirect = 6.0
    scn.render.use_motion_blur = cfg["motion_blur"] > 0
    scn.render.motion_blur_shutter = cfg["motion_blur"]
    scn.render.motion_blur_position = "CENTER"
    scn.render.use_persistent_data = True
    scn.view_settings.view_transform = "AgX"
    scn.view_settings.look = "AgX - Medium High Contrast"
    scn.render.dither_intensity = 0.0  # il dithering lo fa codifica.py, sul 16 bit
    ims = scn.render.image_settings
    ims.file_format = "PNG"
    ims.color_mode = "RGB"
    ims.color_depth = "16"
    ims.compression = 15
    scn.render.film_transparent = False


def dispositivo():
    """GPU NVIDIA (OptiX, poi CUDA), poi AMD/Intel/Apple; altrimenti CPU."""
    scn = bpy.context.scene
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for backend in ("OPTIX", "CUDA", "HIP", "ONEAPI", "METAL"):
            try:
                prefs.compute_device_type = backend
                prefs.get_devices()
            except TypeError:
                continue
            if any(d.type == backend for d in prefs.devices):
                for d in prefs.devices:
                    d.use = d.type == backend
                scn.cycles.device = "GPU"
                if backend == "OPTIX":
                    scn.cycles.denoiser = "OPTIX"
                return backend
    except Exception as e:  # noqa: BLE001
        print("[hero3d] GPU non disponibile:", e)
    scn.cycles.device = "CPU"
    scn.cycles.denoiser = "OPENIMAGEDENOISE"
    return "CPU"


def salva(serie):
    LAVORO.mkdir(parents=True, exist_ok=True)
    out = LAVORO / f"scena_{serie}.blend"
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(out), compress=True)
    return out

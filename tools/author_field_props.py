"""Run with blender -b -t 2 --python tools/author_field_props.py."""
from pathlib import Path
from math import cos, pi, sin, tau
import sys
import bpy

OUT = Path(__file__).resolve().parents[1] / "assets"


def material(name, rgb, metal=0, roughness=.6, alpha=1):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb, alpha)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*rgb, 1)
    shader.inputs["Metallic"].default_value = metal
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Alpha"].default_value = alpha
    if alpha < 1:
        mat.surface_render_method = "BLENDED"
    return mat


def finish(obj, name, mat, bevel=0):
    obj.name = name
    obj.data.materials.append(mat)
    if bevel:
        bpy.context.view_layer.objects.active = obj
        edge = obj.modifiers.new("Rounded manufactured edges", "BEVEL")
        edge.width = bevel
        edge.segments = 3
        bpy.ops.object.modifier_apply(modifier=edge.name)
        normals = obj.modifiers.new("Weighted face normals", "WEIGHTED_NORMAL")
        bpy.ops.object.modifier_apply(modifier=normals.name)
    return obj


def box(name, position, size, mat, bevel=.012):
    bpy.ops.mesh.primitive_cube_add(size=1, location=position)
    obj = bpy.context.object
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, name, mat, bevel)


def lathe(name, profile, mat, segments=40):
    vertices = [(r*cos(tau*i/segments), r*sin(tau*i/segments), z)
                for r,z in profile for i in range(segments)]
    faces = [(j*segments+i,j*segments+(i+1)%segments,(j+1)*segments+(i+1)%segments,(j+1)*segments+i)
             for j in range(len(profile)-1) for i in range(segments)]
    faces.extend([tuple(reversed(range(segments))),
                  tuple(range((len(profile)-1)*segments,len(profile)*segments))])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    finish(obj, name, mat)
    for face in mesh.polygons:
        face.use_smooth = len(face.vertices) == 4
    return obj


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def export(filename):
    # One draw call per material rather than one per handle, badge, or rib.
    groups = {}
    for obj in bpy.context.scene.objects:
        if obj.type == "MESH" and not obj.name.startswith("COL_"):
            groups.setdefault(obj.data.materials[0].name, []).append(obj)
    for name, objects in groups.items():
        if len(objects) < 2:
            continue
        bpy.ops.object.select_all(action="DESELECT")
        for obj in objects:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = objects[0]
        bpy.ops.object.join()
        objects[0].name = name
    bpy.ops.export_scene.gltf(filepath=str(OUT / filename), export_format="GLB", export_yup=True)


def author_diner_mug():
    reset()
    glaze = material("Juniper glazed stoneware", (.50,.66,.59), roughness=.3)
    clay = material("Unglazed foot", (.31,.23,.17), roughness=.88)
    lathe("Hollow glazed cup", [
        (.048,.005),(.056,.011),(.064,.031),(.071,.099),(.071,.108),
        (.068,.111),(.064,.109),(.063,.103),(.058,.040),(.053,.022),(.047,.017)
    ], glaze, segments=32)
    lathe("Unglazed foot",[(.047,0),(.054,.002),(.055,.009),(.05,.012)],clay,segments=32)
    bpy.ops.mesh.primitive_torus_add(major_segments=24,minor_segments=10,
        location=(.074,0,.060),rotation=(pi/2,0,0),major_radius=.029,minor_radius=.008)
    handle = bpy.context.object
    handle.scale = (1.11,1.19,1)
    finish(handle,"Loop handle",glaze)
    for face in handle.data.polygons:
        face.use_smooth = True
    export("diner-ceramic-mug.glb")


def author_storm_key():
    reset()
    cork = material("Water-darkened cork", (.36,.19,.075), roughness=.94)
    brass = material("Oxidized key brass", (.54,.36,.12), .7,.47)
    thread = material("Green binding thread", (.055,.22,.12), roughness=.83)
    wax = material("Cuts in the cork", (.15,.072,.022), roughness=.96)
    box("Rounded cork float",(-.08,0,.059),(.23,.17,.112),cork,.039)
    for offset in (-.047,0,.047):
        box("Hand-cut notch",(-.08+offset,-.083,.077),(.019,.015,.05),wax,.006)
    for x in (-.138,-.111):
        box("Green wrap",(x,0,.060),(.012,.176,.117),thread,.004)
    bpy.ops.mesh.primitive_torus_add(major_segments=24,minor_segments=8,
        location=(.077,0,.032),major_radius=.045,minor_radius=.008)
    finish(bpy.context.object,"Key bow",brass)
    box("Key stem",(.164,0,.033),(.11,.023,.014),brass,.004)
    box("Long tooth",(.204,-.021,.033),(.018,.044,.014),brass,.003)
    box("Short tooth",(.177,-.014,.033),(.012,.031,.014),brass,.003)
    box("COL_storm_key",(0,0,.056),(.43,.166,.112),brass,0)
    export("storm-gate-key.glb")


def author_flood_watch():
    reset()
    timber = material("Watch station faded cedar", (.32,.26,.18), roughness=.91)
    roof = material("Watch station standing seam zinc", (.24,.31,.28), .42,.7)
    iron = material("Watch station fittings", (.12,.17,.16), .66,.48)
    paper = material("Watch station enamel sign", (.79,.68,.43), roughness=.7)
    box("Floor",(0,0,-.09),(3.2,3.4,.18),timber,.018)
    box("COL_floor",(0,0,-.09),(3.2,3.4,.18),iron,0)
    for x in (-1.52,1.52):
        box("Side wall",(x,0,1.21),(.16,3.4,2.42),timber,.016)
        box("COL_side",(x,0,1.21),(.16,3.4,2.42),iron,0)
        for y in (-1.4,-.7,0,.7,1.4):
            box("Wall batten",(x*1.061,y,1.21),(.035,.055,2.42),timber,.004)
    box("Back wall",(0,1.62,1.21),(3.04,.16,2.42),timber,.016)
    box("COL_back",(0,1.62,1.21),(3.04,.16,2.42),iron,0)
    for x in (-1.09,1.09):
        box("Front beside doorway",(x,-1.62,1.21),(.86,.16,2.42),timber,.012)
        box("COL_front",(x,-1.62,1.21),(.86,.16,2.42),iron,0)
    box("Door header",(0,-1.62,2.30),(1.34,.16,.24),timber,.015)
    box("COL_header",(0,-1.62,2.30),(1.34,.16,.24),iron,0)
    box("Roof deck",(0,0,2.5),(3.56,3.72,.16),roof,.025)
    box("COL_roof",(0,0,2.5),(3.56,3.72,.16),iron,0)
    for x in (-1.45,-.96,-.48,0,.48,.96,1.45):
        box("Raised roof seam",(x,0,2.60),(.035,3.72,.05),roof,.009)
    box("Enamel watch plate",(.99,-1.735,1.48),(.62,.05,.43),paper,.018)
    bpy.ops.object.text_add(location=(.99,-1.767,1.34),rotation=(pi/2,0,0))
    title=bpy.context.object
    title.data.body="W3"
    title.data.align_x="CENTER"
    title.data.size=.30
    title.data.extrude=.002
    bpy.ops.object.convert(target="MESH")
    finish(bpy.context.object,"Watch Three lettering",iron)
    export("flood-watch-station.glb")

    reset()
    cover = material("Watch log waxed olive cloth", (.20,.25,.16), roughness=.87)
    pages = material("Watch log paper block", (.71,.65,.47), roughness=.97)
    brass = material("Watch log brass corner guards", (.45,.32,.13), .6,.47)
    ink = material("Watch log ink", (.07,.10,.065), roughness=.9)
    box("Lower cover",(0,0,.015),(.34,.43,.024),cover,.012)
    box("Bound paper",(0,0,.039),(.31,.405,.029),pages,.008)
    box("Upper cover",(0,0,.062),(.34,.43,.023),cover,.012)
    box("Cloth spine",(-.159,0,.04),(.035,.43,.07),cover,.012)
    for x in (-.14,.14):
        for y in (-.19,.19):
            box("Brass corner",(x,y,.078),(.045,.047,.012),brass,.006)
    bpy.ops.object.text_add(location=(0,.06,.078))
    title=bpy.context.object
    title.data.body="WATCH 3"
    title.data.align_x="CENTER"
    title.data.size=.045
    title.data.extrude=.001
    bpy.ops.object.convert(target="MESH")
    finish(bpy.context.object,"Watch log title",brass)
    export("flood-watch-log.glb")


# A targeted export leaves existing checked-in GLBs untouched.
if sys.argv[-2:] == ["--", "flood-watch"]:
    author_flood_watch()
    sys.exit(0)

if sys.argv[-2:] == ["--", "storm-key"]:
    author_storm_key()
    sys.exit(0)

if sys.argv[-2:] == ["--", "diner-mug"]:
    author_diner_mug()
    sys.exit(0)


reset()
glass = material("Pale bottle glass", (.29,.69,.61), .05,.18,.34)
water = material("Creek water behind glass", (.035,.33,.49), .07,.22,.67)
metal = material("Tinned steel", (.24,.27,.26), .71,.35)
enamel = material("Pump service enamel", (.71,.49,.22), .16,.41)
lathe("Rolled lip, shoulder, and thick foot", [
    (.215,-.34),(.255,-.323),(.274,-.287),(.278,-.18),(.272,.09),
    (.242,.16),(.175,.205),(.084,.23),(.078,.294),(.091,.305),(.091,.333),(.075,.342)
], glass)
lathe("Visible water fill",[(.241,-.306),(.25,-.274),(.25,.027),(.247,.042)],water)
lathe("Protective foot ring",[(.25,-.338),(.277,-.324),(.279,-.307),(.257,-.299)],metal)
lathe("Knurled cap",[(.084,.326),(.092,.339),(.092,.372),(.077,.381)],enamel)
for i in range(18):
    a=tau*i/18
    tooth=box("Cap grip",(.091*cos(a),.091*sin(a),.354),(.008,.012,.027),metal,.002)
    tooth.rotation_euler.z=a
bpy.ops.mesh.primitive_torus_add(major_radius=.17,minor_radius=.017,location=(.0,0,.227))
loop=bpy.context.object
loop.scale=(.52,1,1)
loop.rotation_euler.x=tau/4
finish(loop,"Swing carrying bail",metal)
export("pump-water-jug.glb")

reset()
red = material("Brick red powder coat", (.48,.038,.024), .3,.47)
rim = material("Rubbed steel seam", (.27,.09,.056), .63,.35)
black = material("Black cap and handle", (.052,.045,.041), .21,.59)
cream = material("Aged fuel badge", (.86,.62,.31), .1,.47)
box("Pressed steel can shell",(0,0,-.04),(.48,.28,.6),red,.056)
box("Pinched midline seam",(0,0,-.04),(.49,.292,.56),rim,.032)
box("Inset side panel",(0,0,-.04),(.42,.303,.52),red,.041)
for side in (-1,1):
    for slope in (-1,1):
        rib=box("Pressed reinforcement", (0,side*.154,-.063),(.046,.033,.37),rim,.013)
        rib.rotation_euler.y=slope*.65
    box("Fuel badge",(0,side*.17,.105),(.18,.018,.083),cream,.012)
for x in (-.126,.126):
    box("Handle riser",(x,0,.278),(.06,.089,.081),rim,.015)
box("Bridge handle",(0,0,.323),(.32,.086,.047),black,.017)
box("Threaded filler",(.174,0,.272),(.095,.11,.075),black,.021)
box("Latch arm",(.177,.056,.299),(.084,.021,.034),rim,.006)
export("creek-fuel-can.glb")

reset()
iron = material("Oxidized blue pump casting", (.094,.24,.23), .42,.57)
edge = material("Machined steel edges", (.27,.34,.33), .69,.38)
rubber = material("Black pump seals", (.055,.051,.048), .13,.82)
brass = material("Tarnished brass fittings", (.52,.32,.12), .54,.41)
box("Pump mounting foot",(0,0,.043),(.56,.39,.083),edge,.024)
lathe("Ribbed motor housing",[(.116,-.236),(.14,-.212),(.14,.177),(.123,.218)],
      iron,28)
motor=bpy.data.objects["Ribbed motor housing"]
motor.rotation_euler.y=tau/4
motor.location.z=.15
for i in range(8):
    angle=tau*i/8
    rib=box("Cooling fin",(0,.129*cos(angle),.129*sin(angle)+.15),(.31,.038,.021),iron,.008)
    rib.rotation_euler.x=angle
for x in (-.22,.214):
    seal=lathe("Motor end seal",[(.123,-.019),(.139,-.007),(.139,.007),(.123,.018)],rubber,28)
    seal.rotation_euler.y=tau/4
    seal.location=(x,0,.15)
box("Copper terminal cover",(.034,0,.28),(.22,.163,.11),iron,.027)
box("Serial plate",(.018,-.089,.287),(.131,.018,.05),brass,.008)
for x in (-.2,.2):
    for y in (-.13,.13):
        bolt=lathe("Hex mounting bolt",[(.029,.08),(.029,.104)],brass,6)
        bolt.location=(x,y,0)
neck=lathe("Intake coupling",[(.074,-.1),(.091,-.083),(.091,-.047),(.069,-.024),(.069,.11)],brass,24)
neck.location=(-.12,.09,.187)
export("creek-transfer-pump.glb")

reset()
oak = material("Dark survey oak", (.23,.13,.071), 0,.77)
bronze = material("Survey brass", (.57,.33,.11), .62,.36)
felt = material("Faded survey felt", (.12,.19,.15), 0,.94)
box("Felt channel",(0,0,.037),(.46,1.6,.054),felt,.017)
for x in (-.248,.248):
    box("Rounded oak rail",(x,0,.068),(.068,1.67,.122),oak,.022)
for y in (-.793,.793):
    box("Raised end stop",(0,y,.065),(.47,.059,.108),oak,.013)
for y in (-.57,-.38,-.19,0,.19,.38,.57):
    box("Inlaid distance mark",(-.172,y,.065),(.094,.011,.006),bronze,.002)
for x in (-.246,.246):
    for y in (-.69,.69):
        bolt=lathe("Flush brass screw",[(.018,.123),(.016,.132)],bronze,12)
        bolt.location=(x,y,0)
export("echo-survey-tray.glb")

reset()
fur = material("Cottontail brown", (.27,.16,.09), 0,.88)
belly = material("Pale throat and tail", (.64,.51,.37), 0,.95)
ear = material("Dusky inner ear", (.39,.18,.14), 0,.89)
eye = material("Dark wet eye", (.019,.015,.012), .12,.19)


def oval(name, location, size, mat, tilt=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, location=location)
    obj = bpy.context.object
    obj.scale = size
    obj.rotation_euler.x = tilt
    for face in obj.data.polygons:
        face.use_smooth = True
    return finish(obj, name, mat)


oval("Hindquarters",(0,.09,.15),(.14,.18,.145),fur)
oval("Chest",(0,-.075,.151),(.103,.137,.12),belly)
oval("Head",(0,-.192,.215),(.093,.10,.096),fur)
oval("Tail",(0,.262,.178),(.067,.062,.066),belly)
for side in (-1,1):
    oval("Hind paw",(side*.091,.061,.043),(.063,.148,.042),fur)
    oval("Fore paw",(side*.053,-.166,.031),(.031,.064,.031),belly)
    oval("Ear",(side*.046,-.154,.343),(.033,.036,.12),fur,-.29)
    oval("Ear lining",(side*.046,-.184,.348),(.019,.011,.082),ear,-.29)
    oval("Eye",(side*.078,-.237,.238),(.013,.022,.018),eye)
oval("Nose",(0,-.284,.207),(.029,.018,.019),eye)
export("ridge-cottontail.glb")

reset()
orange = material("Flare orange enamel", (.68,.21,.05), .26,.38)
gunmetal = material("Oxidized barrel", (.115,.13,.14), .72,.36)
grip = material("Textured polymer grip", (.067,.052,.043), .08,.77)
box("Orange receiver",(0,-.044,.019),(.071,.18,.064),orange,.013)
box("Rounded grip",(0,.036,-.063),(.059,.069,.13),grip,.014).rotation_euler.x=-.2
barrel=lathe("Flared barrel mouth",[(.027,-.103),(.029,-.088),(.026,.076),(.031,.091),(.031,.106)],gunmetal,24)
barrel.rotation_euler.x=-tau/4
barrel.location=(0,-.16,.039)
box("Dark muzzle insert",(0,-.268,.039),(.039,.006,.037),grip,.009)
box("Front sight",(0,-.232,.071),(.013,.016,.017),gunmetal,.003)
for z in (-.105,-.087,-.068):
    box("Grip rib",(0,.069,z),(.061,.014,.009),gunmetal,.003)
export("field-flare-pistol.glb")

reset()
oak = material("Kitchen clock oak", (.25,.12,.06), 0,.71)
dial = material("Aged ivory dial", (.78,.67,.44), 0,.76)
steel = material("Blackened steel hands", (.075,.055,.041), .48,.38)
brass = material("Brass bezel", (.63,.38,.13), .72,.34)
for name,radius,depth,mat in [
    ("Turned oak case",.244,.064,oak),
    ("Brass rim",.221,.07,brass),
    ("Paper dial",.202,.077,dial)
]:
    piece=lathe(name,[(radius,0),(radius,depth)],mat,48)
    piece.rotation_euler.x=tau/4
for i in range(12):
    a=tau*i/12
    tick=box("Hour marker",(.169*sin(a),-.079,.169*cos(a)),(.009,.006,.023),steel,.002)
    tick.rotation_euler.y=a
box("Stopped minute hand",(0,-.086,.073),(.014,.009,.157),steel,.003)
box("Stopped hour hand",(-.047,-.089,.0),(.105,.009,.017),steel,.003)
pin=lathe("Center rivet",[(.018,.092),(.018,.099)],brass,18)
pin.rotation_euler.x=tau/4
export("stopped-kitchen-clock.glb")

reset()
green = material("Archive utility paint", (.24,.36,.25), .34,.52)
panel = material("Faded ivory sign", (.72,.63,.42), .12,.6)
dark = material("Window glass", (.053,.13,.14), .35,.25)
rubber = material("Rubber tyres", (.035,.032,.03), .05,.9)
steel = material("Wheel steel and bumpers", (.26,.26,.23), .67,.43)
red = material("Tail lamp", (.51,.036,.025), .15,.3)
cream = material("Head lamp", (.88,.70,.36), .2,.22)
box("Chassis",(0,0,.55),(1.45,3.1,.31),steel,.08)
box("Bonnet",(0,1.04,.83),(1.4,.89,.41),green,.1)
box("Cab",(0,.34,1.11),(1.45,1.15,1.08),green,.10)
box("Front windshield",(0,.92,1.35),(1.18,.05,.44),dark,.026)
for x in (-.724,.724):
    box("Side window",(x,.43,1.37),(.03,.67,.4),dark,.022)
    box("Archive enamel plaque",(x,-.79,1.14),(.035,.73,.31),panel,.01)
box("Covered archive bed",(0,-.75,1.07),(1.49,1.47,1),green,.095)
box("Rolled edge roof",(0,-.75,1.56),(1.52,1.51,.15),green,.052)
for y in (-1.52,1.52):
    box("Bumper",(0,y,.48),(1.54,.15,.18),steel,.042)
    for x in (-.55,.55):
        box("Lamp lens",(x,y,.73),(.21,.11,.14),cream if y>0 else red,.026)
for x in (-.755,.755):
    for y in (-1.07,1.03):
        tire=lathe("Tread and tyre",[(.272,-.105),(.302,-.078),(.303,.078),(.272,.105)],rubber,28)
        tire.rotation_euler.y=tau/4
        tire.location=(x,y,.31)
        hub=lathe("Steel hub",[(.153,-.109),(.153,.109)],steel,20)
        hub.rotation_euler.y=tau/4
        hub.location=(x,y,.31)
export("archive-truck.glb")

reset()
shell = material("Olive archive case", (.17,.22,.12), .17,.69)
edge = material("Steel corner guards", (.26,.29,.26), .62,.4)
rubber = material("Handle and seal", (.049,.05,.037), .08,.85)
paper = material("Cream accession label", (.76,.64,.42), 0,.86)
box("Pressed case body",(0,0,.13),(.56,.38,.23),shell,.038)
box("Rubber gasket",(0,0,.217),(.567,.385,.022),rubber,.009)
box("Lid",(0,0,.248),(.56,.38,.072),shell,.022)
box("Accession label",(-.065,0,.287),(.22,.136,.006),paper,.005)
for x in (-.159,.159):
    box("Lid catch",(x,-.191,.203),(.051,.041,.095),edge,.011)
    box("Handle boss",(x*.62,-.203,.117),(.038,.055,.05),edge,.01)
    box("Hinge",(x,.191,.214),(.081,.042,.044),edge,.01)
box("Carry handle",(0,-.235,.117),(.219,.038,.04),rubber,.012)
for x in (-.241,.241):
    for y in (-.155,.155):
        box("Corner foot",(x,y,.025),(.063,.063,.044),edge,.01)
export("archive-tape-case.glb")

reset()
iron = material("Bent galvanised steel", (.28,.33,.31), .66,.43)
webbing = material("Ochre rescue webbing", (.57,.28,.073), 0,.87)
pad = material("Canvas sling pads", (.41,.29,.16), 0,.9)
box("Tow bracket plate",(0,0,.025),(.30,.15,.049),iron,.016)
for x in (-.113,.113):
    rivet=lathe("Bracket rivet",[(.022,.048),(.022,.06)],iron,12)
    rivet.location=(x,0,0)
for x in (-.068,.068):
    box("Bent bracket cheek",(x,-.044,.092),(.044,.098,.134),iron,.011).rotation_euler.x=-.31
box("Bracket cross pin",(0,-.068,.146),(.177,.031,.037),iron,.009)
for x in (-.106,.106):
    box("Rolled sling",(x,.079,.073),(.11,.17,.12),pad,.031)
    box("Webbing strap",(x,.079,.138),(.041,.176,.018),webbing,.005)
export("ford-rescue-bracket.glb")

reset()
oak = material("Warm oak", (.29,.13,.055), roughness=.74)
edge = material("Dark end grain", (.15,.065,.03), roughness=.82)
paint = material("Faded cream paint", (.61,.48,.31), roughness=.68)
iron = material("Dull cast iron", (.085,.09,.082), .48,.52)
red = material("Red enamel and repair paint", (.49,.06,.034), .17,.46)

# Blender Y becomes negative world Z. The origin sits on the cabin's floor.
box("Counter cabinet",(-.88,2.23,.43),(.97,.42,.86),paint,.027)
box("Oak worktop",(-.88,2.23,.89),(1.05,.49,.062),oak,.025)
for x in (-1.11,-.65):
    box("Recessed cupboard front",(x,2.01,.36),(.39,.036,.57),oak,.026)
    box("Cupboard latch",(x,1.982,.51),(.105,.027,.032),iron,.009)
box("Counter drawer",(-.88,2.005,.75),(.87,.05,.15),paint,.015)
box("Drawer pull",(-.88,1.97,.76),(.19,.035,.031),iron,.009)

# The chair was cut down for a child. One foot is split and bound with red tape.
cx, cy = -1.44, .44
for x in (-.185,.185):
    for y in (-.18,.18):
        box("Short oak leg",(cx+x,cy+y,.163),(.047,.047,.326),edge,.008)
box("Low seat",(cx,cy,.344),(.46,.43,.064),oak,.035)
for x in (-.185,.185):
    box("Back upright",(cx+x,cy+.18,.533),(.049,.047,.354),oak,.012)
for z in (.49,.654):
    box("Curved-edge back slat",(cx,cy+.18,z),(.394,.047,.087),paint,.022)
for z in (.034,.054,.074):
    box("Red repair wrap",(cx+.185,cy-.18,z),(.055,.055,.024),red,.005)

pot = lathe("Enamel kettle body",[(.094,0),(.119,.025),(.116,.12),(.074,.165),(.057,.177)],red,28)
pot.location=(-1.12,2.23,.922)
lid = lathe("Kettle lid",[(.066,0),(.066,.014),(.02,.024)],iron,24)
lid.location=(-1.12,2.23,1.095)
box("Kettle lid knob",(-1.12,2.23,1.13),(.047,.047,.031),iron,.013)
bpy.ops.mesh.primitive_torus_add(major_radius=.105,minor_radius=.012,location=(-1.12,2.23,1.056))
bpy.context.object.rotation_euler.x=tau/4
finish(bpy.context.object,"Kettle bail",iron)

collision = material("Furniture collision", (.4,.4,.4))
box("COL_cupboard",(-.88,2.23,.46),(1.05,.49,.92),collision,0)
box("COL_child_chair",(cx,cy,.19),(.46,.43,.38),collision,0)
box("COL_chair_back",(cx,cy+.18,.531),(.43,.06,.365),collision,0)
export("paired-kitchen.glb")

reset()
pine = material("Painted parade deck", (.19,.32,.28), .1,.67)
blue = material("Blue pleated bunting", (.04,.16,.35), roughness=.85)
cream = material("Ivory canvas", (.76,.58,.31), roughness=.8)
red = material("Oxide red trim", (.49,.065,.038), roughness=.7)
iron = material("Parade trailer steel", (.12,.14,.13), .67,.56)
rubber = material("Parade trailer rubber", (.036,.031,.027), roughness=.93)
box("Steel trailer frame",(0,0,.38),(2.28,4.55,.24),iron,.044)
box("Timber parade deck",(0,0,.59),(2.48,4.72,.23),pine,.052)
for side in (-1,1):
    for y in (-1.35,1.35):
        tyre = lathe("Trailer tyre",[(.32,-.115),(.36,-.09),(.36,.09),(.32,.115)],rubber,24)
        tyre.rotation_euler.y=tau/4
        tyre.location=(1.14*side,y,.36)
        hub = lathe("Cream wheel hub",[(.185,-.12),(.185,.12)],cream,16)
        hub.rotation_euler.y=tau/4
        hub.location=tyre.location
    for i in range(9):
        y=-1.98+i*.495
        box("Pleated pennant",(side*1.24,y,.62),(.036,.475,.35),blue if i%2 else cream,.018)
    for y in (-1.9,.2,1.9):
        box("Guard post",(side*1.16,y,1.17),(.077,.077,.93),iron,.014)
    box("Upper guard rail",(side*1.16,0,1.56),(.077,4,.077),iron,.016)

box("Low display pedestal",(0,.83,.92),(1.55,1.36,.45),red,.04)
box("Cream display plaque",(0,.14,1.12),(1.15,.042,.24),cream,.018)
for i in range(5):
    blade = box("Oversize wooden waterwheel spoke",(0,.87,1.91),(1.69,.105,.14),pine,.023)
    blade.rotation_euler.y=i*tau/10
bpy.ops.mesh.primitive_torus_add(major_radius=.84,minor_radius=.065,major_segments=40,location=(0,.87,1.91))
wheel=finish(bpy.context.object,"Decorative waterwheel rim",red)
wheel.rotation_euler.x=tau/4
# Loading steps and walkable collision use the same rise and run.
for i in range(3):
    y=-2.53-i*.3
    h=.53-i*.17
    box("Rear boarding step",(0,y,h/2),(1.05,.31,h),pine,.015)
    box("COL_step_"+str(i),(0,y,h/2),(1.05,.31,h),iron,0)
box("COL_deck",(0,0,.36),(2.48,4.72,.69),iron,0)
box("COL_display",(0,.85,1.38),(1.55,1.36,1.38),iron,0)
for side in (-1,1):
    box("COL_rail_"+str(side),(side*1.16,0,1.22),(.09,4,.75),iron,0)
export("founders-parade-float.glb")

reset()
canvas = material("Waxed orange rescue canvas", (.62,.25,.055), roughness=.82)
tape = material("Woven harness straps", (.12,.20,.17), roughness=.95)
alloy = material("Rescue stretcher tubing", (.44,.49,.46), .66,.42)
box("Molded stretcher bed",(0,0,.13),(.67,1.83,.16),canvas,.075)
box("Head pad",(0,.66,.26),(.42,.34,.09),tape,.034)
for x in (-.345,.345):
    box("Carrying rail",(x,0,.21),(.065,2.12,.064),alloy,.027)
    for y in (-.88,.88):
        box("Bent handle",(x*.82,y,.17),(.12,.17,.065),alloy,.023)
for y in (-.46,.04,.39):
    box("Occupant restraint",(0,y,.365),(.72,.11,.025),tape,.012)
    box("Restraint buckle",(.18,y,.38),(.085,.105,.031),alloy,.011)
export("echo-extraction-harness.glb")

reset()
brass = material("Weathered crossing brass", (.42,.28,.1), .62,.43)
glass = material("Green survey glass", (.12,.67,.37), .28,.26)
base = material("Dark iron footing", (.075,.11,.105), .53,.65)
lathe("Weighted footing",[(.21,0),(.22,.027),(.205,.071),(.14,.095)],base,24)
lathe("Tapered stake",[(.075,.07),(.069,.29),(.038,.73),(.038,.9)],brass,20)
box("Number plate",(.0,-.03,.52),(.19,.026,.105),base,.009)
for x in (-.095,.095):
    box("Lamp cage upright",(x,0,.93),(.029,.046,.31),brass,.01)
box("Lamp cage cap",(0,0,1.088),(.25,.16,.046),brass,.019)
lathe("Green signal lens",[(.08,.82),(.104,.88),(.104,1.01),(.071,1.055)],glass,24)
export("echo-crossing-marker.glb")

reset()
slate = material("Weathered slate roof", (.18,.24,.28), .26,.65)
pine = material("Grey washed siding", (.28,.25,.22), roughness=.91)
beam = material("Dark pine framing", (.125,.092,.076), roughness=.88)
glass = material("Clouded kitchen glass", (.22,.33,.41), .23,.27)
warm = material("Weak amber porch lamp", (.78,.39,.12), .08,.38)
collision = material("Shelter collision", (.4,.4,.4))
box("Floor boards",(0,0,.14),(5.25,4.03,.28),beam,.035)
box("COL_floor",(0,0,.14),(5.25,4.03,.28),collision,0)
for z in (.42,.7,.98,1.26,1.54,1.82,2.10,2.38):
    box("Rear overlapping plank",(0,1.96,z),(5.23,.115,.29),pine,.017)
    for side in (-1,1):
        box("Side overlapping plank",(side*2.57,0,z),(.115,3.91,.29),pine,.017)
        box("Front overlapping plank",(side*1.66,-1.96,z),(1.83,.115,.29),pine,.017)
for name,x,y,w,d in (("back",0,1.96,5.23,.16),("left",-2.57,0,.16,3.91),
    ("right",2.57,0,.16,3.91),("frontL",-1.66,-1.96,1.83,.16),("frontR",1.66,-1.96,1.83,.16)):
    box("COL_"+name,(x,y,1.39),(w,d,2.25),collision,0)
for x in (-2.57,2.57):
    for y in (-1.97,1.97):
        box("Corner trim",(x,y,1.41),(.15,.15,2.3),beam,.015)
for x in (-.7,.7):
    box("Open doorway jamb",(x,-2.04,1.34),(.11,.16,2.13),beam,.014)
box("Door lintel",(0,-2.05,2.39),(1.56,.19,.18),beam,.018)
box("Rear window frame",(1.19,2.032,1.58),(1.02,.09,.86),beam,.017)
box("Rear window glass",(1.19,2.087,1.58),(.82,.035,.66),glass,.013)
for x in (-1,1):
    panel=box("Pitched slate roof",(x*1.36,0,2.88),(2.95,4.64,.17),slate,.03)
    panel.rotation_euler.y=x*.29
box("Roof ridge flashing",(0,0,3.32),(.2,4.69,.12),beam,.035)
box("Porch landing",(0,-2.43,.11),(2.9,.91,.22),pine,.025)
box("COL_landing",(0,-2.43,.11),(2.9,.91,.22),collision,0)
for x in (-1.29,1.29):
    box("Porch post",(x,-2.72,1.25),(.115,.115,2.21),beam,.013)
box("Porch canopy",(0,-2.49,2.43),(3.04,1.04,.14),slate,.025)
box("Porch light housing",(.98,-2.07,2.05),(.2,.17,.34),beam,.027)
box("Porch light lens",(.98,-2.17,2.05),(.145,.05,.23),warm,.018)
export("echo-reflected-shelter.glb")

reset()
steel = material("Archive bay painted steel", (.13,.24,.24), .55,.45)
zinc = material("Weathered zinc roofing", (.32,.38,.38), .66,.58)
concrete = material("Archive bay concrete footings", (.28,.25,.21), roughness=.96)
warning = material("Faded yellow loading stripes", (.74,.47,.075), roughness=.75)
collision = material("Archive bay collision", (.4,.4,.4))
# Open front at negative Blender Y, toward the existing grapple approach.
for x in (-1.28,1.28):
    for y in (-.89,.92):
        box("Steel upright",(x,y,1.07),(.13,.13,3.46),steel,.015)
        box("Concrete footing",(x,y,-.29),(.28,.27,.77),concrete,.029)
        box("COL_upright",(x,y,1.02),(.23,.23,3.58),collision,0)
    box("Side weather panel",(x,.48,1.21),(.085,.96,2.62),zinc,.013)
    box("COL_side",(x,.48,1.21),(.085,.96,2.62),collision,0)
    for z in (.43,.61,.79):
        box("Loading hazard stripe",(x,-.964,z),(.123,.018,.072),warning,.004)
box("Back weather panel",(0,.94,1.27),(2.57,.095,2.75),zinc,.014)
box("COL_back",(0,.94,1.27),(2.57,.095,2.75),collision,0)
box("Open-front header",(0,-.91,2.62),(2.73,.19,.24),steel,.025)
box("Canopy deck",(0,.02,2.81),(3.05,2.34,.11),zinc,.017)
box("COL_canopy",(0,.02,2.81),(3.05,2.34,.11),collision,0)
for i in range(13):
    box("Canopy raised seam",(-1.4+i*.233,.02,2.887),(.025,2.36,.035),zinc,.005)
box("Archive enamel sign",(0,-1.015,2.61),(.94,.035,.17),warning,.018)
export("archive-loading-bay.glb")

reset()
walnut = material("Polished walnut rifle furniture", (.25,.12,.063), roughness=.56)
steel = material("Blued rifle steel", (.08,.105,.12), .75,.37)
brass = material("Tarnished cartridge brass", (.49,.31,.098), .67,.46)
box("Walnut buttstock",(0,-.21,-.045),(.092,.34,.145),walnut,.046)
box("Steel butt plate",(0,-.38,-.044),(.097,.033,.149),steel,.018)
box("Lever action receiver",(0,.025,.013),(.10,.225,.127),steel,.023)
box("Walnut forearm",(0,.245,-.014),(.089,.24,.09),walnut,.032)
for z,r,length in ((.052,.025,.48),(-.025,.018,.37)):
    tube=lathe("Barrel or magazine tube",[(r,-length/2),(r,length/2)],steel,20)
    tube.rotation_euler.x=tau/4
    tube.location=(0,.38,z)
box("Front sight",(0,.575,.087),(.018,.039,.029),steel,.008)
box("Brass sight bead",(0,.579,.105),(.011,.012,.01),brass,.003)
box("Rear sight",(0,.097,.094),(.059,.038,.028),steel,.005)
bpy.ops.mesh.primitive_torus_add(major_radius=.075,minor_radius=.01,location=(0,-.062,-.086))
lever=bpy.context.object
lever.rotation_euler.y=tau/4
lever.scale.x=.72
finish(lever,"Loop lever",steel)
export("field-lever-rifle.glb")

reset()
wood = material("Slingshot ash", (.35,.21,.095), roughness=.74)
elastic = material("Amber elastic bands", (.69,.38,.106), roughness=.85)
pouch = material("Dark leather pouch", (.12,.058,.034), roughness=.95)
box("Palm grip",(0,0,-.034),(.065,.051,.205),wood,.023)
for side in (-1,1):
    arm=box("Forked ash arm",(side*.044,0,.083),(.052,.053,.128),wood,.02)
    arm.rotation_euler.y=side*.54
    box("Band keeper",(side*.076,0,.132),(.035,.065,.026),elastic,.008)
    band=box("Flat elastic band",(side*.039,-.045,.125),(.016,.119,.015),elastic,.005)
    band.rotation_euler.z=side*.63
box("Leather pouch",(0,-.093,.125),(.057,.033,.024),pouch,.01)
export("field-slingshot.glb")

reset()
import random
rng = random.Random(48)
cloth = material("Villager coat", (.47,.49,.43), roughness=.95)
texture = bpy.data.images.new("Woven coat fabric", width=64, height=64)
pixels = []
for y in range(64):
    for x in range(64):
        weave = (.78 if (x+y)%3==0 else .94) + rng.random()*.07
        pixels.extend((weave,weave,weave,1))
texture.pixels = pixels
texture.pack()
node = cloth.node_tree.nodes.new("ShaderNodeTexImage")
node.image = texture
cloth.node_tree.links.new(node.outputs["Color"],cloth.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
skin = material("Villager warm skin", (.56,.31,.19), roughness=.8)
trouser = material("Villager twill trousers", (.12,.16,.18), roughness=.93)
boot = material("Villager worn leather", (.13,.075,.044), roughness=.86)
hair = material("Villager dark hair", (.075,.043,.027), roughness=.9)
button = material("Villager brass buttons", (.42,.29,.12), .53,.5)

def oval(name,center,scale,mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,location=center)
    obj=bpy.context.object
    obj.scale=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return finish(obj,name,mat)

box("Coat torso",(0,0,1.16),(.44,.24,.49),cloth,.085)
box("Coat hem",(0,0,.91),(.43,.25,.16),cloth,.034)
box("Shirt collar",(0,-.006,1.433),(.18,.12,.067),trouser,.015)
oval("Neck",(0,0,1.46),(.066,.068,.095),skin)
oval("Head",(0,-.005,1.63),(.115,.104,.159),skin)
oval("Hair cap",(0,.019,1.724),(.118,.102,.08),hair)
oval("Nose",(0,-.109,1.622),(.032,.044,.04),skin)
for x in (-.044,.044):
    oval("Eye",(x,-.104,1.662),(.014,.009,.012),hair)
for z in (1.03,1.16,1.29):
    oval("Coat button",(0,-.129,z),(.013,.009,.013),button)
for x in (-.135,.135):
    box("Patch pocket",(x,-.133,1.02),(.105,.019,.103),cloth,.014)
for side,label in ((-1,"L"),(1,"R")):
    pivot=bpy.data.objects.new("Arm_"+label,None)
    pivot.location=(side*.242,0,1.34)
    bpy.context.collection.objects.link(pivot)
    arm=box("Sleeve_"+label,(0,0,-.19),(.128,.145,.37),cloth,.052)
    arm.parent=pivot
    hand=oval("Hand_"+label,(0,0,-.414),(.053,.048,.078),skin)
    hand.parent=pivot
    legPivot=bpy.data.objects.new("Leg_"+label,None)
    legPivot.location=(side*.103,0,.84)
    bpy.context.collection.objects.link(legPivot)
    leg=box("Trouser_"+label,(0,0,-.34),(.158,.18,.66),trouser,.047)
    leg.parent=legPivot
    shoe=oval("Boot_"+label,(0,-.04,-.745),(.092,.154,.085),boot)
    shoe.parent=legPivot
# Blender local Z down maps to glTF local Y down.
bpy.ops.export_scene.gltf(filepath=str(OUT / "villager-fieldworker.glb"),export_format="GLB",export_yup=True)


author_diner_mug()

author_storm_key()

author_flood_watch()

extends Node3D
const FONT = preload("res://rounded.ttf")
const SHIP = preload("res://pilot.glb")
const RBC = preload("res://disc.glb")
const VIRUS = preload("res://germ.glb")
const RING = preload("res://gate.glb")
const MINT = Color("61ffe2")
const GOLD = Color("ffe595")
var camera: Camera3D
var ship: Node3D
var practice = false
var guard = false
var running = false
var tick = 0.0
var progress = 0
var lives = 4
var points = 0
var combo = 0
var clock = 0.0
var speed = 0.0
var spawn_time = 0.0
var target = Vector2.ZERO
var hud: CanvasLayer
var info: Label
var stage: Label
var toast: Label
var note_time = 0.0
var modal: Panel
var world: ShaderMaterial
var ambient: Array[Node3D] = []
var incoming: Array[Node3D] = []
var goal = 10
var wave = 1
var boss=false
var exhibition: Node3D
# Blender gate has a 0.8 major radius and a 0.095 tube. Reserve the wing span.
const GATE_SCALE = 2.12
const CRAFT_RADIUS = 0.76
const CLEARANCE = (0.8 - 0.095) * GATE_SCALE - CRAFT_RADIUS
var backdrop: ColorRect
var pause_btn: Button
var play: Button
var header: Label
var story: Label
var paused_run=false
var flash: ColorRect
var motes: MultiMeshInstance3D
var drift=0.0
var intro=true
var play_ui=[]


func label_at(parent, value, y, size, color=Color.WHITE, height=40):
 var l=Label.new()
 l.text=value
 l.position=Vector2(10,y)
 l.size=Vector2(parent.size.x-20 if parent is Control else 400.0,height)
 l.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
 l.vertical_alignment=VERTICAL_ALIGNMENT_CENTER
 l.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
 l.add_theme_font_override("font",FONT)
 l.add_theme_font_size_override("font_size",size)
 l.add_theme_color_override("font_color",color)
 l.add_theme_color_override("font_outline_color",Color("0b101e"))
 l.add_theme_constant_override("outline_size",4)
 l.mouse_filter=Control.MOUSE_FILTER_IGNORE
 parent.add_child(l)
 return l

func skin(color):
 var st=StyleBoxFlat.new()
 st.bg_color=color
 st.set_corner_radius_all(18)
 return st

func spawn(model, pos, scale_by):
 var m=model.instantiate()
 add_child(m)
 m.position=pos
 m.scale=Vector3.ONE*scale_by
 return m

func _ready():
 if OS.has_feature("web"):
  practice=JavaScriptBridge.eval("location.search.includes('practice')")
  guard=JavaScriptBridge.eval("location.search.includes('guard')")
  boss=JavaScriptBridge.eval("location.search.includes('boss')")
 build_vessel()
 camera=Camera3D.new()
 camera.fov=72
 camera.position.z=10
 add_child(camera)
 var env=Environment.new()
 env.background_mode=Environment.BG_COLOR
 env.background_canvas_max_layer=-2
 env.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
 env.ambient_light_color=Color("becbfa")
 env.ambient_light_energy=0.68
 camera.environment=env
 for a in [Vector3(-28,-35,0),Vector3(38,155,10)]:
  var light=DirectionalLight3D.new()
  light.rotation_degrees=a
  light.light_energy=1.7
  light.light_color=Color("fff4df") if a.x<0 else Color("ff95ca")
  add_child(light)
 for i in 22:
  var n=spawn(RBC,Vector3.ZERO,randf_range(.32,.88))
  recycle(n)
  n.position.z=randf_range(-21,4)
  ambient.append(n)
 ship=spawn(SHIP,Vector3(0,-3.2,0),.54)
 ship.rotation.x=.46
 engine_light(1)
 engine_light(-1)
 hud=CanvasLayer.new()
 add_child(hud)
 flash=ColorRect.new()
 flash.size=Vector2(420,820)
 flash.color=Color(1,.14,.27,0)
 flash.mouse_filter=Control.MOUSE_FILTER_IGNORE
 hud.add_child(flash)
 var top=Panel.new()
 top.position=Vector2(12,8)
 top.size=Vector2(396,80)
 top.add_theme_stylebox_override("panel",skin(Color("0e122de0")))
 top.mouse_filter=Control.MOUSE_FILTER_IGNORE
 hud.add_child(top)
 info=label_at(hud,"",12,19)
 info.position.x=-22
 pause_btn=Button.new()
 pause_btn.text="II"
 pause_btn.add_theme_font_override("font",FONT)
 pause_btn.add_theme_font_size_override("font_size",21)
 pause_btn.add_theme_stylebox_override("normal",skin(Color("363555")))
 pause_btn.size=Vector2(46,46)
 pause_btn.position=Vector2(350,24)
 pause_btn.pressed.connect(pause_run)
 hud.add_child(pause_btn)
 stage=label_at(hud,"",43,16,GOLD)
 toast=label_at(hud,"",102,23,MINT)
 var hint=label_at(hud,"Tap spikes  /  Protect red cells" if guard else "Drag to steer • Hold inside the ring",765,17)
 hint.visible=false
 for ui in [top,info,stage,pause_btn]:
  ui.hide()
 play_ui=[hint,top,info,stage,pause_btn]
 modal=Panel.new()
 modal.position=Vector2(24,245)
 modal.size=Vector2(372,318)
 modal.add_theme_stylebox_override("panel",skin(Color("0d1635f4")))
 hud.add_child(modal)
 label_at(modal,"ORBIT    /    3D",14,15,MINT)
 header=label_at(modal,"",54,31)
 story=label_at(modal,"",98,18,Color("dce5ff"),123)
 play=Button.new()
 play.size=Vector2(312,58)
 play.position=Vector2(30,234)
 play.add_theme_font_override("font",FONT)
 play.add_theme_font_size_override("font_size",21)
 for style in ["normal","hover","pressed","focus"]:
  play.add_theme_stylebox_override(style,skin(MINT))
  play.add_theme_color_override("font_"+style+"_color",Color("081535"))
 play.add_theme_color_override("font_color",Color("081535"))
 play.add_theme_color_override("font_focus_color",Color("081535"))
 modal.add_child(play)
 play.pressed.connect(start_run)
 header.text="Plasma Guard" if guard else "Vessel Dive"
 story.text="Tap spiked microbes before they reach you. Spare the red cells. Clear 12 targets in three waves." if guard else "Drag to steer. Keep your wings inside the opening as each ring passes. Clear 10 turquoise rings and avoid spikes."
 ship.visible=not guard
 ship.scale=Vector3.ONE*1.28
 modal.position.y=476
 modal.size.y=306
 play.text="Start patrol" if guard else "Launch"
 if guard:
  exhibition=spawn(VIRUS,Vector3(0,1.6,1),1.63)
 else:
  exhibition=spawn(RING,Vector3(0,1.74,-4),3.55)
 goal=2 if practice else ((15 if guard else 13) if boss else (12 if guard else 10))
 if practice:
  story.text="Tap two spiked microbes. Let the smooth red cells pass. Take as many tries as you need." if guard else "Drag the ship into two rings. Hold it in the centre until the rim passes your wings. Avoid the spikes."
  play.text="Start practice"
 story.text=story.text.replace("12 targets",str(goal)+" targets").replace("10 turquoise",str(goal)+" turquoise")
 update_hud()

func recycle(n):
 var a=randf()*TAU
 n.position=Vector3(cos(a)*5.72,sin(a)*6.4,-24)
 n.rotation=Vector3(randf_range(-1,1),randf_range(-2,2),a)

func start_run():
 if paused_run:
  paused_run=false
 else:
  for n in incoming: n.queue_free()
  incoming.clear()
  if is_instance_valid(exhibition):exhibition.queue_free()
  progress=0
  points=0
  lives=4
  clock=0
  combo=0
  wave=1
  spawn_time=.3
  goal=2 if practice else ((15 if guard else 13) if boss else (12 if guard else 10))
  ship.visible=true
  ship.scale=Vector3.ONE*(.72 if guard else .60)
  ship.rotation.z=0
  target=Vector2(0,-2.8)
  ship.position=Vector3(0,-2.8,0)
  note_time=0
  update_hud()
 pause_btn.release_focus()
 for ui in play_ui:ui.show()
 intro=false
 modal.hide()
 running=true

func update_hud():
 info.text="HP  %d     •     %d pts     •     %d / %d" % [lives,points,progress,goal]
 if practice:
  info.text="Practice    •    %d / 2" % progress
  stage.text="TAP SPIKES" if guard else "FLY THROUGH"
  return
 stage.text=("WAVE  %d   /   3" % wave if guard else "VESSEL DIVE") + ("     × %d" % combo if combo>1 else "")

func show_note(txt,col):
 toast.show()
 toast.text=txt
 toast.add_theme_color_override("font_color",col)
 note_time=.85 if guard else .5

func finish():
 running=false
 toast.hide()
 if practice:
  header.text="Tutorial complete"
  story.text="Keep targeting spikes and let red cells pass through all three waves." if guard else "Keep the wings inside the ring until it passes. Each clear builds your combo."
  play.text="Replay tutorial"
  modal.position.y=245
  modal.show()
  if OS.has_feature("web"):
   JavaScriptBridge.eval("window.parent.postMessage({type:'orbitPracticeDone'},location.origin)")
  return
 if OS.has_feature("web") and lives>0:
  JavaScriptBridge.eval("window.parent.postMessage({type:'orbit3dWin', score:"+str(points)+"},'*')")
 paused_run=false
 header.text="Patrol complete" if lives>0 else "Signal lost"
 story.text=("%d points\n" % points)+("Red cells carry oxygen using haemoglobin. Their biconcave shape increases surface area for gas exchange." if lives>0 else "Keep clear of red cells and target only the spikes." if guard else "Aim for the middle of the ring. Start moving as soon as you see it.")
 play.text="Play again"
 modal.position.y=245
 modal.show()

func damage():
 if practice:
  show_note("Tap only the spikes" if guard else "Avoid spikes",GOLD)
  return
 lives-=1
 combo=0
 points-=10
 flash.color.a=.26
 show_note("−10   Shield hit",Color("ff9bad"))
 update_hud()
 if lives<=0:finish()

func earn():
 combo=min(5,combo+1)
 var amount=25+5*combo
 points+=amount
 progress+=1
 wave=min(3,1+int(progress*3.0/goal))
 show_note("+%d   %s"%[amount,"Intercepted" if guard else "Ring clear"],MINT)
 update_hud()
 if progress>=goal:finish()

func add_object(kind,pos):
 var n=spawn([RING,VIRUS,RBC][kind],pos,[GATE_SCALE,.66,.75][kind])
 n.set_meta("kind",kind)
 if kind==2:n.rotation.x=1.12
 incoming.append(n)
 if not guard:
  n.set_meta("lane",Vector2(pos.x,pos.y))
  project_lane(n)

# Follow a camera ray so the opening grows around the same point on screen.
func project_lane(n):
 var lane:Vector2=n.get_meta("lane")
 var xy=lane*(camera.position.z-n.position.z)/camera.position.z
 n.position.x=xy.x
 n.position.y=xy.y

func send_group():
 var side=1 if randf()>.5 else -1
 var y=randf_range(-2.4,2.4)
 if practice:
  side=1 if progress==0 else -1
  y=-.65 if progress==0 else .85
  add_object(1 if guard else 0,Vector3(side*1.45,y,-10 if guard else -7.5))
  if guard or progress>0:add_object(2 if guard else 1,Vector3(-side*1.6,y,-10 if guard else -7.5))
  spawn_time=3.8 if guard else INF
  return
 if guard:
  add_object(1,Vector3(side*randf_range(.65,2.2),y,-10))
  if randf()<.67:add_object(2,Vector3(-side*1.7,y+.45,-10))
  spawn_time=1.52-wave*.22
 else:
  y=randf_range(-1.85,1.85)
  add_object(0,Vector3(side*1.55,y,-7.5))
  add_object(1,Vector3(-side*1.48,y-.3,-7.5))
  spawn_time=INF

func aim(p):
 var pos=camera.project_position(p,10)
 target=Vector2(clamp(pos.x,-2.85,2.85),clamp(pos.y,-4.75,4.75))
func _input(event):
 if not running:return
 if event is InputEventMouseButton and event.position.y<92:return
 if event is InputEventScreenDrag and not guard:aim(event.position)
 if event is InputEventMouseMotion and event.button_mask and not guard:aim(event.position)
 if event is InputEventMouseButton and event.pressed and event.button_index==1:
  if guard:intercept(event.position)
  else:aim(event.position)

func intercept(p):
 var best=null
 var nearest=1000
 for n in incoming:
  var delta=camera.unproject_position(n.position).distance_to(p)
  var radius=clamp(460/(10-n.position.z),30,86)
  if delta<radius and delta<nearest:
   nearest=delta
   best=n
 if best==null:return
 incoming.erase(best)
 var good=best.get_meta("kind")==1
 var beam=ColorRect.new()
 var start=camera.unproject_position(ship.position)
 var end=camera.unproject_position(best.position)
 beam.mouse_filter=Control.MOUSE_FILTER_IGNORE
 beam.color=MINT if good else Color("ff537c")
 beam.position=start
 beam.size=Vector2(start.distance_to(end),5)
 beam.rotation=(end-start).angle()
 hud.add_child(beam)
 var fx=create_tween()
 fx.tween_property(beam,"modulate:a",0.0,.19)
 fx.tween_callback(beam.queue_free)
 best.queue_free()
 if good:earn()
 else:damage()

func _notification(what):
 if what==NOTIFICATION_APPLICATION_FOCUS_OUT and running:pause_run()

func pause_run():
 if running:
  running=false
  paused_run=true
  header.text="Paused"
  story.text="Your run is on hold."
  play.text="Resume"
  modal.position.y=245
  modal.show()

func _process(dt):
 dt=min(dt,.055)
 if paused_run:return
 tick+=dt
 flash.color.a=max(0,flash.color.a-dt)
 speed=(4.2+wave if guard else 6.4+.32*progress)+(1.1 if boss else 0.0)
 if practice:speed=3.25 if guard else 3.7
 drift+=dt*(speed*.5 if running else .45)
 world.set_shader_parameter("travel",drift)
 motes.position.z=fmod(drift,4.)
 if intro:
  ship.rotation.z=.22*sin(tick*1.6)
  ship.position.y=1.04+.12*sin(tick*1.7)
  if guard: exhibition.rotate_y(dt*.63)
  else: exhibition.rotate_z(dt*.19)
 for n in ambient:
  n.position.z+=dt*(speed*.82 if running else .6)
  n.rotate_x(.35*dt)
  n.rotate_y(.23*dt)
  if n.position.z>5:recycle(n)
 if not running:return
 clock+=dt
 note_time-=dt
 toast.visible=note_time>0
 var previous=Vector2(ship.position.x,ship.position.y)
 if not guard:
  var step=Input.get_vector("ui_left","ui_right","ui_down","ui_up")
  target=(target+step*dt*6).clamp(Vector2(-2.85,-4.75),Vector2(2.85,4.75))
  ship.rotation.z=clamp((ship.position.x-target.x)*.32,-.55,.55)
  ship.position=ship.position.lerp(Vector3(target.x,target.y,0),1-exp(-22*dt))
 else:
  ship.position.y=-4.05
  ship.position.x=sin(tick*1.4)*.5
 spawn_time-=dt
 if spawn_time<=0:send_group()
 for n in incoming.duplicate():
  if not running:break
  var kind=n.get_meta("kind")
  var before=n.position.z
  n.position.z+=dt*speed*(1.0 if guard else .5)
  n.rotate_z(dt*.85)
  if kind!=0:n.rotate_y(dt*1.15)
  if not guard:project_lane(n)
  if n.position.z<0:continue
  # Keep the rim visible beyond the wings, but score only on the crossing frame.
  if before<0:
   if guard:
    if kind==1:damage()
   else:
    var fraction=-before/(n.position.z-before)
    var crossing=previous.lerp(Vector2(ship.position.x,ship.position.y),fraction)
    var gap=crossing.distance_to(n.get_meta("lane"))
    if kind==0:
     spawn_time=.58
     if gap<=CLEARANCE:earn()
     else:
      combo=0
      show_note("Missed ring",GOLD)
      update_hud()
    elif gap<.83:damage()
  if kind==0 and n.position.z<1.25:continue
  incoming.erase(n)
  n.queue_free()

func build_vessel():
 var m=ArrayMesh.new()
 var v=PackedVector3Array()
 var tex=PackedVector2Array()
 var ind=PackedInt32Array()
 for j in 130:
  for i in 65:
   v.append(Vector3(0,0,9.0-j*.43))
   tex.append(Vector2(i/64.0,j/129.0))
   if j>0 and i>0:
    var k=j*65+i
    ind.append_array(PackedInt32Array([k-66,k-65,k,k-66,k,k-1]))
 var attrs=[]
 attrs.resize(Mesh.ARRAY_MAX)
 attrs[Mesh.ARRAY_VERTEX]=v
 attrs[Mesh.ARRAY_TEX_UV]=tex
 attrs[Mesh.ARRAY_INDEX]=ind
 m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,attrs)
 var wall=MeshInstance3D.new()
 wall.mesh=m
 wall.custom_aabb=AABB(Vector3(-14,-14,-50),Vector3(28,28,60))
 world=ShaderMaterial.new()
 world.shader=preload("res://blood.gdshader")
 wall.material_override=world
 add_child(wall)
 # One draw call for the particles travelling in the bloodstream.
 var dots=MultiMeshInstance3D.new()
 var mm=MultiMesh.new()
 mm.transform_format=MultiMesh.TRANSFORM_3D
 var particle=SphereMesh.new()
 particle.radius=.04
 particle.height=.08
 particle.radial_segments=6
 particle.rings=3
 var light=StandardMaterial3D.new()
 light.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
 light.albedo_color=Color("ffb6a4")
 particle.material=light
 mm.mesh=particle
 mm.instance_count=170
 for j in 170:
  var a=randf()*TAU
  var r=randf_range(1.5,6.0)
  mm.set_instance_transform(j,Transform3D(Basis().scaled(Vector3.ONE*randf_range(.4,1.25)),Vector3(cos(a)*r,sin(a)*r,randf_range(-28,3))))
 dots.multimesh=mm
 add_child(dots)
 motes=dots

func engine_light(side):
 var mesh=MeshInstance3D.new()
 var shape=CylinderMesh.new()
 shape.top_radius=.02
 shape.bottom_radius=.125
 shape.height=1.85
 shape.radial_segments=9
 var material=StandardMaterial3D.new()
 material.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
 material.albedo_color=Color("77fff9")
 shape.material=material
 mesh.mesh=shape
 ship.add_child(mesh)
 mesh.position=Vector3(side*.88,0,1.72)
 mesh.rotation.x=PI*.5

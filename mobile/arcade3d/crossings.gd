extends SceneTree

func _initialize():
 call_deferred("check")

func check():
 var g=load("res://game.tscn").instantiate()
 root.add_child(g)
 g.set_process(false)
 # Offset, steering target, expected clear. Crossing early in the last frame
 # prevents a late tap from awarding a clear after the rim already passed.
 for fps in [20,30,60,120]:
  for sample in [[0.,0.,true],[.70,.70,true],[.8,.8,false],[1.4,1.4,false],[1.2,0.,false],[0.,2.,true]]:
   g.start_run()
   g.spawn_time=INF
   var lane=Vector2(-1.55,1.85)
   g.add_object(0,Vector3(lane.x,lane.y,-7.5))
   var ring=g.incoming[0]
   var pixel=g.camera.unproject_position(ring.position)
   g.aim(pixel)
   assert(g.target.distance_to(lane)<.001)
   g._process(1./fps)
   assert(g.progress==0 and pixel.distance_to(g.camera.unproject_position(ring.position))<.001)
   ring.position.z=-.001
   g.ship.position=Vector3(lane.x+sample[0],lane.y,0)
   g.target=lane+Vector2(sample[1],0)
   g._process(1./fps)
   var expected=1 if sample[2] else 0
   for i in range(fps/2+1):
    if i==0 and not g.toast.visible:
     quit(1)
     return
    if g.progress!=expected or g.points!=expected*30 or (expected==0 and g.toast.text!="Missed ring"):
     print("FAIL ",sample, fps)
     quit(1)
     return
    g._process(1./fps)
   assert(not g.toast.visible and g.incoming.is_empty())
   await process_frame
 print("24 collision cases passed")
 quit()

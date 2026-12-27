extends SceneTree

func _initialize():
 call_deferred("check")

func check():
 for guard in [false,true]:
  for mode in ["normal","boss","practice"]:
   var game=load("res://game.tscn").instantiate()
   game.guard=guard
   game.boss=mode=="boss"
   game.practice=mode=="practice"
   root.add_child(game)
   game.set_process(false)
   game.start_run()
   for frame in range(1500):
    game._process(1./30.)
    if not game.running:break
    for n in game.incoming:
     var pixel=game.camera.unproject_position(n.position)
     if guard and n.get_meta("kind")==1:
      game.intercept(pixel)
      break
     if not guard and n.get_meta("kind")==0:
      game.aim(pixel)
      break
    if frame%30==0:await process_frame
   print([guard,mode,game.points,game.progress,game.goal,game.lives])
   if game.progress!=game.goal or game.lives!=4 or (game.practice and game.goal!=2):
    quit(1)
    return
   game.queue_free()
   await process_frame
 quit()

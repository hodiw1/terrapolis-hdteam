function scoreReset(c) {
    let morphBlock = c.getServer().getWorld(0).getTileEntity(9, 29, 49)
    morphBlock.setMorph(mappet.createMorph("{Lighting:0b,Color:7667712,Label:\"0 : 0\",Settings:{Hands:1b},Name:\"label\"}"))
    morphBlock.sendToAll(true)
}

function ballReset(c) {
    c.getServer().getEntities("@e[mpid=ball]").forEach(function(entity) entity.remove());
    
    c.getWorld().spawnNpc("ball", 10, 28, 45);
}

function green(c) {
    if (c.getSubject().isNPC()) {
        c.scheduleScript(10, function (context) {
            c.getSubject().setPosition(5, 28, 45)
        });
        c.getSubject().setMotion(0, 0, 0);
        c.getWorld().playSound("minecraft:entity.arrow.hit_player", 10, 28, 45, 0.5, 0.8);
        c.getWorld().playSound("mp.sounds:trs.interact.app_beep", 10, 28, 45, 1.0, 1.5);
        let morphBlock = c.getWorld().getTileEntity(9, 29, 49)
        let nbt = mappet.toNBT(morphBlock.getMorph())
        let count = nbt.get("Label").split(" : ");
        let num1 = parseInt(count[0], 10)
        let num2 = parseInt(count[1], 10)
        morphBlock.setMorph(mappet.createMorph("{Lighting:0b,Color:7667712,Label:\""+ (num1 + 1) +" : "+ (num2) +"\",Name:\"label\",ForcedSettings:0b}"))
        morphBlock.sendToAll(true)
    }
}

function red(c) {
    if (c.getSubject().isNPC()) {
        c.scheduleScript(10, function (context) {
            c.getSubject().setPosition(15, 28, 45)
        });
        c.getSubject().setMotion(0, 0, 0)
        c.getWorld().playSound("minecraft:entity.arrow.hit_player", 10, 28, 45, 0.5, 0.8);
        c.getWorld().playSound("mp.sounds:trs.interact.app_beep", 10, 28, 45, 1.0, 1.5);
        let morphBlock = c.getWorld().getTileEntity(9, 29, 49)
        let nbt = mappet.toNBT(morphBlock.getMorph())
        let count = nbt.get("Label").split(" : ");
        let num1 = parseInt(count[0], 10)
        let num2 = parseInt(count[1], 10)
        
        morphBlock.setMorph(mappet.createMorph("{Lighting:0b,Color:7667712,Label:\""+ (num1) +" : "+ (num2 + 1) +"\",Name:\"label\",ForcedSettings:0b}"))
        morphBlock.sendToAll(true)
    }
}

function collide(c) {
    let ball = c.getSubject();
    let player = c.getObject();
    let pos = player.getPosition();
    
    let look = player.getLook();
    let xzMultiplier = player.isSprinting() ? 3.5 : !player.isOnGround() ? 3 : 2;
    let yMultiplier = player.isSprinting() ? 1 : 2.5;

    ball.setMotion(look.x * xzMultiplier, look.y * yMultiplier, look.z * xzMultiplier);
    c.getWorld().playSound("mp.sounds:trs.entity.player_jump3", pos.x, pos.y, pos.z, 1, mappet.random(1.2, 1.5));
    //c.send("xz: "+xzMultiplier+" | y: "+yMultiplier);
    
}

function onEnter(c) {
   c.getServer().getStates().add("ftbl_pl", 1)
   if (c.getServer().getStates().getNumber("ftbl_pl") < 2) {
       c.getWorld().spawnNpc("ball", 10, 30, 45);
       let morphBlock = c.getWorld().getTileEntity(9, 29, 49)
       let nbt = mappet.toNBT(morphBlock.getMorph())
       morphBlock.setMorph(mappet.createMorph("{Lighting:0b,Color:7667712,Label:\""+ 0 +" : "+ 0 +"\",Name:\"label\",ForcedSettings:0b}"))
       morphBlock.setEnabled(true);
       morphBlock.sendToAll(true);
       c.getWorld().playSound("mp.sounds:trs.events.task_complete", 10, 27, 45, 1.0, 1.5);
   }
}

function onLeave(c) {
   c.getServer().getStates().add("ftbl_pl", -1)
   if (c.getServer().getStates().getNumber("ftbl_pl") < 1) {
       c.getServer().getStates().reset("ftbl_pl")
       let morphBlock = c.getWorld().getTileEntity(9, 29, 49)
       morphBlock.setEnabled(false);
       morphBlock.sendToAll(true)
       c.getWorld().playSound("mp.sounds:ui.chat_message", 10, 27, 45, 1.0, 0.7);
       c.getWorld().playSound("mp.sounds:trs.ui.skillcheck_done", 10, 27, 45, 0.5, 1.5);
       
        var balls = c.getServer().getEntities("@e[mpid=ball]");
        for (var i in balls){
            balls[i].remove();
        }
   }
}

function who(c) {
    c.getWorld().playSound("mp.sounds:trs.ui.skillcheck", 28, 11, 0, 0.25, 0.5);
    c.getWorld().displayMorph(mappet.createMorph("{List:[{Random:0.0f,SetDuration:0b,Morph:{Animation:{Interp:11,Animates:1b,Duration:5},Skin:\"b.a:empty/skins/texture.png\",CustomPose:{Size:[1.0f,1.0f,1.0f],Poses:{cube:{P:[0.0f,-3.0f,0.0f]}}},BodyParts:[{Limb:\"cube\",Morph:{Lighting:0b,Color:16711680,Label:\"?\",Shadow:1b,Name:\"label\",ForcedSettings:0b}}],Name:\"blockbuster.empty\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Animation:{Interp:12,Animates:1b,Duration:8},Skin:\"b.a:empty/skins/texture.png\",CustomPose:{Size:[1.0f,1.0f,1.0f],Poses:{cube:{P:[0.0f,3.0f,0.0f],R:[0.0f,0.0f,-18.0f],S:[1.5f,1.5f,1.5f]}}},BodyParts:[{Limb:\"cube\",Morph:{Lighting:0b,Color:16711680,Label:\"?\",Shadow:1b,Name:\"label\",ForcedSettings:0b}}],Name:\"blockbuster.empty\",ForcedSettings:0b},Duration:8.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Animation:{Animates:1b,Duration:8},Skin:\"b.a:empty/skins/texture.png\",CustomPose:{Size:[1.0f,1.0f,1.0f],Poses:{cube:{P:[0.0f,3.0f,0.0f],R:[0.0f,0.0f,12.0f],S:[1.6f,1.6f,1.6f]}}},BodyParts:[{Limb:\"cube\",Morph:{Lighting:0b,Color:16711680,Label:\"?\",Shadow:1b,Name:\"label\",ForcedSettings:0b}}],Name:\"blockbuster.empty\",ForcedSettings:0b},Duration:8.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Animation:{Interp:12,Animates:1b,Duration:8},Skin:\"b.a:empty/skins/texture.png\",CustomPose:{Size:[1.0f,1.0f,1.0f],Poses:{cube:{P:[0.0f,-5.0f,0.0f],R:[0.0f,0.0f,15.0f],S:[0.0f,0.0f,0.0f]}}},BodyParts:[{Limb:\"cube\",Morph:{Lighting:0b,Color:16711680,Label:\"?\",Shadow:1b,Name:\"label\",ForcedSettings:0b}}],Name:\"blockbuster.empty\",ForcedSettings:0b},Duration:8.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"), 24, 28.5, 11.8, 0.7, 180, 0);
}
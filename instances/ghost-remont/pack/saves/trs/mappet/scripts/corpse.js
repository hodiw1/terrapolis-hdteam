function interact(c) {
    let o = c.getObject()
    let npc = c.getSubject();
    let npcMorph = mappet.toNBT(npc.getMorph())
    let pos = npc.getPosition();
    let states = npc.getStates();
    if (o.getEntityData().get("lay") == 0 && o.isSneaking() && o.getPosition().distance(pos) <= 2 && o.getMainItem().getItem().getId() == "minecraft:air") {
        let someInUI = false;
        c.getWorld().getEntities(pos.x, pos.y, pos.z, 3).forEach(function(entity) {
            if (entity.isPlayer() && entity.getEntityData().get("inUI") == "corpse") someInUI = entity 
        });
        if (someInUI != false) {
            someInUI.closeUI()
        }
        npc.getStates().setString("morph", npcMorph.stringify())
        npc.setMorph(mappet.createMorph("{Skin:\"b.a:empty/skins/texture.png\",Name:\"blockbuster.empty\",ForcedSettings:0b}"))
        npc.setAIEnabled(false)
        npc.setPosition(pos.x, 300, pos.z)
        let baseMorph = mappet.createCompound(JSON.parse(npc.getStates().getString("basedPlayerMorph")))
        let data = mappet.createCompound('{id:"blockbuster:gun",Count:1b,tag:{Gun:{Speed:0f,Gun:{P:[-0.179687f,0.296876f,-0.65625f],R:[137.2867f,45.56977f,-218.84f],S:[0.65f,0.65f,0.65f]},PreventLeftClick:1b,Projectiles:0,LifeSpan:0,ShootWhenHeld:0b,Yaw:0b,StaticRecoil:0b,PreventRightClick:1b,MouseZoom:0f,HX:0f,Vanish:0b,HY:0f,Friction:0f,Pitch:0b,FadeIn:0,FadeOut:0,GunFirstPerson:{P:[-0.0625f,-0.03125f,0f],R:[0f,84f,-8f]},Gravity:0f}},Damage:0s}')
        data.getCompound("tag").addCompound("display")
        data.getCompound("tag").setCompound("display", mappet.createCompound("{Lore:[],Name:\""+ "\u00A7c♿ " + npc.getStates().getString("name") + " \u00A7c♿" +"\"}"))
        data.getCompound("tag").getCompound("Gun").setCompound("Morph", baseMorph)
        data.getCompound("tag").getCompound("Gun").getCompound("Morph").addCompound("Pose")
        data.getCompound("tag").getCompound("Gun").getCompound("Morph").getCompound("Pose").setCompound("Pose", mappet.createCompound('{right_knee:{RX:-0.4363323f},right_arm:{RX:1.954769f,RY:-0.1396263f,X:1.351562f,Y:2.679688f,Z:-3.0625f},left_leg:{RX:1.167625f,RY:0.08726647f,Y:0.3f,Z:1.45f},torso:{},left_hand:{},right_elbow:{},left_knee:{RX:-0.2617994f},left_elbow:{},head:{RZ:-0.1570796f,Y:-0.34375f,Z:-0.78125f},left_arm:{RX:2.076942f},right_leg:{RX:1.193805f,RY:-0.08726647f,RZ:0.1919862f,Y:0.75f,Z:1.45f},right_hand:{},model:{RY:-1.415462f,RZ:-1.282817f,Y:1.710938f}}'))
        o.setMainItem(mappet.createItem(data))
        o.setHunger(1);
        o.getEntityData().setString("Shouldering", npc.getUniqueId())
        npc.getWorld().playSound("mp.sounds:trs.entity.player_crawl7", pos.x, pos.y, pos.z, 1, 1.3);
        o.rotateTo("bounce_out", 5, o.getPitch() + -35, o.getYaw(), o.getYawHead());
    } else {
        o.getEntityData().setString("npcId", npc.getUniqueId());
        o.executeScript("ui_corpse.js");
    }
}

function spawnCorpse(player) {
    let pos = player.getPosition();
    let npc = player.getWorld().spawnNpc("corpse", pos.x, pos.y, pos.z);
    let inventory = player.getInventory();
    let deathMorph = mappet.createCompound(JSON.parse(player.getStates().getString("skin")).morph);
    let items = [];

    deathMorph.setCompound("Hitbox", mappet.createCompound('{Eye:0.9f,Sneak:0.5f,Enabled:1b,Height:0.5f}'));
    deathMorph.setCompound("Actions", mappet.createCompound('{running:"stun1_idle",falling:"stun1_idle",sprinting:"stun1_idle",crouching:"stun1_idle",riding_idle:"lying_idle",dying:"stun1_idle",idle:{Speed:0f,Name:"stun1_idle"},flying:"stun1_idle",land:"lying_idle",crouching_idle:"stun1_idle",hurt:"stun1_idle"}'));

    for (let i = 0; i < inventory.size(); i++) {
        let stack = inventory.getStack(i);
        if (stack.getItem().getId() != "minecraft:air") {
            items.push({
                id: stack.getItem().getId(),
                count: stack.getCount(),
                tag: stack.getData().dumpJSON()
            });
        }
    }
    npc.setMorph(mappet.createMorph(deathMorph));
    npc.setRotations(0, player.getYaw(), player.getYawHead());
    npc.playAnimation("stun1");
    npc.getStates().setString("name", player.getName());
    npc.getStates().setString("inventory", JSON.stringify(items));
    npc.getStates().setString("basedPlayerMorph", JSON.stringify(JSON.parse(player.getStates().getString("skin")).morph))
    npc.getWorld().playSound("mp.sounds:trs.entity.player_bodyfall", pos.x, pos.y, pos.z);
}

function main(c) {
    spawnCorpse(c.getPlayer());
}
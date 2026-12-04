const tl = translate;

function main(c) {
    if (!(c.getPlayer().getMinecraftPlayer().func_70003_b(1, "/gamemode 1") && readStateSilently(c.getServer(), "globalStats").wins > 0)) return
    let world = c.getServer().getWorld(0)
    let s = c.getSubject();
    let entityData = s.getEntityData();
    let pos = s.getPosition()
    let gameData = JSON.parse(c.getServer().getStates().getString("gameData"));
    let ui = mappet.createUI(c, "handler")
    ui.current.keybind(2, "gm_1", "Creative");
    ui.current.keybind(3, "gm_2", "Adventure");
    ui.current.keybind(4, "gm_3", "Spectator");
    ui.current.keybind(17, "plUp", "Player list up", false, true);
    ui.current.keybind(31, "plDown", "Player list down", false, true);
    ui.current.keybind(17, "entUp", "Entities list up", true, false);
    ui.current.keybind(31, "entDown", "Entities list down", true, false);
    ui.current.keybind(16, "entTp", "Tp to Entity", true, false);
    ui.current.keybind(18, "entPickup", "Tp entity", true, false);
    ui.current.keybind(32, "entDelete", "Delete selected entity", true, false);

    
    let players = Java.from(c.getServer().getAllPlayers())
    let entities = [];
    world.getEntities(pos.x - 64, pos.y - 64, pos.z - 64, pos.x + 64, pos.y + 64, pos.z + 64, true).forEach(function(ent) {
        if (ent.isNPC() && ent.getNpcId() == "ghost") entities.push(ent)  
    })
    world.getEntities(pos.x - 64, pos.y - 64, pos.z - 64, pos.x + 64, pos.y + 64, pos.z + 64, true).forEach(function(ent) {
        if (ent.isNPC() && ent.getNpcId() == "item") entities.push(ent)  
    })
    let mainlt = ui.layout();
    mainlt.current.id("mainlt").rx(0.5, 0).ry(0.5, 0).rw(0, 100).rh(0, 100).anchor(0.5, 0.5).visible(true);
    mainlt.graphics().rx(0.5, 0).ry(0.5, 0).rw(1, 0).rh(1, 0).anchor(0.5, 0.5).gradient(0x836c6c5e, 0x8320201c).rwh(1, 1);
    mainlt.graphics().rx(0.5, 0).ry(0.5, 0).rw(1, 0).rh(1, 0).anchor(0.5, 0.5).shadow(0x836c6c5e, 0x8320201c, 5).rwh(1, 1);
    
    let select = 0;
    for (let i in players) {
        playerName = players[i].getName()
        playerName == s.getName() ? select = i : null
    }
    
    let entString = mainlt.stringList(entities.map(function(e) {
        let name
        if (e.getNpcId() == "item") {
            name = tl("item."+ mappet.toNBT(e.getMorph()).getList("BodyParts").getCompound(0).get("Morph").get("Stack").get("id").split(":")[1] , "ru")
        } else {
            return e.getNpcState()
        }
        
        if (name == undefined) {
            return mappet.toNBT(e.getMorph()).getList("BodyParts").getCompound(0).get("Morph").get("Stack").get("id")
        } else {
            return tl("item."+ mappet.toNBT(e.getMorph()).getList("BodyParts").getCompound(0).get("Morph").get("Stack").get("id").split(":")[1] , "ru")
        }      
    }), 0)
    .id("StringEntities").rx(1, 0).ry(0, 0).rw(0, 180).rh(1, 0).anchor(0, 0)
    entString.context("close", "item_delete", "Удалить {D}", 0xac0000);
    entString.context("computer_click", "item_pickup", "Притащить {E}", 0xbd9b00);
    entString.context("all_directions", "item_tp", "Переместиться {Q}", 0x000086);
    entString.context("computer_light", "item_glow", "Подсветить", 0xffffff);
    entString.context("adminpanel_user_red_cross", "item_AI", "AI вкл./выкл.", 0xffffff);
    entString.context("download", "item_reset_respawn", "Респавн тайм", 0xffffff);
    entString.context("download", "item_entityData", "EntityData", 0xffffff);
    entString.context("download", "item_sabotageTimer", "resetSabTimer", 0xffffff);
    
    mainlt.stringList(players.map(function(p) {return p.name}), select).id("StringPlayer").rx(0, 0).ry(0, 0).rw(0, 70).rh(1, 0).anchor(1, 0)
    
    let changeTask = mainlt.icon("computer_file").id("changeTask").rx(0.5, 0).ry(0, 10).wh(20, 20).anchor(0.5).tooltip(gameData.currentTask);
    changeTask.context("close", "task_delete", "Удалить таск", 0x000080);
    changeTask.context("computer_usb", "task_fuse", "fuse", 0xffd900);
    changeTask.context("code", "task_valve", "valve", 0xa80000);
    changeTask.context("wrench", "task_wrench", "wrench", 0xd78d00);
    changeTask.context("rewind", "task_wire", "wire", 0x008dd0);
    changeTask.context("computer_light", "task_lamp", "lamp", 0xd6d6d6);
    changeTask.context("device_phone", "task_vent", "vent", 0x0b3f01);
    changeTask.context("device_computer_2", "task_server", "server", 0x717172);
    changeTask.context("computer_settings", "task_pressure", "pressure", 0x2b9fd3);
//    mainlt.graphics().rx(0.5, 0).ry(0.5, 0).rw(1, 0).rh(1, 0).anchor(0.5, 0.5).icon().rwh(1, 1);

    let game = mainlt.icon("refresh").id("game_reset").rx(0.5, 30).ry(0.5, 15).wh(20, 20).anchor(0.5).tooltip("Game_reset");
    game.context("solid_dislike", "game_end", "game_end", 0x000088);
    game.context("solid_like", "game_start", "game_start", 0xaf5600);

    let npc = mainlt.icon("sound").id("npc").rx(0.5, 30).ry(0.5, -15).wh(20, 20).anchor(0.5).tooltip("Пошуметь");
    npc.context("clothes_favour", "npc_female", "spawn_female", 0x000088);
    npc.context("clothes_glasses", "npc_male", "spawn_male", 0xaf5600);

    let delEntity = mainlt.icon("emoji_skull_small").id("del_all").rx(0.5, 15).ry(0.5, 0).wh(20, 20).anchor(0.5).tooltip("Delite all entities");
    delEntity.context("alex", "del_npc", "NPC", 0x000080);
    delEntity.context("pose", "del_corpse", "CORPSE", 0xa80000);
    delEntity.context("food_bear", "del_item", "ITEM", 0x954100);
    
    let hp = mainlt.icon("other_medkit").id("heal").rx(0.5, -15).ry(0.5, 0).wh(20, 20).anchor(0.5).tooltip("Вылечить всех");
    hp.context("emoji_cool", "hp_2", "В порядке", 0x007200);
    hp.context("emoji_rage", "hp_1", "Не в порядке", 0xbd3e0f);
    hp.context("emoji_confused", "hp_0", "В отключке", 0x830000);
    hp.context("emoji_skull_large", "hp_-1", "Упал в люк", 0x680000);
    
    let tp = mainlt.icon("computer_map").id("tp_player").rx(0.5, 0).ry(0.5, -15).wh(20, 20).anchor(0.5).tooltip("Teleportation");
    tp.context("sphere", "tp_Lobby", "Лобби", 0xe45100);
    tp.context("sphere", "tp_SafeZone", "СейфЗона", 0x008800);
    tp.context("device_laptop", "tp_Dev", "Dev-Площадка", 0x0018bd);
    tp.context("emoji_smiley", "tp_Football", "Футбол", 0x005800);
    
    
    let coordCopy = mainlt.icon("material").id("coord").rx(0.5, 0).ry(0.5, 15).wh(20, 20).anchor(0.5).tooltip("Координаты");
    coordCopy.context("block", "block", "Pos Игрока", 0x000000);
    coordCopy.context("visible", "camera", "Pos Взгляда", 0x000000);
    coordCopy.context("block", "blockData", "Дата Блока", 0x000000);
    
    let plData = mainlt.icon("computer_cassete").id("plData").rx(0.5, -35).ry(0.5, 0).wh(20, 20).anchor(0.5).tooltip("Дата игрока");
    plData.context("visible", "block", "Посмотреть", 0x000000);
    
//    mainlt.graphics().id("window").rx(rx, x).ry(ry, y).rw(rw, w).rh(rh, h).anchor(anchorX, anchorY).rect(0, 0, 1, 1, 0x8b0000ff).rwh(1, 1);
    
    s.openUI(ui, true);
    entityData.setString("inUI", "ui_admin")
    
    let uiContext = s.getUIContext();
    let data = uiContext.getData();
    data.setString("entities", JSON.stringify(entities.map(function(e) {return e.getUniqueId()})))

    uiContext.sendToPlayer()
}

function handler(c) {try{
    let gameData = JSON.parse(c.getServer().getStates().getString("gameData"));
    let tasks = JSON.parse(c.getServer().getStates().getString("tasks"));
    let s = c.getSubject();
    let entityData = s.getEntityData();
    let pos = s.getPosition();
    let ray = s.rayTrace(30);
    let uiContext = c.getSubject().getUIContext();
    if (uiContext.isClosed()) {
        entityData.remove("inUI")
        return
    }
    let key = uiContext.getHotkey();
    let context = uiContext.getContext();
    let data = uiContext.getData();
    let players = Java.from(c.getServer().getAllPlayers())
    let puppet = c.getServer().getPlayer(data.get("StringPlayer"))
    let pupPos = puppet.getPosition()
    let entitesUUID = JSON.parse(data.getString("entities"))
    
    let entPuppet, entPupPos
    if (entitesUUID.length > 0) {
        entPuppet = c.getServer().getEntity(entitesUUID[data.get("StringEntities.index")])
        entPupPos = entPuppet.getPosition()
    }
    
    if (uiContext.getLast() == "clickExit") {
        s.closeUI();
    }
    if (uiContext.getLast() === "StringEntities") {
        uiContext.get("StringEntities").tooltip("x:"+ Math.floor(entPupPos.x) +" y:"+ Math.floor(entPupPos.y) +" z:"+ Math.floor(entPupPos.z))
        if (!entPuppet.isGlowing()) entPuppet.applyPotion(mappet.getPotion("glowing"), 20, 1, false);
    }
    if (key === "plUp") {
        data.setInt("StringPlayer.index", Math.max(data.getInt("StringPlayer.index") - 1, 0))
        uiContext.get("StringPlayer").selected(data.getInt("StringPlayer.index"))
    }
    if (key === "plDown") {
        data.setInt("StringPlayer.index", Math.min(data.getInt("StringPlayer.index") + 1, players.length - 1))
        uiContext.get("StringPlayer").selected(data.getInt("StringPlayer.index"))
    }
    if (key === "entUp") {
        data.setInt("StringEntities.index", Math.max(data.getInt("StringEntities.index") - 1, 0))
        uiContext.get("StringEntities").selected(data.getInt("StringEntities.index"))
    }
    if (key === "entDown") {
        data.setInt("StringEntities.index", Math.min(data.getInt("StringEntities.index") + 1, entitesUUID.length - 1))
        uiContext.get("StringEntities").selected(data.getInt("StringEntities.index"))
    }
    if (key === "entDelete") {
        data.setInt("StringEntities.index", Math.max(data.getInt("StringEntities.index") - 1, 0))
        uiContext.get("StringEntities").selected(data.getInt("StringEntities.index"))
        entPuppet.remove()
        c.scheduleScript(1, function (x) {updateEntities(c)})
    }
    if (key === "entPickup") {
        entPuppet.setPosition(pupPos.x, pupPos.y, pupPos.z)
    }
    if (key === "entTp") {
        puppet.setPosition(entPupPos.x, entPupPos.y, entPupPos.z)
    }
    if (key.startsWith("gm_")) {
        puppet.setGameMode(key.split("_")[1])
        puppet.closeUI()
    }
    if (context.startsWith("npc_") ) {
        switch (context.split("_")[1]) {
            case "female":
                c.getWorld().spawnNpc("ghost", "female", 9.5, 30, 10.5).setGlowing(true);
                break;
            case "male":
                c.getWorld().spawnNpc("ghost", "male", 9.5, 30, 10.5).setGlowing(true);
                break;
        }
    }
    if (context.startsWith("task_")) {
        gameData.currentTask = context != "task_delete" ? context.split("_")[1] : "";
        tasks[0] = {"id": gameData.currentTask}
        c.getServer().getStates().setString("tasks", JSON.stringify(tasks))
        c.getServer().getStates().setString("gameData", JSON.stringify(gameData))
        s.send("\u00A7lDEBUG\u00A7r: Текущий таск => "+ gameData.currentTask)
    }
    if (context.startsWith("del_") || uiContext.getLast() == "del_all") {
        let deleteEntCount = 0
        c.getServer().getWorld(0).getEntities(pos.x - 128, pos.y - 128, pos.z - 128, pos.x + 128, pos.y + 128, pos.z + 128, true).forEach(function(ent) {
            if (context == "del_item" && ent.isNPC() && ent.getNpcId() == "item") removeEnt()
            if (context == "del_corpse" && ent.isNPC() && ent.getNpcId() == "corpse") removeEnt()
            if (context == "del_npc" && ent.isNPC() && ent.getNpcId() == "ghost") removeEnt()
            if (uiContext.getLast() == "del_all")  {
                c.executeCommand("/mp npc despawn @e")
                return;
            }
        })
        s.send("\u00A7lDEBUG\u00A7r: Сущностей удалено: "+ deleteEntCount)
    }
    if (context.startsWith("item_") ) {
        switch (context) {
            case "item_delete":
                entPuppet.remove()
                c.scheduleScript(1, function (x) {updateEntities(c)})
                break;
            case "item_pickup":
                entPuppet.setPosition(pupPos.x, pupPos.y, pupPos.z)
                break;
            case "item_tp":
                puppet.setPosition(entPupPos.x, entPupPos.y, entPupPos.z)
                break;
            case "item_glow":
                entPuppet.setGlowing(!entPuppet.isGlowing());
                break;
            case "item_AI":
                entPuppet.setAIEnabled(!entPuppet.isAIEnabled());
                s.send("AI Enabled: "+entPuppet.isAIEnabled());
                break;
            case "item_reset_respawn":
                if (entPuppet.getNpcId() == "ghost") {
                    let pluto = new Pluto(entPuppet);
                    if (entPuppet.getNpcState() == "female") { 
                        pluto.plutoData.setInt("LimboTimer", 10);
                        c.send(pluto.npc.getNpcState() +" => LimboTimer = "+ pluto.plutoData.getInt("LimboTimer"))
                    } else if (entPuppet.getNpcState() == "male") {
                        pluto.plutoData.setInt("LimboTimer", 10);
                        c.send(pluto.npc.getNpcState() +" => LimboTimer = "+ pluto.plutoData.getInt("LimboTimer"))
                    }
                }
                
                break;
            case "item_entityData":
                c.send(entPuppet.getEntityData())
            break;
            case "item_sabotageTimer":
                if (entPuppet.getNpcId() == "ghost") {
                    let pluto = new Pluto(entPuppet);
                    pluto.plutoData.setInt("SabotageTimer", 0);
                    c.send(pluto.npc.getNpcState() +" => SabotageTimer = "+ pluto.plutoData.getInt("SabotageTimer"))
                }
            break;
        }
    }
    if (context.startsWith("tp_") ) {
        let tpPosition = mappet.vector(0, 0, 0)
        switch (context) {
            case "tp_Lobby":
                tpPosition = mappet.vector(9.5, 25, 28.5)
                break;
            case "tp_SafeZone":
                tpPosition = mappet.vector(9.5, 11, 10.5)
                break;
            case "tp_Dev":
                tpPosition = mappet.vector(7.5, 21, 10.5)
                break;
            case "tp_Football":
                tpPosition = mappet.vector(9.5, 25, 40.5)
                break;
        }
        puppet.setPosition(tpPosition.x, tpPosition.y, tpPosition.z)
        puppet.playSound("minecraft:entity.endermen.teleport", tpPosition.x, tpPosition.y, tpPosition.z)
    }
    if (context.startsWith("game_") ) {
        switch (context.split("_")[1]) {
            case "start":
                c.getServer().executeScript("game.js", "main", c)
                break;
            case "end":
                c.getServer().executeScript("game.js", "end", c)
                break;
        }
    }
    if (uiContext.getLast() == "game_reset") {
        c.getServer().executeScript("game.js", "resetGame")
    }
    if (uiContext.getLast() == "npc") {
        playerMakeNoise(c, pupPos, 100, "")
    }
    if (uiContext.getLast() == "tp_player") {
        s.setPosition(pupPos.x, pupPos.y, pupPos.z)
        s.playSound("minecraft:entity.endermen.teleport", pupPos.x, pupPos.y, pupPos.z)
    }
    if (uiContext.getLast() == "heal") {
        players.forEach(function(player) {
            let playerData = JSON.parse(player.getStates().getString("playerData"));
            playerData.hp = 2;
            player.getStates().setString("playerData", JSON.stringify(playerData));
        })
        s.send("\u00A7lDEBUG\u00A7r: Все здоровы")
    }
    if (context.startsWith("hp_")) {
        let hpSplit = context.split("_")
        let playerData = JSON.parse(puppet.getStates().getString("playerData"));
        playerData.hp = hpSplit[1];
        puppet.getStates().setString("playerData", JSON.stringify(playerData));
        s.send("\u00A7lDEBUG\u00A7r: Хп игрока \u00A7l"+ puppet.getName() +"\u00A7r => "+ playerData.hp)
    }
    if (context == "block") {
        s.setClipboard(Math.floor(pos.x) +", "+ Math.floor(pos.y) +", "+ Math.floor(pos.z));
        s.send("\u00A7lDEBUG\u00A7r: Блок "+ Math.floor(pos.x) +" "+ Math.floor(pos.y) +" "+ Math.floor(pos.z))
    }
    if (context == "camera" && ray.isBlock()) {
        let block = ray.getBlock();
        s.setClipboard(block.x +", "+ block.y +", "+ block.z);
        s.send("\u00A7lDEBUG\u00A7r: Блок взгляда "+ block.x +" "+ block.y +" "+ block.z)
    }
    if (context == "blockData" && ray.isBlock() && c.getWorld().hasTileEntity(ray.getBlock().x, ray.getBlock().y, ray.getBlock().z)) {
        s.setClipboard(c.getWorld().getTileEntity(ray.getBlock().x, ray.getBlock().y, ray.getBlock().z).getData());
        s.send("\u00A7lDEBUG\u00A7r: Нбт Блока " + c.getWorld().getTileEntity(ray.getBlock().x, ray.getBlock().y, ray.getBlock().z).getData());
    }
    
    if (uiContext.getLast() == "btnCopy") {s.setClipboard(".rx("+rx+", "+x+").ry("+ry+", "+y+").rw("+rw+", "+w+").rh("+rh+", "+h+").anchor("+anchorX+", "+anchorY+")")}
    if (uiContext.getLast().startsWith("track")) { rx = data.getDouble("trackrx"), x = data.getDouble("trackx"), ry = data.getDouble("trackry"),y = data.getDouble("tracky"), rw = data.getDouble("trackrw"), w  = data.getDouble("trackw"), rh = data.getDouble("trackrh"), h = data.getDouble("trackh"), anchorX = data.getDouble("trackanchorX"), anchorY = data.getDouble("trackanchorY"), uiContext.get("window").rx(rx, x).ry(ry, y).rw(rw, w).rh(rh, h).anchor(anchorX, anchorY)}
}catch(e){c.send(e)}}

function updateEntities(c) {
    let players = c.getServer().getAllPlayers()
    let gameData = JSON.parse(c.getServer().getStates().getString("gameData"));
    let entities = [];
    let pos = players[0].getPosition()
    c.getServer().getWorld(0).getEntities(pos.x - 128, pos.y - 128, pos.z - 128, pos.x + 128, pos.y + 128, pos.z + 128, true).forEach(function(ent) {
        if (ent.isNPC() && ent.getNpcId() == "ghost") entities.push(ent)  
    })
    c.getServer().getWorld(0).getEntities(pos.x - 128, pos.y - 128, pos.z - 128, pos.x + 128, pos.y + 128, pos.z + 128, true).forEach(function(ent) {
        if (ent.isNPC() && ent.getNpcId() == "item") entities.push(ent)
    })
    players.forEach(function(player) {
        let entityData = player.getEntityData();
        let pos = player.getPosition();
        let uiContext = player.getUIContext();
        if (!uiContext) return;
        let context = uiContext.getContext();
        let data = uiContext.getData();
        data.setString("entities", JSON.stringify(entities.map(function(e) {return e.getUniqueId()})))
        if (uiContext && entityData.getString("inUI") == "ui_admin") {
            uiContext.get("StringEntities").setValues(entities.map(function(e) {
                let name
                if (e.getNpcId() == "item") {
                    name = tl("item."+ mappet.toNBT(e.getMorph()).getList("BodyParts").getCompound(0).get("Morph").get("Stack").get("id").split(":")[1] , "ru")
                } else {
                    return e.getNpcState()
                }
                if (name == undefined) {
                    return mappet.toNBT(e.getMorph()).getList("BodyParts").getCompound(0).get("Morph").get("Stack").get("id")
                } else {
                    return tl("item."+ mappet.toNBT(e.getMorph()).getList("BodyParts").getCompound(0).get("Morph").get("Stack").get("id").split(":")[1] , "ru")
                }    
            })).selected(data.get("StringEntities.index"))
        }
        uiContext.sendToPlayer()
    })
}
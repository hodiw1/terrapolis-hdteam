const tl = translate;
let lang

function main(c) {
    let config = {
        totalFiles: 20,
        normalFiles: 8,
        systemFiles: 8,
        minVirusFiles: 2,
        maxVirusFiles: 4
    };
    let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));
    let lang = gameSettings.language
    let someInUI = false
    let s = c.getSubject();
    let pos = s.getPosition();
    let entityData = s.getEntityData();
    let interactionPos = s.getEntityData().getList("interactionPos");
    let intPos = mappet.vector(interactionPos.getDouble(0), interactionPos.getDouble(1), interactionPos.getDouble(2))
    c.getWorld().getEntities(intPos.x, intPos.y, intPos.z, 2).forEach(function(entity) {
        if (entity.isPlayer() && entity.getEntityData().get("inUI") == "server2") {
            someInUI = true
        }
    });
    if (someInUI) return;
    
    entityData.setString("inUI", "server2")
    entityData.setInt("uiLoopSound", 40);
    
    let generatedFiles;
    if (c.getServer().getStates().has("server2")) {
        generatedFiles = JSON.parse(c.getServer().getStates().getString("server2"))
    } else {
        let generatedFiles0 = generateFiles(config)
        generatedFiles = [generatedFiles0, countVirusFiles(generatedFiles0)];
    }
    c.getServer().getStates().setString("server2", JSON.stringify(generatedFiles))
    let virusCount = countVirusFiles(generatedFiles[0])
    let textColor = virusCount >= generatedFiles[1] ? "[4" : virusCount >= generatedFiles[1] / 2 ? "[6" : virusCount == 0 ? "[2" : "[6";
    
    let ui = mappet.createUI(c, "handler").closable(false).background();
    ui.getCurrent().keybind(17, "up", "Move selection up");
    ui.getCurrent().keybind(31, "down", "Move selection down");
    ui.getCurrent().keybind(32, "delete", "Delete a file");
    ui.getCurrent().keybind(30, "anal", "Run the analysis");
    ui.getCurrent().keybind(21, "yes", "Yes/Ok");
    ui.getCurrent().keybind(49, "no", "No/Cancel");
    
    let mainlt = ui.layout();
    mainlt.current.id("mainlt").rxy(0.5, 0.5).wh(300, 200).anchor(0.5).visible(true);

    
    mainlt.graphics().rx(0.5, 0).ry(0.5, 0).rw(1).rh(1).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff404040).rwh(1, 1);
    mainlt.graphics().rx(0.5, 0).ry(0.5, 9).rw(1, -6).rh(1, -24).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff2f2f2f).rwh(1, 1);
    mainlt.graphics().rx(0.5, 0).ry(0.5, 32).rw(1, -6).rh(0, 130).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff272727).rwh(1, 1);
    mainlt.graphics().rx(1, -3).ry(0, 3).rw(0, 16).rh(0, 16).anchor(1, 0).rect(0, 0, 1, 1, 0xbda80000).rwh(1, 1);
    mainlt.icon("close").id("exit").rx(1, -3).ry(0, 4).rw(0, 15).rh(0, 15).anchor(1, 0);
    mainlt.label("\\[2] "+ tl("ui.server.server_manager", lang)).id("lblServManager").rx(0.5, -5.3).ry(0, 15).rw(0, 88).rh(0, 15).anchor(0.5, 0.5);
    mainlt.stringList(generatedFiles[0].map(function(file) { return file.name;}), 0).background(0xff1c1c1c).id("string").rx(0.5, -147).ry(0.5, 97).rw(0, 151).rh(0, 110).anchor(0, 1);
    mainlt.label(tl("ui.server.file.name", lang) +": "+ removeExtension(generatedFiles[0][0].name)).id("fileName").rx(0.5, 10).ry(0.5, 42).rw(0, 100).rh(0, 100).anchor(0, 0.5);
    mainlt.label(tl("ui.server.file.type", lang)+": "+ tl(generatedFiles[0][0].description, lang)).id("fileType").rx(0.5, 10).ry(0.5, 59).rw(0, 100).rh(0, 100).anchor(0, 0.5);
    mainlt.label(tl("ui.server.file.size", lang)+": "+ generatedFiles[0][0].size +" "+ tl("ui.server.file_size", lang)).id("fileSize").rx(0.5, 10).ry(0.5, 76).rw(0, 100).rh(0, 100).anchor(0, 0.5);
//    mainlt.label("Нагрузка: [4"+ "Высокая").id("stress").rx(0.5, 10).ry(0.5, 108).rw(0, 100).rh(0, 100).anchor(0, 0.5)
    mainlt.button(tl("ui.server.analysis", lang)).id("btnAnalysis").background(0x676767).rx(0.5, 42).ry(0.5, 83).rw(0, 65.7).rh(0, 21.7).anchor(0.5, 0.5)
    mainlt.button(tl("ui.server.delite", lang)).id("btnDel").background(0x676767).rx(0.5, 111).ry(0.5, 83).rw(0, 65).rh(0, 21).anchor(0.5, 0.5)
    mainlt.label("[7C:\\root\\main").id("direction").rx(0.5, -93).ry(0.5, -18).rw(0, 100).rh(0, 15).anchor(0.5, 0.5)
    mainlt.label("CPU").rx(0, 17).ry(0.5, -65).rw(0, 20).rh(0, 15).anchor(0.5, 0.5)
    mainlt.label("\\["+ textColor + Math.round((50 + 50 / generatedFiles[1] * virusCount)) +"%[r]").id("CPU").rx(0, 50).ry(0.5, -65).rw(0, 20).rh(0, 15).anchor(0.5, 0.5)
    mainlt.label("TEMP").rx(0, 17).ry(0.5, -50).rw(0, 20).rh(0, 15).anchor(0.5, 0.5)
    mainlt.label("\\["+ textColor + Math.round((40 + 50 / generatedFiles[1] * virusCount)) +"°[r]").id("TEMP").rx(0, 50).ry(0.5, -50).rw(0, 20).rh(0, 15).anchor(0.5, 0.5)
    mainlt.label("RAM").rx(0, 17).ry(0.5, -35).rw(0, 20).rh(0, 15).anchor(0.5, 0.5)
    mainlt.label("\\["+ textColor + (0.5 + 0.5 / generatedFiles[1] * virusCount).toFixed(2) +"GB / 1GB[r]").id("RAM").rx(0, 50).ry(0.5, -35).rw(0, 20).rh(0, 15).anchor(0.5, 0.5)
 
    let backlt = mainlt.layout();
    backlt.current.id("backlt").rxy(0.5, 0.5).wh(300, 200).anchor(0.5).visible(false);
    backlt.graphics().id("background").rx(0.5, 0).ry(0.5, 0).rw(1, 0).rh(1, 0).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0x63000000).rwh(1, 1);
    backlt.click().id("background").rx(0.5, 0).ry(0.5, 0).rw(1, 0).rh(1, 0).anchor(0.5, 0.5);
    
    let anallt = mainlt.layout();
    anallt.current.id("anallt").rx(0.5, 0).ry(0.5, 0).rw(0, 200).rh(0, 70).anchor(0.5, 0.5).visible(false);
    
    anallt.graphics().rx(0.5, 0).ry(0.5, 0).rw(1, 0).rh(1, 0).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff404040).rwh(1, 1);
    anallt.graphics().rx(0.5, 0).ry(0.5, 6).rw(1, -6).rh(1, -18).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff2f2f2f).rwh(1, 1);
    anallt.label(tl("ui.server.file_analysis", lang)).id("analFile").rx(0.5, 0).ry(0, 3).rw(0, 0).rh(0, 20).labelAnchor(0.5, 0);
    anallt.morph(mappet.createMorph("{Top:-5,Color:-11250604,Texture:\"b.a:trs/ui/ui_pressureBar.png\",Name:\"blockbuster.image\",ForcedSettings:0b}"))
    .id("analProgressBack").rx(0.5, 0).ry(0.5, 0).rw(0, 175).rh(0, 22).anchor(0.5, 0.5).enabled(true)
    .position(0, 0.042, 0).rotation(0, 0).distance(0.75).fov(10)
    anallt.morph(mappet.createMorph("{Top:-5,Right:150,Animation:{Animates:1b,Duration:0},Texture:\"b.a:trs/ui/ui_pressureBar.png\",Name:\"blockbuster.image\",ForcedSettings:0b}"))
    .id("analProgress").rx(0.5, 0).ry(0.5, 0).rw(0, 175).rh(0, 22).anchor(0.5, 0.5).enabled(true)
    .position(0, 0.042, 0).rotation(0, 0).distance(0.75).fov(10)
    anallt.button(tl("ui.server.cancel", lang)).id("analBtn").background(0x676767).rx(0.5, 0).ry(1, -5).rw(0, 54).rh(0, 16).anchor(0.5, 1)
    anallt.label("").id("analFileName").rx(0.5, 0).ry(0, 20).rw(0, 0).rh(0, 20).labelAnchor(0.5, 0)
    anallt.label("").id("fileAnalResult").rx(0.5, 0).ry(0, 35).rw(0, 0).rh(0, 20).labelAnchor(0.5, 0)
    
    let deletelt = mainlt.layout();
    deletelt.current.id("deletelt").rx(0.5, 0).ry(0.5, 0).rw(0, 200).rh(0, 70).anchor(0.5, 0.5).visible(false);
    
    deletelt.graphics().rx(0.5, 0).ry(0.5, 0).rw(1, 0).rh(1, 0).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff404040).rwh(1, 1);
    deletelt.graphics().rx(0.5, 0).ry(0.5, 6).rw(1, -6).rh(1, -18).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff2f2f2f).rwh(1, 1);
    deletelt.label(tl("ui.server.delit.file_manager", lang)).rx(0.5, 0).ry(0, 3).rw(0, 0).rh(0, 20).labelAnchor(0.5, 0);
    deletelt.button(tl("ui.server.yes", lang)).id("yesDelBtn").background(0x676767).rx(0.5, -1).ry(1, -5).rw(0, 35).rh(0, 16).anchor(1, 1)
    deletelt.button(tl("ui.server.no", lang)).id("noDelBtn").background(0x676767).rx(0.5, 1).ry(1, -5).rw(0, 35).rh(0, 16).anchor(0, 1)
    deletelt.label(tl("ui.server.delit.delite", lang) + ": ").rx(0.5, 0).ry(0, 22).rw(0, 0).rh(0, 20).labelAnchor(0.5, 0)
    deletelt.label("").id("deleteFileName").rx(0.5, 0).ry(0, 34).rw(0, 0).rh(0, 20).labelAnchor(0.5, 0)
    
    let deadScrinlt = mainlt.layout();
    deadScrinlt.current.id("deadScrinlt").rxy(0.5, 0.5).wh(300, 200).anchor(0.5).visible(false);
    deadScrinlt.graphics().id("background").rx(0.5, 0).ry(0.5, 0).rw(1, -6).rh(1, -6).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff015dfe).rwh(1, 1);
    let scroll = deadScrinlt.column(3, 7);
    scroll.getCurrent().rxy(0.5, 0.5).rw(1).rh(1).anchor(0.5);
    scroll.text("SERVER CRITICAL ERROR\nKERNEL_DATA_INPAGE_ERROR\n\n\nTechnical information:\n\n*** STOP:\n0x0000007A (0xFFFFF880009A9928,\n0xFFFFFFFFC0000185, 0x0000000021E86780,\n0xFFFFF880009A9000)\n\n*** srv.sys - Address FFFFF88001000000 base at\nFFFFF88000FB2000, DateStamp 4a5bc11d\n\nBeginning dump of server memory...\nPhysical memory dump: 37% complete");
    
    mainlt.click().id("blablabla").rx(0.5, 0).ry(0.5, 0).rw(1, 0).rh(1, 0).anchor(0.5, 0.5).visible(false);
    
    let morph = mainlt.morph(mappet.createMorph("{List:[{Random:0.0f,SetDuration:0b,Morph:{Color:301989887,Animation:{Animates:1b,Duration:0},Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:268435455,Animation:{Animates:1b,Duration:30},OffsetY:-40.0f,Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:30.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"))
    morph.rxy(0.5, 0.5).rw(1).rh(1).anchor(0.5, 0.5).position(-0.439, 0.027, 0.522).rotation(1, 40).distance(3.6).fov(8).enabled(false)
    let morph_start = mainlt.morph(mappet.createMorph("{Loop:1,List:[{Random:0.0f,SetDuration:0b,Morph:{Color:-9502865,Animation:{Interp:26,Animates:1b,Duration:0},Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:16777215,Animation:{Interp:26,Animates:1b,Duration:10},OffsetY:100.0f,Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:10.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"))
    morph_start.id("morphAnim").rxy(0.5, 0.5).rw(1).rh(1).anchor(0.5, 0.5).position(-0.439, 0.027, 0.522).rotation(1, 40).distance(3.6).fov(8).enabled(false)
    
    s.openUI(ui);
    s.playSound("mp.sounds:trs.ui.comp_key"+Math.floor(mappet.random(1,3)), pos.x, pos.y, pos.z, 1, 1);
    s.playSound("mp.sounds:trs.ui.comp_buzz", pos.x, pos.y, pos.z, 1, 1.0);
    s.swingArm();
    let uiContext = s.getUIContext();
    let data = uiContext.getData();
    data.setFloat("string.index", 0)
}

function handler(c) {
    let s = c.getSubject();
    let pos = s.getPosition();
    let uiContext = s.getUIContext();
    let entityData = s.getEntityData();
    let intPos = mappet.vector(entityData.getList("interactionPos").getDouble(0), entityData.getList("interactionPos").getDouble(1), entityData.getList("interactionPos").getDouble(2))
    
    if (uiContext.getLast() == "exit") {
        s.closeUI()
        c.getWorld().playSound("mp.sounds:trs.ui.comp_enter", pos.x, pos.y, pos.z, 1, 1.2);
    }
    if (uiContext.isClosed()) {
        entityData.remove("inUI")
        s.stopSound("mp.sounds:trs.loops.loop_hum");
    }
    if (!c.getServer().getStates().has("server2")) return

    let gameData = JSON.parse(c.getServer().getStates().getString("gameData"));
    let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));
    let lang = gameSettings.language
    let data = uiContext.getData();
    let key = uiContext.getHotkey();
    let stringIndex = parseInt(data.getFloat("string.index"))
    let generatedFiles = JSON.parse(c.getServer().getStates().getString("server2"))
    let virusCount = countVirusFiles(generatedFiles[0])
    
    if (uiContext.getLast() == "btnAnalysis" || (key === "anal" && !uiContext.get("anallt").visible && !uiContext.get("blablabla").visible)) {
        let runId = mappet.createUniqueId();
        let duration = Math.round(generatedFiles[0][stringIndex].size * 10)
        uiContext.get("analProgress").visible(true)
        uiContext.get("analProgressBack").visible(true)
        uiContext.get("analFileName").label(generatedFiles[0][stringIndex].name)
        uiContext.get("backlt").visible(true)
        uiContext.get("anallt").visible(true)
        s.playSound("mp.sounds:trs.ui.comp_key"+Math.floor(mappet.random(1,3)), pos.x, pos.y, pos.z, 1, 1.5);
        s.swingArm();
        c.scheduleScript(2, function (x) {
            uiContext.get("analProgress").morph(mappet.createMorph("{Top:-5,Right:0,Animation:{Interp:20,Animates:1b,Duration:"+ duration +"},Texture:\"b.a:trs/ui/ui_pressureBar.png\",Name:\"blockbuster.image\",ForcedSettings:0b}"))
            uiContext.sendToPlayer()
        });
        s.getEntityData().setString("ui_server_id", runId)
        c.scheduleScript(duration, function (x) {
            if (runId != s.getEntityData().getString("ui_server_id")) return
            if (generatedFiles[0][stringIndex].type == "virus") {
                uiContext.get("fileAnalResult").label("[c" + tl("ui.server.anal.malware", lang))
                s.playSound("mp.sounds:trs.ui.serv_virus", pos.x, pos.y, pos.z, 1, 1);
            } else {
                uiContext.get("fileAnalResult").label(tl("ui.server.anal.no_malware", lang))
                s.playSound("mp.sounds:trs.ui.serv_info", pos.x, pos.y, pos.z, 1, 1);
            }
            uiContext.get("analBtn").label(tl("ui.server.ok", lang))
            uiContext.get("analProgress").visible(false)
            uiContext.get("analProgressBack").visible(false)
            uiContext.get("analProgress").morph(mappet.createMorph("{Top:-5,Right:150,Animation:{Animates:1b,Duration:0},Texture:\"b.a:trs/ui/ui_pressureBar.png\",Name:\"blockbuster.image\",ForcedSettings:0b}"))
            uiContext.sendToPlayer()
        });
    }
    if (uiContext.getLast() == "analBtn" || ((key === "yes" || key === "no") && uiContext.get("anallt").visible && !uiContext.get("blablabla").visible)) {
        s.getEntityData().remove("ui_server_id")
        uiContext.get("backlt").visible(false)
        uiContext.get("anallt").visible(false)
        uiContext.get("fileAnalResult").label("")
        uiContext.get("analBtn").label(tl("ui.server.cancel", lang))
        uiContext.get("analProgress").morph(mappet.createMorph("{Top:-5,Right:150,Animation:{Animates:1b,Duration:0},Texture:\"b.a:trs/ui/ui_pressureBar.png\",Name:\"blockbuster.image\",ForcedSettings:0b}"))
        s.playSound("mp.sounds:trs.ui.comp_key"+Math.floor(mappet.random(1,3)), pos.x, pos.y, pos.z, 1, 1.5);
        s.swingArm();
    }
    if (uiContext.getLast() == "btnDel" || (key === "delete" && !uiContext.get("deletelt").visible && !uiContext.get("blablabla").visible)) {
        uiContext.get("deletelt").visible(true)
        uiContext.get("backlt").visible(true)
        uiContext.get("deleteFileName").label("§c"+ generatedFiles[0][stringIndex].name)
        s.playSound("mp.sounds:trs.ui.comp_key"+Math.floor(mappet.random(1,3)), pos.x, pos.y, pos.z, 1, 1.5);
        s.playSound("mp.sounds:trs.ui.serv_info", pos.x, pos.y, pos.z, 1, 0.5);
        s.swingArm();
    }
    if (uiContext.getLast() == "yesDelBtn" || (key === "yes" && uiContext.get("deletelt").visible)) {
        let delitedFile = generatedFiles[0].splice(stringIndex, 1)[0]
        uiContext.get("deletelt").visible(false)
        uiContext.get("backlt").visible(false)
        c.getServer().getStates().setString("server2", JSON.stringify(generatedFiles));
        data.setFloat("string.index", Math.max(stringIndex - 1, 0))
        uiContext.get("string").selected(parseInt(data.getFloat("string.index")))
        uiContext.get("string").setValues(generatedFiles[0].map(function(file) { return file.name;}))
        s.playSound("mp.sounds:trs.ui.comp_key"+Math.floor(mappet.random(1,3)), pos.x, pos.y, pos.z, 1, 1.5);
        s.playSound("mp.sounds:trs.ui.serv_info", pos.x, pos.y, pos.z, 1, 0.9);
        s.swingArm();
        update()
        if (delitedFile.type == "system") {
            if (virusCount <= 0) {
                gameData.taskPointsLeft += 1;
                c.getServer().getStates().setString("gameData", JSON.stringify(gameData));
                
            }
            uiContext.get("blablabla").visible(true)
            c.scheduleScript(Math.round(mappet.random(20, 70)), function (x) {
                uiContext.get("deadScrinlt").visible(true)
                uiContext.sendToPlayer()
                
                resetServer(c, intPos, Math.round(mappet.random(60, 160)))
                c.scheduleScript(20, function (x) {
                    s.closeUI();
                });
                
            });
        } else if (delitedFile.type == "virus" && virusCount - 1 <= 0) {
            completedTasksCount(s)
            gameData.taskPointsLeft -= 1;
            c.getServer().getStates().setString("gameData", JSON.stringify(gameData));
            c.scheduleScript(60, function (x) {
                s.closeUI();
                c.getWorld().playSound("mp.sounds:trs.ui.skillcheck_done", entityData.getList("interactionPos").getDouble(0), entityData.getList("interactionPos").getDouble(1), entityData.getList("interactionPos").getDouble(2), 0.5, 1.0);
                c.getWorld().playSound("mp.sounds:trs.events.server_on", entityData.getList("interactionPos").getDouble(0), entityData.getList("interactionPos").getDouble(1), entityData.getList("interactionPos").getDouble(2), 0.5, 1.5);
                c.getWorld().setBlock(mappet.createBlockState("trials:server_fix", c.getWorld().getBlock(intPos.x, intPos.y, intPos.z).getMeta()), intPos.x, intPos.y, intPos.z)
                c.getServer().getStates().reset("server2")
            })
        }
    }
    if (uiContext.getLast() == "noDelBtn" || (key === "no" && uiContext.get("deletelt").visible)) {
        uiContext.get("deletelt").visible(false)
        uiContext.get("backlt").visible(false)
        s.playSound("mp.sounds:trs.ui.comp_key"+Math.floor(mappet.random(1,3)), pos.x, pos.y, pos.z, 1, 1.5);
        s.swingArm();
    }
    if (key === "up" && !uiContext.get("backlt").visible) {
        data.setFloat("string.index", Math.max(stringIndex - 1, 0))
        uiContext.get("string").selected(parseInt(data.getFloat("string.index")))
        update()
    }
    if (key === "down" && !uiContext.get("backlt").visible) {
        data.setFloat("string.index", Math.min(stringIndex + 1, generatedFiles[0].length - 1))
        uiContext.get("string").selected(parseInt(data.getFloat("string.index")))
        update()
    }
    if (uiContext.getLast() == "string") {
        update()
        s.playSound("mp.sounds:trs.ui.comp_key"+Math.floor(mappet.random(1,3)), pos.x, pos.y, pos.z, 0.5, 2);
        s.swingArm();
    }
    function update() {
        stringIndex = parseInt(data.getFloat("string.index"))
        uiContext.get("fileName").label(uiContext.get("fileName").label.split(':')[0] + ": " + removeExtension(generatedFiles[0][stringIndex].name))
        uiContext.get("fileType").label(uiContext.get("fileType").label.split(':')[0] + ": " + tl(generatedFiles[0][stringIndex].description, lang))
        uiContext.get("fileSize").label(uiContext.get("fileSize").label.split(':')[0] + ": " + generatedFiles[0][stringIndex].size +" "+ tl("ui.server.file_size", lang))
    }
}

function removeExtension(filename) {
    return filename.split('.').slice(0, -1).join('.');
}

function getRandomElement(array) {
    return array[Math.round(mappet.random(0, array.length - 1))];
}

function getFileExtension(filename) {
    return filename.substring(filename.lastIndexOf('.'));
}

function generateFileSize() {
    return (Math.random() * 10).toFixed(2);
}

function getFileType(ext) {
    for (var type in fileTypeDescriptions) {
        if (fileTypeDescriptions[type].exts.indexOf(ext) !== -1) {
            return type;
        }
    }
    return "unknown";
}

function generateFileSize(type) {
    var range = (fileTypeDescriptions[type] && fileTypeDescriptions[type].sizeRange) 
        ? fileTypeDescriptions[type].sizeRange 
        : {min: 0.1, max: 10}; 
    
    return (Math.random() * (range.max - range.min) + range.min).toFixed(2);
}

function generateFiles(config) {
    var result = [];
    var usedNames = {};
    
    function getUniqueFile(type) {
        var pool = fileDatabases[type];
        var maxAttempts = pool.length * 100;
        var attempts = 0;
        
        while (attempts < maxAttempts) {
            var file = getRandomElement(pool);
            if (!usedNames[file]) {
                usedNames[file] = true;
                return file;
            }
            attempts++;
        }
        return null;
    }

    var virusFilesCount = mappet.random(config.minVirusFiles, config.maxVirusFiles + 1);
    
    // Генерация обычных файлов
    for (var i = 0; i < config.normalFiles; i++) {
        var file = getUniqueFile('normal');
        if (!file) continue;
        
        var ext = getFileExtension(file);
        var type = getFileType(ext);
        var desc = fileTypeDescriptions[type] ? fileTypeDescriptions[type].desc : "error";
        
        result.push({
            name: file,
            description: desc,
            size: generateFileSize(type),
            type: "normal",
            fileType: type
        });
    }
    
    // Генерация системных файлов
    for (var i = 0; i < config.systemFiles; i++) {
        var file = getUniqueFile('system');
        if (!file) continue;
        
        var ext = getFileExtension(file);
        var type = getFileType(ext);
        var desc = fileTypeDescriptions[type] ? fileTypeDescriptions[type].desc : "error";
        
        result.push({
            name: file,
            description: desc,
            size: generateFileSize(type),
            type: "system",
            fileType: type
        });
    }
    
    // Генерация вирусных файлов
    for (var i = 0; i < virusFilesCount; i++) {
        var file = getUniqueFile('virus');
        if (!file) continue;
        
        var ext = getFileExtension(file);
        var type = getFileType(ext);
        var desc = fileTypeDescriptions[type] ? fileTypeDescriptions[type].desc : "error";
        
        result.push({
            name: file,
            description: desc,
            size: generateFileSize(type),
            type: "virus",
            fileType: type
        });
    }
    
    return result.sort(function() {return 0.5 - Math.random()});
}
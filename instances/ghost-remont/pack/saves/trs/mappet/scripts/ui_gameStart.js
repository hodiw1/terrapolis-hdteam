    let rx, x, ry, y, rw, w, rh, h, anchorX, anchorY;//-------Remove----------
    const tl = translate;

function main(c) {
    let someInUI = false
    let interactionPos = c.getPlayer().getEntityData().getList("interactionPos");
    let intPos = mappet.vector(interactionPos.getDouble(0), interactionPos.getDouble(1), interactionPos.getDouble(2))
    c.getWorld().getEntities(intPos.x, intPos.y, intPos.z, 2).forEach(function(entity) {
        if (entity.isPlayer() && entity.getEntityData().get("inUI") == "gameStart") someInUI = true
    });
    if (someInUI || c.getServer().getStates().getString("!GAME_STATUS") == "RUN") return;
    let player = c.getPlayer();
    let entityData = player.getEntityData();
    let pos = player.getPosition();
    let gameSettings = readStateSilently(c.getServer(), "gameSettings");
    let globalStats = readStateSilently(c.getServer(), "globalStats");
    let lang = gameSettings.language;
    let players = Java.from(c.getServer().getAllPlayers());
    let difficultys = Object.keys(difficultySettings);
    let difficultyIndex = difficultys.indexOf(gameSettings.difficulty);
    let currDiff = difficultys[difficultyIndex];
    let customGameSetting;
    if (JSON.stringify(readStateSilently(c.getServer(), "customGameSetting")) === '{}') {
        customGameSetting = difficultySettings.custom;
        c.getServer().getStates().setString("customGameSetting", JSON.stringify(customGameSetting))
    } else {
        customGameSetting = readStateSilently(c.getServer(), "customGameSetting");
    }

    let ui = mappet.createUI(c, "handler").background();
    
    let mainlt = ui.layout();
    mainlt.current.id("mainlt").rxy(0.5, 0.5).wh(300, 280).anchor(0.5).visible(true);

    mainlt.graphics().rxy(0.5, 0.5).rw(1).rh(1).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff2d8029).rwh(1, 1); //0xff2da029
    mainlt.graphics().rx(0.5).ry(1, -5).w(290).h(250).anchor(0.5, 1).rect(0, 0, 1, 1, 0xff212723).rwh(1, 1);
    
    let lblLicense = mainlt.label("[lgrOS™ v13.77   [r® "+ tl("ui.pc.license", lang) +" 2037").id("lblLicense")
    lblLicense.rx(0, 8).ry(1, -13).anchor(0, 0.5).labelAnchor(0, 0.5).color(0xff2d7929) //0xff2da029

    let btnStartWindow = mainlt.click().id("btnStartWindow"); 
    btnStartWindow.rx(0.45).ry(0).wh(130, 25).anchor(1, 0)
    let morphBtnStartWindow = mainlt.morph(mappet.createMorph("{Label:\"[l"+ tl("ui.pc.job", lang) +"\",AnchorX:1.0f,Name:\"label\",ForcedSettings:0b}"))
    morphBtnStartWindow.id("morphBtnStartWindow").rx(0.45).ry(0).wh(130, 25).anchor(1, 0).enabled(false).position(-0.949, 0.008, 0).rotation(0, 0).distance(2.2).fov(10)
 
    let btnStats = mainlt.click().id("btnStats");
    btnStats.rx(0.45).ry(0).wh(130, 25).anchor(0, 0)
    let morphBtnStats = mainlt.morph(mappet.createMorph("{Label:\"[0[l"+ tl("ui.pc.stats", lang) +"\",AnchorX:0.0f,Name:\"label\",ForcedSettings:0b}"))
    morphBtnStats.id("morphBtnStats").rx(0.45).ry(0).wh(130, 25).anchor(0, 0).enabled(false).position(0.9, 0.008, -0).rotation(0, 0).distance(2.1).fov(10)
 
    mainlt.graphics().rx(1, -15).ry(0, 13).wh(18, 18).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff892814).rwh(1, 1);
    let icClose = mainlt.icon("close").id("exit");
    icClose.rx(1, -15).ry(0, 13).wh(20, 20).anchor(0.5, 0.5);

    //--------------------------START-------------------------------
    let ltMainTask = mainlt.layout();
    ltMainTask.current.id("ltMainStartWindow").rxy(0.5, 0.5).wh(300, 280).anchor(0.5).visible(true);
    
    ltMainTask.morph(mappet.createMorph("{Skin:\"b.a:empty/skins/texture.png\",BodyParts:[{Limb:\"cube\",Morph:{Lighting:0b,Label:\""+ tl("ui.pc.areYouReady", lang) +"\",Name:\"label\",ForcedSettings:0b}}],Name:\"blockbuster.empty\",ForcedSettings:0b}"))
    .id("morphReady").rx(0.5, 0).ry(0.3, -10).rw(0, 190).rh(0, 20).anchor(0.5, 1).enabled(false).position(-0.017, 0.05, -0.109).rotation(-2, -1).distance(2.4).fov(10)
       
    let clmnStart = ltMainTask.column(5);
    clmnStart.current.rxy(0.5, 0.5).rw(0, 130).rh(0, 100).anchor(0.5);
    
    let ltPlayersCount = clmnStart.layout();
    ltPlayersCount.current.id("ltPlayersCount").rxy(0.5, 0.5).wh(130, 30).anchor(0.5).visible(true);

    ltPlayersCount.graphics().rx(0.5, 0).ry(0.5, 0).rw(1).rh(1).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff181d19).rwh(1, 1);
    ltPlayersCount.label(tl("ui.pc.playerCount", lang)).rx(0.5, 0).ry(0.28, 0).rw(0, 100).rh(0, 10).anchor(0.5, 0.5).labelAnchor(0.5, 0.5).color(0x898b8a)
    ltPlayersCount.label(players.length).id("lblPlayerCount").rx(0.5, 0).ry(0.76, 0).rw(0, 5).rh(0, 10).anchor(0.5, 0.5).labelAnchor(0.5, 0.5)

    
    let ltDifficult = clmnStart.layout();
    ltDifficult.current.id("ltDifficult").rxy(0.5, 0.5).wh(130, 30).anchor(0.5).visible(true);

    ltDifficult.graphics().rx(0.5, 0).ry(0.5, 0).rw(1).rh(1).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff181d19).rwh(1, 1);
    ltDifficult.label(tl("ui.pc.difficulty", lang)).rx(0.5, 0).ry(0.28, 0).rw(0, 100).rh(0, 10).anchor(0.5, 0.5).labelAnchor(0.5, 0.5).color(0x898b8a)
    ltDifficult.label(tl("ui.pc.diff." + currDiff, lang) || currDiff).id("lblDifficulty").rx(0.5, 0).ry(0.76, 1).rw(0, 5).rh(0, 10).anchor(0.5, 0.5).labelAnchor(0.5, 0.5)
    ltDifficult.click().id("diffClick").rx(0.5, 0).ry(1, 0).rw(1, -20).rh(0, 15).anchor(0.5, 1)
    ltDifficult.graphics().rx(0.5, 0).ry(1, 0).rw(1, -20).rh(0, 15).anchor(0.5, 1).rect(0, 0, 1, 1, 0x38000000).rwh(1, 1).hoverOnly()
    
    ltDifficult.click().id("diffRight").rx(1, 0).ry(1, 0).rw(0, 10).rh(0, 15).anchor(1, 1)
    ltDifficult.label(">").id("lblDiffRight").rx(1, 2).ry(1, 1).rw(0, 10).rh(0, 15).anchor(1, 1).labelAnchor(0.5, 0.5)
    ltDifficult.graphics().rx(1, 0).ry(1, 0).rw(0, 10).rh(0, 15).anchor(1, 1).rect(0, 0, 1, 1, 0x38000000).rwh(1, 1).hoverOnly()
    
    ltDifficult.click().id("diffLeft").rx(0, 0).ry(1, 0).rw(0, 10).rh(0, 15).anchor(0, 1)
    ltDifficult.label("<").id("lblDiffLeft").rx(0, 0).ry(1, 1).rw(0, 10).rh(0, 15).anchor(0, 1).labelAnchor(0.5, 0.5)
    ltDifficult.graphics().rx(0, 0).ry(1, 0).rw(0, 10).rh(0, 15).anchor(0, 1).rect(0, 0, 1, 1, 0x38000000).rwh(1, 1).hoverOnly()
    
    let ltBtnStart = clmnStart.layout();
    ltBtnStart.current.id("ltBtnStart").rx(0.5, 0).ry(0.5, 0).rw(1, 0).rh(0, 30).anchor(0.5, 0.5).visible(true);
    
    ltBtnStart.button("").id("btnStart").rx(0.5, 0).ry(0.5, 0).rw(1, 0).rh(0, 30).anchor(0.5, 0.5).background(0x0c6a0c)
    ltBtnStart.morph(mappet.createMorph("{Skin:\"b.a:empty/skins/texture.png\",BodyParts:[{Limb:\"cube\",Morph:{Shadow:1b,Lighting:0b,Label:\"[l"+ tl("ui.pc.gameStart", lang) +"\",Name:\"label\",ForcedSettings:0b}}],Name:\"blockbuster.empty\",ForcedSettings:0b}"))
    .id("morphBtnStaff").rx(0.5).ry(0.5).rwh(1, 1).anchor(0.5, 0.5).enabled(false).position(-0.033, -0.009, -0).rotation(0, 0).distance(1.8).fov(10)
    ltBtnStart.graphics().rx(0.5).ry(0.5).rwh(1, 1).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0x38000000).rwh(1, 1).hoverOnly()
    
    ltBtnStart.click().id("btnStartBlock").rx(0.5, 0).ry(0.5, 0).rw(1, 0).rh(0, 30).anchor(0.5, 0.5).visible(currDiff == "custom" && globalStats.wins <= 0)
    ltBtnStart.graphics().id("gfxStartBlock").visible(currDiff == "custom" && globalStats.wins <= 0).rx(0.5).ry(0.5).rwh(1, 1).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xb9000000).rwh(1, 1)
    ltMainTask.morph(mappet.createMorph("{Skin:\"b.a:empty/skins/texture.png\",BodyParts:[{Limb:\"cube\",Morph:{Lighting:0b,Label:\"[4"+ tl("ui.pc.diff.title", lang) +"\",Name:\"label\",ForcedSettings:0b}}],Name:\"blockbuster.empty\",ForcedSettings:0b}"))
    .id("morphBlockCustom").visible(currDiff == "custom" && globalStats.wins <= 0).rx(0.5, 0).ry(0.75, 0).rw(1, 0).rh(0, 20).anchor(0.5, 1).enabled(false).position(-0.017, 0.05, 0.002).rotation(-2, -1).distance(2.8).fov(10)
    //---------------------------------STATS---------------------------------------
    
    let ltMainStats = mainlt.layout();
    ltMainStats.current.id("ltMainStats").rx(0.5, 0).ry(0.5, 15).wh(300, 280).anchor(0.5).visible(false);
    
    ltMainStats.morph(mappet.createMorph("{Skin:\"b.a:empty/skins/texture.png\",BodyParts:[{Limb:\"cube\",Morph:{Lighting:0b,Max:170,Label:\"[7"+ tl("ui.pc.stat.title", lang) +"\",Name:\"label\",ForcedSettings:0b}}],Name:\"blockbuster.empty\",ForcedSettings:0b}"))
    .id("morphStats").rx(0.5, 0).ry(0.15, 0).rw(0, 200).rh(0, 20).anchor(0.5, 1).enabled(false).position(0, 0, 0.3).rotation(-2, -1).distance(2.5).fov(10)


    ltMainStats.graphics().id("").rx(0.5, 0).ry(0.5, 0).rw(0, 150).rh(0, 180).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff111312).rwh(1, 1);

    let clmnStats = ltMainStats.column(4, 5);
    clmnStats.current.scroll().rxy(0.5, 0.5).rw(0, 150).rh(0, 170).anchor(0.5);
    
    let stats = Object.keys(globalStats);
    for (let i = 0; i < stats.length; i++) {
   
        let currStat = stats[i]
        let ltStat = clmnStats.layout()
        ltStat.current.id("ltStat."+ currStat).rxy(0.5, 0.5).wh(100, 20).anchor(0.5).visible(true);

        ltStat.label(tl("ui.pc.stat." + currStat, lang) || currStat).rx(0.5, 0).ry(0.28, 0).rw(1, 0).rh(0, 10).anchor(0.5, 0.5).labelAnchor(0.5, 0.5).color(0x898b8a)
        ltStat.graphics().id("").rx(0.5, 0).ry(1, 0).rw(0, 100).rh(0, 10).anchor(0.5, 1).rect(0, 0, 1, 1, 0xff181d19).rwh(1, 1);
        ltStat.label((["earned", "spent", "fines"].indexOf(currStat) !== -1 ? "$" : null) + globalStats[currStat]).rx(0.5, 0).ry(0.76, 1).rw(1, 0).rh(0, 10).anchor(0.5, 0.5).labelAnchor(0.5, 0.5)
    }

    //------------------------------SETTINGS---------------------------------------------   
    let ltSettings = mainlt.layout();
    ltSettings.current.id("ltSettings").rx(1.25, 5).ry(0.5).wh(150, 180).anchor(0.5).visible(currDiff == "custom" && globalStats.wins > 0 ? true : false);

    ltSettings.graphics().rx(0.5, 0).ry(0.5, 0).rw(1, 0).rh(1, 0).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff111312).rwh(1, 1);
    ltSettings.graphics().rx(0.5, 0).ry(0.5, 5).rw(1, -10).rh(1, -20).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff212723).rwh(1, 1);

    ltSettings.label(tl("ui.pc.difficultySettings", lang)).rx(0.5, 0).ry(0, 2).rw(1, 0).rh(0, 10).anchor(0.5, 0).labelAnchor(0.5, 0.5)
    ltSettings.icon("refresh").id("refreshSett").rx(1, -10).ry(0, 2).rw(0, 10).rh(0, 10).anchor(0.5, 0).tooltip(tl("ui.pc.sett.refresh", lang), 1)

    let clmnSettings = ltSettings.column(2);
    clmnSettings.current.scroll().rx(0.5).ry(0.5, 5).rw(1, -10).rh(0, 150).anchor(0.5);

    let ltBriefing = clmnSettings.layout()
    ltBriefing.current.id("ltStat.briefing").rxy(0.5, 0.5).wh(100, 27).anchor(0.5).visible(true);
    ltBriefing.label(tl("ui.pc.sett.briefing", lang).split("#")[0]).rx(0.5, 0).ry(0.28, 0).rw(0, 100).rh(0, 15).anchor(0.5, 0.5).labelAnchor(0.5, 0.5).color(0x898b8a)
    .tooltip("[7[l" + (tl("ui.pc.sett.briefing", lang).split("#")[0]) + "\n[r" + tl("ui.pc.sett.briefing", lang).split("#")[1], 1)

    ltBriefing.button(gameSettings.briefing ? tl("ui.pc.on", lang) : tl("ui.pc.off", lang)).id("briefing")
    .rx(0.5).ry(1, 0).rw(0, 100).rh(0, 15).anchor(0.5, 1).background(0x181d19)

    for (let i = 0; i < Object.keys(customGameSetting).length; i++) {
        let currSett = Object.keys(customGameSetting)[i]
        let ltStat = clmnSettings.layout()
        ltStat.current.id("ltStat." + currSett).rxy(0.5, 0.5).wh(100, 27).anchor(0.5).visible(true);
        ltStat.label(tl("ui.pc.sett." + currSett, lang).split("#")[0]).rx(0.5, 0).ry(0.28, 0).rw(0, 100).rh(0, 15).anchor(0.5, 0.5).labelAnchor(0.5, 0.5).color(0x898b8a)
            .tooltip("[7[l" + (tl("ui.pc.sett." + currSett, lang).split("#")[0]) + "\n[r" + tl("ui.pc.sett." + currSett, lang).split("#")[1], 1)
        ltStat.graphics().rx(0.5, 0).ry(1, 0).rw(0, 100).rh(0, 15).anchor(0.5, 1).rect(0, 0, 1, 1, 0xff181d19).rwh(1, 1);
        try {
            if (["femLifeTime", "limboTime", "shootCooldown", "throwHatchCooldown", "sabotageCooldown", "spawnSabotageCooldown", "appDeliverTime", "playerDeliverTime"].indexOf(currSett) !== -1) {
                ltStat.label(Number((customGameSetting[currSett] / 20).toFixed(2)) + " " + tl("ui.pc.second", lang)).id("settInfo." + currSett).rx(0.5, 0).ry(0.76, 1).rw(1, 0).rh(0, 15).anchor(0.5, 0.5).labelAnchor(0.5, 0.5)
            } else if (["denaturatChance", "itemBreakChance", "appGhost"].indexOf(currSett) !== -1) {
                ltStat.label(customGameSetting[currSett] + difficultyCustomSetting[currSett][2]).id("settInfo." + currSett).rx(0.5, 0).ry(0.76, 1).rw(1, 0).rh(0, 15).anchor(0.5, 0.5).labelAnchor(0.5, 0.5)
            } else {
                ltStat.label(difficultyCustomSetting[currSett][2] + customGameSetting[currSett]).id("settInfo." + currSett).rx(0.5, 0).ry(0.76, 1).rw(1, 0).rh(0, 15).anchor(0.5, 0.5).labelAnchor(0.5, 0.5)
            }
        } catch (e) {}
    
        ltStat.click().id("settRight." + currSett).rx(1, -20).ry(1, 0).rw(0, 10).rh(0, 15).anchor(1, 1)
        ltStat.label(">").id("lblSettRight").rx(1, -18).ry(1, 1).rw(0, 10).rh(0, 15).anchor(1, 1).labelAnchor(0.5, 0.5)
        ltStat.graphics().rx(1, -20).ry(1, 0).rw(0, 10).rh(0, 15).anchor(1, 1).rect(0, 0, 1, 1, 0x38000000).rwh(1, 1).hoverOnly()
        
        ltStat.click().id("settLeft." + currSett).rx(0, 20).ry(1, 0).rw(0, 10).rh(0, 15).anchor(0, 1)
        ltStat.label("<").id("lblSettLeft").rx(0, 20).ry(1, 1).rw(0, 10).rh(0, 15).anchor(0, 1).labelAnchor(0.5, 0.5)
        ltStat.graphics().rx(0, 20).ry(1, 0).rw(0, 10).rh(0, 15).anchor(0, 1).rect(0, 0, 1, 1, 0x38000000).rwh(1, 1).hoverOnly()
    }
    ltSettings.morph(mappet.createMorph("{List:[{Random:0.0f,SetDuration:0b,Morph:{Color:301989887,Animation:{Animates:1b,Duration:0},Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:268435455,Animation:{Animates:1b,Duration:30},OffsetY:-40.0f,Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:30.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"))
    .rxy(0.5, 0.5).rw(1).rh(1).anchor(0.5, 0.5).position(-0.439, 0.027, 0.522).rotation(1, 40).distance(0.3).fov(50).enabled(false)
    ltSettings.morph(mappet.createMorph("{Loop:1,List:[{Random:0.0f,SetDuration:0b,Morph:{Color:-9502865,Animation:{Interp:26,Animates:1b,Duration:0},Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:16777215,Animation:{Interp:26,Animates:1b,Duration:10},OffsetY:100.0f,Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:10.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"))
    .id("morphAnim").rxy(0.5, 0.5).rw(1).rh(1).anchor(0.5, 0.5).position(-0.439, 0.027, 0.522).rotation(1, 40).distance(0.3).fov(50).enabled(false)

    //--------------------------------------------------------
    mainlt.morph(mappet.createMorph("{List:[{Random:0.0f,SetDuration:0b,Morph:{Color:301989887,Animation:{Animates:1b,Duration:0},Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:268435455,Animation:{Animates:1b,Duration:30},OffsetY:-40.0f,Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:30.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"))
    .rxy(0.5, 0.5).rw(1).rh(1).anchor(0.5, 0.5).position(-0.439, 0.027, 0.522).rotation(1, 40).distance(0.3).fov(50).enabled(false)
    mainlt.morph(mappet.createMorph("{Loop:1,List:[{Random:0.0f,SetDuration:0b,Morph:{Color:-9502865,Animation:{Interp:26,Animates:1b,Duration:0},Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:16777215,Animation:{Interp:26,Animates:1b,Duration:10},OffsetY:100.0f,Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:10.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"))
    .id("morphAnim").rxy(0.5, 0.5).rw(1).rh(1).anchor(0.5, 0.5).position(-0.439, 0.027, 0.522).rotation(1, 40).distance(0.3).fov(50).enabled(false)
    player.playSound("mp.sounds:trs.ui.comp_buzz", "block", pos.x, pos.y, pos.z, 1, 1.0);

    entityData.setString("inUI", "gameStart")
    player.openUI(ui);
    playSoundToPlayers(c, "mp.sounds:trs.ui.comp_enter", pos, "block", 1, 1)
    entityData.setInt("uiLoopSound", 40);
}

function handler(c) {try{
    let world = c.getServer().getWorld(0);
    let s = c.getSubject();
    let entityData = s.getEntityData();
    let pos = s.getPosition();
    let uiContext = s.getUIContext();
    let key = uiContext.getHotkey();
    let data = uiContext.getData()
    let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));
    let customGameSetting = JSON.parse(c.getServer().getStates().getString("customGameSetting"));
    let globalStats = readStateSilently(c.getServer(), "globalStats");
    let difficultys = Object.keys(difficultySettings);
    let difficultyIndex = difficultys.indexOf(gameSettings.difficulty);
    let currDiff = difficultys[difficultyIndex]
    let lang = gameSettings.language;
    let last = uiContext.getLast();
   
    function applySettings(difficulty) {
        for (let setting in difficulty) {
            gameSettings[setting] = difficulty[setting];
        }
    }

    if (uiContext.isClosed()) {
        entityData.remove("inUI")
    }
    if (uiContext.getLast() == "exit") {
        s.closeUI();
        s.playSound("mp.sounds:trs.ui.comp_key" + Math.floor(mappet.random(1, 3)), "block", pos.x, pos.y, pos.z, 1, 1);
        playSoundToPlayers(c, "mp.sounds:trs.ui.comp_enter", pos, "block", 1, 0.8)
        s.stopSound("mp.sounds:trs.loops.loop_hum");
        s.swingArm();
    }
    if (last == "refreshSett") {
        applySettings(difficultySettings["custom"])
        for (let setting in difficultySettings["custom"]) {
            customGameSetting[setting] = difficultySettings["custom"][setting];
        }
        c.getServer().getStates().setString("gameSettings", JSON.stringify(gameSettings))
        c.getServer().getStates().setString("customGameSetting", JSON.stringify(customGameSetting))

        for (let i = 0; i < Object.keys(customGameSetting).length; i++) {
            let currSett = Object.keys(customGameSetting)[i]
            uiContext.get("ltStat." + currSett)

            if (["femLifeTime", "limboTime", "shootCooldown", "throwHatchCooldown", "sabotageCooldown", "spawnSabotageCooldown", "appDeliverTime", "playerDeliverTime"].indexOf(currSett) !== -1) {
                uiContext.get("settInfo." + currSett).label(Number((customGameSetting[currSett] / 20).toFixed(2)) + " " + tl("ui.pc.second", lang))
            } else if (["denaturatChance", "itemBreakChance", "appGhost"].indexOf(currSett) !== -1) {
                uiContext.get("settInfo." + currSett).label(customGameSetting[currSett] + difficultyCustomSetting[currSett][2])
            } else {
                uiContext.get("settInfo." + currSett).label(difficultyCustomSetting[currSett][2] + customGameSetting[currSett])
            }
            
        }
    }

    if (last.startsWith("settLeft.") || last.startsWith("settRight.")) {
        let currSett = last.split(".")[1];
        let mouseButton = data.getList(last).getFloat(4)
        if (last.split(".")[0] == "settLeft") {
            gameSettings[currSett] = Math.max(gameSettings[currSett] - difficultyCustomSetting[currSett][0] * (mouseButton == 1 ? 3 : mouseButton == 2 ? 10 : 1), difficultyCustomSetting[currSett][1][0]);
        } else {
            gameSettings[currSett] = Math.min(gameSettings[currSett] + difficultyCustomSetting[currSett][0] * (mouseButton == 1 ? 3 : mouseButton == 2 ? 10 : 1), difficultyCustomSetting[currSett][1][1]);
        }
        
        if (currSett == "tickAppDischarge") {
            gameSettings[currSett] = Number(gameSettings[currSett].toFixed(2))
        }

        customGameSetting[currSett] = gameSettings[currSett];
        if (["femLifeTime", "limboTime", "shootCooldown", "throwHatchCooldown", "sabotageCooldown", "spawnSabotageCooldown", "appDeliverTime", "playerDeliverTime"].indexOf(currSett) !== -1) {
            uiContext.get("settInfo." + currSett).label(Number((gameSettings[currSett] / 20).toFixed(2)) + " " + tl("ui.pc.second", lang));
        } else if (["denaturatChance", "itemBreakChance", "appGhost"].indexOf(currSett) !== -1) {
            uiContext.get("settInfo." + currSett).label(gameSettings[currSett] + difficultyCustomSetting[currSett][2])
        } else {
            uiContext.get("settInfo." + currSett).label(difficultyCustomSetting[currSett][2] + gameSettings[currSett]);
        }

        playSoundToPlayers(c, "mp.sounds:trs.ui.comp_key"+Math.floor(mappet.random(1,3)), pos, "block", 1, 1);
       
        c.getServer().getStates().setString("gameSettings", JSON.stringify(gameSettings))
        c.getServer().getStates().setString("customGameSetting", JSON.stringify(customGameSetting))
    }

    if (last == "diffLeft" || last == "diffRight") {
        if (last == "diffLeft") {
            difficultyIndex = Math.max(difficultyIndex - 1, 0)
        } else {
            difficultyIndex = Math.min(difficultyIndex + 1, difficultys.length - 1)
        }
        
        uiContext.get("lblDifficulty").label(tl("ui.pc.diff." + difficultys[difficultyIndex], lang) || difficultys[difficultyIndex])
        gameSettings.difficulty = difficultys[difficultyIndex]
        currDiff = gameSettings.difficulty
        playSoundToPlayers(c, "mp.sounds:trs.ui.comp_key"+Math.floor(mappet.random(1,3)), pos, "block", 1, 1)
        if (currDiff != "custom") {
            applySettings(difficultySettings[currDiff])
            uiContext.get("ltSettings").visible ? uiContext.get("ltSettings").visible(false) : null;
            uiContext.get("btnStartBlock").visible ? uiContext.get("btnStartBlock").visible(false) : null;
            uiContext.get("gfxStartBlock").visible ? uiContext.get("gfxStartBlock").visible(false) : null;
            uiContext.get("morphBlockCustom").visible ? uiContext.get("morphBlockCustom").visible(false) : null;
        } else {
            if (c.getServer().getStates().getString("customGameSetting").length < 5) {
                applySettings(difficultySettings[currDiff])
                c.getServer().getStates().setString("customGameSetting", JSON.stringify(difficultySettings[currDiff]))
            } else {
                applySettings(readStateSilently(c.getServer(), "customGameSetting"))
            }
            if (globalStats.wins <= 0) {
                uiContext.get("btnStartBlock").visible(true)
                uiContext.get("gfxStartBlock").visible(true)
                uiContext.get("morphBlockCustom").visible(true)
            } else {
                uiContext.get("ltSettings").visible(true)
            }
        }
        c.getServer().getStates().setString("gameSettings", JSON.stringify(gameSettings))
    }

    if (last == "btnStartWindow" && uiContext.get("ltMainStats").visible) {
        currDiff == "custom" && globalStats.wins > 0 && !uiContext.get("ltSettings").visible ? uiContext.get("ltSettings").visible(true) : null;
        uiContext.get("morphBtnStartWindow").morph(mappet.createMorph("{Label:\"[l"+ tl("ui.pc.job", lang) +"\",AnchorX:1.0f,Name:\"label\",ForcedSettings:0b}"))
        uiContext.get("morphBtnStats").morph(mappet.createMorph("{Label:\"[0[l"+ tl("ui.pc.stats", lang) +"\",AnchorX:0.0f,Name:\"label\",ForcedSettings:0b}"))
        uiContext.get("morphAnim").morph(mappet.createMorph("{Loop:1,List:[{Random:0.0f,SetDuration:0b,Morph:{Color:-9502865,Animation:{Interp:26,Animates:1b,Duration:0},Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:16777215,Animation:{Interp:26,Animates:1b,Duration:10},OffsetY:100.0f,Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:10.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"))
        uiContext.get("ltMainStartWindow").visible(true);
        uiContext.get("ltMainStats").visible(false);
        s.playSound("mp.sounds:trs.ui.comp_buzz", "block", pos.x, pos.y, pos.z, 1, 1);
        playSoundToPlayers(c, "mp.sounds:trs.ui.comp_key"+Math.floor(mappet.random(1,3)), pos, "block", 1, 1)
        s.swingArm();
    }

    if (last == "btnStats" && uiContext.get("ltMainStartWindow").visible) {
        uiContext.get("ltSettings").visible ? uiContext.get("ltSettings").visible(false) : null;
        uiContext.get("morphBtnStartWindow").morph(mappet.createMorph("{Label:\"[0[l"+ tl("ui.pc.job", lang) +"\",AnchorX:1.0f,Name:\"label\",ForcedSettings:0b}"))
        uiContext.get("morphBtnStats").morph(mappet.createMorph("{Label:\"[l"+ tl("ui.pc.stats", lang) +"\",AnchorX:0.0f,Name:\"label\",ForcedSettings:0b}"))
        uiContext.get("morphAnim").morph(mappet.createMorph("{Loop:1,List:[{Random:0.0f,SetDuration:0b,Morph:{Color:-9502865,Animation:{Interp:26,Animates:1b,Duration:0},Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:16777215,Animation:{Interp:26,Animates:1b,Duration:10},OffsetY:100.0f,Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:10.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"))
        uiContext.get("ltMainStartWindow").visible(false);
        uiContext.get("ltMainStats").visible(true);
        s.playSound("mp.sounds:trs.ui.comp_buzz", "block", pos.x, pos.y, pos.z, 1, 1);
        playSoundToPlayers(c, "mp.sounds:trs.ui.comp_key"+Math.floor(mappet.random(1,3)), pos, "block", 1, 1)
        s.swingArm();
    }

    if (last == "briefing") {
        if (gameSettings.briefing) {
            gameSettings.briefing = 0
        } else {
            gameSettings.briefing = 1
        }
        uiContext.get("briefing").label(gameSettings.briefing ? tl("ui.pc.on", lang) : tl("ui.pc.off", lang))
        c.getServer().getStates().setString("gameSettings", JSON.stringify(gameSettings))
    }
        
    if (last == "btnStart") {
        let players = c.getServer().getAllPlayers()
        if (c.getServer().getStates().has("!firstTime")) {
            gameSettings.briefing = 1;
            c.getServer().getStates().setString("gameSettings", JSON.stringify(gameSettings))
        }
        s.closeUI()
        c.getServer().getStates().setString("!startLiftWait", "talk")
        c.getServer().getStates().setString("!GAME_STATUS", "RUN");
        c.scheduleScript(gameSettings.briefing? 270 : 80, function(x) {
            c.getServer().getStates().setString("!startLiftWait", "wait")
        })
        if (gameSettings.briefing) playVoice(c, "dsp_gamestart", mappet.vector(12, 26, 28), 1)
        spawnItem("trials:gbattery1", mappet.vector(9.5, 25, 22.5), world, null, 1)
        let liftBlock = world.getTileEntity(9, 28, 22);
        let liftCurrentMorph = mappet.toNBT(liftBlock.getMorph());
        liftCurrentMorph.getCompound("Pose").setCompound("Pose", mappet.createCompound('{door2:{X:23.0f},bb_main:{},door1:{X:-23.0f},lamp:{G:1.0f}}'))
        liftBlock.setMorph(mappet.createMorph(liftCurrentMorph))
        liftBlock.sendToAll(true)
        world.playSound("mp.sounds:trs.events.elevator_open", 9, 26, 24, 1.0, 1);
        c.scheduleScript(35, function() {
            world.fill(mappet.createBlockState("minecraft:air"), 9, 25, 24, 9, 27, 24)
        })
        c.scheduleScript(45, function() {
            world.fill(mappet.createBlockState("minecraft:air"), 10, 25, 24, 10, 27, 24);
            world.fill(mappet.createBlockState("minecraft:air"), 8, 25, 24, 8, 27, 24);
        })
        players.forEach(function (p) {
            p.closeUI()
            if (p.getGameMode() == 3) {
                p.setPosition(9.5, 25, 28.5)
                p.setGameMode(2)
            }
        })
    }
}catch(e){c.send(e)}
}
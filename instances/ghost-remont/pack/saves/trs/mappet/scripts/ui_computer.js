//{"balance":0,"healing":"","wait":"","app":"wait","overTime":0}
const tl = translate;

function main(c) {
    let someInUI = false
    let s = c.getSubject();
    let pos = s.getPosition();
    let entityData = s.getEntityData();
    let interactionPos = s.getEntityData().getList("interactionPos");
    let intPos = mappet.vector(interactionPos.getDouble(0), interactionPos.getDouble(1), interactionPos.getDouble(2))
    c.getWorld().getEntities(intPos.x, intPos.y, intPos.z, 2).forEach(function(entity) {
        if (entity.isPlayer() && entity.getEntityData().get("inUI") == "computer") someInUI = true
    });
    if (someInUI) return;
    playSoundToPlayers(c, "mp.sounds:trs.ui.comp_enter", pos, "block", 1, 1)

    let ui = mappet.createUI(c, "handler").background();
    let playerData = JSON.parse(s.getStates().getString("playerData"));
    let skin = JSON.parse(s.getStates().getString("skin"));
    let players = Java.from(c.getServer().getAllPlayers())
    let gameData = JSON.parse(c.getServer().getStates().getString("gameData"));
    let computer = JSON.parse(c.getServer().getStates().getString("computer"));
    let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));
    let lang = gameSettings.language
    let sortedPlayers = players.slice().sort(function(a, b) {
        const aData = JSON.parse(a.getStates().getString("playerData"));
        const bData = JSON.parse(b.getStates().getString("playerData"));
        return bData.doneTasks - aData.doneTasks;
    });

    entityData.setString("inUI", "computer");
    entityData.setInt("uiLoopSound", 40);

    let mainlt = ui.layout();
    mainlt.current.id("mainlt").rxy(0.5, 0.5).wh(300, 280).anchor(0.5).visible(true);

    mainlt.graphics().rxy(0.5, 0.5).rw(1).rh(1).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff2d8029).rwh(1, 1); //0xff2da029
    mainlt.graphics().rx(0.5).ry(0.5, 10).w(290).h(250).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff171d19).rwh(1, 1);
    mainlt.graphics().rx(0, 5).ry(0, 5).w(40).h(15).anchor(0, 0).rect(0, 0, 1, 1, 0xff171d19).rwh(1, 1);

    mainlt.label("[l[2$[r" + computer.balance)
        .id("balance").rx(0, 8).ry(0, 6).w(30).h(15).labelAnchor(0, 0.5)

    let lblLicense = mainlt.label("[lgrOS™ v13.77   [r® " + tl("ui.pc.license", lang) + " 2037").id("lblLicense")
    lblLicense.rx(0, 8).ry(1, -13).anchor(0, 0.5).labelAnchor(0, 0.5).color(0xff2d7929) //0xff2da029


    let btnTasks = mainlt.click().id("btnTasks");
    btnTasks.rx(0.5).ry(0).wh(130, 25).anchor(1, 0)
    let morphBtnTasks = mainlt.morph(mappet.createMorph("{Skin:\"b.a:empty/skins/texture.png\",BodyParts:[{Limb:\"cube\",Morph:{Lighting:0b,Label:\"" + tl("ui.pc.tasks", lang) + "\",AnchorX:1.0f,Name:\"label\",ForcedSettings:0b}}],Name:\"blockbuster.empty\",ForcedSettings:0b}"))
    morphBtnTasks.id("morphBtnTasks").rx(0.5).ry(0).wh(130, 25).anchor(1, 0).enabled(false).position(-1.033, 0.008, 0).rotation(0, 0).distance(2.2).fov(10)


    let btnStaff = mainlt.click().id("btnStaff");
    btnStaff.rx(0.5).ry(0).wh(130, 25).anchor(0, 0)
    let morphBtnStaff = mainlt.morph(mappet.createMorph("{Skin:\"b.a:empty/skins/texture.png\",BodyParts:[{Limb:\"cube\",Morph:{Lighting:0b,Label:\"[0" + tl("ui.pc.staff", lang) + "\",AnchorX:0f.1,Name:\"label\",ForcedSettings:0b}}],Name:\"blockbuster.empty\",ForcedSettings:0b}"))
    morphBtnStaff.id("morphBtnStaff").rx(0.5).ry(0).wh(130, 25).anchor(0, 0).enabled(false).position(0.934, 0.008, -0).rotation(0, 0).distance(2.2).fov(10)


    mainlt.graphics().rx(1, -15).ry(0, 13).wh(18, 18).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xbda80000).rwh(1, 1);
    let icClose = mainlt.icon("close").id("exit");
    icClose.rx(1, -15).ry(0, 13).wh(20, 20).anchor(0.5, 0.5);


    //--------------------------TASKS-------------------------------
    let ltMainTask = mainlt.layout();
    ltMainTask.current.id("ltMainTask").rxy(0.5, 0.5).wh(300, 280).anchor(0.5).visible(true);

    let ltTask = ltMainTask.layout();
    ltTask.current.id("ltTask").rx(0.5).ry(0, 45).wh(250, 90).anchor(0.5, 0).visible(true);

    ltTask.graphics().rxy(0.5, 0.5).rwh(1, 1).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff0d120e).rwh(1, 1);
    ltTask.graphics().rx(1, -3).ry(0, 3).wh(35, 11).anchor(1, 0).rect(0, 0, 1, 1, 0xff222824).rwh(1, 1);
    ltTask.label(gameSettings.taskGenerateCount - JSON.parse(c.getServer().getStates().getString("tasks")).length + "/" + gameSettings.taskGenerateCount).rx(1, -7).ry(0, 4).wh(27, 11).anchor(1, 0).labelAnchor(0.5, 0.5)

    let lblCurrentTask = ltTask.label("▶ " + tl("ui.pc.currentTask", lang) + " ◀").id("currentTask").color(0xff51a051)
    lblCurrentTask.rx(0.5).ry(0, 5).anchor(0.5, 0).labelAnchor(0.5, 0)

    let lblTaskInfo = ltTask.label(gameData.currentTask != "" ? tl("ui.pc.task." + gameData.currentTask, lang)[0] : "not tasks").id("TaskInfo")
    lblTaskInfo.rx(0.5, 9).ry(0, 25).wh(250, 15).anchor(0.5, 0.5).labelAnchor(0.5, 0.5).color(0xff2dba29)
    //    ltTask.graphics().rx(0.5).ry(0, 25).wh(250, 15).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0x3e0000ea).rwh(1, 1);

    let txtTask = ltTask.column(5, 3);
    txtTask.current.scroll().rxy(0.5, 0.67).w(250).h(60).anchor(0.5);
    //    ltTask.graphics().rxy(0.5, 0.67).w(250).h(60).anchor(0.5).rect(0, 0, 1, 1, 0x3e0000ea).rwh(1, 1);
    txtTask.text(gameData.currentTask != "" ? tl("ui.pc.task." + gameData.currentTask, lang)[1] : "not txt").id("txtTask").color(0xff2da029)



    ltTaskInfo = ltMainTask.layout()
    ltTaskInfo.current.id("taskInfo").rx(0.5).ry(0, 190).wh(250, 90).anchor(0.5, 0.5).visible(true);
    //    mainlt.graphics().rx(0.5).ry(0, 190).wh(250, 90).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0x1c0000ea).rwh(1, 1);

    ltTaskInfo.graphics().rx(0).ry(0).wh(120, 90).anchor(0, 0).rect(0, 0, 1, 1, 0xff0d120e).rwh(1, 1);
    ltTaskInfo.graphics().rx(1).ry(0).wh(120, 55).anchor(1, 0).rect(0, 0, 1, 1, 0xff0d120e).rwh(1, 1);

    let btnReady = ltTaskInfo.button("").id("btnReady")
    btnReady.rx(1).ry(1).wh(120, 25).anchor(1, 1).background(0x006500) //0x2da029
    let morphbtnReady = ltTaskInfo.morph(mappet.createMorph("{Color:15329769,Label:\"" + tl("ui.pc.ready", lang) + "\",Name:\"label\",Shadow:1b,ShadowY:0.8f,ShadowX:-0.0f,ForcedSettings:0b}"))
    morphbtnReady.id("morphbtnReady").rx(1).ry(1).wh(120, 25).anchor(1, 1).enabled(false).position(-0.017, 0, 0).rotation(0, 0).distance(1.9).fov(10)

    let lblCount = ltTaskInfo.label(tl("ui.pc.count", lang) + "[7: [r" + computer.taskCount + " \u00A72✔").id("lblCount")
    lblCount.rx(1, -60).ry(0, 10).anchor(0.5, 0).labelAnchor(0.5, 0)
    let lblBonus = ltTaskInfo.label(tl("ui.pc.bonus", lang) + "[7: [r" + computer.currentBonus + " \u00A72$").id("lblBonus")
    lblBonus.rx(1, -60).ry(0, 35).anchor(0.5, 0).labelAnchor(0.5, 0)
    //let morphgfsgsdg = ltTaskInfo.morph(mappet.createMorph("{Pose:{Pose:{head:{RX:-0.38222712f,RY:-0.14660767f},right_knee:{},right_arm:{RX:0.40142575f,RY:0.76096356f,RZ:0.017453292f},left_leg:{RX:0.02792527f,RY:-0.11344641f,RZ:0.08552114f},torso:{RX:-0.07504916f,RZ:-0.06981317f},left_arm:{RX:0.6300639f,RY:-0.9180432f},right_leg:{RX:-0.27576202f,RY:-0.16929694f,RZ:-0.09599311f},model:{},right_elbow:{RX:0.45727628f},left_knee:{},left_elbow:{RX:0.2617994f}}},Skin:\"https://psv4.userapi.com/s/v1/d/X94fMlaCu25zS7lV5_W8IuQ6q-accJs7iSCx75y-kNHzhJ0NXBTr2jh5qxnXYXaxVfRwIS1dGjCz-cNRzuRjutSV7ks-B-I2hM7Y7-Y3oy3uh7RoCrbIpQ/391374df2173f4e62f38a6dcbf2b475d501d0cd122aa7622bd103e2ebc93c81d.png\",Name:\"chameleon.pl_female\",ForcedSettings:0b}"))
    //morphgfsgsdg.x(2).y(2).wh(116, 86).anchor(0, 0).position(0.021, 1.181, 0.294).rotation(-32, -31).distance(2.4).fov(30).enabled(false)
    let morphTask = ltTaskInfo.morph(mappet.createMorph("{Texture:\"b.a:trs/ui/comp_task_" + gameData.currentTask + ".jpg\",Name:\"blockbuster.image\",ForcedSettings:0b}"))
    morphTask.x(2).y(2).wh(116, 86).anchor(0, 0).position(-0.465, 0.027, 0.501).rotation(1, 40).distance(0).fov(50).enabled(false)

    //---------------------------------STAFF---------------------------------------
    let ltMainStaff = mainlt.layout();
    ltMainStaff.current.id("ltMainStaff").rxy(0.5, 0.5).wh(300, 280).anchor(0.5).visible(false);

    let ltStatus = ltMainStaff.layout();
    ltStatus.current.id("ltStatus").rx(0.5).ry(0, 45).wh(250, 90).anchor(0.5, 0).visible(true);

    ltStatus.graphics().rxy(0.5, 0.5).rwh(1, 1).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff0d120e).rwh(1, 1);

    let lblStatus = ltStatus.label(tl("ui.pc.staffStatus", lang) + ":").id("lblStatus")
    lblStatus.rx(0.5).ry(0, 5).anchor(0.5, 0).labelAnchor(0.5, 0)

    let listPlayers = ltStatus.stringList(players.map(function(p) {
        return p.name
    })).id("listPlayers");
    listPlayers.rxy(0.5, 1).w(250).h(70).anchor(0.5, 1).selected(0).background(0xb3000000)
    //    ltStatus.graphics().rxy(0.5, 1).w(250).h(70).anchor(0.5, 1).rect(0, 0, 1, 1, 0x3e0000ea).rwh(1, 1);

    ltPlayerInfo = ltMainStaff.layout()
    ltPlayerInfo.current.id("ltPlayerInfo").rx(0.5).ry(0, 190).wh(250, 90).anchor(0.5, 0.5).visible(true);

    ltPlayerInfo.graphics().rx(0).ry(0).wh(120, 90).anchor(0, 0).rect(0, 0, 1, 1, 0xff0d120e).rwh(1, 1);
    ltPlayerInfo.graphics().rx(1).ry(0).wh(128, 55).anchor(1, 0).rect(0, 0, 1, 1, 0xff0d120e).rwh(1, 1);
    let btnHeal = ltPlayerInfo.button("").id("btnHeal")
    btnHeal.rx(1).ry(1).wh(128, 25).anchor(1, 1).background(computer.healing == s.getName() || computer.wait == s.getName() ? 0x272727 : 0x006500)
    let morphbtnHeal = ltPlayerInfo.morph(mappet.createMorph("{Color:15329769,Label:\"" + tl(computer.healing == s.getName() ? "ui.pc.healing" : computer.wait == s.getName() ? "ui.pc.waitHealing" : "ui.pc.heal", lang) + "\",Name:\"label\",Shadow:1b,ShadowY:0.8f,ShadowX:-0.0f,ForcedSettings:0b}"))
    morphbtnHeal.id("morphbtnHeal").rx(1).ry(1).wh(128, 25).anchor(1, 1).enabled(false).position(-0.017, 0, 1).rotation(0, 0).distance(1.9).fov(10)
    let lblType = ltPlayerInfo.label(tl(sortedPlayers[0].isSame(players[0]) && JSON.parse(sortedPlayers[0].getStates().getString("playerData")).doneTasks != 0 ? "ui.pc.good" : (JSON.parse(sortedPlayers[0].getStates().getString("playerData")).doneTasks / 2) <= (JSON.parse(players[0].getStates().getString("playerData")).doneTasks) ? "ui.pc.normal" : "ui.pc.bad", lang)).id("lblType")
    lblType.rx(1, -125).ry(0, 3).anchor(0, 0).labelAnchor(0, 0)
    let lblHpStatus = ltPlayerInfo.label(tl("ui.pc.status", lang) + ": " + tl("ui.pc.status." + JSON.parse(players[0].getStates().getString("playerData")).hp, lang)).id("lblHpStatus")
    lblHpStatus.rx(1, -125).ry(0, 13).anchor(0, 0).labelAnchor(0, 0)
    
    let cost = 0;
    sortedPlayers[0].isSame(players[0]) && JSON.parse(players[0].getStates().getString("playerData")).doneTasks != 0 ? cost = Math.round(gameSettings.healCost + gameSettings.healCost / 2) : (JSON.parse(sortedPlayers[0].getStates().getString("playerData")).doneTasks / 2) <= (JSON.parse(players[0].getStates().getString("playerData")).doneTasks) ? cost = Math.round(gameSettings.healCost) : cost = Math.round(gameSettings.healCost - gameSettings.healCost / 2)
    JSON.parse(players[0].getStates().getString("playerData")).hp <= -1 ? cost += 50 : null;
    let lblHealCost = ltPlayerInfo.label(tl("ui.pc.healCost", lang) + ": \u00A7l" + cost + "\u00A72$").id("lblHealCost")
    lblHealCost.rx(1, -125).ry(1, -46).anchor(0, 0).labelAnchor(0, 0)

    let morphBackPlayer = ltPlayerInfo.morph(mappet.createMorph("{Texture:\"b.a:trs/ui/computer_background.jpg\",Name:\"blockbuster.image\",ForcedSettings:0b}"))
    morphBackPlayer.id("morphBackPlayer").x(2).y(2).wh(116, 86).anchor(0, 0).position(-0.008, 0.008, 0).rotation(3, 4).distance(1.2).fov(30).enabled(false)
    let compound = mappet.createCompound(JSON.parse(players[0].getStates().getString("skin")).morph)
    compound.setCompound("Pose", mappet.createCompound(pcPoses[JSON.parse(players[0].getStates().getString("playerData")).pose]))
    let morphPlayer = ltPlayerInfo.morph(mappet.createMorph(compound))
    morphPlayer.id("morphPlayer").x(2).y(2).wh(116, 86).anchor(0, 0).fov(30).position(-0, 1.54, 0.001).rotation(1, 4).distance(2.1).fov(30).enabled(false)
    if (JSON.parse(players[0].getStates().getString("playerData")).hp <= -1) {
        morphPlayer.visible(false)
        morphBackPlayer.morph(mappet.createMorph("{Texture:\"b.a:trs/ui/computer_background_hatch.jpg\",Name:\"blockbuster.image\",ForcedSettings:0b}"))
    }
    let morph = mainlt.morph(mappet.createMorph("{List:[{Random:0.0f,SetDuration:0b,Morph:{Color:301989887,Animation:{Animates:1b,Duration:0},Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:268435455,Animation:{Animates:1b,Duration:30},OffsetY:-40.0f,Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:30.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"))
    morph.rxy(0.5, 0.5).rw(1).rh(1).anchor(0.5, 0.5).position(-0.439, 0.027, 0.522).rotation(1, 40).distance(0.3).fov(50).enabled(false)
    let morph_start = mainlt.morph(mappet.createMorph("{Loop:1,List:[{Random:0.0f,SetDuration:0b,Morph:{Color:-9502865,Animation:{Interp:26,Animates:1b,Duration:0},Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:16777215,Animation:{Interp:26,Animates:1b,Duration:10},OffsetY:100.0f,Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:10.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"))
    morph_start.id("morphAnim").rxy(0.5, 0.5).rw(1).rh(1).anchor(0.5, 0.5).position(-0.439, 0.027, 0.522).rotation(1, 40).distance(0.3).fov(50).enabled(false)
    s.playSound("mp.sounds:trs.ui.comp_buzz", "block", pos.x, pos.y, pos.z, 1, 1.0);
    entityData.setInt("lastListIndex", 0);

    //--------------------------AppWindow-------------------------------
    let ltAppWindow = mainlt.layout();
    ltAppWindow.current.id("ltAppWindow").rx(0.0, -5).ry(0.0, 0).wh(150, 150).anchor(1, 0).visible(false);
    if (c.getServer().getStates().getNumber("app") <= 30) {
        ltAppWindow.current.visible(true)
    }


    ltAppWindow.graphics().rx(0.5, 0).ry(0.5, 0).rwh(1, 1).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff2d8029).rwh(1, 1);
    ltAppWindow.graphics().rx(0.5, 0).ry(0.5, 10).rwh(0.95, 0.8).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff171d19).rwh(1, 1);

    let morphAppText = ltAppWindow.morph(mappet.createMorph("{Skin:\"b.a:empty/skins/texture.png\",BodyParts:[{Limb:\"cube\",Morph:{Shadow:1b,Lighting:0b,Label:\"" + tl("ui.pc.appText", lang) + "\",AnchorX:1.0f,Name:\"label\",ForcedSettings:0b}}],Name:\"blockbuster.empty\",ForcedSettings:0b}"))
    morphAppText.id("morphAppText").rx(0.5).ry(0, 12).wh(130, 25).anchor(0.5, 0.5).enabled(false).position(-1.033, 0.008, 0).rotation(0, 0).distance(2.2).fov(11)

    let batteryMorph = ltAppWindow.morph(mappet.createMorph("{List:[{Random:0.0f,SetDuration:0b,Morph:{Lighting:0b,Color:-2894893,Pose:{R:[0.0f,0.0f,5.0f]},Animation:{Interp:21,Animates:1b,Duration:0},Texture:\"b.a:trs/ui/appWindow.png\",Shaded:0b,Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Lighting:0b,Pose:{R:[0.0f,0.0f,-5.0f]},Animation:{Interp:21,Animates:1b,Duration:25},Texture:\"b.a:trs/ui/appWindow.png\",Shaded:0b,Name:\"blockbuster.image\",ForcedSettings:0b},Duration:25.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Lighting:0b,Color:-2894893,Pose:{R:[0.0f,0.0f,5.0f]},Animation:{Interp:21,Animates:1b,Duration:40},Texture:\"b.a:trs/ui/appWindow.png\",Shaded:0b,Name:\"blockbuster.image\",ForcedSettings:0b},Duration:40.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"))
    batteryMorph.rx(0.5).ry(0, 70).rw(1).rh(1).anchor(0.5, 0.5).position(-0.439, 0.027, 0.522).rotation(1, 40).distance(0.3).fov(70).enabled(false)

    //    let lblProgress = ltAppWindow.label(tl("ui.pc.appWait", lang))`
    let btnAppBuy = ltAppWindow.button("").id("btnAppBuy")
    btnAppBuy.rx(0.5, 0).ry(1, -10).wh(80, 25).anchor(0.5, 1).background(0x006500) //0x2da029
    let appText = gameSettings.batteryChargeCost + "$"
    computer.app == "wait" ? appText = tl("ui.pc.appWait", lang) : null;
    if (computer.app != "") {
        btnAppBuy.visible(false)
    }
    let morphbtnAppBuy = ltAppWindow.morph(mappet.createMorph("{Color:15329769,Label:\"" + appText + "\",Name:\"label\",Shadow:1b,ShadowY:0.8f,ShadowX:-0.0f,ForcedSettings:0b}"))
    morphbtnAppBuy.id("morphbtnAppBuy").rx(0.5, 0).ry(1.0, -10).wh(100, 25).anchor(0.5, 1).enabled(false).position(-0.017, 0, 0).rotation(0, 0).distance(1.9).fov(10)

    ltAppWindow.morph(mappet.createMorph("{List:[{Random:0.0f,SetDuration:0b,Morph:{Color:301989887,Animation:{Animates:1b,Duration:0},Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:268435455,Animation:{Animates:1b,Duration:30},OffsetY:-40.0f,Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:30.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"))
    .rxy(0.5, 0.5).rw(1).rh(1).anchor(0.5, 0.5).position(-0.439, 0.027, 0.522).rotation(1, 40).distance(0.3).fov(30).enabled(false)
    //--------------------------------------------------------------------
    if (c.getServer().getStates().has("!firstTaskDsp")) {
        c.getServer().getStates().reset("!firstTaskDsp")
        playVoice(c, "dsp_taskfirst" + Math.floor(mappet.random(1, 3)), mappet.vector(6, 12, 13), 1)
        c.scheduleScript(45, function(x) {
            playVoice(c, "dsp_task_" + gameData.currentTask, mappet.vector(6, 12, 13), 1)
        })
    }
    s.openUI(ui, true);
}

function handler(c) {
    let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));
    let computer = JSON.parse(c.getServer().getStates().getString("computer"));
    let gameData = JSON.parse(c.getServer().getStates().getString("gameData"));
    let tasks = JSON.parse(c.getServer().getStates().getString("tasks"));
    let world = c.getWorld();
    let lang = gameSettings.language
    let s = c.getSubject();
    let pos = s.getPosition();
    let entityData = s.getEntityData();
    let uiContext = s.getUIContext();
    let data = uiContext.getData()
    let players = Java.from(c.getServer().getAllPlayers());
    let sortedPlayers = players.slice().sort(function(a, b) {
        const aData = JSON.parse(a.getStates().getString("playerData"));
        const bData = JSON.parse(b.getStates().getString("playerData"));
        return bData.doneTasks - aData.doneTasks;
    });

    if (uiContext.isClosed()) {
        entityData.remove("inUI")
        entityData.remove("lastListIndex")
    }
    if (uiContext.getLast() == "exit") {
        s.closeUI();

        s.playSound("mp.sounds:trs.ui.comp_key" + Math.floor(mappet.random(1, 3)), "block", pos.x, pos.y, pos.z, 1, 1);
        playSoundToPlayers(c, "mp.sounds:trs.ui.comp_enter", pos, "block", 1, 0.8)
        s.stopSound("mp.sounds:trs.loops.loop_hum");
        s.swingArm();
    }

    if (uiContext.getLast() == "btnTasks" && uiContext.get("ltMainStaff").visible) {
        uiContext.get("morphBtnTasks").morph(mappet.createMorph("{Skin:\"b.a:empty/skins/texture.png\",BodyParts:[{Limb:\"cube\",Morph:{Lighting:0b,Label:\"" + tl("ui.pc.tasks", lang) + "\",AnchorX:1.0f,Name:\"label\",ForcedSettings:0b}}],Name:\"blockbuster.empty\",ForcedSettings:0b}"))
        uiContext.get("morphBtnStaff").morph(mappet.createMorph("{Skin:\"b.a:empty/skins/texture.png\",BodyParts:[{Limb:\"cube\",Morph:{Lighting:0b,Label:\"[0" + tl("ui.pc.staff", lang) + "\",AnchorX:0f.1,Name:\"label\",ForcedSettings:0b}}],Name:\"blockbuster.empty\",ForcedSettings:0b}"))
        uiContext.get("morphAnim").morph(mappet.createMorph("{Loop:1,List:[{Random:0.0f,SetDuration:0b,Morph:{Color:-9502865,Animation:{Interp:26,Animates:1b,Duration:0},Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:16777215,Animation:{Interp:26,Animates:1b,Duration:10},OffsetY:100.0f,Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:10.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"))
        uiContext.get("ltMainTask").visible(true);
        uiContext.get("ltMainStaff").visible(false);
        s.playSound("mp.sounds:trs.ui.comp_buzz", "block", pos.x, pos.y, pos.z, 1, 1);
        s.playSound("mp.sounds:trs.ui.comp_key" + Math.floor(mappet.random(1, 3)), "block", pos.x, pos.y, pos.z, 1, 1);
        s.swingArm();
    }
    if (uiContext.getLast() == "btnStaff" && uiContext.get("ltMainTask").visible) {
        uiContext.get("morphBtnTasks").morph(mappet.createMorph("{Skin:\"b.a:empty/skins/texture.png\",BodyParts:[{Limb:\"cube\",Morph:{Lighting:0b,Label:\"[0" + tl("ui.pc.tasks", lang) + "\",AnchorX:1.0f,Name:\"label\",ForcedSettings:0b}}],Name:\"blockbuster.empty\",ForcedSettings:0b}"))
        uiContext.get("morphBtnStaff").morph(mappet.createMorph("{Skin:\"b.a:empty/skins/texture.png\",BodyParts:[{Limb:\"cube\",Morph:{Lighting:0b,Label:\"" + tl("ui.pc.staff", lang) + "\",AnchorX:0f.1,Name:\"label\",ForcedSettings:0b}}],Name:\"blockbuster.empty\",ForcedSettings:0b}"))
        uiContext.get("morphAnim").morph(mappet.createMorph("{Loop:1,List:[{Random:0.0f,SetDuration:0b,Morph:{Color:-9502865,Animation:{Interp:26,Animates:1b,Duration:0},Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:16777215,Animation:{Interp:26,Animates:1b,Duration:10},OffsetY:100.0f,Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:10.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"))
        uiContext.get("ltMainTask").visible(false);
        uiContext.get("ltMainStaff").visible(true);
        s.playSound("mp.sounds:trs.ui.comp_buzz", "block", pos.x, pos.y, pos.z, 1, 1);
        playSoundToPlayers(c, "mp.sounds:trs.ui.comp_key" + Math.floor(mappet.random(1, 3)), pos, "block", 1, 1)
        s.swingArm();
    }
    if (uiContext.getLast() == "listPlayers") {
        if (entityData.get("lastListIndex") == data.get("listPlayers.index")) return;
        entityData.setInt("lastListIndex", data.get("listPlayers.index"));
        let player = c.getServer().getPlayer(data.getString("listPlayers"))
        let playerData = JSON.parse(player.getStates().getString("playerData"));
        let skin = JSON.parse(player.getStates().getString("skin"));
        let cost = 0;
        sortedPlayers[0].isSame(player) && JSON.parse(player.getStates().getString("playerData")).doneTasks != 0 ? cost = Math.round(gameSettings.healCost + gameSettings.healCost / 2) : (JSON.parse(sortedPlayers[0].getStates().getString("playerData")).doneTasks / 2) <= (JSON.parse(players[0].getStates().getString("playerData")).doneTasks) ? cost = Math.round(gameSettings.healCost) : cost = Math.round(gameSettings.healCost - gameSettings.healCost / 2)
        playerData.hp <= -1 ? cost += 50 : null;

        if (player) {
            uiContext.get("btnHeal").background(computer.healing == player.getName() || computer.wait == player.getName() ? 0x272727 : 0x006500)
            uiContext.get("morphbtnHeal").morph(mappet.createMorph("{Color:15329769,Label:\"" + tl(computer.healing == player.getName() ? "ui.pc.healing" : computer.wait == player.getName() ? "ui.pc.waitHealing" : "ui.pc.heal", lang) + "\",Name:\"label\",Shadow:1b,ShadowY:0.8f,ShadowX:-0.0f,ForcedSettings:0b}"))
            uiContext.get("lblHealCost").label(tl("ui.pc.healCost", lang) + ": \u00A7l" + cost + "\u00A72$")
            uiContext.get("lblType").label(tl(sortedPlayers[0].isSame(player) && JSON.parse(player.getStates().getString("playerData")).doneTasks != 0 ? "ui.pc.good" : (JSON.parse(sortedPlayers[0].getStates().getString("playerData")).doneTasks / 2) <= (JSON.parse(player.getStates().getString("playerData")).doneTasks) ? "ui.pc.normal" : "ui.pc.bad", lang))
            uiContext.get("lblHpStatus").label(tl("ui.pc.status", lang) + ": " + tl("ui.pc.status." + playerData.hp, lang))

            let compound = mappet.createCompound(skin.morph)

            compound.setCompound("Pose", mappet.toNBT(uiContext.get("morphPlayer").morph).getCompound("Pose"))
            uiContext.get("morphPlayer").morph(mappet.createMorph(compound))

            compound.setCompound("Pose", mappet.createCompound(pcPoses[playerData.pose]))
            uiContext.get("morphPlayer").morph(mappet.createMorph(compound)).position(mappet.random(-0.006, 0.006), mappet.random(1.5, 1.57), mappet.random(-0.006, 0.006)).rotation(mappet.random(0, 4), mappet.random(0, 8)).distance(2.1)

            if (playerData.hp <= -1) {
                uiContext.get("morphPlayer").visible(false)
                uiContext.get("morphBackPlayer").morph(mappet.createMorph("{Texture:\"b.a:trs/ui/computer_background_hatch.jpg\",Name:\"blockbuster.image\",ForcedSettings:0b}"))
            } else {
                uiContext.get("morphPlayer").visible(true)
                uiContext.get("morphBackPlayer").morph(mappet.createMorph("{Texture:\"b.a:trs/ui/computer_background.jpg\",Name:\"blockbuster.image\",ForcedSettings:0b}"))
            }
        }
        playSoundToPlayers(c, "mp.sounds:trs.ui.comp_key" + Math.floor(mappet.random(1, 3)), pos, "block", 1, 1)
        s.swingArm();
    }
    if (uiContext.getLast() == "btnAppBuy" && computer.healing == "" && computer.wait == "") {
        playSoundToPlayers(c, "mp.sounds:trs.ui.comp_enter", pos, "block", 1, 1.1)
        if (computer.balance < gameSettings.batteryChargeCost) {
            noMoney()
            return
        }
        computer.balance -= gameSettings.batteryChargeCost
        statisticAdd(c.getWorld(), "spent", gameSettings.batteryChargeCost);
        computer.app = "wait";
        uiContext.get("balance").label("[l[2$[r" + computer.balance)
        uiContext.get("morphbtnAppBuy").morph(mappet.createMorph("{Color:15329769,Label:\"" + tl("ui.pc.appWait", lang) + "\",Name:\"label\",Shadow:1b,ShadowY:0.8f,ShadowX:-0.0f,ForcedSettings:0b}"))
        uiContext.get("btnAppBuy").visible(false)
        c.getServer().getStates().setString("computer", JSON.stringify(computer))
        playVoice(c, "dsp_rechargeaccept" + Math.floor(mappet.random(1, 4)), mappet.vector(6, 12, 13), 1, 1)
        lift(c, true)
        c.scheduleScript(gameSettings.appDeliverTime, function(x) {
            let computer = JSON.parse(c.getServer().getStates().getString("computer"));
            if (computer.app != "wait") return;
            computer.overTime = 1;
            c.getServer().getStates().setString("computer", JSON.stringify(computer));
        })
    }
    if (uiContext.getLast() == "btnHeal" && computer.healing == "" && computer.wait == "" && computer.app == "") {
        playSoundToPlayers(c, "mp.sounds:trs.ui.comp_enter", pos, "block", 1, 1.1)
        let player = c.getServer().getPlayer(data.getString("listPlayers"))
        let playerData = JSON.parse(player.getStates().getString("playerData"));
        let healCost = parseInt(uiContext.get("lblHealCost").label.match(/\d+/)[0]);
        if (playerData.hp <= -1) {
            if (healCost > computer.balance) {
                noMoney()
                return
            }
            computer.balance -= healCost
            statisticAdd(c.getWorld(), "spent", healCost);
            computer.healing = player.getName();
            playSoundToPlayers(c, "mp.sounds:trs.ui.skillcheck_done", pos, "block", 1, 1.5)
            uiContext.get("balance").label("[l[2$[r" + computer.balance)
            uiContext.get("btnHeal").background(0x272727)
            uiContext.get("morphbtnHeal").morph(mappet.createMorph("{Color:15329769,Label:\"" + tl("ui.pc.healing", lang) + "\",Name:\"label\",Shadow:1b,ShadowY:0.8f,ShadowX:-0.0f,ForcedSettings:0b}"))
            c.getServer().getStates().setString("computer", JSON.stringify(computer))
            playerData.hp = 2;
            playVoice(c, "dsp_healhatchaccept" + Math.floor(mappet.random(1, 4)), mappet.vector(6, 12, 13), 1, 1)
            player.getStates().setString("playerData", JSON.stringify(playerData))
            playSoundToPlayers(c, "mp.sounds:trs.events.elevator_rideoutside", mappet.vector(9, 20, 22), "block", 1, 1)
            c.scheduleScript(149, function(x) {
                player.setupHUD("transition")
                c.scheduleScript(11, function(x) {
                    player.playSound("mp.sounds:trs.events.elevator_rideinside", "block", 9, 20, 22, 1, 1);
                    player.stopSound("mp.sounds:trs.events.elevator_rideoutside");
                    player.setPosition(9.5, 17, 22.5)
                    player.setRotations(0, 0, 0)
                    player.setGameMode(2)
                    statisticAdd(c.getWorld(), "employeesHealed", 1);
                })
                c.scheduleScript(140, function(x) {
                    lift(c, true)
                    uiContext.get("btnHeal").background(0x006500)
                    uiContext.get("morphbtnHeal").morph(mappet.createMorph("{Color:15329769,Label:\"" + tl("ui.pc.heal", lang) + "\",Name:\"label\",Shadow:1b,ShadowY:0.8f,ShadowX:-0.0f,ForcedSettings:0b}"))
                    uiContext.sendToPlayer()
                    c.scheduleScript(200, function(x) {
                        let computer = JSON.parse(c.getServer().getStates().getString("computer"));
                        if (computer.healing == "") return;
                        computer.overTime = 1;
                        c.getServer().getStates().setString("computer", JSON.stringify(computer));
                    })
                })

            });
        } else if (playerData.hp == 0) {
            playSoundToPlayers(c, "mp.sounds:trs.ui.comp_enter", pos, "block", 1, 1.1)
            if (healCost > computer.balance) {
                noMoney()
                return
            }
            playSoundToPlayers(c, "mp.sounds:trs.ui.skillcheck_done", pos, "block", 1, 1.5)
            computer.balance -= healCost
            statisticAdd(c.getWorld(), "spent", healCost);
            computer.wait = player.getName()
            uiContext.get("balance").label("[l[2$[r" + computer.balance)
            uiContext.get("btnHeal").background(0x272727)
            uiContext.get("morphbtnHeal").morph(mappet.createMorph("{Color:15329769,Label:\"" + tl("ui.pc.waitHealing", lang) + "\",Name:\"label\",Shadow:1b,ShadowY:0.8f,ShadowX:-0.0f,ForcedSettings:0b}"))
            c.getServer().getStates().setString("computer", JSON.stringify(computer))
            playVoice(c, "dsp_healaccept" + Math.floor(mappet.random(1, 4)), mappet.vector(6, 12, 13), 1, 1)
            lift(c, true)
            c.scheduleScript(gameSettings.playerDeliverTime, function(x) {
                let computer = JSON.parse(c.getServer().getStates().getString("computer"));
                if (computer.wait == "") return
                computer.overTime = 1;
                c.getServer().getStates().setString("computer", JSON.stringify(computer));
            })
        } else if (playerData.hp == 1) {
            // c.send("Вы чего? ну ходит же, нормально")
        }
        s.swingArm();
    }

    if (uiContext.getLast() == "btnReady") {
        s.closeUI();
        playSoundToPlayers(c, "mp.sounds:trs.ui.comp_enter", pos, "block", 1, 1.1)
        s.swingArm();
        if (gameData.taskPointsLeft <= 0) {

            if (tasks.length <= 1) {
                playVoice(c, "dsp_taskallcomplete" + Math.floor(mappet.random(1, 3)), mappet.vector(6, 12, 13), 1)
                lift(c, true)
                gameData.currentTask = "";
                c.getServer().getStates().setString("!computerBlock", "true");
                computer.wait = "endGame";
                c.getServer().getStates().setString("tasks", "[]");
                c.getServer().getStates().setString("gameData", JSON.stringify(gameData));
                c.getServer().getStates().setString("computer", JSON.stringify(computer));
                c.getServer().getStates().setString("!computerBlock", "true")
                c.getServer().getStates().setNumber("timer", gameSettings.playerDeliverTime)
                c.scheduleScript(gameSettings.playerDeliverTime, function(x) {
                    let computer = JSON.parse(c.getServer().getStates().getString("computer"));
                    if (computer.wait == "") return
                    computer.overTime = 1;
                    c.getServer().getStates().setString("computer", JSON.stringify(computer));
                })
                return;
            }
            statisticAdd(c.getWorld(), "succReports", 1);

            if (mappet.random(100) < gameSettings.denaturatChance) {
                let usranPos = findFreePosition(world, lootSpawnPoints["outside"]).add(mappet.vector(0.5, 0.01, 0.5));
                spawnItem("trials:denaturat", usranPos, world);
            }

            c.getServer().getStates().setString("!computerBlock", "true");
            playSoundToPlayers(c, "mp.sounds:trs.events.task_complete", mappet.vector(6, 12, 13), "block", 0.5, 1)
            playVoice(c, "dsp_taskcomplete" + Math.floor(mappet.random(1, 6)), mappet.vector(6, 12, 13), 1)
            Task.removeTask(gameData.currentTask, tasks);

            gameData.currentTask = Task.randomTask(tasks);
            gameData.taskPointsLeft = Math.floor(mappet.random(baseTasks[gameData.currentTask][1][0], baseTasks[gameData.currentTask][1].length == 2 ? baseTasks[gameData.currentTask][1][1] : baseTasks[gameData.currentTask][2].length));
            computer.balance += computer.currentBonus;
            statisticAdd(c.getWorld(), "earned", computer.currentBonus);
            computer.taskCount = gameData.taskPointsLeft
            computer.currentBonus = gameSettings.bonus
            c.scheduleScript(80, function(x) {
                c.getServer().getStates().reset("!computerBlock")
            })
            c.scheduleScript(80, function(x) {
                playVoice(c, "dsp_task_" + gameData.currentTask, mappet.vector(6, 12, 13), 1)
            })
            c.getServer().getStates().setString("gameData", JSON.stringify(gameData));
            c.getServer().getStates().setString("computer", JSON.stringify(computer));
            c.getServer().getStates().setString("tasks", JSON.stringify(tasks));
            c.getServer().executeScript("game.js", "taskUpdate", c.getWorld(), gameData.currentTask, gameData.taskPointsLeft);

            if ((gameSettings.taskGenerateCount / JSON.parse(c.getServer().getStates().getString("tasks")).length) >= 2 && c.getServer().getStates().has("!halfPhaseWait")) {
                c.scheduleScript(240, function(x) {
                    c.getServer().executeScript("game.js", "halfPhase", c)
                    c.getServer().executeScript("game.js", "spawnCard", c, "monique");
                    c.getServer().getStates().reset("!halfPhaseWait")
                })
            }

        } else if (gameData.taskPointsLeft > 0) {
            if (computer.currentBonus - gameSettings.bonusFine < 0) {
                computer.currentBonus = 0
            } else {
                computer.currentBonus -= gameSettings.bonusFine;
                statisticAdd(c.getWorld(), "fines", gameSettings.bonusFine);
            }
            statisticAdd(c.getWorld(), "failReports", 1);
            playSoundToPlayers(c, "mp.sounds:trs.events.task_fail", mappet.vector(6, 12, 13), "block", 0.5, 1)
            c.getServer().getStates().setString("!computerBlock", "true");
            c.scheduleScript(80, function(x) {
                c.getServer().getStates().reset("!computerBlock")
            })
            c.getServer().getStates().setString("computer", JSON.stringify(computer));
            playVoice(c, "dsp_taskfail" + Math.floor(mappet.random(1, 8)), mappet.vector(6, 12, 13), 1)
        }
    }

    function noMoney() {
        playSoundToPlayers(c, "mp.sounds:trs.events.task_fail", mappet.vector(6, 12, 13), "block", 0.5, 1.5)
        playVoice(c, "dsp_nomoney" + Math.floor(mappet.random(1, 4)), mappet.vector(6, 12, 13), 1, 1)
        s.closeUI();
    }
}
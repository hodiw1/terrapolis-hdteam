const tl = translate;
let pipeCount = 0;
let zone = 20; // размер зоны 
let chance = 0.5; // 50% шанс трубы сдвинуться
let mainStep = 10 // шаг основной трубы
let otherStep = 5; // шаг других труб
let stability = 0;
let lang

function main(c) {
    let someInUI = false
    let s = c.getSubject();
    let entityData = s.getEntityData();
    let interactionPos = s.getEntityData().getList("interactionPos");
    let intPos = mappet.vector(interactionPos.getDouble(0), interactionPos.getDouble(1), interactionPos.getDouble(2))
    c.getWorld().getEntities(intPos.x, intPos.y, intPos.z, 2).forEach(function(entity) {
        if (entity.isPlayer() && entity.getEntityData().get("inUI") == "pipes") {
            someInUI = true
        }
    });
    if (someInUI) return;
    
    if (c.getWorld().getTileEntity(intPos.x, intPos.y, intPos.z).getTileData().has("pipes")) {
        pipeCount = c.getWorld().getTileEntity(intPos.x, intPos.y, intPos.z).getTileData().get("pipes")
    } else {
        pipeCount = Math.floor(mappet.random(3, 7))
        c.getWorld().getTileEntity(intPos.x, intPos.y, intPos.z).getTileData().setInt("pipes", pipeCount)
    }
    
    let ui = mappet.createUI(c, "handler").background();
    let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));
    lang = gameSettings.language
    
    let mainlt = ui.layout();
    mainlt.current.id("mainlt").rxy(0.5, 0.5).wh(300, 90 + (44 * pipeCount)).anchor(0.5).visible(true);
    
    mainlt.graphics().rxy(0.5, 0.5).rw(1).rh(1).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xffc4c4c4).rwh(1, 1);
    mainlt.graphics().rx(0.5).ry(0, 0).rw(1).h(20).anchor(0.5, 1).rect(0, 0, 1, 1, 0xff343434).rwh(1, 1);
    
    mainlt.morph(mappet.createMorph("{Label:\""+ tl("ui.pipes.panel", lang) +"\",Name:\"label\",ForcedSettings:0b}"))
    .id("panelLbl").rx(0.5).ry(0, 0).w(300).h(20).anchor(0.5, 1)
    .position(0.016, 0.008, 0).rotation(0, 0).distance(1.9).fov(10).enabled(false)
    
    mainlt.graphics().rx(0.5).ry(0.5).rw(1, -6).rh(1, -6).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff2b2b2b).rwh(1, 1);
    mainlt.graphics().rx(0.5).ry(0, 4).rw(1, -6).h(45).anchor(0.5, 0).rect(0, 0, 1, 1, 0xff202020).rwh(1, 1);
    
    mainlt.graphics().rx(1, -1).ry(0, -18).rw(0, 16).rh(0, 16).anchor(1, 0).rect(0, 0, 1, 1, 0xbda80000).rwh(1, 1);
    mainlt.icon("close").id("exit").rx(1, -1).ry(0, -17).rw(0, 15).rh(0, 15).anchor(1, 0);
    
    let information = mainlt.column(5, 3);
    information.current.scroll().rx(0.5).ry(0, 34).rw(1, -6).h(40).anchor(0.5, 0.5);
    information.text(tl("ui.pipes.info", lang))
    .id("infoTxt").color(0xffffffff).textAnchor(0.5)
    
    
    
    let column = mainlt.column(3);
    column.current.id("column").rx(0.5).ry(0, 52).rw(1, -30).rh(300).anchor(0.5, 0)
    
    for (let i = 0; i < pipeCount; i++) {
        let randomZone = Math.floor(mappet.random(zone/2, 151 - zone/2))
        let randomProgress = getRandomOutsideZone(randomZone - zone / 2, randomZone + zone / 2, 0, 151);
        let pipelt = column.layout()
        pipelt.current.id("pipeLt"+ i).rxy(0.5, 0.5).rw(1, -10).rh(0, 40).anchor(0.5)
        
        pipelt.label(tl("ui.pipes.pipe", lang) +" "+ (i + 1) +" [4✖")
        .id("pipeLbl"+ i).rx(0, 30).ry(0, 2).rw(0, 50).rh(0, 15).anchor(0, 0).labelAnchor(0, 0)
        pipelt.graphics().rx(0).ry(1).rw(0, 26).rh(0, 26).anchor(0, 1).rect(0, 0, 1, 1, 0xff1b1b1b).rwh(1, 1);
        pipelt.icon("remove").id("rem"+ i).rx(0).ry(1).rw(0, 26).rh(0, 26).anchor(0, 1)
        pipelt.graphics().rx(1).ry(1).rw(0, 26).rh(0, 26).anchor(1, 1).rect(0, 0, 1, 1, 0xff1b1b1b).rwh(1, 1);
        pipelt.icon("add").id("add"+ i).rx(1).ry(1).rw(0, 26).rh(0, 26).anchor(1, 1)
        pipelt.graphics().rx(0, 28).ry(1).rw(1, -56).rh(0, 26).anchor(0, 1).rect(0, 0, 1, 1, 0xff1b1b1b).rwh(1, 1);
        pipelt.morph(mappet.createMorph("{Color:-11250604,Texture:\"b.a:trs/ui/ui_pressureBar.png\",Name:\"blockbuster.image\",ForcedSettings:0b}"))
        .id("progressPipe"+ i).rx(0, 28).ry(1).rw(1, -56).rh(0, 26).anchor(0, 1).enabled(false)
        .position(0, 0, 0).rotation(0, 0).distance(0.75).fov(10)
        pipelt.morph(mappet.createMorph("{Right:"+ (150 - randomProgress) +",Animation:{Interp:21,Animates:1b},Texture:\"b.a:trs/ui/ui_pressureBar.png\",Name:\"blockbuster.image\",ForcedSettings:0b}"))
        .id("progress"+ i).rx(0, 28).ry(1).rw(1, -56).rh(0, 26).anchor(0, 1).enabled(false)
        .position(0, 0, 0).rotation(0, 0).distance(0.75).fov(10)
        pipelt.morph(mappet.createMorph("{Color:1846439935,Left:"+ Math.floor(randomZone + zone/2)  +",Right:"+ Math.floor((150 - randomZone) + zone/2)  +",Texture:\"b.a:trs/ui/ui_pressureBar.png\",Name:\"blockbuster.image\",ForcedSettings:0b}"))
        .id("zone"+ i).rx(0, 28).ry(1).rw(1, -56).rh(0, 26).anchor(0, 1).enabled(false)
        .position(0, 0, 0).rotation(0, 0).distance(0.75).fov(10)
    }
    
    mainlt.graphics().rx(0.5).ry(1, -3).rw(1, -6).h(31).anchor(0.5, 1).rect(0, 0, 1, 1, 0xff202020).rwh(1, 1);
    
    mainlt.label("۞ "+ tl("ui.pipes.stability", lang) +": [4"+0+"[r%")
    .id("stabilityLbl").rx(0.05, 20).ry(1, -15).w(100).h(15).anchor(0, 0.5)
    
    mainlt.button("")
    .id("readyBtn").rx(0.95, -20).ry(1, -18).w(100).h(25).anchor(1, 0.5).background(0x658266)
    mainlt.morph(mappet.createMorph("{Label:\""+ tl("ui.pipes.ready", lang) +"\",Shadow:1b,Name:\"label\",ForcedSettings:0b}"))
    .id("readyMorph").rx(0.95, -20).ry(1, -18).w(100).h(25).anchor(1, 0.5).enabled(false)
    .position(0, -0.008, -0).rotation(0, 0).distance(0.6).fov(30);
    
    mainlt.morph(mappet.createMorph("{List:[{Random:0.0f,SetDuration:0b,Morph:{Left:-400,Top:-400,Color:301989887,Right:-400,Bottom:-400,Animation:{Animates:1b,Duration:0},Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Left:-400,Top:-400,Color:268435455,Right:-400,Bottom:-400,Animation:{Animates:1b,Duration:30},OffsetY:-40.0f,Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:30.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"))
    .rxy(0.5, 0.5).rw(1).rh(1).anchor(0.5, 0.5).position(-0.439, 0.027, 0.522).rotation(1, 40).distance(0.3).fov(50).enabled(false)
    mainlt.morph(mappet.createMorph("{Loop:1,List:[{Random:0.0f,SetDuration:0b,Morph:{Color:-9502865,Animation:{Interp:26,Animates:1b,Duration:0},Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:16777215,Animation:{Interp:26,Animates:1b,Duration:10},OffsetY:100.0f,Texture:\"b.a:trs/ui/computer_overlay.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:10.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"))
    .rxy(0.5, 0.5).rw(1).rh(1).anchor(0.5, 0.5).position(-0.439, 0.027, 0.522).rotation(1, 40).distance(3.6).fov(8).enabled(false)
    
    entityData.setString("inUI", "pipes");
    entityData.setInt("uiLoopSound", 40);
    s.openUI(ui);
    s.playSound("mp.sounds:trs.ui.comp_enter", intPos.x, intPos.y, intPos.z, 1, 1.4);
    s.playSound("mp.sounds:trs.ui.comp_buzz", intPos.x, intPos.y, intPos.z, 1, 1.0);
}

function handler(c) {
    let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));
    let gameData = JSON.parse(c.getServer().getStates().getString("gameData"));
    lang = gameSettings.language
    let s = c.getSubject();
    let entityData = s.getEntityData();
    let interactionPos = s.getEntityData().getList("interactionPos");
    let pos = s.getPosition()
    let uiContext = s.getUIContext();
    if (uiContext.getLast() == "exit") s.closeUI();
    if (uiContext.isClosed() ) {
        entityData.remove("inUI")
        s.stopSound("mp.sounds:trs.loops.loop_hum");
        if (!checkAllInZone(c)) {
            c.getWorld().playSound("mp.sounds:trs.ui.comp_buzz", pos.x, pos.y, pos.z, 1, 1.5);
            c.getWorld().playSound("mp.sounds:trs.ui.comp_enter", pos.x, pos.y, pos.z, 1, 1.2);
            
        } 
        stability = 0;
    }

    if (uiContext.getLast() == "readyBtn") {
        if (checkAllInZone(c)) {
            s.closeUI();
//            logger.info("Pipe Done in "+ pos.x +" "+ pos.y, + " "+ pos.z)
            gameData.taskPointsLeft -= 1;
            c.getServer().getStates().setString("gameData", JSON.stringify(gameData));
            c.getWorld().playSound("mp.sounds:trs.ui.comp_enter", pos.x, pos.y, pos.z, 1, 1.2);
            c.getWorld().playSound("mp.sounds:trs.ui.skillcheck_done", pos.x, pos.y, pos.z, 1, 1.5);
            c.getWorld().setBlock(mappet.createBlockState("trials:prespanel_done", c.getWorld().getBlock(interactionPos.getDouble(0), interactionPos.getDouble(1), interactionPos.getDouble(2)).getMeta()), interactionPos.getDouble(0), interactionPos.getDouble(1), interactionPos.getDouble(2));
            completedTasksCount(s)
            return
        } else {
            s.closeUI();
            c.getWorld().playSound("mp.sounds:trs.ui.serv_virus", pos.x, pos.y, pos.z, 0.3, 1.5);
        }
    }

    if (uiContext.getLast().startsWith("add") || uiContext.getLast().startsWith("rem")) {
        let btnIndex = parseInt(uiContext.getLast().substring(3));
        adjustPressure(c, btnIndex, uiContext.getLast().startsWith("add") ? -mainStep : mainStep, lang);
        maybeAffectOtherPipes(c, btnIndex, uiContext);
        checkAllInZone(c); 
        s.playSound("mp.sounds:trs.ui.comp_buzz", pos.x, pos.y, pos.z, 0.5, mappet.random(1.2, 1.5));
    }
}

function adjustPressure(c, index, delta) {
    let uiContext = c.getSubject().getUIContext();
    let morph = mappet.createCompound(uiContext.get("progress" + index).morph);

    let value = morph.getInt("Right");
    let newValue = Math.max(0, Math.min(150, value + delta));

    morph.setInt("Right", newValue);
    uiContext.get("progress" + index).morph(mappet.createMorph(morph));

    updateStatusLabel(c, index, newValue, value);
}

function maybeAffectOtherPipes(c, changedIndex, uiContext) {

    for (let i = 0; i < pipeCount; i++) {
        if (i === changedIndex) continue;

        if (Math.random() < chance) {
            let morph = mappet.createCompound(uiContext.get("progress" + i).morph);
            let value = morph.getInt("Right");

            let delta = Math.random() < 0.5 ? -otherStep : otherStep;
            let newValue = Math.max(0, Math.min(150, value + delta));

            morph.setInt("Right", newValue);
            uiContext.get("progress" + i).morph(mappet.createMorph(morph));

            updateStatusLabel(c, i, newValue, value);
        }
    }
}

function updateStatusLabel(c, index, value, oldValue) {
    let s = c.getSubject();
    let pos = s.getPosition()
    let uiContext = c.getSubject().getUIContext();
    let zoneMorph = mappet.createCompound(uiContext.get("zone" + index).morph);

    let zoneMax = zoneMorph.getInt("Left");
    let zoneMin = 150 - zoneMorph.getInt("Right");

    let oldInZone = 150 - oldValue >= zoneMin && 150 - oldValue <= zoneMax;
    let inZone = 150 - value >= zoneMin && 150 - value <= zoneMax;

    let label = inZone ? "[2✔" : "[4✖";
    uiContext.get("pipeLbl" + index).label(tl("ui.pipes.pipe", lang) +" " + (index + 1) + " " + label);
    if (inZone && !oldInZone) {
        s.playSound("mp.sounds:trs.ui.serv_info", pos.x, pos.y, pos.z, 0.2, 1.5);
        stability = stability + 100 / pipeCount
        uiContext.get("stabilityLbl").label("۞ "+ tl("ui.pipes.stability", lang) +": ["+ (stability <= 35 ? "4" : stability <= 70 ? "6" : "2") + Math.round(stability) +"[r%")
    } 
    if (!inZone && oldInZone) {
        s.playSound("mp.sounds:trs.ui.serv_info", pos.x, pos.y, pos.z, 0.2, 1.2);
        stability = stability - 100 / pipeCount
        uiContext.get("stabilityLbl").label("۞ "+ tl("ui.pipes.stability", lang) +": ["+ (stability <= 35 ? "4" : stability <= 99 ? "6" : "2") + Math.round(stability) +"[r%")
    }

    uiContext.sendToPlayer();
}

function checkAllInZone(c) {
    let allInZone = true;
    let uiContext = c.getSubject().getUIContext();
    

    for (let i = 0; i < pipeCount; i++) {
        let morph = mappet.createCompound(uiContext.get("progress" + i).morph);
        let value = morph.getInt("Right");

        let zoneMorph = mappet.createCompound(uiContext.get("zone" + i).morph);
        let zoneLeft = zoneMorph.getInt("Left");
        let zoneRight = zoneMorph.getInt("Right");
        
        let zoneMax = zoneLeft;
        let zoneMin = 150 - zoneRight;

        if (!(150 - value >= zoneMin && 150 - value <= zoneMax)) {
            allInZone = false;
            break;
        }
    }

    if (allInZone) {
        return true
    } else {
        return false
    }
}

function getRandomOutsideZone(min, max, minValue, maxValue) {
    let value;
    
    do {
        value = Math.floor(mappet.random(minValue, maxValue));
    } while (value >= min && value <= max);
    
    return value;
}
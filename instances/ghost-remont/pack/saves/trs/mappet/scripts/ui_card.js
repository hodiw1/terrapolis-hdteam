function main(c)
{
    const tl = translate;
    let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));
    let lang = gameSettings.language
    
    let player = c.getSubject();
    let itemId = player.getMainItem().getItem().getId();
    let cardData = {
        "trials:cardjimmy": {
            name: tl("ui.card.nameJimmy", lang),
            job: tl("ui.card.jobJimmy", lang), 
            level: tl("ui.card.levelJimmy", lang),
            mainColor: 0xffbec9c5,
            addColor: 0xff6f7890,
            photoColor: 0xff9d9b95,
            logoColor: -9471856,
            morph: "{Hitbox:{Eye:0.9f,Sneak:1.65f,Enabled:1b,Height:1.8f},Pose:{Pose:{right_knee:{},right_arm:{RZ:0.08726647f},left_leg:{},torso:{},left_hand:{},right_elbow:{},left_knee:{},left_elbow:{},head:{RY:0.08726647f},left_arm:{RZ:-0.08726647f},right_leg:{},right_hand:{},model:{}},Animated:0b},Transition:{Interp:11,Duration:0},Skin:\"c.s:trs_ghostMale/skins/trs_jimmyNormal.png\",Scale:0.95f,Name:\"chameleon.trs_male\",ForcedSettings:0b}"
        },
        "trials:cardmonique": {
            name: tl("ui.card.nameMonique", lang),
            job: tl("ui.card.jobMonique", lang),
            level: tl("ui.card.levelMonique", lang),
            mainColor: 0xffd1c6cf,
            addColor: 0xff91776f,
            photoColor: 0xffa6b1b4,
            logoColor: -7243921,
            morph: "{Hitbox:{Eye:0.9f,Sneak:1.65f,Enabled:1b,Height:1.8f},Pose:{Pose:{head:{RY:-0.034906585f,RZ:-0.017453292f},right_knee:{},right_arm:{RX:-0.08726647f,RZ:0.08726647f},left_leg:{},torso:{},left_arm:{RX:-0.08726647f,RZ:-0.08726647f},right_leg:{},model:{RY:0.05235988f},right_elbow:{},left_knee:{},left_elbow:{}},Animated:0b},Transition:{Duration:0},Skin:\"c.s:trs_ghostFemale/skins/trs_moniqueNormal.png\",Scale:0.95f,Name:\"chameleon.trs_female\",ForcedSettings:0b}"
        }
    };
    let data = cardData[itemId];
    
    
    let ui = mappet.createUI(c, "handler").background();
    let cardMain = ui.layout();
    cardMain.current.id("main").rxy(0.5, 0.5).wh(210, 140).anchor(0.5).visible(true);
    
    let cardMainGraphics = cardMain.graphics().rxy(0.5, 0.5).anchor(0.5).rwh(1, 1);
    cardMainGraphics.rect(0, 0, 1, 1, data.mainColor).rwh(1, 1);
    cardMainGraphics.rect(0, 0, 1, 1, data.addColor).rwh(1, 0.2);
    cardMainGraphics.rect(0, 0, 1, 1, data.photoColor).wh(80, 80).anchor(0.0, 0.5).rx(0.0, 10).ry(0.5, 10);
    
    cardMain.morph(mappet.createMorph("{Color:14081755,Label:\""+tl("ui.card.employeeCard", lang)+"\",AnchorX:0.5f,Shadow:1b,ShadowX:-0.0f,ShadowColor:6842472,Name:\"label\"}"))
    .rx(0.5, 0).ry(0, 15).wh(300, 10).anchor(0.5, 0.5).position(0, 0, 0).rotation(0, 0).distance(0.39).fov(30).enabled(false);
    
    cardMain.morph(mappet.createMorph("{Color:4868682,Label:\""+tl("ui.card.name", lang)+"\",AnchorX:0.0f,Name:\"label\"}"))
    .rx(0.5, -5).ry(0.5, -25).wh(300, 10).anchor(0.5, 0.5).position(0, 0, 0).rotation(0, 0).distance(0.4).fov(30).enabled(false);
    cardMain.morph(mappet.createMorph("{Color:0,Label:\""+data.name+"\",AnchorX:0.0f,Name:\"label\"}"))
    .rx(0.5, -5).ry(0.5, -13).wh(300, 10).anchor(0.5, 0.5).position(0, 0, 0).rotation(0, 0).distance(0.35).fov(30).enabled(false);
    
    cardMain.morph(mappet.createMorph("{Color:4868682,Label:\""+tl("ui.card.job", lang)+"\",AnchorX:0.0f,Name:\"label\"}"))
    .rx(0.5, -5).ry(0.5, 5).wh(300, 10).anchor(0.5, 0.5).position(0, 0, 0).rotation(0, 0).distance(0.4).fov(30).enabled(false);
    cardMain.morph(mappet.createMorph("{Color:0,Label:\""+data.job+"\",AnchorX:0.0f,Name:\"label\"}"))
    .rx(0.5, -5).ry(0.5, 17).wh(300, 10).anchor(0.5, 0.5).position(0, 0, 0).rotation(0, 0).distance(0.35).fov(30).enabled(false);
    
    cardMain.morph(mappet.createMorph("{Color:4868682,Label:\""+tl("ui.card.level", lang)+"\",AnchorX:0.0f,Name:\"label\"}"))
    .rx(0.5, -5).ry(0.5, 35).wh(300, 10).anchor(0.5, 0.5).position(0, 0, 0).rotation(0, 0).distance(0.4).fov(30).enabled(false);
    cardMain.morph(mappet.createMorph("{Color:0,Label:\""+data.level+"\",AnchorX:0.0f,Name:\"label\"}"))
    .rx(0.5, -5).ry(0.5, 47).wh(300, 10).anchor(0.5, 0.5).position(0, 0, 0).rotation(0, 0).distance(0.35).fov(30).enabled(false);
    
    cardMain.morph(mappet.createMorph("{Color:"+data.logoColor+",Texture:\"b.a:trs/ui/cardLogo.png\",Shaded:0b,Name:\"blockbuster.image\"}"))
    .rx(1, -20).ry(0, 50).wh(35, 35).anchor(0.5, 0.5).position(0, 0, 2).rotation(0, 0).distance(0.3).fov(30).enabled(false);
    
    cardMain.morph(mappet.createMorph(data.morph))
    .wh(80, 80).anchor(0.0, 0.5).rx(0.0, 10).ry(0.5, 10).position(0, 1.55, 0.8).rotation(0, 0).distance(0.5).fov(50).enabled(false);
    
    ui.label(""+tl("ui.clickExit", lang)+"...").color(0x505050).rx(0.5, 0).ry(0.5, 100).wh(100, 8).anchor(0.5).labelAnchor(0.5);
    ui.click().id("clickExit").rxy(0.5, 0.5).rwh(1, 1).anchor(0.5).enabled(true);
    
    player.openUI(ui);
}

function handler(c) {
    let player = c.getSubject();
    let pos = player.getPosition();
    let uiContext = player.getUIContext();
    
    if (uiContext.getLast() == "clickExit") {
        player.closeUI();
        player.playSound("minecraft:ui.button.click", pos.x, pos.y, pos.z, 0.5, 1.2);
        player.playSound("mp.sounds:trs.items.isotape_drop", pos.x, pos.y, pos.z, 1.0, 1.5);
    }
}
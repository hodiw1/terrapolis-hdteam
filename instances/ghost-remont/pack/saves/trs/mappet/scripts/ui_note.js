function main(c)
{
    const tl = translate;
    let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));
    let lang = gameSettings.language
    var player = c.getSubject();
    let pos = player.getPosition();
    let entityData = player.getEntityData();
    
    let ui = mappet.createUI(c, "handler").background().closable(false);
    let noteMain = ui.layout();
    noteMain.current.id("main").rxy(0.5, 0.5).wh(200, 150).anchor(0.5).visible(true);
    
    let noteMainGraphics = noteMain.graphics().rxy(0.5, 0.5).anchor(0.5).rwh(1, 1);
    noteMainGraphics.rect(0, 0, 1, 1, 0xffe7e4d8).rwh(1, 1);
    noteMainGraphics.rect(0, 0, 1, 1, 0xffe6ccc3).rwh(1, 0.15);
    
    let label = "ui.note.denaturat"
    if (pos.y > 24) {
        label = "ui.note.dev"
    }
    
    let title = noteMain.label(""+tl(label, lang)[0])
    .rx(0.5).ry(0, 7).labelAnchor(0.5, 0.0).color(0x303030, false)
    
    var scroll = noteMain.column(5, 10);
    scroll.getCurrent().scroll().rxy(0.5, 0.5).rw(1).rh(0.7).anchor(0.5);
    let text = scroll.text(""+tl(label, lang)[1]+"").color(0x000000, false);
    
    ui.label(""+tl("ui.clickExit", lang)+"...").color(0x505050).rx(0.5, 0).ry(0.5, 100).wh(100, 8).anchor(0.5).labelAnchor(0.5);
    ui.click().id("clickExit").rxy(0.5, 0.5).rwh(1, 1).anchor(0.5).enabled(true);
    
    player.openUI(ui);
    entityData.setString("inUI", "note")
    player.playSound("mp.sounds:trs.interact.note_inspect", pos.x, pos.y, pos.z, 1.0, mappet.random(1, 1.2));
}

function handler(c) {
    let player = c.getSubject();
    let pos = player.getPosition();
    let uiContext = player.getUIContext();
    let entityData = player.getEntityData();
    
    if (uiContext.getLast() == "clickExit") {
        entityData.remove("inUI")
        player.closeUI();
        player.playSound("minecraft:ui.button.click", pos.x, pos.y, pos.z, 0.5, 1.2);
        player.playSound("mp.sounds:trs.items.isotape_drop", pos.x, pos.y, pos.z, 1.0, 1.5);
    }
}
function main(c) {
    const tl = translate;
    let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));
    let lang = gameSettings.language

    let player = c.getPlayer();
    let entityData = player.getEntityData();
    let pos = player.getPosition();
    let npc = c.getServer().getEntity(player.getEntityData().getString("npcId"));
    let language = JSON.parse(c.getServer().getStates().getString("gameSettings")).language;
    let ui = mappet.createUI(c, "handler").background();
    let playerName = npc.getStates().getString("name");
    let items = JSON.parse(npc.getStates().getString("inventory"));

    ui.click().id("unClick").rxy(0.5, 0.5).wh(100, 100).anchor(0.5);
    ui.label(""+tl("ui.clickExit", lang)+"...").color(0x505050).rx(0.5, 0).ry(0.5, 100).wh(100, 8).anchor(0.5).labelAnchor(0.5);
    ui.click().id("clickExit").rxy(0.5, 0.5).rwh(1, 1).anchor(0.5);

    let lootMain = ui.layout();
    lootMain.current.id("main").rxy(0.5, 0.5).wh(100, 100).anchor(0.5).visible(true);
    lootMain.graphics().rxy(0.5, -0.2).w(150).h(20).anchor(0.5, 0).rect(0, 0, 1, 1, 0x90000000).rwh(1, 1);
    lootMain.graphics().rxy(0.5, 0).w(150).h(100).anchor(0.5, 0).rect(0, 0, 1, 1, 0x60000000).rwh(1, 1);
    lootMain.label(playerName).rxy(0.5, -0.1).wh(180, 10).anchor(0.5).labelAnchor(0.5);
    
    let lootItems = lootMain.stringList(lootString(items, language)).id("lootItems");
    lootItems.background(0x00000000).rxy(0.5, 0.5).wh(150, 100).anchor(0.5);

    if (!lootString(items, language).length) {
        lootMain.label(""+tl("ui.corpseEmpty", lang)+"...").rxy(0.5, 0.5).wh(100, 10).anchor(0.5).labelAnchor(0.5);
    }
    if (player.getPosition().distance(npc.getPosition()) <= 1.8) {
        player.openUI(ui);
        player.playSound("mp.sounds:trs.entity.player_crawl7", pos.x, pos.y, pos.z, 1, 1.5);
        c.getSubject().playSound("minecraft:ui.button.click", pos.x, pos.y, pos.z);
        entityData.setString("inUI", "corpse")
    }
}

function handler(c) {
    let s = c.getSubject();
    let entityData = s.getEntityData();
    let pos = s.getPosition();
    let uiContext = s.getUIContext();
    let data = uiContext.getData()
    let players = c.getServer().getAllPlayers();
    let npc = c.getServer().getEntity(s.getEntityData().getString("npcId"));
    let items = JSON.parse(npc.getStates().getString("inventory"));
    let language = JSON.parse(c.getServer().getStates().getString("gameSettings")).language;

    if (uiContext.isClosed()) {
        entityData.remove("inUI")
        return
    }

    if (uiContext.getLast() == "lootItems") {
        if (!items.length) return;
        let index = data.get("lootItems.index")
        let item = items[index];
        let itemCompound = mappet.createCompound("{id:\"" + item.id + "\",Count:" + item.count + "}");
        let fulledStacks = 0;

        for (let i = 0; i < 9; i++) {
            if (!s.getInventory().getStack(i).isEmpty()) {
                fulledStacks++;
            }
            if (item.id == s.getInventory().getStack(i).getItem().getId()) {
                if (item.count <= s.getInventory().getStack(i).getMaxCount() - s.getInventory().getStack(i).getCount()) {
                    fulledStacks--;
                }
            }
        }
        if (fulledStacks == 9) return;
        if (item.tag != null) {
            itemCompound.addCompound("tag");
            itemCompound.setCompound("tag", mappet.createCompound(item.tag));
        }
        s.giveItem(mappet.createItemNBT(itemCompound), false, true);
        c.getWorld().playSound("mp.sounds:hnt.items." + item.id.split(":")[1] + "_pickup", pos.x, pos.y, pos.z);
        items.splice(index, 1);
        npc.getStates().setString("inventory", JSON.stringify(items));
        if (!items.length) {
            s.closeUI()
        }
        for (var i in players) {
            let playerContext = players[i].getUIContext();
            if (playerContext) {
                playerContext.get("lootItems").values(lootString(items, language));
                playerContext.sendToPlayer();
            }
        }
    }

    if (uiContext.getLast() == "clickExit") {
        s.closeUI();
        c.getSubject().playSound("minecraft:ui.button.click", pos.x, pos.y, pos.z, 0.5, 1.2);
        c.getSubject().playSound("mp.sounds:trs.entity.player_crawl10", pos.x, pos.y, pos.z, 0.5, 1.5);
    }
}

function lootString(items, language) {
    let lootString = [];

    for (let i = 0; i < items.length; i++) {
        let item = items[i];
        let id = item.id.split(":")[1];

        if (translate("item." + id, language) != undefined) {
            lootString.push(translate("item." + id, language));
        } else {
            lootString.push(item.id);
        }
    }

    return lootString;
}
function main(c) {
    let player = c.getPlayer();
    let entityData = player.getEntityData();
    let progress = entityData.getFloat("progress");
    let states = player.getStates();
    let lastRayObject = states.getString("lastRayObject") || "";
    let rayTrace = player.rayTrace(2);
    let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));
    try {
        if (rayTrace.isMissed() && lastRayObject !== "") {
          reset()  
            return;    
        }
    } catch(e) {
        reset()
        return;
    }
    function reset() {
        states.setString("lastRayObject", "");
        player.changeHUDMorph("tooltip", 0, mappet.createMorph("{Texture:\"b.a:empty/skins/texture.png\",Name:\"blockbuster.image\"}"));
        player.changeHUDMorph("tooltip", 1, mappet.createMorph("{Texture:\"b.a:empty/skins/texture.png\",Name:\"blockbuster.image\"}"));
    }
    
    if (progress != -1 || entityData.has("skillcheck") || entityData.has("denaturat") || entityData.has("inUI") || entityData.getBoolean("lay")) {
        player.changeHUDMorph("tooltip", 0, mappet.createMorph("{Texture:\"b.a:empty/skins/texture.png\",Name:\"blockbuster.image\"}"));
        let name = rayTrace.isBlock() ? name = c.getWorld().getBlock(rayTrace.getBlock()).getBlockId() : rayTrace.isEntity() ? name = rayTrace.getEntity().getName() : null;
        states.setString("lastRayObject", "");
        return
    }
    if (rayTrace.isBlock()) {
        let currentBlockId = c.getWorld().getBlock(rayTrace.getBlock()).getBlockId();
        if (currentBlockId !== lastRayObject) {
            if (contains(useableBlocks, currentBlockId.split(":")[1])) {
                states.setString("lastRayObject", currentBlockId);
                player.changeHUDMorph("tooltip", 0, mappet.createMorph("{Background:-2046820352,Label:\"" + translate("block." + currentBlockId.split(":")[1], gameSettings.language) + "\",Name:\"label\",ForcedSettings:0b}"));
            } else {
                states.setString("lastRayObject", "");
                player.changeHUDMorph("tooltip", 0, mappet.createMorph("{Texture:\"b.a:empty/skins/texture.png\",Name:\"blockbuster.image\"}"));
            }
        }
    } else if (rayTrace.isEntity()){
        let name = rayTrace.getEntity().getName();

        if (name != lastRayObject) {
            states.setString("lastRayObject", name);

            if (rayTrace.getEntity().isNPC() && rayTrace.getEntity().getNpcId() == "item") {
                let id = rayTrace.getEntity().getEntityData().getString("id");

                player.changeHUDMorph("tooltip", 0, mappet.createMorph("{Background:-2046820352,Label:\"" + translate("item." + id.split(":")[1], gameSettings.language) + "\",Name:\"label\",ForcedSettings:0b}"));
            } else {
                player.changeHUDMorph("tooltip", 0, mappet.createMorph("{Texture:\"b.a:empty/skins/texture.png\",Name:\"blockbuster.image\"}"));
            }
        }
    }  
}
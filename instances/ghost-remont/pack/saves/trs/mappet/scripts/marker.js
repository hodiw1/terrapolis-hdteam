function init(c) {
    var marker = c.getSubject();
    var pos = marker.getPosition();
    
    marker.setAIEnabled(false);
    marker.applyPotion(mappet.getPotion("glowing"), 999999, 1, false);
}

function tick(c) {
    let npc = c.getNPC();
    let pos = npc.getPosition();

    c.getWorld().getEntities(pos.x, pos.y, pos.z, 5).forEach(function(entity) {
        if (!entity.isSame(npc)) {
            if (entity.isNPC() && entity.getPathDistance() > 0) {
                npc.remove();
            }
        }
    });
}
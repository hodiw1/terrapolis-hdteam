function overriteDuplicateNames(itemName) {
    var itemReplacements = {
        "crowbar_cor": "crowbar",
        "wrench_cor": "wrench",
        "keyred": "key",
        "keygreen": "key",
        "keyblue": "key",
        "keyorange": "key",
        "stepladderitem": "stepladder",
        "gbattery0": "gbattery",
        "gbattery1": "gbattery",
        "cardjimmy": "isotape",
        "cardmonique": "isotape"
    };
    return itemReplacements[itemName] || itemName;
}

function main(c) {
    let player = c.getPlayer();
    let look = player.getLook();
    let pos = player.getPosition();
    let item = c.getValue("entityItem").getItem();

    if (item.getItem().getId() == "blockbuster:gun") {
        dropPlayer(player);
    } else {
        let droppedItem = spawnItem(item.getItem().getId(), mappet.vector(pos.x, pos.y + 1, pos.z), c.getWorld(), item.getData(), item.getCount());
        let entityData = player.getEntityData();

        if (entityData.has("skillcheck")) entityData.setFloat("skillcheckFail", 1)
        droppedItem.setMotion(look.x * 0.25, look.y * 0.5, look.z * 0.25);
        droppedItem.setRotations(player.getPitch(), player.getYawHead(), player.getYawHead());
        droppedItem.getEntityData().setBoolean("playerDroppedFlag", true)
        playSoundToPlayers(c, "mp.sounds:trs.items.item_throw", pos, "block", 0.25, mappet.random(1.0, 1.2))
    }
    c.cancel();
    player.swingArm();
}

function interact(c) {
    let npc = c.getNPC();
    let player = c.getPlayer();
    let pos = player.getPosition();
    let itemName = npc.getEntityData().getString("id").split(":")[1];

    if (npc.getEntityData().has("intId") || !canPickup(player, npc.getEntityData()) || pos.distance(npc.getPosition()) > 2 || (c.getServer().getStates().has("!startLiftWait") && itemName == "gbattery1")) {
        return;
    }

    if (contains(heavyItems, itemName)) {
        if (player.getMainItem().getItem().getId() == "minecraft:air") {
            if (player.getEntityData().getBoolean("lay")) {
                let normalize = player.getPosition().subtract(npc.getPosition()).normalize().multiply(0.25);

                npc.setMotion(normalize.x, normalize.y, normalize.z);
                playSoundToPlayers(c, "mp.sounds:trs.items." + overriteDuplicateNames(itemName) + "_pickup", pos, "block", 0.25, mappet.random(0.6, 1));
                return;
            } else {
                player.setMainItem(mappet.createItemNBT(npc.getEntityData().stringify()));
            }
        } else {
            return;
        }
    } else {
        player.giveItem(mappet.createItemNBT(npc.getEntityData().stringify()), false, true);
    }

    //Duct tape for key pair
    if (npc.getEntityData().getBoolean("Pair")) {
        c.getServer().getEntities("@e[mpid=item]").forEach(function(entity) {
            if (entity.getEntityData().getBoolean("Pair") && !entity.isSame(npc) && entity.getEntityData().getString("id").split(":")[1] == itemName) {
                entity.remove();
            }
        });
    }

    playSoundToPlayers(c, "mp.sounds:trs.items." + itemName + "_pickup", pos, "block", 0.5, mappet.random(0.95, 1.1))
    player.swingArm();
    npc.getEntityData().setString("intId", mappet.createUniqueId().substring(0, 8))
    npc.remove();

}

function equipmentChange(c) {
    let player = c.getPlayer();
    let entityData = player.getEntityData();
    let mainItem = player.getMainItem();
    let baseMorph = mappet.createCompound(JSON.parse(player.getStates().getString("skin")).morph);
    let pos = player.getPosition();
    let hotbarStack = player.getInventory().getStack(player.getEntityData().getInt("hotbarIndex"));
    let morphes = [
        "{}",
        "{right_knee:{},right_arm:{RX:0.08726647f,RY:0.08726647f,RZ:0.19198622f},left_leg:{},torso:{},left_hand:{},right_elbow:{RX:0.17453294f,F:0b},left_knee:{},left_elbow:{},head:{},left_arm:{},right_leg:{},right_hand:{},model:{}}#{R:[0.0f,180.00002f,-90.00001f],T:[0.43875f,-0.28125f,-0.15625f],Limb:\"right_elbow\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"\",Count:1b,tag:{},Damage:0s}}}",
        "{right_knee:{},right_arm:{RX:0.26179937f,RZ:0.08726647f},left_leg:{},torso:{},left_hand:{},right_elbow:{RX:0.17453294f,F:0b},left_knee:{},left_elbow:{},head:{},left_arm:{},right_leg:{},right_hand:{},model:{}}#{R:[0.0f,180.00002f,-90.00001f],T:[0.43875f,-0.3f,-0.09375f],Limb:\"right_elbow\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"\",Count:1b,tag:{},Damage:0s}}}",
        "{right_knee:{},right_arm:{RX:0.31415924f,RY:-0.034906585f,RZ:0.10471976f,Y:-0.65625f},left_leg:{},torso:{},left_hand:{},right_elbow:{RX:0.15707964f,F:0b},left_knee:{},left_elbow:{},head:{},left_arm:{},right_leg:{},right_hand:{},model:{}}#{R:[-10.0f,180.00002f,0.0f],T:[-0.0925f,0.075f,-0.15625f],Limb:\"right_elbow\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"\",Count:1b,tag:{},Damage:0s}}}",
        "{right_knee:{},right_arm:{RX:0.68067837f,F:0b,RY:0.17453294f,RZ:0.10471976f,Y:-0.6f},left_leg:{},torso:{},left_hand:{},right_elbow:{RX:0.15707964f,F:0b},left_knee:{},left_elbow:{RX:0.15707964f,F:0b},head:{},left_arm:{RX:0.6632251f,F:0b,RY:-0.17453294f,Y:-0.6f},right_leg:{},right_hand:{},model:{}}#{R:[-10.0f,180.00002f,7.0f],T:[-0.32f,0.1375f,-0.09375f],Limb:\"right_elbow\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"\",Count:1b,tag:{},Damage:0s}}}",
        "{right_knee:{},right_arm:{RX:0.7853982f,F:0b,RZ:0.08726647f,Y:-0.625f},left_leg:{},torso:{},left_hand:{},right_elbow:{RX:0.15707964f,F:0b},left_knee:{},left_elbow:{RX:0.15707964f,F:0b},head:{},left_arm:{RX:0.7853982f,F:0b,RZ:-0.08726647f,Y:-0.625f},right_leg:{},right_hand:{},model:{}}#{R:[-30.0f,180.00002f,-5.0f],S:[0.85f,0.85f,0.85f],T:[-0.32f,-0.175f,0.03125f],Limb:\"right_elbow\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"\",Count:1b,tag:{},Damage:0s}}}",
        "{right_knee:{},right_arm:{RX:1.2217305f,F:0b,RY:-1.6755161f,X:-0.84375f,RZ:0.36651912f,Z:-0.8125f},left_leg:{},torso:{RX:-0.34906587f,RZ:0.17453294f,Y:-0.375f},left_hand:{},right_elbow:{RX:1.0471976f,F:0b},left_knee:{},left_elbow:{RX:0.715585f,F:0b},head:{RX:0.45378557f,RY:-0.1919862f,RZ:0.36651915f},left_arm:{RX:1.1170107f,F:0b,RY:-0.90757126f,X:-0.90625f,RZ:0.36651912f},right_leg:{},right_hand:{},model:{}}#{R:[87.000046f,-47.00004f,89.99998f],T:[0.375f,1.5f,-0.5625f],Limb:\"torso\",Morph:{Pose:{Pose:{right_knee:{RX:-0.43633232f},right_arm:{RX:2.443461f,RY:-0.7330383f,X:-0.90625f,Y:1.28125f,Z:-0.09375f},left_leg:{RX:1.8151425f,RY:0.08726647f,Y:0.3f,Z:1.45f},torso:{},left_hand:{},right_elbow:{},left_knee:{RX:-0.2617994f},left_elbow:{},head:{RZ:-0.1570796f,Y:-0.34375f,Z:-0.78125f},left_arm:{RX:2.076942f},right_leg:{RX:1.8325958f,RY:-0.08726647f,RZ:0.19198622f,Y:0.75f,Z:1.45f},right_hand:{},model:{RY:-1.3962635f}}}}}",
        "{right_knee:{},right_arm:{RX:0.41887903f,RY:-0.10471976f,RZ:0.19198622f},left_leg:{},torso:{},left_hand:{},right_elbow:{RX:0.17453294f,F:0b},left_knee:{},left_elbow:{},head:{},left_arm:{},right_leg:{},right_hand:{},model:{}}#{R:[0.0f,180.00002f,-135.0f],S:[0.6f,0.6f,0.6f],T:[0.06375f,-0.4375f,-0.28125f],Limb:\"right_elbow\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"\",Count:1b,tag:{},Damage:0s}}}",
        "{right_knee:{},right_arm:{RX:0.31415924f,RY:-0.034906585f,RZ:0.10471976f,Y:-0.65625f},left_leg:{},torso:{},left_hand:{},right_elbow:{RX:0.15707964f,F:0b},left_knee:{},left_elbow:{},head:{},left_arm:{},right_leg:{},right_hand:{},model:{}}#{R:[-10.0f,180.00002f,0.0f],T:[-0.0925f,0.16875f,-0.25f],Limb:\"right_elbow\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"\",Count:1b,tag:{},Damage:0s}}}",
        "{right_knee:{},right_arm:{RX:0.31415924f,RY:-0.034906585f,RZ:0.10471976f,Y:-0.65625f},left_leg:{},torso:{},left_hand:{},right_elbow:{RX:0.15707964f,F:0b},left_knee:{},left_elbow:{},head:{},left_arm:{},right_leg:{},right_hand:{},model:{}}#{R:[0.0f,0.0f,-90.0f],S:[0.9f,0.9f,0.9f],T:[0.31375f,-0.3625f,-0.25f],Limb:\"right_elbow\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"\",Count:1b,tag:{},Damage:0s}}}",
        "{right_knee:{},right_arm:{RX:0.43633226f,F:0b,RY:-0.034906585f,RZ:0.15707964f,Y:-0.65625f},left_leg:{},torso:{},left_hand:{},right_elbow:{RX:0.15707964f,F:0b},left_knee:{},left_elbow:{},head:{},left_arm:{},right_leg:{},right_hand:{},model:{}}#{R:[0.0f,0.0f,-110.0f],S:[0.9f,0.9f,0.9f],T:[0.2825f,-0.45625f,-0.125f],Limb:\"right_elbow\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"\",Count:1b,tag:{},Damage:0s}}}",
        "{right_knee:{},right_arm:{RX:0.7853982f,F:0b,RY:-0.08726647f,RZ:0.5235988f,Y:-0.5f,Z:-0.5f},left_leg:{},torso:{RX:0.17453294f},left_hand:{},right_elbow:{RX:0.43633232f,F:0b},left_knee:{},left_elbow:{RX:0.43633232f,F:0b},head:{RX:-0.17453294f},left_arm:{RX:0.87266463f,F:0b,RY:0.08726647f,RZ:-0.5235988f,Y:-0.5f,Z:-0.5f},right_leg:{},right_hand:{},model:{}}#{R:[-30.0f,0.0f,0.0f],S:[0.85f,0.85f,0.85f],T:[0.02375f,0.791332f,-0.72586507f],Limb:\"torso\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"\",Count:1b,tag:{},Damage:0s}}}",
        "{right_knee:{},right_arm:{RX:0.31415924f,RY:-0.034906585f,RZ:0.10471976f,Y:-0.65625f},left_leg:{},torso:{},left_hand:{},right_elbow:{RX:0.15707964f,F:0b},left_knee:{},left_elbow:{},head:{},left_arm:{},right_leg:{},right_hand:{},model:{}}#{R:[0.0f,-90.00005f,-90.0f],T:[0.42f,-0.39375f,-0.25f],Limb:\"right_elbow\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"\",Count:1b,tag:{},Damage:0s}}}",
        "{right_knee:{},right_arm:{RX:0.31415924f,RY:-0.034906585f,RZ:0.10471976f,Y:-0.65625f},left_leg:{},torso:{},left_hand:{},right_elbow:{RX:0.15707964f,F:0b},left_knee:{},left_elbow:{},head:{},left_arm:{},right_leg:{},right_hand:{},model:{}}#{R:[0.0f,90.0f,90.0f],S:[0.3f,0.3f,0.3f],T:[-0.18f,-0.35f,-0.34f],Limb:\"right_elbow\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"\",Count:1b,tag:{},Damage:0s}}}"
    ];
    let items = [
        ["minecraft:air"],
        ["trials:crowbar", "trials:crowbar_cor"],
        ["trials:wrench", "trials:wrench_cor"],
        ["trials:fuse"],
        ["trials:valve"],
        ["trials:stepladderitem"],
        ["blockbuster:gun"],
        ["trials:denaturat"],
        ["trials:lampitem"],
        ["trials:isotape"],
        ["trials:gbattery0", "trials:gbattery1"],
        ["trials:hatchitem"],
        ["trials:keyblue", "trials:keygreen", "trials:keyorange", "trials:keyred"],
        ["trials:cardjimmy", "trials:cardmonique"]
    ];

    if (player.getMorph() != null && mappet.toNBT(player.getMorph()).getString("Name").startsWith("chameleon.trs_") && player.getEntityData().getInt("stunTick") == -1 && !player.getEntityData().getBoolean("lay")) {
        items.forEach(function(array, index) {
            if (contains(array, mainItem.getItem().getId())) {
                let list;
                let itemIndex = 0
                if (baseMorph.has("BodyParts")) {
                    list = baseMorph.getList("BodyParts")
                    itemIndex = baseMorph.get("BodyParts").size()
                    list.addCompound(mappet.createCompound(morphes[index].split("#")[1]))

                } else {
                    list = mappet.createList("[" + morphes[index].split("#")[1] + "]");
                }

                if (array[0] == "blockbuster:gun") {
                    let deadMorph = mappet.createCompound(JSON.parse(c.getServer().getEntity(player.getEntityData().getString("Shouldering")).getStates().getString("basedPlayerMorph")));
                    list.getCompound(itemIndex).setCompound("Morph", deadMorph)
                    list.getCompound(itemIndex).getCompound("Morph").addCompound("Pose")
                    list.getCompound(itemIndex).getCompound("Morph").getCompound("Pose").setCompound("Pose", mappet.createCompound('{right_knee:{RX:-0.43633232d},right_arm:{RX:2.443461d,RY:-0.7330383d,X:-0.90625d,Y:1.28125d,Z:-0.09375d},left_leg:{RX:1.8151425d,RY:0.08726647d,Y:0.3d,Z:1.45d},torso:{},left_hand:{},right_elbow:{},left_knee:{RX:-0.2617994d},left_elbow:{},head:{RZ:-0.1570796d,Y:-0.34375d,Z:-0.78125d},left_arm:{RX:2.076942d},right_leg:{RX:1.8325958d,RY:-0.08726647d,RZ:0.19198622d,Y:0.75d,Z:1.45d},right_hand:{},model:{RY:-1.3962635d}}'))
                } else {
                    list.getCompound(itemIndex).getCompound("Morph").getCompound("Stack").setString("id", mainItem.getItem().getId());
                }

                baseMorph.addCompound("Pose");
                baseMorph.getCompound("Pose").setCompound("Pose", mappet.createCompound(morphes[index].split("#")[0]));
                baseMorph.setList("BodyParts", list);
                player.setMorph(mappet.createMorph(baseMorph));
                playSoundToPlayers(c, "mp.sounds:trs.items.item_throw", pos, "block", 0.25, mappet.random(1.5, 1.8))

                if (mainItem.getItem().getId() == "blockbuster:gun") {
                    player.getMinecraftHUD("HOTBAR").setRender(false);
                } else {
                    player.getMinecraftHUD("HOTBAR").setRender(true);
                }
            }
        });
    }

    if (!player.getOffItem().isEmpty()) {
        let offItem = player.getOffItem();

        if (offItem.getItem().getId() == "blockbuster:gun") {
            dropPlayer(player);
        } else {
            let item = spawnItem(offItem.getItem().getId(), pos.add(mappet.vector(0, 1, 0)), c.getWorld(), offItem.getData(), offItem.getCount());

            item.setRotations(player.getPitch(), player.getYaw(), player.getYawHead());
            item.getEntityData().setBoolean("playerDroppedFlag", true)
        }
        offItem.setCount(0);
    }

    if (contains(heavyItems, hotbarStack.getItem().getId().split(":")[1]) && player.getEntityData().getInt("hotbarIndex") != c.getValue("slot")) {
        for (let i = 0; i < player.getInventory().size(); i++) {
            let inventoryStack = player.getInventory().getStack(i);

            if (contains(heavyItems, inventoryStack.getItem().getId().split(":")[1])) {
                if (inventoryStack.getItem().getId().split(":")[1] == "gun") {
                    dropPlayer(player)
                } else {
                    let item = spawnItem(inventoryStack.getItem().getId(), pos.add(mappet.vector(0, 1, 0)), c.getWorld(), inventoryStack.getData(), inventoryStack.getCount());

                    item.setRotations(player.getPitch(), player.getYaw(), player.getYawHead());
                    item.getEntityData().setBoolean("playerDroppedFlag", true)
                    playSoundToPlayers(c, "mp.sounds:trs.items.item_throw", pos, "block", 0.25, 1.2)
                }
                inventoryStack.setCount(0);
                player.swingArm();
            }
        }
    }
    player.getEntityData().setInt("hotbarIndex", c.getValue("slot"));
    playSoundToPlayers(c, "minecraft:ui.button.click", pos, "player", 0.1, 2)
}


function landing(c) {
    if (c.getNPC() == null || (c.getNPC().getNpcId() != "item" && c.getNPC().getNpcId() != "corpse")) return;

    let item = c.getNPC();
    let pos = item.getPosition();
    let itemName = item.getEntityData().getString("id").split(":")[1];
    let distance = c.getValue("distance");

    playSoundToPlayers(c, "minecraft:block.stone.hit", pos, "block", 0.3, mappet.random(0.95, 1.1))

    if (distance < 0.5) return;
    playSoundToPlayers(c, "minecraft:block.stone.hit", pos, "block", 1, mappet.random(0.95, 1.1))
    itemName = overriteDuplicateNames(itemName);
    playSoundToPlayers(c, "mp.sounds:trs.items." + itemName + "_drop", pos, "block", 0.5, mappet.random(0.95, 1.1))
    c.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_dust\",Name:\"snowstorm\",ForcedSettings:0b}"), 1, pos.x, pos.y, pos.z);
    if (item.getEntityData().has("playerDroppedFlag")) playerMakeNoise(c, pos, 12, "");

    if (c.getNPC().getNpcId() == "corpse") {
        playSoundToPlayers(c, "mp.sounds:trs.entity.player_bodyfall", pos, "player", 0.5, mappet.random(1.2, 1.4))
        playerMakeNoise(c, pos, 12, "");
    }
}
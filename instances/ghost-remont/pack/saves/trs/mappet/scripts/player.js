const AxisAlignedBB = Java.type("net.minecraft.util.math.AxisAlignedBB");

function tick(c) {
    let player = c.getPlayer();
    let pos = player.getPosition();
    let look = player.getLook()
    let flooredPos = floor(pos);
    let entityData = player.getEntityData();
    let box = mappet.box(0, 0, 0, 1, 1, 1).offset(pos.x, pos.y, pos.z);
    let gameData = readStateSilently(c.getServer(), "gameData");

    if (entityData.has("denaturat")) {
        if (player.getMainItem().getItem().getId() == "trials:denaturat") {
            if (entityData.getInt("denaturat") < 60) {
                if (entityData.getInt("denaturat") % 12 == 0) {
                    playSoundToPlayers(c, "mp.sounds:trs.entity.player_drink" + Math.round(mappet.random(1, 5)), pos, "player", 1, mappet.random(0.9, 1.1))
                    player.rotateTo("bounce_out", 5, player.getPitch() + -5, player.getYaw(), player.getYawHead());
                }
                entityData.setInt("denaturat", entityData.getInt("denaturat") + 1);
                player.changeHUDMorph("bottle", 1, mappet.createMorph("{Top:" + Math.ceil(entityData.getInt("denaturat") / 2) + ",Animation:{Interp:21,Animates:1b,Duration:2},Texture:\"b.a:trs/ui/ui_bottle.png\",Name:\"blockbuster.image\",ForcedSettings:0b}"));
            }
        } else {
            entityData.remove("denaturat");
            player.getArmRender(0).reset();
            stun(c.getPlayer(), 200, "denaturat");
            player.executeScript("items.js", "equipmentChange");
            player.closeHUD("bottle");
        }
    }

    if (!player.getStates().has("gm")) player.getStates().setNumber("gm", player.getGameMode())

    if (player.getGameMode() == 3 && player.getStates().getNumber("gm") != 3) {
        player.getStates().setNumber("gm", player.getGameMode());
        let playerMorph = mappet.toNBT(player.getMorph());
        playerMorph.setCompound("Hitbox", mappet.createCompound("{Eye:1f,Sneak:1.8f,Enabled:1b,Height:1.8f,Width:0.0f}"))
        player.setMorph(mappet.createMorph(playerMorph))
    } else if (player.getGameMode() != 3 && player.getStates().getNumber("gm") == 3) {
        player.getStates().setNumber("gm", player.getGameMode());
        let playerMorph = mappet.toNBT(player.getMorph());
        playerMorph.setCompound("Hitbox", mappet.createCompound("{Eye:0.9f,Sneak:1.65f,Enabled:1b,Height:1.8f}"))
        player.setMorph(mappet.createMorph(playerMorph))
    }

    if (player.getGameMode() == 3)
        return;

    if (player.isSprinting()) {
        if (entityData.getInt("playerSteps") > 20) {
            entityData.setInt("playerSteps", 0);
            playerMakeNoise(c, pos, 12, "");
        } else {
            entityData.setInt("playerSteps", entityData.getInt("playerSteps") + 1);
        }
    }
    if (!player.getStates().has("lastPose")) {
        let lastPose = [pos.x, pos.z]
        player.getStates().setString("lastPose", JSON.stringify(lastPose))
    }
    if (!entityData.getBoolean("lay")) {
        let lastPose = JSON.parse(player.getStates().getString("lastPose"))
        let moveVector = mappet.vector(pos.x - lastPose[0], 0, pos.z - lastPose[1]).normalize()
        let lookVector = mappet.vector(look.x, 0, look.z)
        let morph = mappet.toNBT(player.getMorph())

        if (moveVector.length() > 0.01) {
            let dotProduct = moveVector.dotProduct(lookVector)
            player.getStates().setString("lastPose", JSON.stringify([pos.x, pos.z]))
            if (dotProduct < -0.2 && player.getMorph() != null && mappet.toNBT(player.getMorph()).getString("Name").startsWith("chameleon.trs_")) {
                if (!morph.has("Actions")) {
                    morph.addCompound("Actions")
                }
                if (!morph.get("Actions").has("running")) {
                    morph.get("Actions").addCompound("running")
                    morph.get("Actions").setCompound("running", mappet.createCompound("{Speed:-1f,Name:\"running\"}"))
                    morph.get("Actions").addCompound("crouching")
                    morph.get("Actions").setCompound("crouching", mappet.createCompound("{Speed:-1f,Name:\"crouching\"}"))
                    player.setMorph(mappet.createMorph(morph))
                }
            } else if (player.getMorph() != null && morph.has("Actions") && morph.get("Actions").get("running").getFloat("Speed") < 0) {
                morph.remove("Actions")
                player.setMorph(mappet.createMorph(morph))
            }

        }
    }



    let validUI = ["computer", "pipes", "server1", "server2", "gameStart"];
    let uiType = entityData.getString("inUI");
    if (validUI.indexOf(uiType) !== -1) {
        var current = entityData.getInt("uiLoopSound");
        entityData.setInt("uiLoopSound", current > 40 ? 0 : current + 1);
        if (current > 40) player.playSound("mp.sounds:trs.loops.loop_hum", "jukebox", pos.x, pos.y, pos.z, 0.5, 1);
    }


    if (c.getWorld().getBlock(flooredPos).getBlockId() == "trials:pwire_cor" && entityData.getInt("stunTick") <= 0) {
        let look = player.getLook();

        stun(player, 40, "electric");
        player.setMotion(look.x * -0.5, 0.2, look.z * -0.5);
        c.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_shock\",Vars:{variable.count:\"100\"},Name:\"snowstorm\",ForcedSettings:0b}"), 1, floor(pos).x + 0.5, floor(pos).y, floor(pos).z + 0.5);
        c.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_electric\",Name:\"snowstorm\",ForcedSettings:0b}"), 3, pos.x, pos.y + 1, pos.z);
        playSoundToPlayers(c, "mp.sounds:trs.interact.electric_hit", pos, "player", 1, mappet.random(0.95, 1.1))
        playerMakeNoise(c, pos, 12, "");
    }

    if (c.getWorld().getBlock(flooredPos).getBlockId() == "trials:puddle" && entityData.getInt("stunTick") <= 0) {
        let tileData = c.getWorld().getTileEntity(flooredPos.x, flooredPos.y, flooredPos.z).getTileData();

        if (tileData.getBoolean("HasParticle")) {
            stun(player, 40, "electric");
            c.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_electric\",Name:\"snowstorm\",ForcedSettings:0b}"), 3, pos.x, pos.y + 1, pos.z);
            playSoundToPlayers(c, "mp.sounds:trs.interact.electric_hit", mappet.vector(pos.x, pos.y + 1, pos.z), "player", 1.0, mappet.random(0.95, 1.1))
            tileData.setBoolean("IsPenising", true);
            tileData.remove("HasParticle");
            playerMakeNoise(c, pos, 8, "");
        }
    }

    if (entityData.getBoolean("lay")) {
        let radians = mappet.getMath().toRadians(player.getYaw());
        let dxz = mappet.vector(-Math.sin(radians), 0, Math.cos(radians));
        let block = floor(pos.subtract(dxz));

        if (player.isWalking()) {
            if (entityData.getInt("crawlSteps") > 7) {
                playSoundToPlayers(c, "mp.sounds:trs.entity.player_crawl" + Math.round(mappet.random(1, 11)), pos, "player", 0.2, mappet.random(0.95, 1.1))
                playerMakeNoise(c, pos, 3, "");
                entityData.setInt("crawlSteps", 0);
            } else {
                entityData.setInt("crawlSteps", entityData.getInt("crawlSteps") + 1);
            }
        }

        if (c.getWorld().getBlock(block).hasCollision(c.getWorld(), block.x, block.y, block.z) && player.isOnGround()) {
            let normalize = dxz.normalize();

            player.setMotion(normalize.x * 0.1, 0, normalize.z * 0.1);
        }
    }

    if (player.getGameMode() != 1 && !player.isOnGround() && c.getWorld().getBlock(floor(pos)).getBlockId() == "trials:hatchopen" && !entityData.getBoolean("fallSound")) { //fall into the hatch
        entityData.setBoolean("fallSound", true);
        player.playSound("mp.sounds:trs.entity.player_hatchfall", "player", pos.x, pos.y, pos.z, 10.0, 1.0);
        player.rotateTo("bounce_out", 10, player.getPitch() + -120, player.getYaw(), player.getYawHead());
        player.playAnimation("hatchFall");
        c.scheduleScript(20, function(context) {
            entityData.remove("fallSound");
        });
    }

    if (entityData.getInt("layCooldown") > 0) {
        let morph = mappet.createCompound(JSON.parse(player.getStates().getString("skin")).morph);

        entityData.setInt("layCooldown", entityData.getInt("layCooldown") - 1);
        if (entityData.getInt("layCooldown") == 0) {
            if (entityData.getBoolean("lay")) {
                morph.setCompound("Actions", mappet.createCompound("{running:\"lying_running\",crouching:\"lying_running\",idle:\"lying_idle\",crouching_idle:\"lying_idle\"}"));
                morph.setCompound("Pose", mappet.createCompound("{Pose:{right_knee:{},right_arm:{},left_leg:{},torso:{},left_hand:{},right_elbow:{},left_knee:{},left_elbow:{},head:{},left_arm:{},right_leg:{},right_hand:{},model:{Z:10.0f}}}"));
                morph.setCompound("Hitbox", mappet.createCompound("{Eye:0.9f,Sneak:0.5f,Enabled:1b,Height:0.5f}"));
                morph.setCompound("Settings", mappet.createCompound("{Speed:0.05f}"));
                player.setMorph(mappet.createMorph(morph));
                player.rotateTo("bounce_out", 5, player.getPitch() + -8, player.getYaw(), player.getYawHead());
            } else {
                let hitbox = [0.6, 1.8];

                hitbox = new AxisAlignedBB(pos.x - hitbox[0] / 2, pos.y, pos.z - hitbox[0] / 2, pos.x + hitbox[0] / 2, pos.y + hitbox[1], pos.z + hitbox[0] / 2);

                if (player.getWorld().getMinecraftWorld().func_184144_a(player.getMinecraftPlayer(), hitbox).length) {
                    playSoundToPlayers(c, "mp.sounds:trs.interact.vent_hard2", pos, "player", 1, mappet.random(1.3, 1.5))
                    stun(player, 40);
                    return;
                }

                player.setMorph(mappet.createMorph(morph));
                player.removePotion(mappet.getPotion("jump_boost"));
                player.playAnimation("");
                player.setHunger(20);
                player.rotateTo("bounce_out", 5, player.getPitch() + 8, player.getYaw(), player.getYawHead());
                c.scheduleScript("items.js", "equipmentChange", 1);
            }
        }
    }

    if (entityData.getFloat("progress") != -1) {
        if (entityData.getInt("lastProgress") != 10) {
            entityData.setInt("lastProgress", entityData.getInt("lastProgress") + 1);
        } else {
            entityData.setFloat("progress", -1);
            entityData.setInt("lastProgress", -1);
            for (let i = 0; i < 3; i++) {
                player.changeHUDMorph("progress", i, mappet.createMorph("{Texture:\"b.a:empty/skins/texture.png\",Name:\"blockbuster.image\"}"));
            }
            player.getArmRender(0).moveTo("sine_out", 5, 0, 0, 0);
            c.scheduleScript(6, function(context) {
                player.getArmRender(0).reset();
            });
        }
    }

    let globalStats = readStateSilently(c.getServer(), "globalStats");
    if (player.getGameMode() == 1 && globalStats.wins <= 0) {
        player.setGameMode(3);
    }

    if (entityData.getInt("stunTick") != -1 && entityData.has("stunTick")) {
        let stunTick = entityData.getInt("stunTick");
        let morph = mappet.toNBT(player.getMorph());

        if (stunTick == 7) {
            morph.setCompound("Actions", mappet.createCompound("{idle:{Speed:1.0f,Name:\"stun1_idle\"},running:{Speed:1.0f,Name:\"stun1_idle\"},crouching_idle:{Speed:1.0f,Name:\"stun1_idle\"},crouching:{Speed:1.0f,Name:\"stun1_idle\"}}"));
            morph.setCompound("Pose", mappet.createCompound("{Pose:{right_knee:{},right_arm:{},left_leg:{},torso:{},left_hand:{},right_elbow:{},left_knee:{},left_elbow:{},head:{},left_arm:{},right_leg:{},right_hand:{},model:{Z:10.0f}}}"));
            morph.setCompound("Settings", mappet.createCompound("{Speed:0.0f}"));
            player.setMorph(mappet.createMorph(morph));
            entityData.setInt("stunTick", stunTick + 1);
        } else if (stunTick == 10) {
            player.rotateTo("bounce_out", entityData.getInt("maxStunTicks") - 10, 0, player.getYaw(), player.getYawHead());
            entityData.setInt("stunTick", stunTick + 1);
        } else if (stunTick == entityData.getInt("maxStunTicks")) {
            entityData.setInt("stunTick", -1);
            entityData.setInt("maxStunTicks", 0);
            player.applyPotion(mappet.getPotion("jump_boost"), 999999, 128, false);
            player.closeHUD("stun");
            player.stopSound("mp.sounds:trs.entity.player_shellshock");
        } else {
            entityData.setInt("stunTick", stunTick + 1);
        }

        if (stunTick == (entityData.getInt("maxStunTicks") - 20)) {
            player.playSound("mp.sounds:trs.entity.player_shellshockend", "player", pos.x, pos.y, pos.z, 1.0, 1.0);
        }
    }


    getBlocksInRadius(c.getWorld(), pos, 1, "trials:stepladder").forEach(function(vector) {
        let data = c.getWorld().getTileEntity(vector.x, vector.y, vector.z).getTileData();

        if (player.isInBlock(vector.x, vector.y + 1, vector.z)) {
            if (data.getInt("maxFallTimer") == 0) {
                data.setInt("maxFallTimer", Math.floor(mappet.random(3, 11)) * 20);
            }
            if (data.getInt("fallTimer") != data.getInt("maxFallTimer")) {
                data.setInt("fallTimer", data.getInt("fallTimer") + 1);
            } else if (data.getInt("fallTimer") == data.getInt("maxFallTimer")) {
                let item = spawnItem("trials:stepladderitem", mappet.vector(vector.x + 0.5, vector.y, vector.z + 0.5), c.getWorld());
                let look = player.getLook();

                data.setInt("fallTimer", 0);
                item.setRotations(0, 0, metaToRotation(c.getWorld().getBlock(vector).getMeta()));
                item.setMorph(mappet.createMorph("{Loop:1,List:[{Random:0.0f,SetDuration:0b,Morph:{Hitbox:{Eye:0.9f,Sneak:0.5f,Enabled:1b,Height:0.5f,Width:0.5f},Animation:{Interp:17,Animates:1b,Duration:1},Skin:\"b.a:empty/skins/texture.png\",CustomPose:{Size:[1.0f,1.0f,1.0f],Poses:{cube:{P:[0.0f,0.28125f,0.0f],R:[-5.0f,0.0f,0.0f]}}},BodyParts:[{T:[0.0f,-0.5f,0.0f],Limb:\"cube\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"trials:stepladder\",Count:1b,Damage:0s}}}],Name:\"blockbuster.empty\",ForcedSettings:0b},Duration:1.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Hitbox:{Eye:0.9f,Sneak:0.5f,Enabled:1b,Height:0.5f,Width:0.5f},Animation:{Interp:17,Animates:1b,Duration:1},Skin:\"b.a:empty/skins/texture.png\",CustomPose:{Size:[1.0f,1.0f,1.0f],Poses:{cube:{P:[0.0f,0.28125f,0.0f],R:[2.0f,0.0f,0.0f]}}},BodyParts:[{R:[90.0f,0.0f,0.0f],T:[0.0f,-0.5f,0.375f],Limb:\"cube\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"trials:stepladderitem\",Count:1b,Damage:0s}}}],Name:\"blockbuster.empty\",ForcedSettings:0b},Duration:1.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Hitbox:{Eye:0.9f,Sneak:0.5f,Enabled:1b,Height:0.5f,Width:0.5f},Animation:{Interp:17,Animates:1b,Duration:8},Skin:\"b.a:empty/skins/texture.png\",CustomPose:{Size:[1.0f,1.0f,1.0f],Poses:{cube:{}}},BodyParts:[{T:[0.0f,-0.5f,0.0f],Limb:\"cube\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"trials:stepladderitem\",Count:1b,Damage:0s}}}],Name:\"blockbuster.empty\",ForcedSettings:0b},Duration:10.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"));
                c.getWorld().removeBlock(vector.x, vector.y, vector.z);
                gameData.stepladders.splice(gameData.stepladders.indexOf(vectorToArray(vector)), 1);
                c.getServer().getStates().setString("gameData", JSON.stringify(gameData));
                playSoundToPlayers(c, "mp.sounds:trs.interact.stepladder_fall", vector, "block", 1, 1.1)
                c.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_dust\",Name:\"snowstorm\",ForcedSettings:0b}"), 1, vector.x + 0.5, vector.y + 0.5, vector.z + 0.5);
                player.addMotion(look.x, 0.2, look.z);
                playerMakeNoise(c, pos, 28, "");
                stun(player, 60, "stepladder");
                statisticAdd(c.getWorld(), "stepladderFalls", 1);
            }
            if (data.getInt("fallTimer") % 20 == 0) {
                playSoundToPlayers(c, "mp.sounds:trs.interact.stepladder_creak" + Math.round(mappet.random(1, 5)), vector, "block", 1, mappet.random(0.9, 1.2))
                c.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_dust\",Name:\"snowstorm\",ForcedSettings:0b}"), 1, vector.x + 0.5, vector.y + 0.8, vector.z + 0.5);
                player.rotateTo("sine_out", 2, player.getPitch() + mappet.random(-2.5, 2.5), player.getYaw() + mappet.random(-2.5, 2.5), player.getYaw() + mappet.random(-2.5, 2.5));
                playerMakeNoise(c, pos, 8, "");
            }
        } else {
            data.setInt("fallTimer", 0);
        }
    });
}

function interact(c) {
    let player = c.getPlayer();
    let mainItem = player.getMainItem();
    let pos = mappet.vector(c.getValue("x"), c.getValue("y"), c.getValue("z"));
    player.getEntityData().setNBT("interactionPos", pos.toArrayString());
    let blockId = c.getValue("block");
    let meta = c.getValue("meta");
    let entityData = player.getEntityData();
    let gameSettings = readStateSilently(c.getServer(), "gameSettings");
    let gameData = readStateSilently(c.getServer(), "gameData");

    if (player.getGameMode() == 3 || entityData.getBoolean("lay"))
        return;

    if (mappet.vector(pos.x + 0.5, pos.y, pos.z + 0.5).distance(player.getPosition()) > (blockInteractDistance[blockId.split(":")[1]] || 1.7)) return;
    Task.callInteracts(c, c.getServer().getStates().getString("tasks"), gameData.currentTask);
    switch (mainItem.getItem().getId()) {
        case "trials:stepladderitem":
            if (contains(["chisel:andesite", "littletiles:blocklittletiles", "chisel:brownstone", "trials:hatchclosed"], blockId) && c.getWorld().getBlock(pos.x, pos.y + 1, pos.z).getBlockId() == "minecraft:air") {
                if (blockId == "littletiles:blocklittletiles") {
                    let tiles = c.getWorld().getTileEntity(pos.x, pos.y, pos.z).getData().getCompound("content").getList("tiles");

                    if (!(tiles.getCompound(0).getString("block") == "chisel:glass:13" || tiles.getCompound(1).getString("block") == "chisel:glass:13")) return;
                }

                if (c.getWorld().getEntities(pos.x + 0.5, pos.y + 1, pos.z + 0.5, 1).length != 0)
                    return;
                if (c.getWorld().getBlock(pos.x, pos.y + 2, pos.z).getBlockId().startsWith("trials:door"))
                    return;

                mainItem.setCount(mainItem.getCount() - 1);
                player.swingArm();
                playSoundToPlayers(c, "mp.sounds:trs.interact.stepladder_deploy", mappet.vector(pos.x, pos.y + 1, pos.z), "block", 1, 1.1)
                playerMakeNoise(c, pos, 12, "");
                gameData.stepladders.push(vectorToArray(pos.add(mappet.vector(0, 1, 0))));
                c.getServer().getStates().setString("gameData", JSON.stringify(gameData));
                c.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_dust\",Name:\"snowstorm\",ForcedSettings:0b}"), 1, pos.x + 0.5, pos.y + 1, pos.z + 0.5);
                c.getWorld().setBlock(mappet.createBlockState("trials:stepladder", player.getMinecraftEntity().func_174811_aO().func_176734_d().func_176745_a()), pos.x, pos.y + 1, pos.z)
            }
            break;
    }
    switch (blockId) {
        case "trials:hatchopen":
            if (mainItem.getItem().getId() == "trials:hatchitem") {
                mainItem.setCount(mainItem.getCount() - 1);
                c.getWorld().setBlock(mappet.createBlockState("trials:hatchclosed", 3), pos.x, pos.y, pos.z)
                playSoundToPlayers(c, "mp.sounds:trs.interact.hatch_closed", pos, "block", 1, 1.1)
                playerMakeNoise(c, pos, 16, "");
                player.swingArm();
                statisticAdd(player.getWorld(), "hatchesClosed", 1);
            }
            break;
            //---------------APP-----------\\
        case "trials:app_on":
        case "trials:app_off":
            if (mainItem.getItem().getId() == "minecraft:air") {
                var batteryType = blockId == "trials:app_on" ? "trials:gbattery1" : "trials:gbattery0";
                player.setMainItem(mappet.createItem(batteryType));
                c.getServer().executeScript("game.js", "appDisable");
                c.getWorld().setBlock(mappet.createBlockState("trials:app", 3), 11, 12, 7);
                player.swingArm();
                playSoundToPlayers(c, "mp.sounds:trs.interact.app_out", pos, "block", 1, 1.0)
            }
            break;
        case "trials:app":
            if (mainItem.getItem().getId() == "trials:gbattery0") {
                mainItem.setCount(mainItem.getCount() - 1);
                c.getWorld().setBlock(mappet.createBlockState("trials:app_off", meta), pos.x, pos.y, pos.z)
                player.swingArm();
                playSoundToPlayers(c, "mp.sounds:trs.interact.app_in", pos, "block", 1, 1.0)
            } else if (mainItem.getItem().getId() == "trials:gbattery1") {
                mainItem.setCount(mainItem.getCount() - 1);
                c.getWorld().setBlock(mappet.createBlockState("trials:app_on", meta), pos.x, pos.y, pos.z)
                player.swingArm();
                c.getServer().executeScript("game.js", "szDoorsCheck", c);
                playSoundToPlayers(c, "mp.sounds:trs.interact.app_in", pos, "block", 1, 1.0)
                playSoundToPlayers(c, "mp.sounds:trs.interact.app_enabled", pos, "block", 1, 1.0)
            }
            break;
            //------------------------------\\
        case "trials:grid":
            if (mainItem.getItem().getId() == "trials:crowbar") {
                if (mappet.random(100) < gameSettings.itemBreakChance) {
                    player.setMainItem(mappet.createItem("trials:crowbar_cor"));
                    playSoundToPlayers(c, "mp.sounds:trs.interact.item_break", pos, "block", 1, 1.0)
                    statisticAdd(player.getWorld(), "toolsBroken", 1);
                }
                player.swingArm();
                player.rotateTo("bounce_out", 5, player.getPitch() + 8, player.getYaw(), player.getYawHead());
                c.getWorld().setBlock(mappet.createBlockState("trials:grid_opnd", meta), pos.x, pos.y, pos.z)
                playSoundToPlayers(c, "mp.sounds:trs.interact.grid_crowbaropen", pos, "block", 1, 1.0)
                playerMakeNoise(c, pos, 18, "");
                statisticAdd(c.getWorld(), "gratesOpened", 1);
                player.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_trash\",Name:\"snowstorm\",ForcedSettings:0b}"), 1, pos.x + 0.5, pos.y, pos.z + 0.5);
            } else if (mainItem.getItem().getId() == "trials:wrench") {
                let progress = entityData.getFloat("progress");

                if (progress == -1) {
                    player.getArmRender(0).moveTo("sine_in", 5, -1, 0, -0.3);
                    playSoundToPlayers(c, "mp.sounds:trs.interact.repair_start", pos, "block", 1, 1.0)
                    player.swingArm();
                }

                defaultProgress(player, 4, translate("progress.wrench", gameSettings.language));

                if (progress >= 64) {
                    if (mappet.random(100) < gameSettings.itemBreakChance) {
                        player.setMainItem(mappet.createItem("trials:wrench_cor"));
                        playSoundToPlayers(c, "mp.sounds:trs.interact.item_break", pos, "block", 1, 1.0)
                    }

                    c.getWorld().setBlock(mappet.createBlockState("trials:grid_opnd", meta), pos.x, pos.y, pos.z);
                    statisticAdd(c.getWorld(), "gratesOpened", 1);
                    playSoundToPlayers(c, "mp.sounds:trs.interact.grid_open", pos, "block", 1, 1.0)
                    playerMakeNoise(c, pos, 12, "");
                    player.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_trash\",Name:\"snowstorm\",ForcedSettings:0b}"), 1, pos.x + 0.5, pos.y, pos.z + 0.5);
                }
                if (Math.floor(progress) % 5 == 0) {
                    playSoundToPlayers(c, "mp.sounds:trs.interact.grid_wrench" + Math.round(mappet.random(1, 3)), pos, "block", 0.7, mappet.random(0.95, 1.05))
                    player.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_dust\",Name:\"snowstorm\",ForcedSettings:0b}"), 1, pos.x + 0.5, pos.y + 0.5, pos.z + 0.5);
                    player.swingArm();
                    player.rotateTo("sine_out", 5, player.getPitch() + mappet.random(-5, 5), player.getYaw() + mappet.random(-5, 5), player.getYaw() + mappet.random(-5, 5));
                }
            }
            break;
        case "trials:stepladder":
            if (mainItem.getItem().getId() == "minecraft:air") {
                c.getWorld().removeBlock(pos.x, pos.y, pos.z)
                player.setMainItem(mappet.createItem("trials:stepladderitem"));
                player.swingArm();
                playSoundToPlayers(c, "mp.sounds:trs.items.stepladder_pickup", pos, "block", 1, 1.0)
                player.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_dust\",Name:\"snowstorm\",ForcedSettings:0b}"), 1, pos.x + 0.5, pos.y + 0.5, pos.z + 0.5);
                gameData.stepladders.splice(gameData.stepladders.indexOf(vectorToArray(pos)), 1);
                c.getServer().getStates().setString("gameData", JSON.stringify(gameData));
                playerMakeNoise(c, pos, 10, "");
            }
            break;
        case "trials:computer":
            if (mainItem.getItem().getId() == "minecraft:air" && !c.getServer().getStates().has("!computerBlock")) {
                if (pos.equals(mappet.vector(6, 12, 13))) {
                    player.executeScript("ui_computer.js");
                } else {
                    player.executeScript("ui_gameStart.js");
                }

            }
            break;
        case "trials:note":
            if (mainItem.getItem().getId() == "minecraft:air") {
                player.executeScript("ui_note.js");
            }
            break;
        case "trials:tablet":
            if (mainItem.getItem().getId() == "minecraft:air") {
                player.executeScript("ui_credits.js");
            }
            break;
        case "trials:clipboard":
            if (mainItem.getItem().getId() == "minecraft:air") {
                player.executeScript("ui_donators.js");
            }
            break;
        case "trials:plushsasik":
        case "trials:plushtinpis":
        case "trials:plushuran": {
            const vector = metaToVector(meta).multiply(0.3);

            playSoundToPlayers(c, "mp.sounds:trs.interact.plush", pos, "block", 0.15, 1);
            c.getWorld().displayMorph(mappet.createMorph("{List:[{Random:0.0f,SetDuration:0b,Morph:{Animation:{Interp:11,Animates:1b,Duration:0},Skin:\"b.a:empty/skins/texture.png\",CustomPose:{Size:[1.0f,1.0f,1.0f],Poses:{cube:{S:[0.0f,0.0f,0.0f]}}},BodyParts:[{Limb:\"cube\",Morph:{Lighting:0b,Label:\"Привет\",Name:\"label\",ForcedSettings:0b}}],Name:\"blockbuster.empty\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Animation:{Interp:11,Animates:1b,Duration:5},Skin:\"b.a:empty/skins/texture.png\",CustomPose:{Size:[1.0f,1.0f,1.0f],Poses:{cube:{}}},BodyParts:[{Limb:\"cube\",Morph:{Lighting:0b,Label:\"Привет\",Name:\"label\",ForcedSettings:0b}}],Name:\"blockbuster.empty\",ForcedSettings:0b},Duration:5.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Animation:{Interp:11,Animates:1b,Duration:5},Skin:\"b.a:empty/skins/texture.png\",CustomPose:{Size:[1.0f,1.0f,1.0f],Poses:{cube:{}}},BodyParts:[{Limb:\"cube\",Morph:{Lighting:0b,Label:\"Привет\",Name:\"label\",ForcedSettings:0b}}],Name:\"blockbuster.empty\",ForcedSettings:0b},Duration:10.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Animation:{Interp:11,Animates:1b,Duration:5},Skin:\"b.a:empty/skins/texture.png\",CustomPose:{Size:[1.0f,1.0f,1.0f],Poses:{cube:{S:[0.0f,0.0f,0.0f]}}},BodyParts:[{Limb:\"cube\",Morph:{Lighting:0b,Label:\"Привет\",Name:\"label\",ForcedSettings:0b}}],Name:\"blockbuster.empty\",ForcedSettings:0b},Duration:5.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"), 15, pos.x + vector.x + 0.5, pos.y + 0.5, pos.z + vector.z + 0.5, metaToRotation(meta) - 180, 0);
            break;
        }
        case "trials:cardboard":
            if (pos.equals(mappet.vector(28, 11, 0))) {
                c.getWorld().removeBlock(pos.x, pos.y, pos.z);
                playSoundToPlayers(c, "minecraft:block.wood.break", pos, "block", 1, 1.0);
                playSoundToPlayers(c, "mp.sounds:trs.entity.player_crawl1", pos, "block", 3, 1.5);
                playSoundToPlayers(c, "mp.sounds:trs.events.who", pos, "block", 3, 1);
                c.getWorld().spawnParticles(mappet.getParticleType("blockcrack"), false, pos.x + 0.5, pos.y + 0.5, pos.z + 0.5, 15, 0.25, 0.1, 0.25, 1, 5);
                c.getWorld().displayMorph(mappet.createMorph("{List:[{Random:0.0f,SetDuration:0b,Morph:{Pose:{Pose:{head:{RX:-0.64577186f},right_knee:{},right_arm:{RX:0.61086524f,RY:-0.15707964f,RZ:0.034906585f},left_leg:{RY:0.10471976f,RZ:-0.05235988f},torso:{RX:-0.55850536f},left_arm:{RX:0.57595867f,RY:0.05235988f,RZ:-0.034906585f},right_leg:{RY:-0.17453294f,RZ:0.017453292f},model:{},right_elbow:{},left_knee:{},left_elbow:{}}},Transition:{Interp:17,Duration:0},Skin:\"b.a:trs/skins/who.png\",Scale:0.25f,Name:\"chameleon.pl_female\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Pose:{Pose:{head:{RX:0.08726647f},right_knee:{},right_arm:{RX:-0.24434617f,RY:-0.15707964f,RZ:0.27925268f},left_leg:{RY:0.10471976f,RZ:-0.05235988f},torso:{RX:0.13962638f},left_arm:{RX:-0.05235988f,RY:0.05235988f,RZ:-0.20943952f},right_leg:{RY:-0.17453294f,RZ:0.017453292f},model:{},right_elbow:{},left_knee:{},left_elbow:{}}},Transition:{Interp:11,Animates:1b},Skin:\"b.a:trs/skins/who.png\",Scale:0.5f,Name:\"chameleon.pl_female\",ForcedSettings:0b},Duration:10.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Pose:{Pose:{head:{RX:0.2443461f},right_knee:{},right_arm:{RX:-0.24434619f,RY:-0.15707964f,RZ:0.05235986f},left_leg:{RX:-0.13962634f,RY:0.10471976f,RZ:-0.05235988f},torso:{RX:0.17453296f},left_arm:{RX:-0.05235988f,RY:0.05235988f,RZ:-0.12217307f},right_leg:{RX:0.06981317f,RY:-0.06981317f,RZ:0.05235988f},model:{Z:0.71875f},right_elbow:{},left_knee:{},left_elbow:{}}},Transition:{Interp:11,Animates:1b,Duration:20},Skin:\"b.a:trs/skins/who.png\",Scale:0.5f,Name:\"chameleon.pl_female\",ForcedSettings:0b},Duration:20.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Pose:{Pose:{head:{RX:0.017453276f,RY:-0.48869222f},right_knee:{},right_arm:{RX:-0.24434619f,RY:-0.15707964f,RZ:0.12217303f},left_leg:{RX:-0.13962634f,RY:0.10471976f,RZ:-0.05235988f},torso:{RX:0.17453296f,RY:-0.2443461f},left_arm:{RX:-0.05235988f,RY:0.05235988f,RZ:-0.15707965f},right_leg:{RX:0.06981317f,RY:-0.06981317f,RZ:0.05235988f},model:{Z:0.71875f},right_elbow:{},left_knee:{},left_elbow:{}}},Transition:{Interp:11,Animates:1b},Skin:\"b.a:trs/skins/who.png\",Scale:0.5f,Name:\"chameleon.pl_female\",ForcedSettings:0b},Duration:10.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Pose:{Pose:{head:{RX:0.017453276f,RY:0.48869216f,RZ:-0.05235988f},right_knee:{},right_arm:{RX:-0.24434619f,RY:-0.15707964f,RZ:0.2094395f},left_leg:{RX:0.034906585f,RY:0.10471976f,RZ:-0.05235988f},torso:{RX:0.034906622f,RY:0.052359898f},left_arm:{RX:-0.05235988f,RY:0.05235988f,RZ:-0.10471977f},right_leg:{RX:-0.08726647f,RY:-0.06981317f,RZ:0.05235988f},model:{},right_elbow:{},left_knee:{},left_elbow:{}}},Transition:{Interp:11,Animates:1b},Skin:\"b.a:trs/skins/who.png\",Scale:0.5f,Name:\"chameleon.pl_female\",ForcedSettings:0b},Duration:10.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Pose:{Pose:{head:{RX:0.36651912f,RY:-0.052359913f,RZ:0.017453292f},right_knee:{},right_arm:{RX:-0.24434619f,RY:-0.15707964f,RZ:0.069813155f},left_leg:{RX:0.034906585f,RY:0.10471976f,RZ:-0.05235988f},torso:{RX:0.104719795f,RY:0.052359898f},left_arm:{RX:-0.05235988f,RY:0.05235988f,RZ:-0.10471977f},right_leg:{RX:-0.08726647f,RY:-0.06981317f,RZ:0.05235988f},model:{},right_elbow:{},left_knee:{},left_elbow:{}}},Transition:{Interp:11,Animates:1b},Skin:\"b.a:trs/skins/who.png\",Scale:0.5f,Name:\"chameleon.pl_female\",ForcedSettings:0b},Duration:10.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Pose:{Pose:{head:{RX:0.36651912f,RY:-0.052359913f,RZ:0.20943952f},right_knee:{},right_arm:{RX:-0.24434619f,RY:-0.15707964f,RZ:0.069813155f},left_leg:{RX:0.034906585f,RY:0.10471976f,RZ:-0.05235988f},torso:{RX:0.104719795f,RY:0.052359898f},left_arm:{RX:-0.08726647f,RY:0.05235988f,RZ:-0.10471977f},right_leg:{RX:-0.08726647f,RY:-0.06981317f,RZ:0.05235988f},model:{},right_elbow:{},left_knee:{},left_elbow:{}}},Transition:{Interp:11,Animates:1b,Duration:20},Skin:\"b.a:trs/skins/who.png\",Scale:0.5f,Name:\"chameleon.pl_female\",ForcedSettings:0b},Duration:20.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"), 60, pos.x + 0.5, pos.y, pos.z + 0.6, 180, 0);
                c.scheduleScript(60, function(c) {
                    c.getWorld().setBlock(mappet.createBlockState("chisel:brownstone", 0), 25, 12, -4);
                    playSoundToPlayers(c, "mp.sounds:trs.entity.ghost_dissapear", pos, "block", 1, 1.5);
                    playSoundToPlayers(c, "mp.sounds:trs.entity.player_shellshockend", pos, "block", 3, 2);
                    let tEs = c.getServer().getEntities("@e[type=player]");
                    for each(var tE in tEs) {
                        if (tE.isEntityInRadius(player, 8)) {
                            tE.setupHUD("transition");
                            tE.changeHUDMorph("transition", 0, mappet.createMorph("{List:[{Random:0.0f,SetDuration:0b,Morph:{Color:-16777216,Animation:{Interp:21,Animates:1b,Duration:0},Texture:\"b.a:trs/ui/white_square.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:0,Animation:{Interp:21,Animates:1b},Texture:\"b.a:trs/ui/white_square.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:30.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"));
                            tE.setPosition(24.5, 11.5, -3.5);
                            tE.setRotations(0, 90, 90);
                            tE.giveItem(mappet.createItem("trials:denaturat", 1));
                        }
                    }
                });
            }
            break;
        case "trials:workbench":
            if (mainItem.getItem().getId().endsWith("_cor")) {
                let progress = entityData.getFloat("progress");

                if (progress == -1) {
                    player.getArmRender(0).moveTo("sine_in", 5, -2, -1.5, 0);
                    playSoundToPlayers(c, "mp.sounds:trs.interact.repair_start", pos, "block", 1, 1.0)
                }

                defaultProgress(player, 8, translate("progress.workbench", gameSettings.language));

                if (progress >= 64) {
                    player.setMainItem(mappet.createItem(mainItem.getItem().getId().replace("_cor", "")));
                    playSoundToPlayers(c, "mp.sounds:trs.interact.repair_end", pos, "block", 1, 1.0)
                    statisticAdd(player.getWorld(), "toolsFixed", 1);
                }
                if (Math.floor(progress) % 5 == 0) {
                    playSoundToPlayers(c, "mp.sounds:trs.interact.repair_process" + Math.round(mappet.random(1, 7)), pos, "block", 1, mappet.random(0.95, 1.1))
                    player.swingArm();
                    player.rotateTo("sine_out", 5, player.getPitch() + mappet.random(-5, 5), player.getYaw() + mappet.random(-5, 5), player.getYaw() + mappet.random(-5, 5));
                    player.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_dust\",Name:\"snowstorm\",ForcedSettings:0b}"), 1, pos.x + 0.5, pos.y + 0.8, pos.z + 0.5);
                }
            }
            break;
        case "trials:hidelocker":
        case "trials:hidelockeropen":
            if (mainItem.getItem().getId() == "minecraft:air") {
                let lockerMap = {
                    "trials:hidelocker": [8, 21, "trials:hidelockeropen", "open"],
                    "trials:hidelockeropen": [21, 8, "trials:hidelocker", "close"]
                };

                player.swingArm();
                playSoundToPlayers(c, "mp.sounds:trs.interact.locker_" + lockerMap[blockId][3], pos, "block", 0.25, 0.9);
                player.rotateTo("bounce_out", 5, player.getPitch() - 8, player.getYaw(), player.getYawHead());
                playerMakeNoise(c, pos, 6, "");
                c.scheduleScript(1, function(ctx) {
                    ctx.getWorld().removeBlock(pos.x, pos.y, pos.z);
                });
                c.getWorld().setTileEntity(
                    pos.x, pos.y - 1, pos.z,
                    mappet.createBlockState("blockbuster:model"),
                    mappet.createCompound("{RotateY:-" + metaToRotation(meta) + ".0f,Shadow:0,Morph:{Loop:1,List:[{Random:0.0f,SetDuration:0b,Morph:{Animation:{Interp:9,Animates:1b,Duration:0},Skin:\"b.a:empty/skins/texture.png\",CustomPose:{Size:[1.0f,1.0f,1.0f],Poses:{head:{C:16777215},cube:{P:[" + lockerMap[blockId][0] + "f,0.46875f,-3.0f]}}},BodyParts:[{T:[-0.5f,-1.46875f,-0.1875f],Limb:\"cube\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"trials:hidelocker\",Count:1b,Damage:0s}}}],Name:\"blockbuster.empty\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Animation:{Interp:9,Animates:1b,Duration:15},Skin:\"b.a:empty/skins/texture.png\",CustomPose:{Size:[1.0f,1.0f,1.0f],Poses:{head:{C:16777215},cube:{P:[" + lockerMap[blockId][1] + "f,0.46875f,-3.0f]}}},BodyParts:[{T:[-0.5f,-1.46875f,-0.1875f],Limb:\"cube\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"trials:hidelocker\",Count:1b,Damage:0s}}}],Name:\"blockbuster.empty\",ForcedSettings:0b},Duration:20.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]},id:\"minecraft:blockbuster_model_tile_entity\"}")
                );
                c.scheduleScript(10, function(ctx) {
                    ctx.getWorld().setBlock(mappet.createBlockState(lockerMap[blockId][2], meta), pos.x, pos.y, pos.z);
                    c.scheduleScript(1, function(context) {
                        ctx.getWorld().removeBlock(pos.x, pos.y - 1, pos.z);
                        if (blockId == "trials:hidelockeropen") {
                            c.getWorld().setTileEntity(pos.x, pos.y - 1, pos.z, mappet.createBlockState("littletiles:blocklittletiles"), mappet.createCompound("{id:\"minecraft:littletilestileentity\",content:{tiles:[{boxes:[[I;15,0,0,16,16,16],[I;0,0,0,15,16,1],[I;0,0,1,1,16,16],[I;1,0,15,15,16,16]],block:\"minecraft:barrier\"}],children:[]}}"));
                        }
                    });
                });
            }
            break;
        case "trials:doorsz":
        case "trials:doorsznopass":
        case "trials:door1":
        case "trials:door2":
        case "trials:door3": {
            let doorMap = {
                "sz": "red",
                "sznopass": "red",
                "1": "green",
                "2": "blue",
                "3": "orange"
            };

            if (mainItem.getItem().getId() == "trials:key" + doorMap[blockId.substring(11)]) {
                mainItem.setCount(0);
                player.rotateTo("bounce_out", 5, player.getPitch() + -8, player.getYaw(), player.getYawHead());
                playSoundToPlayers(c, "mp.sounds:trs.interact.door_open", pos, "block", 1, 0.925);
                statisticAdd(c.getWorld(), "doorsOpened", 1);
                playerMakeNoise(c, pos, 16, "");
                player.swingArm();
                c.scheduleScript(1, function(ctx) {
                    ctx.getWorld().removeBlock(pos.x, pos.y, pos.z);
                });
                c.getWorld().setTileEntity(
                    pos.x, pos.y - 1, pos.z,
                    mappet.createBlockState("blockbuster:model"),
                    mappet.createCompound("{RotateY:-" + metaToRotation(meta) + ".0f,Shadow:0,Morph:{Loop:1,List:[{Random:0.0f,SetDuration:0b,Morph:{Animation:{Interp:17,Animates:1b,Duration:0},Skin:\"b.a:empty/skins/texture.png\",CustomPose:{Size:[1.0f,1.0f,1.0f],Poses:{head:{C:16777215},cube:{P:[8.0f,0.46875f,-3.0f]}}},BodyParts:[{T:[-0.5f,-1.46875f,-0.1875f],Limb:\"cube\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"" + blockId + "\",Count:1b,Damage:0s}}}],Name:\"blockbuster.empty\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Animation:{Interp:17,Animates:1b,Duration:15},Skin:\"b.a:empty/skins/texture.png\",CustomPose:{Size:[1.0f,1.0f,1.0f],Poses:{head:{C:16777215},cube:{P:[8.0f,0.46875f,-3.0f],R:[0.0f,90.0f,0.0f]}}},BodyParts:[{T:[-0.5f,-1.46875f,-0.1875f],Limb:\"cube\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"" + blockId + "\",Count:1b,Damage:0s}}}],Name:\"blockbuster.empty\",ForcedSettings:0b},Duration:20.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]},id:\"minecraft:blockbuster_model_tile_entity\"}")
                );
                c.scheduleScript(20, function(ctx) {
                    ctx.getWorld().setBlock(mappet.createBlockState(blockId + "open", meta), pos.x, pos.y, pos.z);
                    c.scheduleScript(1, function(context) {
                        ctx.getWorld().removeBlock(pos.x, pos.y - 1, pos.z);
                    });
                });
            }
            break;
        }
    }
}

function sendInChat(c) {
    let player = c.getPlayer();
    let playerSettings = JSON.parse(player.getStates().getString("settings"));
    let players = c.getServer().getAllPlayers();

    if (playerSettings.chatColor != undefined) {
        c.cancel();
        //TODO вырезать
        if (c.getValue("message")[0] == "!") {
            c.send("Сообщение для БОТА: " + "<§" + playerSettings.chatColor + c.getPlayer().getName() + "§f> " + c.getValue("message").slice(1));
            callerSendRequest("(" + c.getPlayer().getName() + ") " + c.getValue("message").slice(1));
            //------------
        } else {
            c.send("<§" + playerSettings.chatColor + c.getPlayer().getName() + "§f> " + c.getValue("message"));
        }
        for (i in players) {
            let player = players[i];
            let pos = player.getPosition();
            player.playSound("mp.sounds:ui.chat_message", pos.x, pos.y, pos.z, 1, 1);
        }
    }
}

function join(c) {
    let s = c.getSubject();

    c.getServer().getAllPlayers().forEach(function(p) {
        let entityData = p.getEntityData();
        if (entityData.get("inUI") == "gameMenu") {
            let uiContext = p.getUIContext();
            uiContext.get("lbOnline").label(uiContext.get("lbOnline").label.slice(0, -1) + (c.getServer().getAllPlayers().length))
            uiContext.sendToPlayer();
        }
    })

    if (!s.getStates().has("playerData")) {
        s.getStates().setString("playerData", JSON.stringify({
            "hp": 2,
            "doneTasks": 0,
            "pose": Math.floor(mappet.random(pcPoses.length))
        }));
    }
    if (!s.getStates().has("settings")) {
        s.getStates().setString("settings", JSON.stringify({
            "ambientDust": 1,
            "highlighting": 1,
            "chatColor": "f",
            "keys": {
                "layDown": "c",
                "layUp": "space",
                "gameMenu": "tab",
                "admin": "numpad0"
            }
        }));
    }

    let playerData = getPlayerData(s);

    if (playerData.hp > 0 && c.getServer().getStates().getString("!GAME_STATUS") == "RUN" && c.getServer().getAllPlayers().length > 1) {
        playerData.hp = -1;
        s.getInventory().clear();
        s.getStates().setString("playerData", JSON.stringify(playerData));
        s.setGameMode(3);
    } else if (c.getServer().getStates().getString("!GAME_STATUS") != "RUN") {
        s.executeScript("versionChecker.js");
    }

    s.sendActionBar("[\u00A76" + readStateSilently(s, "settings").keys.gameMenu.toUpperCase() + "\u00A7r]");
    s.setupHUD("tooltip");
    s.setupHUD("subs");
    s.setupHUD("progress");
    s.changeHUDMorph("tooltip", 0, mappet.createMorph("{Texture:\"b.a:empty/skins/texture.png\",Name:\"blockbuster.image\"}"));
    s.changeHUDMorph("subs", 0, mappet.createMorph("{Texture:\"b.a:empty/skins/texture.png\",Name:\"blockbuster.image\"}"));
    s.changeHUDMorph("progress", 0, mappet.createMorph("{Texture:\"b.a:empty/skins/texture.png\",Name:\"blockbuster.image\"}"));
    s.changeHUDMorph("progress", 1, mappet.createMorph("{Texture:\"b.a:empty/skins/texture.png\",Name:\"blockbuster.image\"}"));
    s.changeHUDMorph("progress", 2, mappet.createMorph("{Texture:\"b.a:empty/skins/texture.png\",Name:\"blockbuster.image\"}"));
    s.applyPotion(mappet.getPotion("weakness"), 99999, 0, false);
    s.applyPotion(mappet.getPotion("slowness"), 99999, 0, false);
    s.getMinecraftHUD("FOOD").setRender(false);
    s.getMinecraftHUD("HEALTH").setRender(false);
    s.getMinecraftHUD("EXPERIENCE").setRender(false);
    s.stopSound("mp.sounds:trs.events.server_on")
    c.getWorld().playSound("mp.sounds:trs.events.server_on", 9, 13, 10, 100.0, 1.5);

    if (!s.getStates().has("!notFirstTime")) {
        s.executeScript("ui_firstEnter.js");
        s.setPosition(9.5, 25.1, 35.5);
        s.setRotations(0, 180, 180);
        s.setGameMode(2);
        s.getEntityData().setInt("stunTick", -1);
    }
}

function leave(c) {
    let s = c.getSubject();
    let entityData = s.getEntityData();
    let playerData = getPlayerData(s);

    entityData.remove("inUI");

    if (playerData.hp > 0 && c.getServer().getStates().getString("!GAME_STATUS") == "RUN" && c.getServer().getAllPlayers().length > 1) {
        death(s);
    }

    c.getServer().getAllPlayers().forEach(function(p) {
        let entityData = p.getEntityData();
        if (entityData.get("inUI") == "gameMenu") {
            let uiContext = p.getUIContext();
            uiContext.get("lbOnline").label(uiContext.get("lbOnline").label.slice(0, -1) + (c.getServer().getAllPlayers().length - 1))
            uiContext.sendToPlayer();
        }
    })

    c.getServer().getStates().reset("voted")
    c.getServer().getAllPlayers().forEach(function(p) {
        p.getStates().reset("voted")
    })

    c.getWorld().playSound("mp.sounds:trs.events.server_on", 9, 13, 10, 100.0, 1.3);
}

function openContainer(c) {
    if (c.getPlayer().getGameMode() == 2 && c.getValue("gui") == "inventory") {
        c.getPlayer().closeUI()
        c.getPlayer().setSetting("keyBindInventory", 0);
    }
    let globalStats = readStateSilently(c.getServer(), "globalStats");
    if (c.getValue("gui") == "mappetDashboard" && globalStats.wins <= 0 && c.getPlayer().getName() != "Nazzy") {
        c.getPlayer().closeUI();
    }
}

function jumpBoostBan(c) {
    var s = c.getSubject();
    var pos = s.getPosition();

    if (!s.isPlayer() || s.getGameMode() != 2)
        return;

    s.setHunger(1);
    c.scheduleScript(25, function() {
        if (s.isOnGround()) {
            s.setHunger(20);
        } else {
            s.setHunger(1);
        }
    });
    playSoundToPlayers(c, "mp.sounds:trs.entity.player_jump" + Math.round(mappet.random(1, 3)), pos, "player", 0.5, mappet.random(0.95, 1.1))
    s.playAnimation("jump");
}

function damageCancel(c) {
    if (c.getSubject().isPlayer()) {
        c.cancel();
    }
}

function death(player) {
    let state = getPlayerData(player);

    completedTasksCount(player, false);
    player.getStates().setString("playerData", JSON.stringify(state));
    player.setGameMode(3);
    spawnCorpse(player);
    player.getInventory().clear();
    player.setupHUD("death");
    player.closeHUD("skillcheck");
    player.closeUI()
}

function deathHatch(c) {
    let world = c.getServer().getWorld(0)
    let pos = c.getSubject().getPosition();
    if (c.getSubject().isPlayer()) {
        let player = c.getPlayer();
        let inventory = player.getInventory()
        if (player.getGameMode() != 2) return;
        if (player.getEntityData().has("Shouldering")) dropPlayer(player)
        let state = getPlayerData(player);
        state.hp = -1
        completedTasksCount(player, false)
        statisticAdd(player.getWorld(), "fallsIntoHatch", 1);
        player.getStates().setString("playerData", JSON.stringify(state));
        player.setGameMode(3);
        player.stopSound("mp.sounds:trs.entity.player_hatchfall");
        player.setupHUD("death");

        for (let i = 0; i < inventory.size(); i++) {
            let stack = inventory.getStack(i);
            if (inventory.getStack(i).isEmpty() || stack.getItem().getId() == "blockbuster:gun") continue;
            let lootPos = findFreePosition(world, lootSpawnPoints["outside"]);

            spawnItem(stack.getItem().getId(), mappet.vector(lootPos.x + mappet.random(0.3, 0.7), lootPos.y, lootPos.z + mappet.random(0.3, 0.7)), world, stack.getData(), stack.getCount())
        }
        inventory.clear()
    } else if (c.getSubject().isNPC() && c.getSubject().getStates().has("name")) {
        let npc = c.getSubject();
        let player = c.getServer().getPlayer(npc.getStates().getString("name"))
        let state = getPlayerData(player);
        state.hp = -1
        player.getStates().setString("playerData", JSON.stringify(state));
        let items = JSON.parse(npc.getStates().getString("inventory"));

        for (let i = 0; i < items.length; i++) {
            let item = items[i];
            let lootPos = findFreePosition(world, lootSpawnPoints["outside"]);

            spawnItem(item.id, mappet.vector(lootPos.x + mappet.random(0.3, 0.7), lootPos.y, lootPos.z + mappet.random(0.3, 0.7)), world, mappet.createCompound(item.tag), item.count)
        }
        npc.remove()
    } else if (c.getSubject().isNPC() && c.getSubject().getNpcId() == "item") {
        let item = c.getNPC();
        let usranPos = findFreePosition(world, lootSpawnPoints["outside"]);

        item.setPosition(usranPos.x + 0.5, usranPos.y + 0.01, usranPos.z + 0.5);
    } else if (c.getSubject().isNPC() && c.getSubject().getNpcId() == "ghost") {
        let pluto = new Pluto(c.getNPC());
        let gameSettings = readStateSilently(c.getServer(), "gameSettings");

        pluto.npc.executeScript("ghost.js", "ghostDisappear");

        if (pluto.npc.getNpcState() == "female") {
            pluto.plutoData.setInt("RespawnTimer", 0);
        } else {
            pluto.npc.setPosition(26.5, 24, 7.5);
            pluto.npc.setAIEnabled(false);
            pluto.plutoData.setInt("LimboTimer", gameSettings.limboTime / 2);
        }

    }
    playSoundToPlayers(c, "mp.sounds:trs.entity.player_hatchfallEnd", pos, "player", 2, 1.0, true)
}

function lowHealthEffect(c) {
    let player = c.getPlayer();
    let pos = player.getPosition()
    let entityData = player.getEntityData();
    let state = JSON.parse(player.getStates().getString("playerData"));

    if (!entityData.has("lowHpTimer")) entityData.setInt("lowHpTimer", 0)

    if (mappet.random(0, 101) > 30) {
        entityData.setInt("lowHpTimer", entityData.getInt("lowHpTimer") + 1)
    }


    if (state.hp == 1 && player.getGameMode() == 2 && entityData.getInt("lowHpTimer") >= 15) {
        player.setupHUD("hurt")
        player.playSound("mp.sounds:trs.events.hurtstate" + Math.floor(mappet.random(1, 7)), "player", pos.x, pos.y, pos.z, 1, 1)
        player.displayMorph(mappet.createMorph("{Scheme:\"trs_ghost\",Name:\"snowstorm\",ForcedSettings:0b}"), 15, 0, player.getHeight() - 0.7, 0, true);
        entityData.setInt("lowHpTimer", 0)
        c.getWorld().playSound("mp.sounds:trs.entity.ghost_loop1", pos.x, pos.y, pos.z, 0.2, mappet.random(1.0, 1.15));
    }
}

function highlighting(c) {
    let player = c.getPlayer();
    let pos = player.getPosition()
    let entityData = player.getEntityData();
    let settings = readStateSilently(player, "settings")

    if (!settings.highlighting) return;

    if (!entityData.has("highlightTimer")) entityData.setInt("highlightTimer", 0)
    entityData.setInt("highlightTimer", entityData.getInt("highlightTimer") + 1)

    if (entityData.getInt("highlightTimer") >= 3) {
        entityData.setInt("highlightTimer", 0)
        c.getServer().getWorld(0).getEntities(pos.x, pos.y, pos.z, 8).forEach(function(ent) {
            if (ent.isNpc() && ent.getNpcId() == "item" && !ent.getEntityData().has("playerDroppedFlag")) {
                let id = ent.getEntityData().get("id")
                if (contains(["trials:gbattery0", "trials:gbattery1", "trials:stepladderitem", "trials:hatchitem"], id)) {
                    return
                }
                ent.displayMorph(mappet.createMorph("{Loop:1,List:[{Random:0.0f,SetDuration:0b,Morph:{RemoveParentSpace:1b,Lighting:0b,Pose:{R:[0.0f,0.0f,45.0f],S:[0.0f,0.0f,0.0f]},Animation:{Interp:11,Animates:1b,Duration:2},Billboard:1b,Texture:\"b.a:trs/ui/spark.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{RemoveParentSpace:1b,Lighting:0b,Pose:{R:[0.0f,0.0f,45.0f],S:[0.1f,0.1f,0.1f]},Animation:{Interp:11,Animates:1b,Duration:2},Billboard:1b,Texture:\"b.a:trs/ui/spark.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:4.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{RemoveParentSpace:1b,Lighting:0b,Pose:{R:[0.0f,0.0f,45.0f],S:[0.0f,0.0f,0.0f]},Animation:{Interp:11,Animates:1b,Duration:2},Billboard:1b,Texture:\"b.a:trs/ui/spark.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"), 10, 0, 0.22, 0, 1, 1, 1, player);
            }
        })
    }
}



function hurt(c) {
    let player = c.getPlayer();
    let state = getPlayerData(player);

    if (state.hp >= 1) {
        state.hp--;
        checkOnMainItem(player);
        player.getStates().setString("playerData", JSON.stringify(state));

        if (state.hp == 0) {
            death(player);
        }
    }
}

function stun(player, maxStunTicks, stunType) {
    if (getPlayerData(player).hp == 0)
        return;

    if (typeof stunType == "undefined") {
        stunType = "default";
    }

    let entityData = player.getEntityData();
    let stunTick = entityData.getInt("stunTick");
    let morph = mappet.createCompound(JSON.parse(player.getStates().getString("skin")).morph);
    let pos = player.getPosition();

    player.closeUI()
    statisticAdd(player.getWorld(), "stuns", 1);
    entityData.setInt("stunTick", 0);
    entityData.setInt("maxStunTicks", maxStunTicks);
    entityData.setBoolean("lay", true);
    entityData.setInt("layCooldown", maxStunTicks);
    player.playAnimation("stun1");
    morph.setCompound("Actions", mappet.createCompound("{idle:{Speed:1.0f,Name:\"stun1\"},running:{Speed:0.0f,Name:\"stun1\"},crouching_idle:{Speed:0.0f,Name:\"stun1\"},crouching:{Speed:0.0f,Name:\"stun1\"}}"));
    morph.setCompound("Pose", mappet.createCompound("{Pose:{right_knee:{},right_arm:{},left_leg:{},torso:{},left_hand:{},right_elbow:{},left_knee:{},left_elbow:{},head:{},left_arm:{},right_leg:{},right_hand:{},model:{Z:10.0f}}}"));
    morph.setCompound("Hitbox", mappet.createCompound("{Eye:0.9f,Sneak:0.4f,Enabled:1b,Height:0.4f}"));
    morph.setCompound("Settings", mappet.createCompound("{Speed:0.0f}"));
    player.setMorph(mappet.createMorph(morph));
    player.applyPotion(mappet.getPotion("jump_boost"), maxStunTicks + 16, 128, false);
    player.setHunger(1);
    player.rotateTo("bounce_out", 10, player.getPitch() + 30, player.getYaw(), player.getYawHead());
    checkOnMainItem(player);

    player.setupHUD("stun");
    player.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_dust\",Name:\"snowstorm\",ForcedSettings:0b}"), 1, pos.x, pos.y, pos.z);
    player.playSound("mp.sounds:trs.entity.player_shellshockstart", "player", pos.x, pos.y, pos.z, 100.0, mappet.random(1.0, 1.2));
    player.playSound("mp.sounds:trs.entity.player_shellshock", "player", pos.x, pos.y, pos.z, 100.0, 1.0);

    if (player.getHeight() > 1) {
        playSoundToPlayers(player, "mp.sounds:trs.entity.player_bodyfall", pos, "player", 2.0, 1.0)
    }

    player.getArmRender(0).moveTo("sine_in", 10, 0, -1.5, 0);

    let colorMap = {
        "electric": -134217729,
        "stepladder": -1258291200,
        "denaturat": -1570373420,
        "red": -134258338
    };
    let color = colorMap[stunType] || -150994944;

    player.changeHUDMorph("stun", 0, mappet.createMorph("{Loop:1,List:[{Random:0.0f,SetDuration:0b,Morph:{Color:0,Animation:{Interp:11,Animates:1b,Duration:0},Texture:\"b.a:trs/ui/white_square.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:" + color + ",Animation:{Interp:11,Animates:1b,Duration:4},Texture:\"b.a:trs/ui/white_square.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:4.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:-16777216,Animation:{Interp:11,Animates:1b,Duration:1},Texture:\"b.a:trs/ui/white_square.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:1.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:0,Animation:{Interp:18,Animates:1b,Duration:" + (maxStunTicks - 5) + "},Texture:\"b.a:trs/ui/white_square.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:" + (maxStunTicks - 5) + "f,EndPoint:1b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"));
}

function checkOnMainItem(player) {
    if (player.getMainItem().getItem().getId() != "minecraft:air") {
        if (player.getEntityData().has("Shouldering")) {
            dropPlayer(player);
            player.getMainItem().setCount(0);
            return;
        }

        let npc = spawnItem(player.getMainItem().getItem().getId(), player.getPosition(), player.getWorld(), player.getMainItem().getData(), player.getMainItem().getCount());

        player.getMainItem().setCount(0);
        player.swingArm();
        npc.setRotations(player.getPitch(), player.getYaw(), player.getYawHead());
        npc.setMotion(player.getLook().x, 0, player.getLook().z);

        return npc;
    }
}

function mouseUse(c) {
    let player = c.getPlayer();
    let button = c.getValue("button");
    let btnState = c.getValue("buttonState");
    let entityData = player.getEntityData();
    let playerData = getPlayerData(player);

    if (!entityData.getBoolean("lay") && entityData.getInt("layCooldown") == 0) {
        let pos = player.getPosition();
        let itemID = player.getMainItem().getItem().getId();

        if ((itemID == "trials:cardjimmy" || itemID == "trials:cardmonique") && button == 1 && btnState == true) {
            player.executeScript("ui_card.js");
            player.playSound("mp.sounds:trs.items.isotape_pickup", "block", pos.x, pos.y, pos.z, 1.0, 1.5);
        }
        if (itemID == "trials:denaturat" && playerData.hp <= 1 && button == 1) {
            let morph = mappet.createCompound(JSON.parse(player.getStates().getString("skin")).morph);

            if (btnState) {
                entityData.setInt("denaturat", 0);
                morph.addCompound("Pose");
                morph.getCompound("Pose").setCompound("Pose", mappet.createCompound("{right_knee:{},right_arm:{RX:1.7104228f,F:0b,RY:-0.27925268f,RZ:0.57595867f,Y:-0.4375f,Z:-2.75f},left_leg:{},torso:{RX:0.08726647f},left_hand:{},right_elbow:{RX:0.8028514f,F:0b},left_knee:{},left_elbow:{},head:{RX:0.34906587f,F:0b},left_arm:{RZ:-0.17453294f},right_leg:{},right_hand:{},model:{}}"));
                morph.setList("BodyParts", mappet.createList("[{R:[0.0f,180.00002f,-135.0f],S:[0.6f,0.6f,0.6f],T:[0.06375f,-0.4375f,-0.28125f],Limb:\"right_elbow\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"trials:denaturat\",Count:1b,Damage:0s}}}]"));
                morph.setCompound("Settings", mappet.createCompound("{Speed:0.05f}"));
                player.getArmRender(0).rotateTo("sine_out", 7, 95, 1, 0, 0);
                player.getArmRender(0).moveTo("sine_out", 7, -1.05, -0.5, 1.75);
                player.rotateTo("bounce_out", 5, player.getPitch() + -15, player.getYaw(), player.getYawHead());
                player.setMorph(mappet.createMorph(morph));
                player.setupHUD("bottle");
                player.changeHUDMorph("bottle", 0, mappet.createMorph("{Label:\"" + translate("progress.denaturat", JSON.parse(c.getServer().getStates().getString("gameSettings")).language) + "\",Shadow:1b,Name:\"label\",ForcedSettings:0b}"));
                playSoundToPlayers(c, "mp.sounds:trs.interact.denaturat_start", pos, "player", 1, 1.0)
            } else if (entityData.getInt("denaturat")) {
                if (entityData.getInt("denaturat") >= 40 && entityData.getInt("denaturat") <= 50) {
                    playerData.hp++;
                    player.getStates().setString("playerData", JSON.stringify(playerData));
                    player.getMainItem().setCount(0);
                    statisticAdd(c.getWorld(), "denaturatConsumed", 1);
                    c.getWorld().playSound("mp.sounds:trs.items.denaturat_pickup", pos.x, pos.y, pos.z);
                    player.playSound("mp.sounds:trs.ui.skillcheck_done", "player", pos.x, pos.y, pos.z);
                    player.playSound("mp.sounds:trs.entity.player_shellshockstart", "player", pos.x, pos.y, pos.z, 1, 0.5);
                    player.setupHUD("heal");
                } else if (entityData.getInt("denaturat") > 50) {
                    player.getMainItem().setCount(0);
                    stun(c.getPlayer(), Math.floor(mappet.random(5, 10)) * 20, "denaturat");
                    playSoundToPlayers(c, "mp.sounds:trs.items.denaturat_drop", pos, "player", 1, 1.0)
                }
                player.rotateTo("bounce_out", 5, player.getPitch() + 15, player.getYaw(), player.getYawHead());
                entityData.remove("denaturat");
                player.executeScript("items.js", "equipmentChange");
                player.closeHUD("bottle");
                player.swingArm();
                playSoundToPlayers(c, "mp.sounds:trs.interact.denaturat_stop", pos, "player", 1, 1.0)
                c.scheduleScript(5, function() {
                    player.getArmRender(0).reset();
                });
            }
        }
    }
    if (!entityData.has("skillcheckStun") && entityData.has("skillcheck") && button == 1 && !btnState) {
        if (entityData.has("skillcheckInZone")) {
            entityData.setFloat("skillcheckDone", 1)
        } else {
            entityData.setFloat("skillcheckFail", 1)
        }
    }
}

function layDown(c) {
    let player = c.getPlayer();
    let entityData = player.getEntityData();
    let pos = player.getPosition();
    let morph = mappet.createCompound(JSON.parse(player.getStates().getString("skin")).morph);

    if (entityData.has("Shouldering") || !player.isOnGround() || entityData.has("denaturat")) {
        return;
    }

    if (entityData.getInt("layCooldown") == 0) {
        if (!entityData.getBoolean("lay")) {
            entityData.setBoolean("lay", true);

            if (contains(heavyItems, player.getMainItem().getItem().getId().split(":")[1])) {
                checkOnMainItem(player).setMotion(0, 0, 0);
            }
            morph.setCompound("Actions", mappet.createCompound("{idle:{Fade:10,Speed:-1.0f,Name:\"stun1_gettingUp\"},crouching_idle:{Fade:10,Speed:-1.0f,Name:\"stun1_gettingUp\"},running:{Fade:10,Speed:-1.0f,Name:\"stun1_gettingUp\"},crouching:{Fade:10,Speed:-1.0f,Name:\"stun1_gettingUp\"}}"));
            morph.setCompound("Pose", mappet.createCompound("{Pose:{right_knee:{},right_arm:{},left_leg:{},torso:{},left_hand:{},right_elbow:{},left_knee:{},left_elbow:{},head:{},left_arm:{},right_leg:{},right_hand:{},model:{Z:10.0f}}}"));
            morph.setCompound("Hitbox", mappet.createCompound("{Eye:0.9f,Sneak:1.0f,Enabled:1b,Height:1.0f}"));
            morph.setCompound("Settings", mappet.createCompound("{Speed:0.0f}"));
            player.setMorph(mappet.createMorph(morph));
            player.setHunger(1);
            player.applyPotion(mappet.getPotion("jump_boost"), 999999, 128, false);
            entityData.setInt("layCooldown", 10);
            player.rotateTo("bounce_out", 5, player.getPitch() + 15, player.getYaw(), player.getYawHead());
            playSoundToPlayers(c, "mp.sounds:trs.entity.player_laydown", pos, "player", 1, 1.0)
            entityData.setInt("crawlSteps", 7);
            player.getArmRender(0).moveTo("sine_in", 10, 0, -1.5, 0);
            playerMakeNoise(c, pos, 6, "");
        }
    }
}

function layUp(c) {
    if (!c.getSubject().isPlayer())
        return;

    let player = c.getPlayer();
    let pos = player.getPosition();
    let entityData = player.getEntityData();
    let morph = mappet.createCompound(JSON.parse(player.getStates().getString("skin")).morph);
    if (entityData.getInt("layCooldown") == 0) {
        if (entityData.getBoolean("lay")) {
            let hitbox = [0.6, 1.8];

            hitbox = new AxisAlignedBB(pos.x - hitbox[0] / 2, pos.y, pos.z - hitbox[0] / 2, pos.x + hitbox[0] / 2, pos.y + hitbox[1], pos.z + hitbox[0] / 2);

            if (player.getWorld().getMinecraftWorld().func_184144_a(player.getMinecraftPlayer(), hitbox).length) {
                return;
            }

            entityData.setBoolean("lay", false);
            morph.setCompound("Actions", mappet.createCompound("{idle:{Fade:10,Speed:1.0f,Name:\"stun1_gettingUp\"},crouching_idle:{Fade:10,Speed:1.0f,Name:\"stun1_gettingUp\"},running:{Fade:10,Speed:1.0f,Name:\"stun1_gettingUp\"},crouching:{Fade:10,Speed:1.0f,Name:\"stun1_gettingUp\"}}"));
            morph.setCompound("Pose", mappet.createCompound("{Pose:{right_knee:{},right_arm:{},left_leg:{},torso:{},left_hand:{},right_elbow:{},left_knee:{},left_elbow:{},head:{},left_arm:{},right_leg:{},right_hand:{},model:{Z:10.0f}}}"));
            morph.setCompound("Hitbox", mappet.createCompound("{Eye:0.9f,Sneak:1.0f,Enabled:1b,Height:1.0f}"));
            morph.setCompound("Settings", mappet.createCompound("{Speed:0.0f}"));
            player.setMorph(mappet.createMorph(morph));
            player.setHunger(10);
            entityData.setInt("layCooldown", 10);
            player.rotateTo("bounce_out", 5, player.getPitch() - 15, player.getYaw(), player.getYawHead());
            playSoundToPlayers(c, "mp.sounds:trs.entity.player_standup", pos, "player", 1, 1.0)
            playerMakeNoise(c, pos, 6, "");

            player.getArmRender(0).moveTo("sine_out", 10, 0, 0, 0);
            c.scheduleScript(11, function(context) {
                player.getArmRender(0).reset();
            });
        }
    }
}

function landing(c) {
    if (!c.getSubject().isPlayer())
        return;

    let player = c.getPlayer();
    let pos = player.getPosition();
    let distance = c.getValue("distance");
    let entityData = player.getEntityData();

    if (distance >= 1.12) {
        playSoundToPlayers(c, "minecraft:block.stone.hit", pos, "player", 0.5, mappet.random(1.5, 2.0))
        playerMakeNoise(c, pos, 8, "");
    }
    if (distance >= 4 && !entityData.getBoolean("fallSound")) {
        player.playSound("minecraft:entity.generic.big_fall", "player", pos.x, pos.y, pos.z, 1, 1);
        player.executeScript("player.js", "stun", player, 45, "red");
        playerMakeNoise(c, pos, 15, "");
    }
}
function pressureInteract(c) {
    let player = c.getPlayer();
    let mainItem = player.getMainItem();
    let pos = mappet.vector(c.getValue("x"), c.getValue("y"), c.getValue("z"));

    if (mainItem.getItem().getId() == "minecraft:air" && c.getValue("block") == "trials:prespanel") {
        player.executeScript("ui_pipes.js");
    }
}

function serverInteract(c) {
    let player = c.getPlayer();
    let mainItem = player.getMainItem();
    let pos = mappet.vector(c.getValue("x"), c.getValue("y"), c.getValue("z"));

    if (mainItem.getItem().getId() == "minecraft:air" && c.getValue("block") == "trials:server") {
        if (pos.equals(mappet.vector(21, 12, 14))) {
            if (!c.getServer().getStates().has("server1")) player.executeScript("ui_server1.js");
            else if (JSON.parse(c.getServer().getStates().getString("server1"))[2] != "employed") player.executeScript("ui_server1.js");
        } else {
            if (!c.getServer().getStates().has("server2")) player.executeScript("ui_server2.js");
            else if (JSON.parse(c.getServer().getStates().getString("server2"))[2] != "employed") player.executeScript("ui_server2.js");
        }
        player.swingArm();
    }
}

function valveInteract(c) {
    let player = c.getPlayer();
    let entityData = player.getEntityData();
    let mainItem = player.getMainItem();
    let pos = mappet.vector(c.getValue("x"), c.getValue("y"), c.getValue("z"));
    let gameData = JSON.parse(c.getServer().getStates().getString("gameData"));
    let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));
    if (entityData.has("skillcheckStun")) {
        return
    }

    if (mainItem.getItem().getId() == "trials:valve" && c.getValue("block") == "trials:spipeempty" && player.isOnGround()) {
        if (!entityData.has("skillcheck")) {
            skillcheck(c, "valve")
        }
    }
}

function fuseInteract(c) {
    let player = c.getPlayer();
    let entityData = player.getEntityData();
    let mainItem = player.getMainItem();
    let playerPos = player.getPosition();
    let pos = mappet.vector(c.getValue("x"), c.getValue("y"), c.getValue("z"));
    let gameData = JSON.parse(c.getServer().getStates().getString("gameData"));
    let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));
    if (entityData.has("skillcheckStun")) {
        return
    }

    if (mainItem.getItem().getId() == "trials:fuse" && c.getValue("block") == "trials:fusebox") {
        if (!entityData.has("skillcheck")) {
            skillcheck(c, "fuse")
        }
    }
}

function lampInteract(c) {
    let player = c.getPlayer();
    let mainItem = player.getMainItem();
    let pos = mappet.vector(c.getValue("x"), c.getValue("y"), c.getValue("z"));

    if (mainItem.getItem().getId() == "trials:lampitem" && c.getValue("block") == "trials:lamp1" && player.isOnGround()) {
        let gameData = JSON.parse(c.getServer().getStates().getString("gameData"));

        gameData.taskPointsLeft -= 1;
        c.getServer().getStates().setString("gameData", JSON.stringify(gameData));
        c.getWorld().setBlock(mappet.createBlockState("trials:lamp1_fix", c.getValue("meta")), pos.x, pos.y, pos.z);
        c.getWorld().displayMorph(mappet.createMorph("{LightValue:8,UUID:\"6381cff5-b13a-4833-91e4-9f7a06b8384d\",Name:\"light\",ForcedSettings:0b}"), 2, pos.x, pos.y, pos.z);
        mainItem.setCount(mainItem.getCount() - 1);
        player.swingArm();
        playSoundToPlayers(c, "mp.sounds:trs.interact.lamp_in", pos, "player", 1.0, 1.0)
        completedTasksCount(player)
        playerMakeNoise(c, pos, 8, "");
    }
}

function wireInteract(c) {
    let player = c.getPlayer()
    let entityData = player.getEntityData();
    let mainItem = player.getMainItem();
    let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));
    if (entityData.has("skillcheckStun")) {
        return
    }
    if (mainItem.getItem().getId() == "trials:isotape" && c.getValue("block") == "trials:pwire_cor") {
        if (!entityData.has("skillcheck")) {
            skillcheck(c, "wire")
        }
    }

}

function ventInteract(c) {
    let player = c.getPlayer();
    let entityData = player.getEntityData();
    let mainItem = player.getMainItem();
    let pos = mappet.vector(c.getValue("x"), c.getValue("y"), c.getValue("z"));
    let gameSettings = readStateSilently(c.getServer(), "gameSettings");

    if (mainItem.getItem().getId() == "trials:crowbar" && c.getValue("block").startsWith("trials:ventcor") && player.isOnGround()) {
        let corruptedStatus = c.getValue("block")[c.getValue("block").length - 1];
        let progress = entityData.getFloat("progress");

        if (progress == -1) {
            player.getArmRender(0).moveTo("sine_in", 5, -1.5, 0, 0);
            playSoundToPlayers(c, "mp.sounds:trs.interact.repair_start", pos, "player", 1.0, mappet.random(0.9, 1.0))
        }

        defaultProgress(player, 3, translate("progress.vent", gameSettings.language));

        if (progress >= 64) {
            c.getWorld().setBlock(mappet.createBlockState(corruptedStatus == 3 ? "trials:vent" : "trials:ventcor" + (Number(corruptedStatus) + 1), c.getValue("meta")), pos.x, pos.y, pos.z);
            playSoundToPlayers(c, "mp.sounds:trs.interact.vent_hard" + Math.round(mappet.random(1, 4)), pos, "player", 1.0, 1.0)
            c.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_trash\",Name:\"snowstorm\",ForcedSettings:0b}"), 1, pos.x + 0.5, pos.y + 0.5, pos.z + 0.5);
            player.swingArm();
            playerMakeNoise(c, pos, 12, "");

            if (corruptedStatus == 3) {
                let gameData = JSON.parse(c.getServer().getStates().getString("gameData"));

                gameData.taskPointsLeft--;
                c.getServer().getStates().setString("gameData", JSON.stringify(gameData));
                completedTasksCount(player)

                if (mappet.random(100) < gameSettings.itemBreakChance) {
                    player.setMainItem(mappet.createItem("trials:crowbar_cor"));
                    playSoundToPlayers(c, "mp.sounds:trs.interact.item_break", pos, "player", 1.0, 1.0)
                    statisticAdd(player.getWorld(), "toolsBroken", 1);
                }
            }
        }
        if (Math.floor(progress) % 3 == 0) {
            playSoundToPlayers(c, "mp.sounds:trs.interact.vent_light" + Math.round(mappet.random(1, 4)), pos, "player", 1.0, 1.0)
            c.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_dust\",Name:\"snowstorm\",ForcedSettings:0b}"), 1, pos.x + 0.5, pos.y + 0.5, pos.z + 0.5);
            player.swingArm();
            player.rotateTo("sine_out", 5, player.getPitch() + mappet.random(-5, 5), player.getYaw() + mappet.random(-5, 5), player.getYaw() + mappet.random(-5, 5));
            playerMakeNoise(c, pos, 8, "");
        }
    }
}

function wrenchInteract(c) {
    let player = c.getPlayer();
    let entityData = player.getEntityData();
    let mainItem = player.getMainItem();
    let pos = mappet.vector(c.getValue("x"), c.getValue("y"), c.getValue("z"));
    let gameSettings = readStateSilently(c.getServer(), "gameSettings");
    let gameData = readStateSilently(c.getServer(), "gameData");

    if (mainItem.getItem().getId() == "trials:wrench" && c.getValue("block").startsWith("trials:ypipe_cor") && player.isOnGround()) {
        let progress = entityData.getFloat("progress");

        if (progress == -1) {
            player.getArmRender(0).moveTo("sine_in", 5, -1, 0, -0.3);
            playSoundToPlayers(c, "mp.sounds:trs.interact.repair_start", pos, "player", 1.0, mappet.random(0.9, 1.0))
        }

        defaultProgress(player, 2, translate("progress.wrench_pipe", gameSettings.language));

        if (progress >= 64) {
            if (mappet.random(100) < gameSettings.itemBreakChance) {
                player.setMainItem(mappet.createItem("trials:wrench_cor"));
                playSoundToPlayers(c, "mp.sounds:trs.interact.item_break", pos, "player", 1.0, 1.2)
                statisticAdd(player.getWorld(), "toolsBroken", 1);
            }
            c.getWorld().setBlock(mappet.createBlockState("trials:ypipe_fix", c.getValue("meta")), pos.x, pos.y, pos.z);
            playSoundToPlayers(c, "mp.sounds:trs.interact.valve_in", pos, "player", 1.0, 1.5)
            gameData.taskPointsLeft--;
            c.getServer().getStates().setString("gameData", JSON.stringify(gameData));
            completedTasksCount(player)
            playerMakeNoise(c, pos, 12, "");
        }
        if (Math.floor(progress) % 3 == 0) {
            playSoundToPlayers(c, "mp.sounds:trs.interact.grid_wrench" + Math.round(mappet.random(1, 3)), pos, "player", 1.0, mappet.random(0.9, 1.05))
            player.swingArm();
            player.rotateTo("sine_out", 5, player.getPitch() + mappet.random(-5, 5), player.getYaw() + mappet.random(-5, 5), player.getYaw() + mappet.random(-5, 5));
        }
    }
}

const Task = (function() {
    function Task(id) {
        this.id = id;
    }

    Task.callInteracts = function(c, data, currentTask) {
        if (currentTask == "")
            return;

        JSON.parse(data).forEach(function(task) {
            if (task.id == currentTask) {
                this[baseTasks[task.id][0]](c);
            }
        });
    };

    Task.generateTasks = function(data, taskGenerateCount) {
        const generatedTasks = [];
        const dataLength = data.length;

        for (let i = 0; i < taskGenerateCount; i++) {
            const task = data[i % dataLength];

            generatedTasks.push(task);
        }

        return generatedTasks;
    };

    Task.removeTask = function(taskId, data) {
        data.forEach(function(task, index) {
            if (task.id == taskId) {
                data.splice(index, 1);
            }
        });
    };

    Task.randomTask = function(data) {
        return data[Math.floor(mappet.random(data.length))].id;
    };

    return Task;
})();

function main(c) {
    //let data = JSON.parse(c.getServer().getStates().getString("tasks"));
    // c.getServer().getStates().setString("tasks", JSON.stringify(Task.generateTasks(Object.keys(baseTasks).map(function(element) {
    //     return new Task(element);
    // }).sort(function() Math.random() - 0.5), JSON.parse(c.getServer().getStates().getString("gameSettings")).taskGenerateCount)));
    //Task.removeTask(Task.randomTask(data), data);
    //c.getServer().getStates().setString("tasks", JSON.stringify(data));
}

function map(value, fromMin, fromMax, toMin, toMax) {
    return toMin + (toMax - toMin) * ((value - fromMin) / (fromMax - fromMin));
}

function skillcheck(c, taskType) {
    let taskItemId = {
        wire: ["trials:isotape", "trials:pwire_fix", {
            start: "wire_start",
            fail: "electric_hit",
            end: "wire_end"
        }],
        valve: ["trials:valve", "trials:spipevalve", {
            start: "repair_start",
            fail: "steam_hit",
            end: "valve_in"
        }],
        fuse: ["trials:fuse", "trials:fuseboxon", {
            start: "repair_start",
            fail: "electric_hit",
            end: "fuse_in"
        }]
    }
    let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));
    let duration = 20;
    let lineStep = 0.5 / duration;
    let currentStep = 0;
    let greenZoneSize = 0.08
    let greenZonePose = parseFloat(mappet.random(0.25, 0.46).toFixed(3))

    let player = c.getPlayer();
    let pos = mappet.vector(c.getValue("x"), c.getValue("y"), c.getValue("z"));
    let meta = c.getServer().getWorld(0).getBlock(pos).getMeta()
    let entityData = player.getEntityData();
    entityData.setFloat("skillcheck", 1)
    player.setupHUD("skillcheck")
    player.playSound("mp.sounds:trs.ui.skillcheck", "master", pos.x, pos.y, pos.z, 1.0, 1.0);
    player.changeHUDMorph("skillcheck", 3, mappet.createMorph("{Label:\"" + translate("skillcheck." + taskType, gameSettings.language) + "\",Shadow:1b,Name:\"label\",ForcedSettings:0b}"))
    player.changeHUDMorph("skillcheck", 2, mappet.createMorph("{Loop:1,List:[{Random:0.0f,SetDuration:0b,Morph:{Lighting:0b,Pose:{P:[0.0f,0.25f,0.0f]},Animation:{Animates:1b,Duration:0},Texture:\"b.a:trs/ui/skillcheck_cursor.png\",Shaded:0b,Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Lighting:0b,Pose:{P:[0.0f,-0.25f,0.0f]},Animation:{Animates:1b,Duration:" + duration + ".0f},Texture:\"b.a:trs/ui/skillcheck_cursor.png\",Shaded:0b,Name:\"blockbuster.image\",ForcedSettings:0b},Duration:" + duration + ".0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"))
    player.changeHUDMorph("skillcheck", 1, mappet.createMorph("{Pose:{P:[0.0f," + map(greenZonePose, 0.25, 0.45, 0, -0.20) + "f,0.0f]},OffsetY:0.5f,Texture:\"b.a:trs/ui/skillcheck_goal.png\",Name:\"blockbuster.image\",ForcedSettings:0b}"))
    player.getArmRender(0).moveTo("sine_out", 6, -0.65, 0.1, -0.3);
    playSoundToPlayers(c, "mp.sounds:trs.interact." + taskItemId[taskType][2].start, pos, "player", 0.5, 1.1)
    for (let i = 0; i < duration; i++) {
        c.scheduleScript(i, function(x) {
            if (!entityData.has("skillcheck")) {
                return
            }
            playerPos = player.getPosition();
            entityData = player.getEntityData();
            pos = mappet.vector(c.getValue("x"), c.getValue("y"), c.getValue("z"));
            let mainItem = player.getMainItem();
            let gameData = JSON.parse(c.getServer().getStates().getString("gameData"));
            if (mappet.vector(pos.x + 0.5, pos.y + 0.5, pos.z + 0.5).distance(mappet.vector(playerPos.x, playerPos.y + 1, playerPos.z)) > 2) {
                skillcheckFail()
                skillcheckReset()
                entityData.setFloat("skillcheckStun", 1)
                c.scheduleScript(30, function(x) {
                    entityData.remove("skillcheckStun")
                });
            }
            currentStep = currentStep + lineStep;
            if (currentStep >= (greenZonePose - greenZoneSize / 2 - 0.03) && currentStep <= (greenZonePose + greenZoneSize / 2)) {
                entityData.setFloat("skillcheckInZone", 1)
            } else {
                entityData.remove("skillcheckInZone")
            }
            if (entityData.has("skillcheckDone")) {
                if (player.getMainItem().getItem().getId() == taskItemId[taskType][0]) {
                    skillcheckDone()
                } else {
                    skillcheckFail()
                }
                skillcheckReset()
            }
            if (entityData.has("skillcheckFail")) {
                skillcheckFail()
                skillcheckReset()
                entityData.setFloat("skillcheckStun", 1)
                c.scheduleScript(30, function(x) {
                    entityData.remove("skillcheckStun")
                });
            }
            if (i + 2 > duration) {
                if (!entityData.has("skillcheck")) {
                    return
                }
                skillcheckFail()
                skillcheckReset()
                entityData.setFloat("skillcheckStun", 1)
                c.scheduleScript(30, function(x) {
                    entityData.remove("skillcheckStun")
                });
            }

            function skillcheckDone() {
                gameData.taskPointsLeft -= 1;
                c.getServer().getStates().setString("gameData", JSON.stringify(gameData));
                c.getWorld().setBlock(mappet.createBlockState(taskItemId[taskType][1], c.getValue("meta")), pos.x, pos.y, pos.z);
                mainItem.setCount(mainItem.getCount() - 1);
                playSoundToPlayers(c, "mp.sounds:trs.interact." + taskItemId[taskType][2].end, pos, "player", 1, 1.1)
                player.playSound("mp.sounds:trs.ui.skillcheck_done", "master", pos.x, pos.y, pos.z, 1.0, 1.0);
                completedTasksCount(player)
            }

            function skillcheckFail() {
                let look = player.getLook();
                stun(player, 40, taskType != "valve" ? "electric" : null);
                player.setMotion(look.x * -0.5, 0.2, look.z * -0.5);
                playSoundToPlayers(c, "mp.sounds:trs.interact." + taskItemId[taskType][2].fail, pos, "player", 1.0, mappet.random(0.95, 1.1))
                player.playSound("mp.sounds:trs.ui.skillcheck_fail", "master", pos.x, pos.y, pos.z, 1.0, 1);
                playerMakeNoise(c, pos, 12, "");
                if (taskType != "valve") {
                    c.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_shock\",Name:\"snowstorm\",ForcedSettings:0b}"), 1, pos.x + 0.5, pos.y, pos.z + 0.5);
                    c.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_electric\",Name:\"snowstorm\",ForcedSettings:0b}"), 3, playerPos.x, playerPos.y + 1, playerPos.z);
                } else {
                    c.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_smoke\",Vars:{variable.directionx:\"" + (meta == 5 ? 5 : meta == 4 ? -5 : 0) + "\",variable.directionz:\"" + (meta == 3 ? 5 : meta == 2 ? -5 : 0) + "\",variable.size:\"0.25\"},Name:\"snowstorm\",ForcedSettings:0b}"), 50, pos.x + 0.5, pos.y + 0.5, pos.z + 0.5);
                    playSoundToPlayers(c, "mp.sounds:trs.loops.steam_loop", pos, "player", 0.5, mappet.random(0.95, 1.1))
                }

                c.scheduleScript(4, function(context) {
                    player.getArmRender(0).reset();
                });
            }

            function skillcheckReset() {
                player.getArmRender(0).reset();
                player.closeHUD("skillcheck")
                entityData.remove("intTick")
                entityData.remove("skillcheck")
                entityData.remove("skillcheckInZone")
                entityData.remove("skillcheckDone")
                entityData.remove("skillcheckFail")
            }
        });
    }
}
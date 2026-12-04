const logger = mappet.getLogger();

function lift(c, open) {
    let world = c.getServer().getWorld(0)
    let barrier = mappet.createCompound("{grid:8,id:\"minecraft:littletilestileentity\",content:{tiles:[{box:[I;0,0,0,8,8,1],block:\"minecraft:barrier\"}],children:[]}}")
    let liftBlock = world.getTileEntity(9, 20, 22);
    let liftCurrentMorph = mappet.toNBT(liftBlock.getMorph());
    let liftCurrentPose = mappet.toNBT(liftBlock.getMorph()).getCompound("Pose").getCompound("Pose")
    if (open) {
        liftCurrentMorph.getCompound("Pose").setCompound("Pose", mappet.createCompound('{door2:{X:23.0f},bb_main:{},door1:{X:-23.0f},lamp:{G:1.0f}}'))
        liftBlock.setMorph(mappet.createMorph(liftCurrentMorph))
        playSoundToPlayers(c, "mp.sounds:trs.events.elevator_open", mappet.vector(9, 16, 24), "block")
        c.scheduleScript(35, function() {
            world.fill(mappet.createBlockState("minecraft:air"), 9, 17, 24, 9, 19, 24)
        })
        c.scheduleScript(45, function() {
            world.fill(mappet.createBlockState("minecraft:air"), 10, 17, 24, 10, 19, 24);
            world.fill(mappet.createBlockState("minecraft:air"), 8, 17, 24, 8, 19, 24);
        })
    } else {
        liftCurrentMorph.getCompound("Pose").setCompound("Pose", mappet.createCompound('{door2:{},bb_main:{},door1:{},lamp:{G:1.0f}}'))
        liftBlock.setMorph(mappet.createMorph(liftCurrentMorph))
        playSoundToPlayers(c, "mp.sounds:trs.events.elevator_close", mappet.vector(9, 16, 24), "block")
        c.scheduleScript(40, function() {
            world.fillTileEntities(10, 17, 24, 10, 19, 24, mappet.createBlockState("littletiles:blocklittletiles"), barrier);
            world.fillTileEntities(8, 17, 24, 8, 19, 24, mappet.createBlockState("littletiles:blocklittletiles"), barrier);
        })
        c.scheduleScript(55, function() {
            world.fillTileEntities(9, 17, 24, 9, 19, 24, mappet.createBlockState("littletiles:blocklittletiles"), barrier);
        })
    }
    liftBlock.sendToAll(true)
}

function statisticAdd(world, name, value) {
    let server = mappet.getMappetServer(world.getMinecraftWorld().func_73046_m());
    let states = JSON.parse(server.getStates().getString("globalStats"));
    if (!(name in states)) {
        states[name] = 0;
    }
    states[name] += value
    server.getStates().setString("globalStats", JSON.stringify(states));
}

function resetServer(c, pos, delay) {
    let world = c.getServer().getWorld(0)
    if (pos.equals(mappet.vector(21, 12, 14))) {
        c.getServer().getStates().reset("server1");
    } else {
        c.getServer().getStates().reset("server2");
    }
    world.setBlock(mappet.createBlockState("trials:server_off", world.getBlock(pos).getMeta()), pos.x, pos.y, pos.z)
    playSoundToPlayers(c, "mp.sounds:trs.events.server_dead", pos, "block", 0.5)

    c.scheduleScript(delay, function(x) {
        playSoundToPlayers(c, "mp.sounds:trs.events.server_on", pos, "block", 0.5)
        world.stopSound("mp.sounds:trs.events.server_dead");
        world.setBlock(mappet.createBlockState("trials:server", world.getBlock(pos).getMeta()), pos.x, pos.y, pos.z)
    });
}

function playSoundToPlayers(context, soundName, soundPos, category, volume, pitch, forced) {
    let server;
    try {
        if (context.isPlayer()) {
            server = context.getServer()
        }
    } catch (e) {
        server = context.getServer()
    }
    players = server.getAllPlayers()
    category = category == undefined ? "master" : category;
    volume = volume == undefined ? 1 : volume;
    pitch = pitch == undefined ? 1 : pitch;
    for (let i in players) {
        let player = players[i];
        let pos = player.getPosition();
        if ((Math.abs(pos.y - soundPos.y) < 4 && pos.distance(soundPos) <= ((volume < 1 ? 1 : volume) * 16 + 7)) || forced) {
            player.playSound(soundName, category, soundPos.x, soundPos.y, soundPos.z, volume, pitch);
        }
    }
}
const voiceId = {
    "dsp": "dispatch",
    "dsp_color": 10855845,
    "male": "male",
    "male_color": 4480108,
    "female": "female",
    "female_color": 9657412
}

function playVoice(c, soundName, soundPos, volume, forced) {
    if (forced == undefined) forced = false;
    let lang = JSON.parse(c.getServer().getStates().getString("gameSettings")).language
    let textSubs = translate("subs." + soundName.toLowerCase(), lang)
    let voicePrefix = soundName.split('_')[0].toLowerCase();
    let voiceData = JSON.parse(c.getServer().getStates().getString("voiceData"));
    if (voiceData[voicePrefix + "_time"] > 0 && !forced) {
        c.scheduleScript(voiceData[voicePrefix + "_time"], function(x) {
            c.getServer().executeScript("CommonLibrary.js", "playSubs", c, soundName, soundPos, volume)
        })
        voiceData[voicePrefix + "_time"] += textSubs[1]
        c.getServer().getStates().setString("voiceData", JSON.stringify(voiceData))
        return;
    }
    if (forced) {
        voiceData[voicePrefix + "_time"] = 0
        c.getServer().getWorld(0).stopSound("mp.sounds:trs.voice." + voicePrefix + "." + voiceData[voicePrefix + "_voice"].toLowerCase())
    }
    voiceData[voicePrefix + "_time"] += textSubs[1];
    c.getServer().getStates().setString("voiceData", JSON.stringify(voiceData))
    c.getServer().executeScript("CommonLibrary.js", "playSubs", c, soundName, soundPos, volume, forced)

    return textSubs[1];
}

function playSubs(c, soundName, soundPos, volume, forced) {

    let lang = JSON.parse(c.getServer().getStates().getString("gameSettings")).language
    let voicePrefix = soundName.split('_')[0].toLowerCase();
    let voiceData = JSON.parse(c.getServer().getStates().getString("voiceData"));
    let textSubs = translate("subs." + soundName.toLowerCase(), lang)
    let radius = volume > 1 ? volume * 16 : 16;
    let players = c.getServer().getAllPlayers();
    if (forced == undefined || voicePrefix == "dsp") {
        forced = voicePrefix == "dsp" ? true : false
    }
    if (voicePrefix == "dsp") {
        voiceData.dspSpeak = true;
        c.getServer().getStates().setString("voiceData", JSON.stringify(voiceData))
        c.scheduleScript(textSubs[1] - 2, function(x) {
            let voiceData = JSON.parse(c.getServer().getStates().getString("voiceData"));
            voiceData.dspSpeak = false;
            c.getServer().getStates().setString("voiceData", JSON.stringify(voiceData))
        })
    }
    if (forced) {c.getServer().getWorld(0).stopSound("mp.sounds:trs.voice." + voiceId[voiceData[voicePrefix + "_voice"].split('_')[0].toLowerCase()] + "." + voiceData[voicePrefix + "_voice"].toLowerCase())}
    voiceData[voicePrefix + "_voice"] = soundName
    c.getServer().getStates().setString("voiceData", JSON.stringify(voiceData))
    c.scheduleScript(textSubs[1] - 1, function(x) {
        let voiceData = JSON.parse(c.getServer().getStates().getString("voiceData"));
        voiceData[voicePrefix + "_voice"] = "";
        c.getServer().getStates().setString("voiceData", JSON.stringify(voiceData))
    })
    playSoundToPlayers(c, "mp.sounds:trs.voice." + voiceId[soundName.split('_')[0].toLowerCase()] + "." + soundName.toLowerCase(), soundPos, "voice", volume, 1, forced)

    let subs = parseSubtitle(textSubs[0])

    for (let i = 0, tick = 0; i < subs.length; i++) {
        let currentSub = subs[i].text;
        c.scheduleScript(tick, function(x) {
            let voiceData = JSON.parse(c.getServer().getStates().getString("voiceData"));
            for (var j in players) {
                if ((Math.abs(players[j].getPosition().y - soundPos.y) > 3 && players[j].getPosition().distance(soundPos) >= ((volume < 1 ? 1 : volume) * 16 + 7)) && !forced) return;
                if (players[j].getPosition().distance(soundPos) <= radius && currentSub != "") {
                    if ((voicePrefix != "dsp" && !voiceData.dspSpeak) || (voicePrefix == "dsp")) {
                        players[j].changeHUDMorph("subs", 0, mappet.createMorph("{Max:300,Lighting:0b,Color:" + voiceId[voicePrefix + "_color"] + ",Label:\"" + currentSub + "\",Shadow:1b,ShadowOption:1,Settings:{Hands:0b,Speed:0.1f,Action:\"null\",ShadowOption:1,Abilities:[],Updates:1b,HP:20,Attack:\"null\",Hostile:1b},Name:\"label\",ForcedSettings:1b}"));
                    }
                }
                if ((i + 1) == subs.length || players[j].getPosition().distance(soundPos) > radius) {
                    if (subs[i - 1].text == null) {
                        continue;
                    }
                    
                    if (((!voiceData.dspSpeak && voicePrefix != "dsp") || voicePrefix == "dsp") && players[j].getDisplayedHUDs().getList("subs").getCompound(0).getList("Morphs").getCompound(0).getCompound("Morph").getString("Label") == subs[i - 1].text) {
                        players[j].changeHUDMorph("subs", 0, mappet.createMorph("{Texture:\"b.a:empty/skins/texture.png\",Name:\"blockbuster.image\"}"));
                    }
                }
            }
        });
        tick += subs[i].delay;
    }

}

function parseSubtitle(text) {
    var parts = [];
    var regex = /{(.*?)}/g;
    var lastIndex = 0;
    var match;

    while ((match = regex.exec(text)) !== null) {
        var index = match.index;
        var delay = parseInt(match[1]);

        if (index > lastIndex) {
            var fragment = text.substring(lastIndex, index);
            parts.push({
                text: fragment.trim(),
                delay: delay
            });
        }

        lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
        parts.push({
            text: text.substring(lastIndex).trim(),
            delay: 0
        });
    }

    return parts;
}

function canPickup(player, compound) {
    let fulledStacks = 0;

    for (let i = 0; i < 9; i++) {
        let stack = player.getInventory().getStack(i);

        if (!stack.isEmpty()) {
            fulledStacks++;
        }
        if (compound.getString("id") == stack.getItem().getId()) {
            if (compound.getByte("Count") <= stack.getMaxCount() - stack.getCount()) {
                fulledStacks--;
            }
        }
    }
    if (fulledStacks != 9) return true;
    return false;
}

function completedTasksCount(player, add) {
    add == undefined ? add = true : null;
    playerData = JSON.parse(player.getStates().getString("playerData"))
    add ? playerData.doneTasks++ : playerData.doneTasks--
    player.getStates().setString("playerData", JSON.stringify(playerData))
    statisticAdd(player.getWorld(), "taskCompeleted", 1);
}

function getServerFromWorld(world) {
    return mappet.getMappetServer(world.getMinecraftWorld().func_73046_m());
}

function findFreePosition(world, positions) {
    let freePositions = [];

    for (let i = 0; i < positions.length; i++) {
        var pos = positions[i];
        if (world.getEntities(pos.x + 0.5, pos.y, pos.z + 0.5, 1).size() == 0) {
            freePositions.push(pos);
        } else if (i == 0) {
            logger.error("Conflict in: " + pos)
        }
    }

    if (freePositions.length > 0) {
        logger.debug("Free position in : " + pos)
        return freePositions[Math.floor(Math.random() * freePositions.length)];
    }

    let randomIndex = Math.floor(Math.random() * positions.length);
    logger.debug("Random position: " + pos)
    return positions[randomIndex];
}

function spawnItem(id, pos, world, nbt, count) {
    let item = world.spawnNpc("item", pos.x, pos.y + 0.01, pos.z);
    let customTransform = "";

    if (count == null) {
        count = 1;
    }
    if (nbt == null) {
        nbt = mappet.createCompound();
    }

    Object.keys(itemMorphs).forEach(function(key) {
        if (id.startsWith("trials:" + key)) {
            customTransform = itemMorphs[key];
        }
    });

    item.setMorph(mappet.createMorph("{Hitbox:{Eye:0.9f,Sneak:0.5f,Enabled:1b,Height:0.5f,Width:0.5f},Skin:\"b.a:empty/skins/texture.png\",BodyParts:[{" + (customTransform != "" ? customTransform : "T:[0.0f,-0.5f,0.0f]") + ",Limb:\"cube\",Morph:{Name:\"item\",Stack:{id:\"" + id + "\",Count:" + count + "b,Damage:0s,tag:" + nbt + "}}}],Settings:{Hands:1b},Name:\"blockbuster.empty\"}"));
    item.getEntityData().setString("id", id);
    item.getEntityData().setByte("Count", count);
    item.getEntityData().setCompound("tag", nbt);
    item.setRotations(0, 0, Math.floor(mappet.random(-180, 180)))
    return item;
}

function contains(array, value) {
    if (array.indexOf(value) != -1)
        return true;
    return false;
}

function getBlocksInRadius(world, pos, radius, blockId, startsWith) {
    let blocks = [];

    for (let x = pos.x - radius; x <= pos.x + radius; x++) {
        for (let y = pos.y - radius; y <= pos.y + radius; y++) {
            for (let z = pos.z - radius; z <= pos.z + radius; z++) {
                let blockPos = mappet.vector(Math.floor(x), Math.floor(y), Math.floor(z));

                if (startsWith ? world.getBlock(blockPos).getBlockId().startsWith(blockId) : world.getBlock(blockPos).getBlockId() == blockId) {
                    blocks.push(blockPos);
                }
            }
        }
    }

    return blocks;
}

function metaToRotation(meta) {
    switch (meta) {
        case 2:
            return 0;
        case 3:
            return 180;
        case 4:
            return 270;
        case 5:
            return 90;
        default:
            return 0;
    }
}

function metaToVector(meta) {
    switch (meta) {
        case 2:
            return mappet.vector(0, 0, -1);
        case 3:
            return mappet.vector(0, 0, 1);
        case 4:
            return mappet.vector(-1, 0, 0);
        case 5:
            return mappet.vector(1, 0, 0);
        default:
            return mappet.vector(0, 0, 0);
    }
}

function translate(key, language) {
    return textPaths[language][key];
}

function defaultProgress(player, secFormula, hudLabel) {
    let entityData = player.getEntityData();
    let progress = entityData.getFloat("progress");

    if (progress == -1) {
        player.changeHUDMorph("progress", 0, mappet.createMorph("{Color:-11513776,Texture:\"b.a:trs/ui/ui_progressBar.png\",Name:\"blockbuster.image\",ForcedSettings:0b}"));
        player.changeHUDMorph("progress", 2, mappet.createMorph("{Label:\"" + hudLabel + "...\",Shadow:1b,Name:\"label\",ForcedSettings:0b}"));
        player.changeHUDMorph("progress", 1, mappet.createMorph("{Right:64,Animation:{Interp:20,Duration:3},Texture:\"b.a:trs/ui/ui_progressBar.png\",Name:\"blockbuster.image\",ForcedSettings:0b}"));
    }

    entityData.setFloat("progress", progress + 64 / (secFormula * 20 / 5));
    entityData.setInt("lastProgress", 0);
    player.changeHUDMorph("progress", 1, mappet.createMorph("{Right:" + (64 - progress) + ",Animation:{Interp:21,Animates:1b,Duration:3},Texture:\"b.a:trs/ui/ui_progressBar.png\",Name:\"blockbuster.image\",ForcedSettings:0b}"));

    if (progress >= 64) {
        for (let i = 0; i < 3; i++) {
            player.changeHUDMorph("progress", i, mappet.createMorph("{Texture:\"b.a:empty/skins/texture.png\",Name:\"blockbuster.image\"}"));
        }
        entityData.setFloat("progress", -1);
        entityData.setInt("lastProgress", 0);

        player.getArmRender(0).reset();
    }
}

function isColliding(player, entity) {
    if (player.getBoundingBox().isColliding(entity.getBoundingBox()))
        return true;
    return false;
}

function getNearestStairs(pos) {
    let closest = null;
    let closestDistance = Infinity;

    stairs.forEach(function(stairs2, index) {
        let localClosest = getNearestPosition(pos, stairs2);

        if (pos.distance(localClosest) < closestDistance) {
            closest = index;
            closestDistance = pos.distance(localClosest);
        }
    });
    return stairs[closest];
}

function getNearestPosition(mainPos, poses) {
    let closest = null;
    let closestDistance = Infinity;

    poses.forEach(function(pos) {
        if (mainPos.distance(pos) < closestDistance) {
            closest = pos;
            closestDistance = mainPos.distance(pos);
        }
    });

    return closest;
}

function secondFloor(pos) {
    return pos.y >= 15;
}

function onAnotherFloor(pos, otherPos) {
    return (pos.y < 15) != (otherPos.y < 15);
}

function floor(vector) {
    return mappet.vector(Math.floor(vector.x), Math.floor(vector.y), Math.floor(vector.z));
}

function getMetaFromName(name) {
    switch (name) {
        case "north":
            return 2;
        case "south":
            return 3;
        case "west":
            return 4;
        case "east":
            return 5;
        default:
            return 0;
    }
}

function readStateSilently(provider, key) {
    return provider.getStates().has(key) ? JSON.parse(provider.getStates().getString(key)) : {};
}

function getPlayerData(player) {
    return readStateSilently(player, "playerData");
}

function getPlayerSettings(player) {
    return readStateSilently(player, "settings");
}

function dropPlayer(player) {
    let look = player.getLook();
    let pos = player.getPosition();
    pos.y += 1
    let npc 
    try {
        npc = player.getServer().getEntity(player.getEntityData().getString("Shouldering"));
    } catch (e) {
        npc = false
    }
    player.setHunger(20);
    player.getMinecraftHUD("HOTBAR").setRender(true);
    player.getEntityData().remove("Shouldering");
    player.rotateTo("bounce_out", 8, player.getPitch() + 25, player.getYaw(), player.getYawHead());
    if (npc) {
        npc.setAIEnabled(true)
        npc.setRotations(0, player.getYaw(), player.getYawHead());
        let newPos = shiftRightFromView(pos, player.getYaw(), 0.4)
        let rihgtCheck = shiftRightFromView(pos, player.getYaw(), 1)
        let endPos = mappet.vector(rihgtCheck.x + look.x * 0.4, rihgtCheck.y + look.y * 0.4, rihgtCheck.z + look.z * 0.4);
        if (player.getWorld().getBlock(endPos.x, endPos.y, endPos.z).getBlockId() != "minecraft:air") newPos = pos
        npc.setPosition(newPos.x, newPos.y, newPos.z)
        npc.setMotion(look.x * 0.25, 0, look.z * 0.25);
        npc.setMorph(mappet.createMorph(npc.getStates().getString("morph")));
        npc.playAnimation("stun1");
        playSoundToPlayers(player, "mp.sounds:trs.entity.player_crawl5", pos, "player", 0.5, mappet.random(1.2, 1.4))
    }
}

function shiftRightFromView(pos, rotation, distance) {
    var yawRad = (rotation + 90) * Math.PI / 180;

    var dirX = Math.cos(yawRad);
    var dirZ = Math.sin(yawRad);

    var rightX = -dirZ;
    var rightZ = dirX;

    var length = Math.sqrt(rightX * rightX + rightZ * rightZ);
    rightX /= length;
    rightZ /= length;

    return {
        x: pos.x + rightX * distance,
        y: pos.y,
        z: pos.z + rightZ * distance
    };
}

function getUran(server) {
    return server.getPlayer("TheUran_");
}

function vectorCalculateForParticle(meta, value) {
    let directions = [
        [0, -1],
        [0, 1],
        [-1, 0],
        [1, 0]
    ];

    if (value == null)
        value = 0;

    return directions[meta - 2].map(function(direction) direction * value);
}

function spawnSnowstorm(server, id, pos) {
    let particle = snowstorms[id];
    let newParticle = {
        id: id,
        pos: [pos.x + particle.offset[0], pos.y + particle.offset[1], pos.z + particle.offset[2]]
    };
    let state = JSON.parse(server.getStates().getString("snowstorm"));
    let meta = server.getWorld(0).getBlock(floor(pos)).getMeta();
    let direction = vectorCalculateForParticle(meta, particle.directionValue);

    direction[0] != 0 ? (newParticle.x = direction[0]) : null;
    direction[1] != 0 ? (newParticle.z = direction[1]) : null;

    if (particle.kostilOffset != null) {
        let currentOffset = particle.kostilOffset[meta - 2];

        newParticle.pos[0] += currentOffset[0];
        newParticle.pos[1] += currentOffset[1];
        newParticle.pos[2] += currentOffset[2];
    }

    if (contains(state.map(function(debtHunt) JSON.stringify(debtHunt.pos)), JSON.stringify(newParticle.pos)))
        return;

    state.push(newParticle);

    server.getStates().setString("snowstorm", JSON.stringify(state));
}

function arrayToVector(array) {
    return mappet.vector(array[0], array[1], array[2]);
}

function vectorToArray(vector) {
    return JSON.parse(vector.toArrayString());
}

function indexOfVector(array, vector) {
    let value = -1;

    array.forEach(function(vec, index) {
        if (vector.equals(vec)) {
            value = index;
        }
    });

    return value;
}

function cloneObject(obj) {
    let copy = {};

    Object.keys(obj).forEach(function(key) {
        copy[key] = obj[key];
    });

    return copy;
}

function countVirusFiles(generatedFiles) {
    return generatedFiles.filter(function(file) {
        return file.type === "virus";
    }).length;
}

function recursiveLamps(c, lamps, blockIds) {
    if (lamps.length == 0) return;

    let lamp = lamps.pop();
    let state = c.getWorld().getBlock(lamp);

    if (contains(blockIds, state.getBlockId()))
        c.getWorld().setBlock(mappet.createBlockState((state.getBlockId() == blockIds[0]) ? blockIds[1] : blockIds[0], state.getMeta()), lamp.x, lamp.y, lamp.z);

    //playSoundToPlayers(c, "mp.sounds:trs.events.lights"+Math.floor(mappet.random(1, 7)), mappet.vector(lamp.x, lamp.y, lamp.z), "ambient", 0.05, mappet.random(0.9, 1.1), false)
    //    c.getWorld().playSound("mp.sounds:trs.events.lights"+Math.floor(mappet.random(1, 7)), lamp.x, lamp.y, lamp.z, 1.0, mappet.random(0.9, 1.1));

    c.scheduleScript(2, function() {
        recursiveLamps(c, lamps, blockIds);
        c.getWorld().displayMorph(mappet.createMorph("{LightValue:8,UUID:\"6381cff5-b13a-4833-91e4-9f7a06b8384d\",Name:\"light\",ForcedSettings:0b}"), 2, lamp.x, lamp.y, lamp.z);
    });
}

function randomAElement(array) {
    return array[Math.floor(mappet.random(array.length))];
}

function lookAtTarget(subject, target) {
    var subjectPos = subject.getPosition();
    var targetPos
    try {
        targetPos = target.isPlayer() || target.isNpc() ? target.getPosition() : null
    } catch (c) {
        targetPos = target
    }

    var dx = targetPos.x - subjectPos.x;
    var dy = targetPos.y - subjectPos.y;
    var dz = targetPos.z - subjectPos.z;

    var yaw = Math.atan2(dz, dx) * 180 / Math.PI - 90;
    var pitch = -Math.atan2(dy, Math.sqrt(dx * dx + dz * dz)) * 180 / Math.PI;

    subject.setRotations(pitch, yaw, yaw);
}

function findFarthestSpawnPoint(players, spawnPoints) {
    var farthestPoint = null;
    var maxMinDistance = -1;

    for (var i = 0; i < spawnPoints.length; i++) {
        var spawnPoint = spawnPoints[i];
        var minDistance = Infinity;

        for (var j = 0; j < players.length; j++) {
            var player = players[j];
            var distance = player.getPosition().distance(spawnPoint);

            if (distance < minDistance) {
                minDistance = distance;
            }
        }

        if (minDistance > maxMinDistance) {
            maxMinDistance = minDistance;
            farthestPoint = spawnPoint;
        }
    }

    return farthestPoint;
}

function playerMakeNoise(c, pos, radius, consumer) {
    let server = c.getServer();
    if (server.getWorld(0).getBlock(11, 12, 7).getBlockId() == "trials:app_on" && safeZoneBox.contains(pos)) {
        return;
    }

    server.getEntities("@e[mpid=ghost]").forEach(function(npc) {
        let pluto = new Pluto(npc);
        let ghostType = pluto.npc.getNpcState()
        if (npc.getPosition().distance(pos) < radius && !pluto.plutoData.has("voiceFirstViewFlag") && !pluto.plutoData.has("meetFlag")) {
            pluto.walkToPriorityPoint(pos, consumer, 60);
            pluto.npc.setSpeed(0.3)
            if (!pluto.plutoData.has("VoiceAlertFlag")) {
                playVoice(c, ghostType + "_alert" + Math.floor(mappet.random(1, ghostType == "male" ? 14 : 11)), pluto.npc.getPosition(), 0.3, true)
            }
            pluto.plutoData.setBoolean("VoiceAlertFlag", true)
        }
    });
}
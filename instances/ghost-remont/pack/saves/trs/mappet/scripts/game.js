const Random = Java.type("java.util.Random");
const System = Java.type("java.lang.System");
const tl = translate;

let randomInstance = null;

function taskUpdate(world, currentTask, spawnCount) {
    let blockId;
    let blockArray;
    let particle;
    let randomItem;

    switch (currentTask) {
        case "valve":
            blockId = "spipeempty";
            blockArray = spipes;
            randomItem = "valve";
            break;
        case "vent":
            blockId = "ventcor1";
            blockArray = vents;
            if (getServerFromWorld(world).getAllPlayers().length > 2) {
                randomItem = "crowbar";
            }
            break;
        case "fuse":
            blockId = "fusebox";
            blockArray = fuseBoxes;
            randomItem = "fuse";
            break;
        case "wrench":
            blockId = "ypipe_cor";
            particle = "smoke";
            blockArray = ypipes;
            randomItem = "wrench";
            break;
        case "lamp":
            blockId = "lamp1";
            blockArray = lamps;
            randomItem = "lampitem";
            break;
        case "wire":
            blockId = "pwire_cor";
            particle = "shock";
            blockArray = wires;
            randomItem = "isotape";
            break;
        case "server":
            blockId = "server";
            blockArray = servers;
            break;
        case "pressure":
            blockId = "prespanel";
            blockArray = pressures;
    }

    if (blockId != null) {
        randomInstance = new Random(getServerFromWorld(world).getStates().getNumber("seed"));
        blockArray = blockArray.slice().sort(function() Math.random() - 0.5);

        if (randomItem != null) {
            let randomItems = {};
            let iterations = spawnCount;

            if (randomItem == "wrench") {
                iterations = getServerFromWorld(world).getAllPlayers().length > 2 ? 2 : 1;
            } else if (randomItem == "crowbar") {
                iterations = 1;
            }

            randomItems[randomItem] = [];

            for (let i = 0; i < iterations; i++) {
                randomItems[randomItem].push(randomElement([randomElement(colors) + (1 + Math.floor(random(2))), "outside"]));
            }

            genLoot(world, randomItems);
        }
        for (; spawnCount > 0; spawnCount--) {
            let index = blockArray[spawnCount - 1];

            if (particle != null) {
                spawnSnowstorm(getServerFromWorld(world), particle, mappet.vector(index[0].x, index[0].y, index[0].z));
            }
            world.setBlock(mappet.createBlockState("trials:" + blockId, index[1]), index[0].x, index[0].y, index[0].z);
        }
    }
}

function regenPassages(world) {
    let blockIds = ["spipevalve", "vent", "fuseboxon", "ypipe_fix", "lamp1_fix", "pwire1", "server_fix", "prespanel_done"];
    let blockArrays = [spipes, vents, fuseBoxes, ypipes, lamps, wires, servers, pressures];

    blockIds.forEach(function(blockId, index) {
        let blockArray = blockArrays[index];

        blockArray.forEach(function(block) {
            world.setBlock(mappet.createBlockState("trials:" + blockId, block[1]), block[0].x, block[0].y, block[0].z);
        });
    });

    //Doors
    ["orange", "green", "blue", "red"].forEach(function(type) {
        doorPoses[type].forEach(function(pos) {
            let block = world.getBlock(pos);

            world.setBlock(mappet.createBlockState(block.getBlockId().substring(0, type == "red" ? 13 : 12), block.getMeta()), pos.x, pos.y, pos.z);
        });
    });

    randomInstance = new Random(getServerFromWorld(world).getStates().getNumber("seed"));

    let redDoor = randomElement(doorPoses["red"]);

    world.setBlock(mappet.createBlockState("trials:doorszopen", world.getBlock(redDoor).getMeta()), redDoor.x, redDoor.y, redDoor.z);

    //Grids
    grids.forEach(function(grid) {
        let meta = world.getBlock(grid).getMeta();

        world.setBlock(mappet.createBlockState("trials:grid", meta), grid.x, grid.y, grid.z);
    });

    //Hatchs
    hatches.forEach(function(hatch) {
        world.setBlock(mappet.createBlockState("trials:hatchopen", world.getBlock(hatch).getMeta()), hatch.x, hatch.y, hatch.z);
    });

    //Lockers
    lockers.forEach(function(lockers) {
        world.setBlock(mappet.createBlockState("trials:hidelocker", world.getBlock(lockers).getMeta()), lockers.x, lockers.y, lockers.z);
    });

    //Stepladders
    readStateSilently(getServerFromWorld(world), "gameData").stepladders.forEach(function(stepladder) {
        world.removeBlock(stepladder[0], stepladder[1], stepladder[2]);
    });
}

function generate(world) {
    //let blockIds = ["spipevalve", "vent", "fuseboxon", "ypipe_fix", "lamp1_fix", "pwire1", "server_fix", "prespanel_done"];
    //let blockArrays = [spipes, vents, fuseBoxes, ypipes, lamps, wires, servers, pressures];

    //blockIds.forEach(function(blockId, index) {
    //    let blockArray = blockArrays[index];

    //    blockArray.forEach(function(block) {
    //        world.setBlock(mappet.createBlockState("trials:" + blockId, block[1]), block[0].x, block[0].y, block[0].z);
    //    });
    //});

    let lootMap = {};

    randomInstance = new Random(getServerFromWorld(world).getStates().getNumber("seed"));

    if (random() < 0.5) {
        lootMap["crowbar"] = ["outside"];

        colors.forEach(function(color) {
            let type = randomElement(keySpawnTable[color]);

            if (!lootMap.hasOwnProperty("key" + color)) {
                lootMap["key" + color] = [];
            }
            lootMap["key" + color].push(type + (1 + Math.floor(random(2))));
        });
    } else {
        let outsideKey = randomElement(colors);

        lootMap["key" + outsideKey] = ["outside"];

        let remainingKeys = [];

        colors.forEach(function(color) {
            if (color != outsideKey) {
                remainingKeys.push(color);
            }
        });

        let startingKey = randomElement(remainingKeys);
        let otherKey = remainingKeys[0] != startingKey ? remainingKeys[0] : remainingKeys[1];

        lootMap["key" + startingKey] = [];

        if (outsideKey == "blue") {
            lootMap["key" + startingKey].push(outsideKey + (1 + Math.floor(random(2))));
        } else {
            for (let i = 1; i <= roomCount; i++) {
                lootMap["key" + startingKey].push(outsideKey + i);
            }
        }
        
        lootMap["key" + otherKey] = [];

        if (startingKey == "blue") {
            lootMap["key" + otherKey].push(startingKey + (1 + Math.floor(random(2))));
        } else {
            for (let i = 1; i <= roomCount; i++) {
                lootMap["key" + otherKey].push(startingKey + i);
            }
        }

        let crowbar = randomElement([startingKey, otherKey]);

        if (crowbar.startsWith("blue")) {
            lootMap["crowbar"] = [crowbar + (1 + Math.floor(random(2)))];
        } else {
            lootMap["crowbar"] = [crowbar + 1, crowbar + 2];
        }
    }

    lootMap["stepladderitem"] = [randomElement(colors) + (1 + Math.floor(random(2)))];
    lootMap["keyred"] = [randomElement(colors) + (1 + Math.floor(random(2)))];
    lootMap["denaturat"] = [randomElement([randomElement(colors) + (1 + Math.floor(random(2))), "outside"])];

    let playersCount = getServerFromWorld(world).getAllPlayers().length;

    if (playersCount > 2) {
        for (let i = 0; i < (playersCount - 2); i++) {
            if (lootMap["stepladderitem"].length < 3) {
                lootMap["stepladderitem"].push(randomElement(colors) + (1 + Math.floor(random(2)))); 
            }
        }
    }

    lootMap["hatchitem"] = [];

    for (let i = 0; i < 5; i++) {
        lootMap["hatchitem"].push(randomElement([randomElement(colors) + (1 + Math.floor(random(2))), "outside"]));
    }
    genLoot(world, lootMap);
    world.spawnNpc("ghost", "male", 26.5, 24.5, 7.5);
    let gameData = readStateSilently(getServerFromWorld(world), "gameData");
    gameData.time[0] = 1;
    getServerFromWorld(world).getStates().setString("gameData", JSON.stringify(gameData));
}

function spawnCard(c, cardType) { //monique trials:cardmonique
    if (cardType == "jimmy") {
        let randomHatch = hatches[Math.floor(mappet.random(0, hatches.length))];

        let randomX = 0
        let randomZ = 0
        Math.random() < 0.5 ? randomX = mappet.random(0, 0.9) : randomZ = mappet.random(0, 0.9)

        if (randomX < 0.6 && randomZ < 0.6) {
            Math.random() < 0.5 ? randomX = mappet.random(0.6, 0.9) : randomZ = mappet.random(0.6, 0.9)
        }
        let pos = mappet.vector(
            randomHatch.x + 0.5 + randomX * (Math.random() < 0.5 ? -1 : 1),
            randomHatch.y + 1.5,
            randomHatch.z + 0.5 + randomZ * (Math.random() < 0.5 ? -1 : 1)
        )
        spawnItem("trials:cardjimmy", pos, c.getServer().getWorld(0), null, 1);
    }
    if (cardType == "monique") {
        let randomWire = wires[Math.floor(mappet.random(0, wires.length))][0];

        let randomX = 0
        let randXdirect = (Math.random() < 0.5 ? -1 : 1)
        let randomZ = 0
        let randZdirect = (Math.random() < 0.5 ? -1 : 1)
        Math.random() < 0.5 ? randomX = mappet.random(0, 0.9) : randomZ = mappet.random(0, 0.9)

        if (randomX < 0.6 && randomZ < 0.6) {
            Math.random() < 0.5 ? randomX = mappet.random(0.6, 0.9) : randomZ = mappet.random(0.6, 0.9)
        }
        let pos = mappet.vector(
            randomWire.x + 0.5 + randomX * randXdirect,
            randomWire.y + 1.5,
            randomWire.z + 0.5 + randomZ * randZdirect
        )
        if (c.getServer().getWorld(0).getBlock(floor(mappet.vector(pos.x, pos.y - 1, pos.z))).getBlockId().startsWith("trials:pwire")) {
            randomX >= 0.6 ? pos.z += mappet.random(0.6, 0.9) * (Math.random() < 0.5 ? -1 : 1) : pos.x += mappet.random(0.6, 0.9) * (Math.random() < 0.5 ? -1 : 1)
        }

        spawnItem("trials:cardmonique", pos, c.getServer().getWorld(0), null, 1);
    }
}

function halfPhase(c) {
    let world = c.getServer().getWorld(0);
    let lootPos = findFreePosition(world, lootSpawnPoints["outside"]);
    spawnItem("trials:denaturat", mappet.vector(lootPos.x + mappet.random(0.3, 0.7), lootPos.y, lootPos.z + mappet.random(0.3, 0.7)), world, null, 1)
    world.spawnNpc("ghost", "female", 26.5, 24.5, 5.5);
    c.scheduleScript(200, function(x) {
        playVoice(c, "dsp_gamehalf" + Math.floor(mappet.random(1, 3)), mappet.vector(6, 12, 13), 1)
    })
}

function end(c) {
    c.getServer().getStates().reset("!computerBlock")
    c.getServer().getStates().reset("!safeZoneFirstWait")
    c.getServer().getStates().reset("!firstTaskDsp")
    c.getServer().getStates().reset("seed");
    c.getServer().getStates().reset("!GAME_STATUS");
    let computer = JSON.parse(c.getServer().getStates().getString("computer"));
    let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));
    let gameData = JSON.parse(c.getServer().getStates().getString("gameData"));
    let world = c.getServer().getWorld(0);
    let players = Java.from(c.getServer().getAllPlayers());
    let startliftBox = mappet.box(8, 23.8, 21, 11, 28, 25.6);
    let liftBox = mappet.box(11, 16.8, 24, 7, 20, 20);

    gameData.time[0] = 0;
    c.getServer().getStates().setString("gameData", JSON.stringify(gameData));

    computer.wait = "";
    computer.overTime = 0;
    c.getServer().getStates().setString("computer", JSON.stringify(computer))
    c.scheduleScript(80, function(x) {
        world.playSound("mp.sounds:trs.events.elevator_rideinside", 9, 1000, 22, 99999, 1);

        for (let i in players) {
            let player = players[i]
            let pos = player.getPosition();
            player.applyPotion(mappet.getPotion("weakness"), 99999, 0, false);
            if (liftBox.contains(pos)) {
                player.rotateTo("bounce_out", 5, player.getPitch() - 8, player.getYaw(), player.getYawHead());
            }
        }
    })
    c.scheduleScript(90, function(x) {
        playVoice(c, "dsp_gameend" + Math.floor(mappet.random(1, 3)), mappet.vector(9, 20, 22), 1)
    })
    c.scheduleScript(200, function(x) {
        for (let i in players) {
            let player = players[i]
            let pos = player.getPosition();
            player.applyPotion(mappet.getPotion("weakness"), 99999, 0, false);
            if (liftBox.contains(pos)) {
                player.setupHUD("transition")
                player.changeHUDMorph("transition", 0, mappet.createMorph("{Loop:1,List:[{Random:0.0f,SetDuration:0b,Morph:{Color:0,Animation:{Interp:18,Animates:1b,Duration:0},Texture:\"b.a:trs/ui/white_square.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:-16777216,Animation:{Interp:18,Animates:1b,Duration:2},Texture:\"b.a:trs/ui/white_square.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:2.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:0,Animation:{Interp:18,Animates:1b,Duration:2},Texture:\"b.a:trs/ui/white_square.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:2.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:-16777216,Animation:{Interp:18,Animates:1b,Duration:1},Texture:\"b.a:trs/ui/white_square.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:1.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:-16777216,Animation:{Interp:21,Animates:1b,Duration:5},Texture:\"b.a:trs/ui/white_square.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:7.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:0,Animation:{Interp:18,Animates:1b,Duration:3},Texture:\"b.a:trs/ui/white_square.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:3.0f,EndPoint:1b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"));
                player.rotateTo("bounce_out", 5, player.getPitch() + 8, player.getYaw(), player.getYawHead());
                c.scheduleScript(6, function(x) {
                    player.setPosition(pos.x, pos.y + 8, pos.z)
                    let inventory = player.getInventory();
                    for (let i = 0; i < inventory.size(); i++) {
                        let stack = inventory.getStack(i);
                        if (stack.getItem().getId() == "trials:gbattery0" || stack.getItem().getId() == "trials:gbattery1") {
                            stack.setCount(0)
                        }
                    }
                })
            }
        }
        let liftBlock = world.getTileEntity(9, 28, 22);
        let liftCurrentMorph = mappet.toNBT(liftBlock.getMorph());
        liftCurrentMorph.getCompound("Pose").setCompound("Pose", mappet.createCompound('{door2:{X:23.0f},bb_main:{},door1:{X:-23.0f},lamp:{G:1.0f}}'))
        liftBlock.setMorph(mappet.createMorph(liftCurrentMorph))
        liftBlock.sendToAll(true)
        world.playSound("mp.sounds:trs.events.elevator_open", 9, 26, 24, 1.0, 1);
        c.scheduleScript(35, function() {
            world.fill(mappet.createBlockState("minecraft:air"), 9, 25, 24, 9, 27, 24)
        })
        c.scheduleScript(45, function() {
            world.fill(mappet.createBlockState("minecraft:air"), 10, 25, 24, 10, 27, 24);
            world.fill(mappet.createBlockState("minecraft:air"), 8, 25, 24, 8, 27, 24);
        })
        c.getServer().executeScript("game.js", "showResults", c);
        c.scheduleScript(120, function(x) {
            players.forEach(function(player) {
                player.applyPotion(mappet.getPotion("jump_boost"), 30, 128, false);
                for (let i = 0; i <= 30; i++) {
                    c.scheduleScript(i, function(x) {
                        if (startliftBox.contains(player.getPosition()))
                            player.addMotion(0, 0, 0.1)
                    })
                }
            })
        })
        c.scheduleScript(150, function(x) {
            let liftCurrentMorph = mappet.toNBT(liftBlock.getMorph());
            let barrier = mappet.createCompound("{grid:8,id:\"minecraft:littletilestileentity\",content:{tiles:[{box:[I;0,0,0,8,8,1],block:\"minecraft:barrier\"}],children:[]}}")
            world.fillTileEntities(10, 27, 24, 8, 25, 24, mappet.createBlockState("littletiles:blocklittletiles"), barrier);
            liftCurrentMorph.getCompound("Pose").setCompound("Pose", mappet.createCompound('{door2:{},bb_main:{},door1:{},lamp:{G:1.0f}}'))
            liftBlock.setMorph(mappet.createMorph(liftCurrentMorph))
            world.playSound("mp.sounds:trs.events.elevator_close", 9, 28, 24, 1.0, 1);
            liftBlock.sendToAll(true)
            c.scheduleScript(90, function(x) {
                c.getServer().executeScript("game.js", "resetGame", c, 0, 1, 1, 0, 0);
            })
        })
    });
}


function main(c) {
    let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));
    let lang = gameSettings.language;

    let computer = {
        "balance": Math.round(mappet.random(1, 50)),
        "healing": "",
        "wait": "",
        "overTime": 0,
        "app": "",
        "taskCount": 0,
        "currentBonus": gameSettings.bonus
    };

    let gameData = {
        "currentTask": "",
        "taskPointsLeft": 0,
        "randomSoundTimer": 0,
        "time": [0, 0],
        "stepladders": []
    };

    let world = c.getServer().getWorld(0)
    let seed = System.currentTimeMillis();
    let players = Java.from(c.getServer().getAllPlayers());
    let liftBlock = world.getTileEntity(9, 28, 22);
    let startliftBox = mappet.box(8, 23, 21, 11, 28, 24);

    //PLAYERS
    players.forEach(function(player) {
        let entityData = player.getEntityData();
        let playerData = {
            "hp": 2,
            "doneTasks": 0,
            "pose": Math.floor(mappet.random(pcPoses.length))
        };

        player.getStates().setString("playerData", JSON.stringify(playerData));
        player.setGameMode(2);
        player.setHp(20);
    });

    c.getServer().getMinecraftServer().func_147139_a(Java.type("net.minecraft.world.EnumDifficulty").PEACEFUL);

    statisticAdd(world, "totalSessions", 1);
    //STATES
    c.getServer().getStates().reset("!startLiftWait");
    c.getServer().getStates().setString("!halfPhaseWait", "true");
    c.getServer().getStates().setString("!liftLeftBriefing", "wait");
    c.getServer().getStates().setString("!safeZoneFirstWait", "true");
    c.getServer().getStates().setString("!firstTaskDsp", "true");
    c.getServer().getStates().setString("!computerBlock", "true");
    c.getServer().getStates().setNumber("seed", seed);
    c.getServer().getStates().setNumber("app", 100);

    //====
    //REMOVE ALL ENTITIES
    c.getServer().executeScript("game.js", "regenPassages", world);

    //LIFT CLOSE
    let liftCurrentMorph = mappet.toNBT(liftBlock.getMorph());
    let barrier = mappet.createCompound("{grid:8,id:\"minecraft:littletilestileentity\",content:{tiles:[{box:[I;0,0,0,8,8,1],block:\"minecraft:barrier\"}],children:[]}}")
    world.fillTileEntities(10, 27, 24, 8, 25, 24, mappet.createBlockState("littletiles:blocklittletiles"), barrier);
    liftCurrentMorph.getCompound("Pose").setCompound("Pose", mappet.createCompound('{door2:{},bb_main:{},door1:{},lamp:{G:1.0f}}'))
    liftBlock.setMorph(mappet.createMorph(liftCurrentMorph))
    world.playSound("mp.sounds:trs.events.elevator_close", 9, 16, 24, 1.0, 1);

    //FLOOR MORPH
    let floorMorph = mappet.toNBT(world.getTileEntity(9, 20, 26).getMorph());
    floorMorph.setString("Label", tl("world.floor", lang) + " " + Math.floor(mappet.random(0, 100)));
    world.getTileEntity(9, 20, 26).setMorph(mappet.createMorph(floorMorph));
    world.getTileEntity(9, 20, 26).sendToAll(true);


    if (gameSettings.briefing) c.scheduleScript(20, function(x) {
        playVoice(c, "dsp_briefing1", mappet.vector(9, 28, 22), 4)
    })

    c.scheduleScript(95, function(x) {
        world.playSound("mp.sounds:trs.events.elevator_rideinside", 9, 28, 22, 1.0, 1);
        for (let i in players) {
            let player = players[i]
            let pos = player.getPosition();
            if (startliftBox.contains(pos)) {
                player.rotateTo("bounce_out", 5, player.getPitch() - 8, player.getYaw(), player.getYawHead());
            }
        }
    })

    c.scheduleScript(220, function(x) {
        for (let i in players) {
            let player = players[i]
            let pos = player.getPosition();
            player.applyPotion(mappet.getPotion("slowness"), 99999, 0, false);
            if (startliftBox.contains(pos)) {
                player.setupHUD("transition")
                player.changeHUDMorph("transition", 0, mappet.createMorph("{Loop:1,List:[{Random:0.0f,SetDuration:0b,Morph:{Color:0,Animation:{Interp:18,Animates:1b,Duration:0},Texture:\"b.a:trs/ui/white_square.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:-16777216,Animation:{Interp:18,Animates:1b,Duration:2},Texture:\"b.a:trs/ui/white_square.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:2.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:0,Animation:{Interp:18,Animates:1b,Duration:2},Texture:\"b.a:trs/ui/white_square.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:2.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:-16777216,Animation:{Interp:18,Animates:1b,Duration:1},Texture:\"b.a:trs/ui/white_square.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:1.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:-16777216,Animation:{Interp:21,Animates:1b,Duration:5},Texture:\"b.a:trs/ui/white_square.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:7.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Color:0,Animation:{Interp:18,Animates:1b,Duration:3},Texture:\"b.a:trs/ui/white_square.png\",Name:\"blockbuster.image\",ForcedSettings:0b},Duration:3.0f,EndPoint:1b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}"));
                player.rotateTo("bounce_out", 5, player.getPitch() + 8, player.getYaw(), player.getYawHead());
            }
        }
        c.scheduleScript(6, function(x) {
            for (let i in players) {
                let player = players[i]
                let pos = player.getPosition();
                if (startliftBox.contains(pos)) player.setPosition(pos.x, pos.y - 8, pos.z)
            }
            world.getEntities(11 - 10, 20 - 10, 20 - 10, 11 + 10, 20 + 10, 20 + 10, true).forEach(function(ent) {
                if (ent != undefined && startliftBox.contains(ent.getPosition())) {
                    if (ent.isNpc() && ent.getNpcId() == "item" && "trials:gbattery1" == ent.getEntityData().getString("id")) {
                        let entPos = ent.getPosition()
                        ent.setPosition(entPos.x, entPos.y - 8, entPos.z)
                    }
                }
            })
            let computer = JSON.parse(c.getServer().getStates().getString("computer"));
            computer.healing = "startPlayers";
            c.getServer().getStates().setString("computer", JSON.stringify(computer))
        })
    })

    c.scheduleScript(240, function(x) {
        c.scheduleScript(40, function(x) {
            lift(c, true)
        })
        c.scheduleScript(240, function(x) {
            let computer = JSON.parse(c.getServer().getStates().getString("computer"));
            if (computer.healing == "") return;
            computer.overTime = 1;
            c.getServer().getStates().setString("computer", JSON.stringify(computer))
        })
    })

    liftBlock.sendToAll(true)
    //=====

    //GENERATE TASKS
    let task = Task.generateTasks(Object.keys(baseTasks).map(function(element) {
        return new Task(element);
    }).sort(function() Math.random() - 0.5), JSON.parse(c.getServer().getStates().getString("gameSettings")).taskGenerateCount)

    c.getServer().getStates().setString("tasks", JSON.stringify(task));

    gameData.currentTask = JSON.parse(c.getServer().getStates().getString("tasks"))[0].id
    computer.taskCount = Math.floor(mappet.random(baseTasks[gameData.currentTask][1][0], baseTasks[gameData.currentTask][1].length == 2 ? baseTasks[gameData.currentTask][1][1] : baseTasks[gameData.currentTask][2].length));
    gameData.taskPointsLeft = computer.taskCount;
    c.getServer().getStates().setString("computer", JSON.stringify(computer));
    c.getServer().getStates().setString("gameData", JSON.stringify(gameData));
    //==========

    world.setBlock(mappet.createBlockState("trials:app", 3), 11, 12, 7);
}

function genLoot(world, lootMap) {
    let items = Object.keys(lootMap);
    let lootSpawnMap = cloneObject(lootSpawnPoints);

    items.forEach(function(item) {
        lootMap[item].forEach(function(location) {
            let posMap = null;

            if (location == "outside") {
                posMap = lootSpawnMap["outside"];
            } else {
                let index = location[location.length - 1] - 1;
                let id = location.substring(0, location.length - 1);

                posMap = lootSpawnMap[id][index];
            }

            if (posMap.length == 0)
                return;

            let randomItemPos = findFreePosition(world, posMap);
            let entity = spawnItem("trials:" + item, randomItemPos.add(mappet.vector(0.5, 0, 0.5)), world);

            // entity.setRotations(0, 0, random(180));

            if (lootMap[item].length == 2 && !location.startsWith("blue") && !contains(taskItems, item)) {
                entity.getEntityData().setBoolean("Pair", true);
            }

            //posMap.splice(indexOfVector(posMap, randomItemPos), 1);
        });
    });
}

function randomElement(array) {
    return array[Math.floor(random(array.length))];
}

function random(min, max) {
    if (min == null) {
        return randomInstance.nextDouble();
    } else if (max == null) {
        return randomInstance.nextDouble() * min;
    }
    return min + randomInstance.nextDouble() * (max - min);
}

function appDisable(c) {
    let world = c.getServer().getWorld(0);
    let appMorph = mappet.toNBT(world.getTileEntity(11, 14, 7).getMorph());

    if (world.getBlock(11, 12, 7).getBlockId() == "trials:app_on") {
        playSoundToPlayers(c, "mp.sounds:trs.interact.app_disabled", mappet.vector(11, 12, 7), "block", 1, 1.0)
        playSoundToPlayers(c, "mp.sounds:trs.interact.app_beep", mappet.vector(11, 12, 7), "block", 0.5, 0.6)
    }
    world.setBlock(mappet.createBlockState("trials:app_off", 3), 11, 12, 7);
    appMorph.setString("Label", "[6⚠")
    world.getTileEntity(11, 14, 7).setMorph(mappet.createMorph(appMorph));
    world.getTileEntity(11, 14, 7).sendToAll(true);
    world.getTileEntity(11, 14, 7).getTileData().setInt("LoopSound", 2);
    world.getTileEntity(11, 14, 7).getTileData().setBoolean("AppBeep", true);
    world.stopSound("mp.sounds:trs.loops.app_loop");

    szDoorsCheck(c);

}

function szDoorsCheck(c) {
    let world = c.getServer().getWorld(0);
    let doors = [{
            pos: mappet.vector(9, 12, 6),
            meta: 2
        },
        {
            pos: mappet.vector(9, 12, 14),
            meta: 3
        }
    ];

    let isLocked = world.getBlock(11, 12, 7).getBlockId() == "trials:app_on";

    doors.forEach(function(door) {
        let currentBlock = world.getBlock(door.pos);

        if (isLocked) {
            var newBlock = currentBlock.getBlockId() == "trials:doorsz" ? "trials:doorsznopass" :
                currentBlock.getBlockId() == "trials:doorszopen" ? "trials:doorsznopassopen" :
                null;
        } else {
            var newBlock = currentBlock.getBlockId() == "trials:doorsznopass" ? "trials:doorsz" :
                currentBlock.getBlockId() == "trials:doorsznopassopen" ? "trials:doorszopen" :
                null;
        }

        if (newBlock) {
            world.setBlock(mappet.createBlockState(newBlock, door.meta), door.pos.x, door.pos.y, door.pos.z);
        }
    });
}

function resetGame(c, transition, resEnt, resPl, tpPlayers, closeLift) {
    try {
        if (transition == undefined) transition = true
        if (resEnt == undefined) resEnt = true
        if (resPl == undefined) resPl = true
        if (tpPlayers == undefined) tpPlayers = true
        if (closeLift == undefined) closeLift = true
        // let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));
        let safeZoneBox = mappet.box(-1, 24, 24, 24, 31, 54);
        let computer = {
            "balance": 0,
            "healing": "",
            "wait": "",
            "overTime": 0,
            "app": "",
            "taskCount": 0,
            "currentBonus": 100
        };
        let gameData = {
            "currentTask": "",
            "taskPointsLeft": 0,
            "randomSoundTimer": 0,
            "time": [0, 0],
            "stepladders": []
        }
        let world = c.getServer().getWorld(0)
        let liftBlock = world.getTileEntity(9, 28, 22);
        let players = Java.from(c.getServer().getAllPlayers());

        if (transition) {
            players.forEach(function(player) {
                player.setupHUD("transition")
            })
            c.scheduleScript(15, function() {
                reset()
            })
        } else {
            reset()
        }

        function reset() {
            players = Java.from(c.getServer().getAllPlayers());
            //REMOVE ALL ENTITIES 
            if (resEnt) {
                c.getServer().getEntities("@e[type=mappet:npc]").forEach(function(entity) {
                    let ePos = entity.getPosition();
                    if (!safeZoneBox.contains(ePos) || (entity.isNpc() && entity.getNpcId() == "corpse")) {
                        entity.remove()
                    }
                });
            }

            //PLAYERS
            if (resPl) {
                players.forEach(function(player) {
                    // let entityData = player.getEntityData();
                    let playerData = {
                        "hp": 2,
                        "doneTasks": 0,
                        "pose": Math.floor(mappet.random(pcPoses.length))
                    }
                    player.getStates().reset("voted");
                    player.getStates().setString("playerData", JSON.stringify(playerData));
                    player.applyPotion(mappet.getPotion("slowness"), 99999, 0, false);
                    player.applyPotion(mappet.getPotion("weakness"), 99999, 0, false);
                    player.setHp(20);
                    if (player.getGameMode() != 2 || !safeZoneBox.contains(player.getPosition())) {
                        player.getInventory().clear();
                        player.setPosition(9.5 + Math.round(mappet.random(0, 2)) * (Math.random() > 0.5 ? -1 : 1), 25, 28.5 + Math.round(mappet.random(0, 2)) * (Math.random() > 0.5 ? -1 : 1));
                    }
                    if (tpPlayers) {
                        player.setPosition(9.5 + Math.round(mappet.random(0, 1)) * (Math.random() > 0.5 ? -1 : 1), 25, 28.5 + Math.round(mappet.random(0, 4)) * (Math.random() > 0.5 ? -1 : 1))
                    }
                    player.setGameMode(2);
                });
            }

            if (closeLift) {
                let liftCurrentMorph = mappet.toNBT(liftBlock.getMorph());
                let barrier = mappet.createCompound("{grid:8,id:\"minecraft:littletilestileentity\",content:{tiles:[{box:[I;0,0,0,8,8,1],block:\"minecraft:barrier\"}],children:[]}}")
                world.fillTileEntities(10, 27, 24, 8, 25, 24, mappet.createBlockState("littletiles:blocklittletiles"), barrier);
                liftCurrentMorph.getCompound("Pose").setCompound("Pose", mappet.createCompound('{door2:{},bb_main:{},door1:{},lamp:{G:1.0f}}'));
                liftBlock.setMorph(mappet.createMorph(liftCurrentMorph));
                liftBlock.sendToAll(true);
            }

            c.getServer().executeScript("game.js", "regenPassages", world);
            c.getServer().getStates().setString("computer", JSON.stringify(computer));
            c.getServer().getStates().setString("gameData", JSON.stringify(gameData));
            //STATES
            c.getServer().getStates().reset("timer");
            c.getServer().getStates().reset("voted");
            c.getServer().getStates().reset("!GAME_STATUS");
            c.getServer().getStates().reset("!startLiftWait");
            c.getServer().getStates().reset("!halfPhaseWait");
            c.getServer().getStates().reset("!liftLeftBriefing");
            c.getServer().getStates().reset("!safeZoneFirstWait");
            c.getServer().getStates().reset("!firstTaskDsp");
            c.getServer().getStates().reset("!computerBlock");
            c.getServer().getStates().reset("server1");
            c.getServer().getStates().reset("server2");
            c.getServer().getStates().reset("seed");
            c.getServer().getStates().setNumber("app", 100);

            c.getServer().executeScript("game.js", "appDisable");
            lift(c, false)

            c.getServer().getMinecraftServer().func_147139_a(Java.type("net.minecraft.world.EnumDifficulty").PEACEFUL);
        }
    } catch (e) {
        c.send(e)
    }
}

function showResults(c, result) {
    c.scheduleScript(15, function() {
        try{
        if (result === undefined) result = true;
        const tl = translate;
        let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));
        let gameData = JSON.parse(c.getServer().getStates().getString("gameData"));
        let lang = gameSettings.language
        let players = Java.from(c.getServer().getAllPlayers())

        let sortedPlayers = players.slice().sort(function(a, b) {
            const aData = JSON.parse(a.getStates().getString("playerData"));
            const bData = JSON.parse(b.getStates().getString("playerData"));
            return bData.doneTasks - aData.doneTasks;
        });

        let compound = mappet.createCompound('{Skin:"b.a:empty/skins/texture.png",BodyParts:[],Settings:{Hands:0b,Speed:0.1f,Action:"null",ShadowOption:1,Abilities:[],Updates:1b,HP:20,Attack:"null",Hostile:1b},Name:"blockbuster.empty",ForcedSettings:1b}')

        !result ? c.getServer().getStates().add("etats", 1) : c.getServer().getStates().reset("etats");

        players.forEach(function(p, i) {
            let pSett = readStateSilently(p, "settings")
            compound.getList("BodyParts").addCompound(mappet.createCompound('{T:[0f,' + (i * 0.4) + 'f,0f],Limb:"cube",Morph:{Background:1694498816,Label:"[' + pSett.chatColor + p.getName() + '[r: ' +
                (tl(sortedPlayers[0].isSame(p) && JSON.parse(p.getStates().getString("playerData")).doneTasks != 0 ? "ui.pc.good" : (JSON.parse(sortedPlayers[0].getStates().getString("playerData")).doneTasks / 2) <= (JSON.parse(p.getStates().getString("playerData")).doneTasks) ? "ui.pc.normal" : "ui.pc.bad", lang)) +
                '[r, ' + (JSON.parse(p.getStates().getString("playerData")).hp > 0 ? tl("ui.result.winner", lang) : tl("ui.result.loser", lang)) + '",AnchorX:0f,Name:"label",ForcedSettings:0b}}'))
        })
        let phrase;
        if (result) {
            phrase = "win"
        } else if (c.getServer().getStates().getNumber("etats") < 5) {
            phrase = "lose"
        } else {
            phrase = "motivation", c.getServer().getStates().reset("etats")
        }
        players.forEach(function(p) {
            const totalSeconds = gameData.time[1];
            const minutes = Math.floor(totalSeconds / 60);
            const seconds = totalSeconds % 60;
            if (!p.getDisplayedHUDs().has("gameResult"))
                p.setupHUD("gameResult")
            p.changeHUDMorph("gameResult", 0, mappet.createMorph("{Background:1694498816,Color:" + tl("ui.result." + phrase, lang).split("#")[1] + ",Label:\"" + tl("ui.result." + phrase, lang).split("#")[0] + "\",Shadow:1b,Name:\"label\",ForcedSettings:0b}"))
            p.changeHUDMorph("gameResult", 1, mappet.createMorph("{Background:1694498816,Label:\"[7" + (tl("ui.pc.difficulty", lang) + ": [r" + tl("ui.pc.diff." + gameSettings.difficulty, lang) || gameSettings.difficulty) + "\",AnchorX:0.0f,Name:\"label\",ForcedSettings:0b}"))
            p.changeHUDMorph("gameResult", 2, mappet.createMorph("{Background:1694498816,Label:\"[7" + tl("ui.result.time", lang) + ": [r" + minutes + " : " + seconds + "\",AnchorX:1.0f,Name:\"label\",ForcedSettings:0b}"))
            p.changeHUDMorph("gameResult", 3, mappet.createMorph(compound))
        })
    }catch(e){c.send(e)}
    })

}
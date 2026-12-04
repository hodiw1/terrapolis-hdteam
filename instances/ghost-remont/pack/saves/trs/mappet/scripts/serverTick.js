function main(c) {
    // ------PLAYERS-------
    let players = Java.from(c.getServer().getAllPlayers());

    if (c.getServer().getStates().has("timer")) {
        c.getServer().getStates().add("timer", -20)
        if (c.getServer().getStates().getNumber("timer") <= 0) {
            c.getServer().getStates().reset("timer")
        }
    }

    for (let i in players) {
        let player = players[i]
        let pos = player.getPosition()
        player.executeScript("player.js", "lowHealthEffect")
        player.executeScript("player.js", "highlighting")
        
        //=================TIMER_HUD======================
        if (c.getServer().getStates().has("timer")) {
            if (!player.getDisplayedHUDs().has("time")) 
                player.setupHUD("time")
            const totalSeconds = Math.floor(c.getServer().getStates().getNumber("timer") / 20);
            const minutes = Math.floor(totalSeconds / 60);
            const seconds = totalSeconds % 60;
            player.changeHUDMorph("time", 0, mappet.createMorph('{Color:16711680,Label:"'+ minutes +' : '+ seconds +'",Shadow:1b,AnchorX:1.0f,Name:"label",ForcedSettings:0b}'))
        } else if (player.getDisplayedHUDs().has("time")) {
            player.closeHUD("time")
        }
    }
    
    

    //---------------------------------

    let states = c.getServer().getStates();
    let gameSettings = readStateSilently(c.getServer(), "gameSettings");
    let computer = readStateSilently(c.getServer(), "computer");
    let gameData = readStateSilently(c.getServer(), "gameData");
    let world = c.getServer().getWorld(0);
    
    if (gameData.time[0] != 0) {
        gameData.time[1]++;
        states.setString("gameData", JSON.stringify(gameData));
    }

    //------APP------
    if (world.getBlock(11, 12, 7).getBlockId() == "trials:app_on") {
        let appMorph = mappet.toNBT(world.getTileEntity(11, 14, 7).getMorph());
        let appNBT = world.getTileEntity(11, 14, 7);

        if (states.getNumber("app") > 0) {
            states.add("app", -gameSettings.tickAppDischarge);

            appNBT.getTileData().setInt("LoopSound", appNBT.getTileData().getInt("LoopSound") + 1)
            appMorph.setString("Label", "[6" + Math.ceil(states.getNumber("app")) + "[r%");
            world.getTileEntity(11, 14, 7).setMorph(mappet.createMorph(appMorph));
            world.getTileEntity(11, 14, 7).sendToAll(true);
            if (appNBT.getTileData().getBoolean("AppBeep") == true) {
                playSoundToPlayers(c, "mp.sounds:trs.interact.app_beep", mappet.vector(11, 12, 7), "ambient", 1, 1.0)
                appNBT.getTileData().setBoolean("AppBeep", false);
            }
            if (appNBT.getTileData().getInt("LoopSound") >= 2) {
                appNBT.getTileData().setInt("LoopSound", 0);
                playSoundToPlayers(c, "mp.sounds:trs.loops.app_loop", mappet.vector(11, 12, 7), "ambient", 0.5, 1.0)
                world.displayMorph(mappet.createMorph("{Scheme:\"trs_app\",Name:\"snowstorm\",ForcedSettings:0b}"), 40, 9, 13, 10);
            }
        } else {
            c.getServer().executeScript("game.js", "appDisable");
        }
    }
    //----FIRST IN SAFEZONE-------
    if (c.getServer().getStates().has("!safeZoneFirstWait")) {

        let safeZoneBox = mappet.box(14, 10, 14, 6, 14, 7);
        let playerInSafeZone = false
        world.getEntities(11 - 10, 20 - 10, 20 - 10, 11 + 10, 20 + 10, 20 + 10, true).forEach(function(ent) {

            if (ent != undefined && safeZoneBox.contains(ent.getPosition())) {
                if (ent.isPlayer() && ent.getGameMode() == 3) return
                if (ent.isPlayer()) {
                    playerInSafeZone = true
                }
            }
        })
        if (playerInSafeZone) {
            c.getServer().getStates().reset("!safeZoneFirstWait")
            if (gameSettings.briefing) {
                playVoice(c, "dsp_insafezone", mappet.vector(9, 15, 10), 1)
                c.scheduleScript(240, function(x) {
                    gameData = JSON.parse(x.getServer().getStates().getString("gameData"));
                    computer = JSON.parse(x.getServer().getStates().getString("computer"));

                    c.getServer().getStates().reset("!computerBlock")
                    c.getServer().executeScript("game.js", "spawnCard", c, "jimmy");
                    c.getServer().executeScript("game.js", "generate", world);
                    c.getServer().executeScript("game.js", "taskUpdate", world, gameData.currentTask, computer.taskCount);
                })
                c.scheduleScript(50, function(x) {
                    world.playSound("mp.sounds:trs.events.lights" + Math.floor(mappet.random(1, 7)), 11, 13, 7, 1, 1)
                    world.setBlock(mappet.createBlockState("trials:lampwall1a_off", 3), 11, 13, 7)
                    world.displayMorph(mappet.createMorph("{LightValue:8,UUID:\"6381cff5-b13a-4833-91e4-9f7a06b8384d\",Name:\"light\",ForcedSettings:0b}"), 2, 11, 13, 7);
                    c.scheduleScript(5, function(x) {
                        world.playSound("mp.sounds:trs.events.lights" + Math.floor(mappet.random(1, 7)), 11, 13, 7, 1, 1)
                        world.setBlock(mappet.createBlockState("trials:lampwall1a", 3), 11, 13, 7)

                        world.displayMorph(mappet.createMorph("{LightValue:10,UUID:\"6381cff5-b13a-4833-91e4-9f7a06b8384d\",Name:\"light\",ForcedSettings:0b}"), 2, 11, 13, 7);
                        //tutorial end
                        if (c.getServer().getStates().has("!firstTime")) {
                            c.getServer().getStates().reset("!firstTime");
                        }
                    })
                })
            } else {
                c.getServer().getStates().reset("!safeZoneFirstWait");
                c.getServer().getStates().reset("!computerBlock");
            }
        }

    }
    //----START_LIFT-------
    players = Java.from(c.getServer().getAllPlayers());
    let liftBlock = world.getTileEntity(9, 28, 22);
    let startliftBox = mappet.box(8, 23.8, 21, 11, 28, 23.7);
    let entities = [];
    let Players = [];

    world.getEntities(11 - 10, 20 - 10, 20 - 10, 11 + 10, 20 + 10, 20 + 10, true).forEach(function(ent) {
        if (ent != undefined && startliftBox.contains(ent.getPosition())) { //&& ent.getStates().getString("name") == computer.healing
            if (ent.isPlayer() && ent.getGameMode() == 3) {
                return
            }
            entities.push(ent)
            if (ent.isPlayer()) {
                Players.push(ent)
            }
        }
    })

    if (c.getServer().getStates().getString("!startLiftWait") == "wait" && Players.length == players.length) {
        c.getServer().executeScript("game.js")
    }

    //----LIFT-------
    liftBlock = world.getTileEntity(9, 20, 22);
    entities = [];
    let allAlivePlayers = [];
    let alivePlayers = [];
    let deadPlayers = [];
    let liftBox = mappet.box(11, 16.8, 24, 7, 20, 20);
    let liftTriggerBox = mappet.box(11, 16.8, 25, 8, 20, 21);
    let appEnt;
    let app = false
    for (let i in players) {
        if (JSON.parse(players[i].getStates().getString("playerData")).hp > 0) allAlivePlayers.push(players[i])
    }
    world.getEntities(11 - 10, 20 - 10, 20 - 10, 11 + 10, 20 + 10, 20 + 10, true).forEach(function(ent) {
        if (ent != undefined && liftTriggerBox.contains(ent.getPosition())) { 
            if (ent.isPlayer() && ent.getGameMode() == 3) {
                return
            }
            entities.push(ent)
            if (ent.isNpc() && ent.getNpcId() == "item") {
                if (ent.getEntityData().get("id").startsWith("trials:gbattery")) {
                    app = true
                    appEnt = ent;
                }
            }
            if (ent.isNpc() && ent.getStates().has("name") && liftBox.contains(ent.getPosition())) {
                deadPlayers.push(ent)
            }
            if (ent.isPlayer() && JSON.parse(ent.getStates().getString("playerData")).hp >= 1) {
                alivePlayers.push(ent)
            }
        }
    })

    if (entities.length == 1 && computer.app == "wait" && app == true) {
        c.getServer().getStates().setNumber("app", 100);
        computer.app = "sending";
        computer.overTime = 0;
        lift(c, false);
        let barrier = mappet.createCompound("{grid:8,id:\"minecraft:littletilestileentity\",content:{tiles:[{box:[I;0,0,0,8,8,1],block:\"minecraft:barrier\"}],children:[]}}")
        world.fillTileEntities(10, 17, 24, 8, 19, 24, mappet.createBlockState("littletiles:blocklittletiles"), barrier);
        c.getServer().getStates().setString("computer", JSON.stringify(computer))
        world.playSound("mp.sounds:trs.events.elevator_rideoutside", 9, 20, 22, 1.0, 1);
        c.scheduleScript(90, function(x) {
            appEnt.remove();
        })
        c.scheduleScript(300, function(x) {
            spawnItem("trials:gbattery1", mappet.vector(9.5, 17, 22.5), world, null, 1)
            statisticAdd(world, "batteriesRecharged", 1);
            lift(c, true)
            computer.app = "delivered";
            c.getServer().getStates().setString("computer", JSON.stringify(computer))
            c.scheduleScript(200, function(x) {
                let computer = JSON.parse(c.getServer().getStates().getString("computer"));
                if (computer.app != "delivered") return
                computer.overTime = 1;
                c.getServer().getStates().setString("computer", JSON.stringify(computer));
            })
        })

    } else if ((alivePlayers.length == allAlivePlayers.length || computer.overTime >= 1) && computer.wait == "endGame" && c.getServer().getStates().has("!GAME_STATUS")) {
        lift(c, false)
        c.getServer().getStates().reset("!GAME_STATUS");
        c.scheduleScript(80, function () {
            alivePlayers = [];
            world.getEntities(11 - 10, 20 - 10, 20 - 10, 11 + 10, 20 + 10, 20 + 10, true).forEach(function(ent) {
                if (ent != undefined && liftTriggerBox.contains(ent.getPosition())) { 
                    if (ent.isPlayer() && ent.getGameMode() == 3) return
                    if (ent.isPlayer() && JSON.parse(ent.getStates().getString("playerData")).hp >= 1) alivePlayers.push(ent)
                }
            })
            if (alivePlayers.length > 0) {
                c.getServer().getStates().reset("timer");
                c.getServer().executeScript("game.js", "end")
                statisticAdd(world, "wins", 1);
                let playersNotInElevator = [];
                for (let i = 0; i < allAlivePlayers.length; i++) {
                    let player = allAlivePlayers[i]
                    if (alivePlayers.map(function (p) {return p.getName()}).indexOf(player.getName()) == -1) {
                        playersNotInElevator.push(player);
                    }
                }
                c.scheduleScript(80, function () {
                    playersNotInElevator.forEach(function(p) {
                        p.setupHUD("transition")
                        c.scheduleScript(15, function () {
                            let playerData = getPlayerData(p);
                            playerData.hp = -1;
                            p.getInventory().clear();
                            p.getStates().setString("playerData", JSON.stringify(playerData));
                            p.setPosition(9.5, 25, 28.5)
                        })
                    })
                    players.forEach(function (p) {
                        if (p.getGameMode() == 3) p.setupHUD("transition")
                        c.scheduleScript(15, function () {
                            if (p.getGameMode() == 3) {
                                p.getInventory().clear();
                                p.setPosition(9.5 + Math.round(mappet.random(0, 2)) * (Math.round() > 0.5? -1: 1), 25, 28.5 + Math.round(mappet.random(0, 2)) * (Math.round() > 0.5? -1: 1))
                                p.setGameMode(2)
                            }
                        })
                    })
                })
            } else {
                players.forEach(function(player) {
                    let playerData = readStateSilently(player, "playerData")
                    playerData.hp = 0
                    player.setupHUD("gameResult")
                    player.getStates().setString("playerData", JSON.stringify(playerData))
                    c.scheduleScript(14, function () {player.setGameMode(3)})
                })
                statisticAdd(world, "defeats", 1);
                c.getServer().executeScript("game.js", "showResults", c, 0);
                c.getServer().executeScript("game.js", "resetGame");
            }
        })
        
    } else if (entities.length == 1 && deadPlayers.length == 1 && deadPlayers[0].getStates().getString("name") == computer.wait) {
        lift(c, false)
        let barrier = mappet.createCompound("{grid:8,id:\"minecraft:littletilestileentity\",content:{tiles:[{box:[I;0,0,0,8,8,1],block:\"minecraft:barrier\"}],children:[]}}")
        world.fillTileEntities(10, 17, 24, 8, 19, 24, mappet.createBlockState("littletiles:blocklittletiles"), barrier);
        computer.wait = "";
        computer.overTime = 0;
        c.getServer().getStates().setString("computer", JSON.stringify(computer))
        world.playSound("mp.sounds:trs.events.elevator_rideoutside", 9, 20, 22, 1.0, 1);
        let player = c.getServer().getPlayer(deadPlayers[0].getStates().getString("name"))
        let playerData = JSON.parse(player.getStates().getString("playerData"));
        playerData.hp = 2;
        player.getStates().setString("playerData", JSON.stringify(playerData))

        c.scheduleScript(149, function(x) {
            let items = JSON.parse(deadPlayers[0].getStates().getString("inventory"));

            for (let i = 0; i < items.length; i++) {
                let item = items[i];
                let itemCompound = mappet.createCompound("{id:\"" + item.id + "\",Count:" + item.count + "}");
                if (item.tag != null) {
                    itemCompound.addCompound("tag");
                    itemCompound.setCompound("tag", mappet.createCompound(item.tag));
                }
                player.giveItem(mappet.createItemNBT(itemCompound), false, true);
            }
            deadPlayers[0].remove()
            player.setupHUD("transition")
            c.scheduleScript(11, function(x) {
                player.playSound("mp.sounds:trs.events.elevator_rideinside", 9, 20, 22, 1.0, 1);
                player.setPosition(9.5, 17, 22.5)
                player.setRotations(0, 0, 0)
                player.setGameMode(2)
                statisticAdd(world, "employeesHealed", 1);
            })
            c.scheduleScript(140, function(x) {
                lift(c, true)
                computer.healing = deadPlayers[0].getStates().getString("name");
                computer.wait = "";
                c.getServer().getStates().setString("computer", JSON.stringify(computer))
                c.scheduleScript(200, function(x) {
                    let computer = JSON.parse(c.getServer().getStates().getString("computer"));
                    if (computer.healing == "") return
                    computer.overTime = 1;
                    c.getServer().getStates().setString("computer", JSON.stringify(computer))

                })
            })
        });
    } else if (entities.length == 0 && ((computer.healing != "" && computer.app == "") || (computer.healing == "" && computer.app == "delivered")) && mappet.toNBT(liftBlock.getMorph()).getCompound("Pose").getCompound("Pose").equals(mappet.createCompound('{door2:{X:23.0f},bb_main:{},door1:{X:-23.0f},lamp:{G:1.0f}}'))) {
        lift(c, false)
        if (gameSettings.briefing && c.getServer().getStates().has("!liftLeftBriefing")) {
            playVoice(c, "dsp_briefing2", mappet.vector(9, 16, 24), 1)
        } else if (c.getServer().getStates().has("!liftLeftBriefing")) {
            let computer = JSON.parse(c.getServer().getStates().getString("computer"));
            c.getServer().executeScript("game.js", "spawnCard", c, "jimmy");
            c.getServer().executeScript("game.js", "generate", world);
            c.getServer().executeScript("game.js", "taskUpdate", world, gameData.currentTask, computer.taskCount);
        }
        c.getServer().getStates().reset("!liftLeftBriefing")
        let barrier = mappet.createCompound("{grid:8,id:\"minecraft:littletilestileentity\",content:{tiles:[{box:[I;0,0,0,8,8,1],block:\"minecraft:barrier\"}],children:[]}}")
        world.fillTileEntities(10, 17, 24, 8, 19, 24, mappet.createBlockState("littletiles:blocklittletiles"), barrier);
        computer.app = "";
        computer.healing = "";
        computer.overTime = 0;
        c.getServer().getStates().setString("computer", JSON.stringify(computer))
    } else if (computer.overTime >= 1 && mappet.toNBT(liftBlock.getMorph()).getCompound("Pose").getCompound("Pose").equals(mappet.createCompound('{door2:{X:23.0f},bb_main:{},door1:{X:-23.0f},lamp:{G:1.0f}}'))) {
        if (computer.overTime == 1 && entities.length > 0) {
            let sound = app && entities.length == 1 ? "dsp_batteryleft1" : "dsp_elevatorwait"
            playVoice(c, sound, mappet.vector(9, 16, 24), 1)
            computer.overTime = 4
            c.getServer().getStates().setString("computer", JSON.stringify(computer))
            c.scheduleScript(200, function(x) {
                let computer = JSON.parse(c.getServer().getStates().getString("computer"));
                if (computer.overTime != 4) return
                computer.overTime = 2
                c.getServer().getStates().setString("computer", JSON.stringify(computer))
            })
        } else if (computer.overTime == 2 && entities.length > 0) {
            let sound = app && entities.length == 1 ? "dsp_batteryleft2" : "dsp_elevatorwarning"
            playVoice(c, sound, mappet.vector(9, 16, 24), 1)
            computer.overTime = 4
            c.getServer().getStates().setString("computer", JSON.stringify(computer))
            c.scheduleScript(200, function(x) {
                let computer = JSON.parse(c.getServer().getStates().getString("computer"));
                if (computer.overTime != 4) return
                computer.overTime = 3
                c.getServer().getStates().setString("computer", JSON.stringify(computer))
            })
        } else if (computer.overTime == 3 && entities.length > 0) {
            let sound = app && entities.length == 1 ? "dsp_batteryleft" + Math.floor(mappet.random(3, 5)) : "dsp_elevatorfine" + Math.floor(mappet.random(1, 3))
            playVoice(c, sound, mappet.vector(9, 16, 24), 1)
            if (computer.healing != "startPlayers") computer.balance -= gameSettings.bonusFine
            statisticAdd(world, "fines", gameSettings.bonusFine);
            computer.overTime = 4
            c.getServer().getStates().setString("computer", JSON.stringify(computer))
            c.scheduleScript(200, function(x) {
                let computer = JSON.parse(c.getServer().getStates().getString("computer"));
                if (computer.overTime != 4) return
                computer.overTime = 3
                c.getServer().getStates().setString("computer", JSON.stringify(computer))
            })
        } else if (entities.length <= 0) {
            lift(c, false)
            let barrier = mappet.createCompound("{grid:8,id:\"minecraft:littletilestileentity\",content:{tiles:[{box:[I;0,0,0,8,8,1],block:\"minecraft:barrier\"}],children:[]}}")
            world.fillTileEntities(10, 17, 24, 8, 19, 24, mappet.createBlockState("littletiles:blocklittletiles"), barrier);
            computer.healing = "";
            computer.wait = "";
            computer.overTime = 0;
            computer.app = "";
            c.getServer().getStates().setString("computer", JSON.stringify(computer))
        }
    }

    //-----------CHECK-END-GAME--------------------

    if (allAlivePlayers.length <= 0 && c.getServer().getStates().getString("!GAME_STATUS") == "RUN") {
        c.getServer().getStates().reset("!GAME_STATUS");
        c.scheduleScript(30, function () {
            c.getServer().executeScript("game.js", "showResults", c, 0);
            c.getServer().executeScript("game.js", "resetGame");
            statisticAdd(world, "defeats", 1);
        })
    }
    // ፱፱፱፱፱፱፱፱፱፱SNOWSTORM፱፱፱፱፱፱፱፱፱፱፱፱
    let snowstorm = JSON.parse(c.getServer().getStates().getString("snowstorm"));

    snowstorm.forEach(function(particle, index) {
        let pos = mappet.vector(particle.pos[0], particle.pos[1], particle.pos[2]);
        let map = snowstorms[particle.id];

        if ("trials:" + map.block != world.getBlock(floor(pos)).getBlockId()) {
            snowstorm.splice(index, 1);
            return;
        }

        if (particle.timer == null)
            particle.timer = 0;

        particle.timer++;

        if (particle.timer >= map.expiring) {
            snowstorm.splice(index, 1);
            if (map.onExpire != null) {
                map.onExpire(world, pos, particle);
            }
            return;
        }

        let morph = mappet.createCompound("{Scheme:\"" + ("trs_" + particle.id) + "\",Name:\"snowstorm\",ForcedSettings:0b}");

        let vars = mappet.createCompound();

        vars.setString("variable.size", map.size);
        vars.setString("variable.directionx", particle.x);
        vars.setString("variable.directionz", particle.z);

        morph.setCompound("Vars", vars);

        let display = map.display;

        if (display == null)
            display = {};

        if (display.cooldown == null)
            display.cooldown = 1;

        if (display.ticks == null)
            display.ticks = 20;

        if (particle.timer % display.cooldown == 0) {
            world.displayMorph(mappet.createMorph(morph), display.ticks, pos.x, pos.y, pos.z);
        }

        let sound = map.sound;

        if (sound.volume == null)
            sound.volume = 1;

        if (sound.cooldown == null)
            sound.cooldown = 2;

        let soundCount = sound.count != null ? Math.ceil(mappet.random(sound.count)) : "";

        let randomPitch = sound.randomPitch != null ? mappet.random(sound.randomPitch[0], sound.randomPitch[1]) : 1;

        if (particle.timer % sound.cooldown == 0) {
            //world.playSound("mp.sounds:trs.loops." + sound.id + soundCount, pos.x, pos.y, pos.z, sound.volume, randomPitch);
            playSoundToPlayers(c, "mp.sounds:trs.loops." + sound.id + soundCount, pos, "block", sound.volume, randomPitch);
        }

        if (map.tick != null) {
            map.tick(world, pos, particle);
        }

        snowstorm[index] = particle;
    });

    c.getServer().getStates().setString("snowstorm", JSON.stringify(snowstorm));
    //---------------
}

function fiveTick(c) {
    let voiceData = JSON.parse(c.getServer().getStates().getString("voiceData"));
    voiceData.dsp_time = Math.max(0, voiceData.dsp_time - 5)
    voiceData.male_time = Math.max(0, voiceData.male_time - 5)
    voiceData.female_time = Math.max(0, voiceData.female_time - 5)
    c.getServer().getStates().setString("voiceData", JSON.stringify(voiceData))
}

function ambientSounds(c) {
    let states = c.getServer().getStates();
    // let gameSettings = JSON.parse(states.getString("gameSettings"));
    // let computer = JSON.parse(states.getString("computer"));
    let gameData = JSON.parse(states.getString("gameData"));
    let world = c.getServer().getWorld(0);
    let players = c.getServer().getAllPlayers();



    let boilerPos = [
        mappet.vector(-6, 13, 17),
        mappet.vector(23, 13, 8),
        mappet.vector(9, 18, 30)
    ];

    let servers = [{
            pos: mappet.vector(-4, 12, 3),
            stateKey: "server2"
        },
        {
            pos: mappet.vector(21, 12, 14),
            stateKey: "server1"
        }
    ];

    let randomSoundsPos = [
        mappet.vector(0, 13, 10),
        mappet.vector(11, 13, -8),
        mappet.vector(23, 13, -4),
        mappet.vector(17, 13, 1),
        mappet.vector(21, 13, 28),
        mappet.vector(0, 13, 25),
        mappet.vector(-6, 18, 25),
        mappet.vector(22, 18, 27)
    ]

    let roomPos = [
        mappet.vector(16, 13, -4),
        mappet.vector(15, 12, 28),
        mappet.vector(-6, 18, 21),
        mappet.vector(27, 18, 30),
        mappet.vector(6, 28, 33)
    ];

    //-----RANDOM_SOUND_EVENT------
    if (mappet.random(0, 101) > 30) {
        gameData.randomSoundTimer++;
        states.setString("gameData", JSON.stringify(gameData));
    }
    if (gameData.randomSoundTimer >= 7) {
        playSoundToPlayers(c, "mp.sounds:trs.events.randomambient" + Math.floor(mappet.random(1, 21)), randomSoundsPos[Math.floor(mappet.random(0, randomSoundsPos.length))], "ambient", 2, 1);
        gameData.randomSoundTimer = 0;
        states.setString("gameData", JSON.stringify(gameData))
    }
    //-----SERVER_SOUND------
    for (let i = 0; i < servers.length; i++) {
        let server = servers[i];
        let blockId = world.getBlock(server.pos).getBlockId();
        let soundName;

        if (blockId === "trials:server_fix") {
            soundName = "mp.sounds:trs.loops.loop_serverlow";
        } else if (blockId === "trials:server" || blockId === "trials:server_off") {
            soundName = "mp.sounds:trs.loops.loop_serverhigh";
        } else if (states.has(server.stateKey)) {
            let serverData = JSON.parse(states.getString(server.stateKey));
            soundName = countVirusFiles(serverData[0]) >= serverData[1] ? "mp.sounds:trs.loops.loop_serverhigh" : "mp.sounds:trs.loops.loop_servermid";
        }

        if (soundName) {
            playSoundToPlayers(c, soundName, server.pos, "ambient", 0.2, 1);
        }
    }
    //-----BOILER_SOUND------
    for (let i = 0; i < boilerPos.length; i++) {
        const pos = boilerPos[i];
        playSoundToPlayers(c, "mp.sounds:trs.loops.loop_boiler" + Math.floor(mappet.random(1, 4)), pos, "ambient", 0.2, 1);
    }
    //-----ROOM_SOUND------
    for (let i = 0; i < roomPos.length; i++) {
        const pos = roomPos[i];
        playSoundToPlayers(c, "mp.sounds:trs.loops.loop_room" + Math.floor(mappet.random(1, 4)), pos, "ambient", 1, 1);
    }
    //-----COMPUTER_SOUND------
    playSoundToPlayers(c, "mp.sounds:trs.loops.loop_computer" + Math.floor(mappet.random(1, 4)), mappet.vector(6.5, 12.5, 13), "ambient", 0.15, 1);
    playSoundToPlayers(c, "mp.sounds:trs.loops.loop_computer" + Math.floor(mappet.random(1, 4)), mappet.vector(12.5, 26.5, 28.5), "ambient", 0.15, 1);
}

function ambientDustParticle(c) {
    let players = Java.from(c.getServer().getAllPlayers());

    for (let i in players) {
        let player = players[i]
        let settings = JSON.parse(player.getStates().getString("settings"));
        if (settings.ambientDust) {
            player.displayMorph(mappet.createMorph("{Scheme:\"trs_ambientDust\",Name:\"snowstorm\",ForcedSettings:0b}"), 100, 0, 0, 0, 0, 0, false, player)
        }

    }
}
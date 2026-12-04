let ghostMorph = {
    "male": "{Hitbox:{Eye:0.9f,Sneak:1.8f,Enabled:1b,Height:1.8f,Width:0.5f},Actions:{idle:\"animation.ghost_idle\",swipe:{Fade:1,Name:\"animation.ghost_swipe\"}},Pose:{Pose:{right_knee:{G:1.0f},right_arm:{G:1.0f},left_leg:{G:1.0f},torso:{G:1.0f},left_hand:{},right_elbow:{G:1.0f},left_knee:{G:1.0f},left_elbow:{G:1.0f},head:{G:1.0f},left_arm:{G:1.0f},right_leg:{G:1.0f},right_hand:{},model:{}}},Skin:\"c.s:trs_ghostMale/skins/trs_jimmy.png\",BodyParts:[{R:[0.0f,180.0f,0.0f],Target:1b,T:[0.0f,0.25f,0.0f],Limb:\"model\",Morph:{Scheme:\"trs_ghost\",Name:\"snowstorm\",ForcedSettings:0b}}],Settings:{Hands:0b,Speed:0.1f,Action:\"null\",ShadowOption:0,Abilities:[\"step_up\"],Updates:1b,HP:20,Attack:\"null\",Hostile:1b},Name:\"chameleon.trs_ghostMale\",ForcedSettings:1b}",
    "female": "{Hitbox:{Eye:0.9f,Sneak:1.8f,Enabled:1b,Height:1.8f,Width:0.5f},Actions:{idle:\"animation.ghost_idle\",swipe:{Fade:1,Name:\"animation.ghost_swipe\"}},Pose:{Pose:{right_knee:{G:1.0f},right_arm:{G:1.0f},left_leg:{G:1.0f},torso:{G:1.0f},left_hand:{},right_elbow:{G:1.0f},left_knee:{G:1.0f},left_elbow:{G:1.0f},head:{G:1.0f},left_arm:{G:1.0f},right_leg:{G:1.0f},right_hand:{},model:{}}},Skin:[{Path:\"c.s:trs_ghostFemale/skins/trs_monique.png\",Color:-790626305},{Path:\"c.s:trs_ghostFemale/skins/trs_monique_eyes.png\"}],BodyParts:[{R:[0.0f,180.0f,0.0f],Target:1b,T:[0.0f,0.25f,0.0f],Limb:\"model\",Morph:{Scheme:\"trs_electric\",Name:\"snowstorm\",ForcedSettings:0b}}],Settings:{Hands:0b,Speed:0.1f,Action:\"null\",ShadowOption:0,Abilities:[\"step_up\"],Updates:1b,HP:20,Attack:\"null\",Hostile:1b},Name:\"chameleon.trs_ghostFemale\",ForcedSettings:1b}"
};

function init(c) { //male init
    let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));

    c.getNPC().setNpcState("male");
    let pluto = new Pluto(c.getNPC());

    pluto.init();
    pluto.setTargetRange(32);
    pluto.setTargetCallback("ghost#targetLost");
    pluto.setWaitingCallback("ghost#waiting");
    pluto.plutoData.setInt("VoiceRoamTimer", 600);
    pluto.plutoData.setInt("LimboTimer", -1);
    pluto.plutoData.setInt("SabotageTimer", gameSettings.spawnSabotageCooldown)
    
    if (gameSettings.briefing) 
        pluto.plutoData.setBoolean("firstViewWaitFlag", true);
        
    pluto.plutoData.setBoolean("VoiceLostTargetFlag", true);
    pluto.npc.setSilent(true);

    c.scheduleScript(40, function() {
        pluto.plutoData.remove("VoiceLostTargetFlag")
    });
    pluto.npc.executeScript("ghost.js", "respawn");
}

function femaleInit(c) { //monique init
    let gameSettings = readStateSilently(c.getServer(), "gameSettings");

    c.getNPC().setNpcState("female");
    let pluto = new Pluto(c.getNPC());

    pluto.init();
    pluto.setTargetRange(32);
    pluto.setTargetCallback("ghost#targetLost");
    pluto.setWaitingCallback("ghost#waiting");
    pluto.plutoData.setInt("RespawnTimer", gameSettings.femLifeTime);
    pluto.plutoData.setInt("VoiceRoamTimer", 200);
    pluto.plutoData.setInt("SabotageTimer", gameSettings.spawnSabotageCooldown)
    
    if (gameSettings.briefing) 
        pluto.plutoData.setBoolean("firstViewWaitFlag", true);
        
    pluto.plutoData.setBoolean("VoiceLostTargetFlag", true);
    pluto.plutoData.setBoolean("meetJimmyFlag", true);
    pluto.npc.setSilent(true);
    pluto.npc.executeScript("ghost.js", "respawn");
    c.scheduleScript(40, function() {
        pluto.plutoData.remove("VoiceLostTargetFlag")
    });
}

function male(c) {
    let voiceData = readStateSilently(c.getServer(), "voiceData");
    let gameSettings = readStateSilently(c.getServer(), "gameSettings");

    let pluto = new Pluto(c.getNPC());

    let ghostType = pluto.npc.getNpcState();
    let pos = pluto.npc.getPosition();

    pluto.sight(10, 0.5, "ghost#target");
    pluto.targetFollowTimer(150);
    try {
        pluto.doors(function() {
            playSoundToPlayers(c, "mp.sounds:trs.entity.ghost_door", pos, "hostile", 0.5, mappet.random(0.9, 1.1));
        });
    } catch (e) {}
    pluto.update(1, 40);
    pluto.navigateThroughStairs();
    pluto.setupPointsFromTask(readStateSilently(c.getServer(), "gameData").currentTask, "ghost#sabotageTask")

    checkStepladder(c, pluto);
    checkLocker(c, pluto);

    pluto.timer("SabotageTimer");
    pluto.timer("HatchTimer", function() {
        getBlocksInRadius(c.getWorld(), pluto.npc.getPosition(), 1.2, "trials:hatchclosed").forEach(function(hatch) {
            c.getWorld().setBlock(mappet.createBlockState("trials:hatchopen", c.getWorld().getBlock(hatch).getMeta()), hatch.x, hatch.y, hatch.z);

            let item = spawnItem("trials:hatchitem", hatch.add(mappet.vector(0.5, 1, 0.5)), c.getWorld());
            let normalize = pluto.npc.getPosition().subtract(item.getPosition()).normalize().multiply(0.2);
            item.setMotion(normalize.x, normalize.y + 0.4, normalize.z);
            playSoundToPlayers(c, "mp.sounds:trs.interact.hatch_closed", pos, "block", 0.5, 1.3)

            pluto.plutoData.setInt("HatchTimer", gameSettings.throwHatchCooldown);
            pluto.npc.swingArm();
        });
    });
    if (!pluto.npc.isOnGround() && c.getWorld().getBlock(floor(pluto.npc.getPosition())).getBlockId() == "trials:hatchopen" && !pluto.plutoData.has("fallSound")) {
        pluto.plutoData.setBoolean("fallSound", true);
        if (ghostType == "male") {
            c.scheduleScript(5, function(x) {
                playVoice(c, ghostType + "_hatchfall" + Math.floor(mappet.random(1, 4)), pluto.npc.getPosition(), 0.3, true)
            });
        }

        c.scheduleScript(20, function(x) {
            pluto.plutoData.remove("fallSound");
        });
    }

    if (pluto.plutoData.getInt("LimboTimer") > -1) {
        pluto.timer("LimboTimer", function() {
            pluto.npc.setAIEnabled(true);
            pluto.plutoData.setInt("LimboTimer", -1);
            pluto.npc.executeScript("ghost.js", "respawn");
        });
    }
    if (pluto.plutoData.getInt("VoiceRoamTimer") <= 0 && voiceData.male_time <= 0 && pluto.getTarget() == null && pluto.npc.isAIEnabled() && !pluto.plutoData.has("voiceFirstViewFlag")) {
        pluto.plutoData.setInt("VoiceRoamTimer", 600);
        pluto.plutoData.setBoolean("Roam", true);
        pluto.npc.setSpeed(0.2);

        let voice = playVoice(c, ghostType + "_roam" + Math.floor(mappet.random(1, 22)), pos, 0.3);

        c.scheduleScript(voice, function(x) {
            let pluto = new Pluto(c.getNPC());
            if (pluto.plutoData.has("Roam")) {
                pluto.npc.setSpeed(0.3);
                pluto.plutoData.remove("Roam");
            }
        });
    } else if (pluto.plutoData.getInt("VoiceRoamTimer") <= 0) {
        pluto.plutoData.setInt("VoiceRoamTimer", 600)
    } else {
        pluto.plutoData.setInt("VoiceRoamTimer", pluto.plutoData.getInt("VoiceRoamTimer") - 1)
    }
    pluto.ductTape();

    if (pluto.plutoData.getInt("GhostLoop") >= 20) {
        pluto.plutoData.setInt("GhostLoop", 0);

        let ghostSound = "loop";

        if (pluto.npc.isWalking()) {
            ghostSound = pluto.getTarget() != null ? "targetMove" : "move";
        }

        playSoundToPlayers(c, "mp.sounds:trs.entity.ghost_" + ghostSound + Math.floor(mappet.random(1, 5)), pos, "hostile", 0.2, 1.0, true)
    } else {
        pluto.plutoData.setInt("GhostLoop", pluto.plutoData.getInt("GhostLoop") + 1);
    }
    pluto.avoidSafeZone(c.getServer());
}

function female(c) {
    let voiceData = readStateSilently(c.getServer(), "voiceData");
    let gameSettings = readStateSilently(c.getServer(), "gameSettings");

    let pluto = new Pluto(c.getNPC());
    let pos = pluto.npc.getPosition();

    pluto.sight(10, 0.5, "ghost#target");
    pluto.targetFollowTimer(150);
    pluto.doors(function() {
        playSoundToPlayers(c, "mp.sounds:trs.entity.ghost_door", pos, "hostile", 0.5, mappet.random(0.9, 1.1))
    });
    pluto.update(1, 40);
    pluto.navigateThroughStairs();
    pluto.setupPointsFromTask(readStateSilently(c.getServer(), "gameData").currentTask, "ghost#sabotageTask");

    checkStepladder(c, pluto);
    checkLocker(c, pluto);
    
    //не бейте пж, часть с войсланами ебашил тинпис
    if (pluto.plutoData.has("meetJimmyFlag") && pluto.npc.isAIEnabled()) {
        c.getServer().getEntities("@e[mpid=ghost]").forEach(function(npc) {
            if (npc.getNpcState() != "male" || pluto.plutoData.has("voiceFirstViewFlag"))
                return;
            if (npc.getPosition().distance(pos) < 3 && pluto.plutoData.has("meetJimmyFlag")) {
                let jimmy = new Pluto(npc);
                if (jimmy.plutoData.has("voiceFirstViewFlag")) return;

                jimmy.npc.setSpeed(0)
                pluto.npc.setSpeed(0.1)
                jimmy.npc.observe(pluto.npc);
                lookAtTarget(pluto.npc, jimmy.npc);
                jimmy.npc.playAnimation("animation.ghost_greetings")

                pluto.plutoData.remove("meetJimmyFlag")
                pluto.plutoData.setInt("RespawnTimer", pluto.plutoData.getInt("RespawnTimer") + 230);
                pluto.plutoData.setBoolean("meetFlag", true);
                jimmy.plutoData.setBoolean("meetFlag", true);

                playVoice(c, "male_MoniqueGreetings" + Math.floor(mappet.random(1, 3)), jimmy.npc.getPosition(), 1, true)
                c.scheduleScript(40, function(x) {
                    lookAtTarget(pluto.npc, jimmy.npc);
                    playVoice(c, "female_JimmyAnswer", pluto.npc.getPosition(), 1, true)
                    c.scheduleScript(40, function(x) {
                        pluto.npc.setSpeed(0.3)
                        pluto.plutoData.remove("meetFlag")
                    })
                    c.scheduleScript(75, function(x) {
                        let jimmy = new Pluto(npc);
                        jimmy.npc.observe(null);
                        playVoice(c, "male_MoniqueSorry" + Math.floor(mappet.random(1, 3)), jimmy.npc.getPosition(), 1, true)
                        c.scheduleScript(50, function(x) {
                            jimmy.npc.setSpeed(0.3);
                            jimmy.plutoData.remove("meetFlag");
                        })
                    })
                })
            }
        });
    }
    

    pluto.timer("SabotageTimer");
    pluto.timer("RespawnTimer", function() {
        if (pluto.plutoData.getInt("LimboTimer") == 0 && pluto.npc.isAIEnabled()) {
            ghostDisappear(c);
            pluto.npc.setPosition(26.5, 24, 5.5);
            pluto.npc.setAIEnabled(false);
            pluto.plutoData.setInt("LimboTimer", gameSettings.limboTime);
        } else {
            pluto.timer("LimboTimer", function() {
                pluto.npc.setAIEnabled(true);
                pluto.plutoData.setInt("RespawnTimer", gameSettings.femLifeTime);
                pluto.npc.executeScript("ghost.js", "respawn");
            });
        }
    });

    pluto.timer("ShockTimer", function() {
        let rayCast = pluto.npc.rayTrace(10);

        if (pluto.getTarget() != null && rayCast.isEntity() && rayCast.getEntity().isSame(pluto.getTarget())) {
            lookAtTarget(pluto.npc, pluto.getTarget());
            pluto.plutoData.setInt("ShockTimer", gameSettings.shootCooldown);
            pluto.npc.playAnimation("animation.ghost_shoot");
            pluto.npc.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_shock\",Name:\"snowstorm\",trueSettings:0b}"), 15, pos.x, pos.y + 1.5, pos.z);
            pluto.npc.setSpeed(0.0);
            c.getWorld().playSound("mp.sounds:trs.events.ghost_charge", pos.x, pos.y, pos.z, 1, 1);

            c.scheduleScript(20, function() {
                lookAtTarget(pluto.npc, pluto.getTarget());
                pluto.npc.shootBBGunProjectile("{Gun:{ShootingOffsetY:-0.25f,StoredAmmo:0,LifeSpan:100,Projectile:{Scheme:\"trs_shock\",Vars:{variable.p_size:\"0.3\"},Name:\"snowstorm\",trueSettings:0b},Gravity:0.0f}}");
                pluto.npc.setSpeed(0.3 + 0.025);
                c.getWorld().playSound("mp.sounds:trs.events.ghost_shoot", pos.x, pos.y, pos.z, 1, 1);
            });
        }
    });

    if (pluto.plutoData.getInt("VoiceRoamTimer") <= 0 && voiceData.female_time <= 0 && pluto.getTarget() == null && pluto.npc.isAIEnabled() && !pluto.plutoData.has("voiceFirstViewFlag")) {
        pluto.plutoData.setInt("VoiceRoamTimer", 600);
        pluto.plutoData.setBoolean("Roam", true);
        pluto.npc.setSpeed(0.2);

        let voice = playVoice(c, "female_roam" + Math.floor(mappet.random(1, 9)), pos, 0.3);

        c.scheduleScript(voice, function() {
            if (pluto.plutoData.has("Roam")) {
                pluto.npc.setSpeed(0.3);
                pluto.plutoData.remove("Roam");
            }
        })
    } else if (pluto.plutoData.getInt("VoiceRoamTimer") <= 0) {
        pluto.plutoData.setInt("VoiceRoamTimer", 600)
    } else {
        pluto.plutoData.setInt("VoiceRoamTimer", pluto.plutoData.getInt("VoiceRoamTimer") - 1)
    }

    getBlocksInRadius(c.getWorld(), pluto.npc.getPosition(), 1, "trials:puddle").forEach(function(puddle) {
        spawnSnowstorm(c.getServer(), "pointElectric", puddle);
    });

    pluto.ductTape();

    if (pluto.plutoData.getInt("GhostLoop") >= 20) {
        pluto.plutoData.setInt("GhostLoop", 0);

        let ghostSound = "loop";

        if (pluto.npc.isWalking()) {
            ghostSound = pluto.getTarget() != null ? "targetMove" : "move";
        }

        playSoundToPlayers(c, "mp.sounds:trs.entity.ghostFem_" + ghostSound + Math.floor(mappet.random(1, 5)), pos, "hostile", 0.2, 1.0, true)
    } else {
        pluto.plutoData.setInt("GhostLoop", pluto.plutoData.getInt("GhostLoop") + 1);
    }
    pluto.avoidSafeZone(c.getServer());
}

function target(c) {
    let pluto = new Pluto(c.getNPC());
    let ghostType = pluto.npc.getNpcState();
    let pos = pluto.npc.getPosition();

    let target = c.getServer().getEntity(pluto.getContextValue("Entity"));

    if (target == null || target.getGameMode() != 2 || (safeZoneBox.contains(target.getPosition()) && c.getServer().getWorld(0).getBlock(11, 12, 7).getBlockId() == "trials:app_on") || pluto.plutoData.has("voiceFirstViewFlag") || pluto.plutoData.has("meetFlag"))
        return;
    if (pluto.getTarget() == null && target.isPlayer()) {
        if (pluto.plutoData.has("firstViewWaitFlag")) {
            if (ghostType == "male") {
                pluto.plutoData.setBoolean("voiceFirstViewFlag", true);
                playSoundToPlayers(c, "mp.sounds:trs.events.ghost_alert" + Math.floor(mappet.random(1, 4)), pos, "master", 50, 0.5, true);
                playVoice(c, "male_firstEncounter", pos, 0.6, true);
                pluto.npc.playAnimation("animation.ghost_firstEncounter");
                pluto.npc.setSpeed(0.05);
                lookAtTarget(target, pluto.npc);
                lookAtTarget(pluto.npc, target);
                c.scheduleScript(50, function(x) {
                    pluto.setTarget(target);
                    pluto.npc.observe(target);
                });
                c.scheduleScript(235, function(x) {
                    ghostDisappear(c);
                    respawn(c);
                    playSoundToPlayers(c, "mp.sounds:trs.events.ghost_alert" + Math.floor(mappet.random(1, 4)), pos, "master", 50, 1.0, true);
                    pluto.plutoData.remove("voiceFirstViewFlag");
                    pluto.plutoData.remove("firstViewWaitFlag");
                    
                    let gameSettings = readStateSilently(c.getServer(), "gameSettings");
                    gameSettings.briefing = 0;
                    c.getServer().getStates().setString("gameSettings", JSON.stringify(gameSettings));
                });
            } else {
                playVoice(c, "female_firstEncounter", pos, 0.3, true);
                pluto.plutoData.setBoolean("voiceFirstViewFlag", true);
                pluto.plutoData.setInt("ShockTimer", 55);
                pluto.npc.setSpeed(0.2);
                pluto.setTarget(target);
                pluto.npc.observe(target);
                c.scheduleScript(55, function(x) {
                    pluto.plutoData.remove("voiceFirstViewFlag");
                    pluto.plutoData.remove("firstViewWaitFlag");
                });
            }

        } else {
            let gameSettings = readStateSilently(c.getServer(), "gameSettings");
            let tasksDone = gameSettings.taskGenerateCount - readStateSilently(c.getServer(), "tasks").length;

            pluto.setTarget(target);
            pluto.npc.observe(target);
            pluto.plutoData.remove("Roam")
            pluto.npc.playAnimation("animation.ghost_alert");
            c.scheduleScript(Math.max(20 - 2 * tasksDone, 0), function() {
                pluto.npc.setModifier("generic.movementSpeed", Math.min(0.01 * tasksDone, 0.05));
            });

            playVoice(c, ghostType + "_chasestart" + Math.floor(mappet.random(1, ghostType == "male" ? 13 : 7)), pos, 0.3, true)
            pluto.plutoData.setBoolean("VoiceAlertFlag", true);
            target.playSound("mp.sounds:trs.events.ghost_alert" + Math.floor(mappet.random(1, 4)), pos.x, pos.y, pos.z, 50, 1);
            if (pos.distance(target.getPosition()) > 7) {
                lookAtTarget(target, pluto.npc);
            }
        }
    } else if (pluto.getTarget() != null && target.isSame(pluto.getTarget()) && target.getPosition().distance(pluto.npc.getPosition()) < 2) {
        collide(c, target);
    } else if (pluto.getTarget() != null && !target.isSame(pluto.getTarget()) && target.getPosition().distance(pluto.npc.getPosition()) < pluto.getTarget().getPosition().distance(pluto.npc.getPosition())) {
        if (pluto.getTarget().getPosition().distance(pluto.npc.getPosition()) - target.getPosition().distance(pluto.npc.getPosition()) > 1.5) {
            pluto.setTarget(target);
            pluto.npc.observe(target);
            target.playSound("mp.sounds:trs.events.ghost_alert" + Math.floor(mappet.random(1, 4)), pos.x, pos.y, pos.z, 50, 1);
        }
    }
}

function targetLost(c) {
    let pluto = new Pluto(c.getNPC());
    let ghostType = pluto.npc.getNpcState()
    pluto.npc.setModifier("generic.movementSpeed", 0.0);
    pluto.npc.setSpeed(0.3);
    pluto.npc.observe(null);
    if (!pluto.plutoData.has("VoiceLostTargetFlag")) {
        playVoice(c, ghostType + "_losetarget" + Math.floor(mappet.random(1, ghostType == "male" ? 25 : 15)), pluto.npc.getPosition(), 0.3)
    }
    pluto.plutoData.setInt("VoiceRoamTimer", 300);
    pluto.plutoData.remove("VoiceAlertFlag");
}

function waiting(c) {
    let pluto = new Pluto(c.getNPC());
    let ghostType = pluto.npc.getNpcState()
    pluto.npc.playAnimation("animation.ghost_lookAround");
    pluto.plutoData.setInt("GhostLoop", 19);
    pluto.plutoData.remove("VoiceAlertFlag");
    if (!pluto.plutoData.has("VoiceSabotageFlag") && !pluto.plutoData.has("VoiceLookAroundFlag")) {
        playVoice(c, ghostType + "_lookaround" + Math.floor(mappet.random(1, ghostType == "male" ? 15 : 5)), pluto.npc.getPosition(), 0.3);
    }
    pluto.plutoData.setBoolean("VoiceLookAroundFlag", true);
    c.scheduleScript(20, function(x) {
        pluto.plutoData.remove("VoiceLookAroundFlag");
    })
}

function sabotageTask(c) {
    let pluto = new Pluto(c.getNPC());
    let ghostType = pluto.npc.getNpcState()
    let blockId = null;
    let corruptedBlockId = null;
    let particle = null;
    let sound = null;
    let itemDrop = null;

    let gameData = readStateSilently(c.getServer(), "gameData");
    let gameSettings = readStateSilently(c.getServer(), "gameSettings");

    if (gameData.currentTask == "")
        return;

    switch (gameData.currentTask) {
        case "valve":
            blockId = "spipevalve";
            corruptedBlockId = "spipeempty";
            sound = "mp.sounds:trs.items.valve_pickup";
            itemDrop = "valve";
            break;
        case "vent":
            blockId = "vent";
            corruptedBlockId = "ventcor1";
            sound = "mp.sounds:trs.interact.vent_hard2";
            break;
        case "fuse":
            blockId = "fuseboxon";
            corruptedBlockId = "fusebox";
            sound = "mp.sounds:trs.interact.fuse_in";
            itemDrop = "fuse";
            break;
        case "wrench":
            blockId = "ypipe_fix";
            corruptedBlockId = "ypipe_cor";
            particle = "smoke";
            sound = "mp.sounds:trs.interact.grid_open";
            break;
        case "lamp":
            blockId = "lamp1_fix";
            corruptedBlockId = "lamp1";
            sound = "mp.sounds:trs.interact.lamp_in";
            itemDrop = "lampitem";
            break;
        case "wire":
            blockId = "pwire_fix";
            corruptedBlockId = "pwire_cor";
            particle = "shock";
            sound = "mp.sounds:trs.loops.spark1";
            itemDrop = "isotape";
            break;
        case "server":
            blockId = "server_fix";
            break;
        case "pressure":
            blockId = "prespanel_done";
            corruptedBlockId = "prespanel";
            sound = "mp.sounds:trs.ui.serv_virus";
    }

    getBlocksInRadius(c.getWorld(), pluto.npc.getPosition(), 3, "trials:" + blockId).forEach(function(block) {
        let state = c.getWorld().getBlock(block);

        c.scheduleScript(1, function(context) {
            lookAtTarget(pluto.npc, block);
        });

        if (pluto.plutoData.getInt("SabotageTimer") == 0 && gameData.taskPointsLeft != JSON.parse(c.getServer().getStates().getString("computer")).taskCount) {
            if (particle != null)
                spawnSnowstorm(c.getServer(), particle, block);

            if (sound != null)
                c.getWorld().playSound(sound, block.x, block.y, block.z);

            if (itemDrop != null) {
                if (blockId == "pwire_fix") {
                    let randomLocation = randomAElement([randomAElement(colors) + (1 + Math.floor(mappet.random(2))), "outside"]);
                    let pos = findFreePosition(c.getWorld(), randomLocation == "outside" ? lootSpawnPoints[randomLocation] : lootSpawnPoints[randomLocation.substring(0, randomLocation.length - 1)][randomLocation[randomLocation.length - 1] - 1]).add(mappet.vector(0.5, 0, 0.5));

                    spawnItem("trials:" + itemDrop, pos, c.getWorld());
                } else {
                    spawnItem("trials:" + itemDrop, floor(pluto.npc.getPosition()).add(mappet.vector(0.5, 1, 0.5)), c.getWorld());
                }
            }

            if (blockId == "server_fix") {
                resetServer(c, block, Math.floor(mappet.random(60, 161)));
            } else {
                c.getWorld().setBlock(mappet.createBlockState("trials:" + corruptedBlockId, state.getMeta()), block.x, block.y, block.z);
                if (blockId == "lamp1_fix") {
                    c.getWorld().displayMorph(mappet.createMorph("{LightValue:8,UUID:\"6381cff5-b13a-4833-91e4-9f7a06b8384d\",Name:\"light\",ForcedSettings:0b}"), 2, block.x, block.y, block.z);
                }
            }
            pluto.npc.swingArm();
            pluto.plutoData.setInt("SabotageTimer", gameSettings.sabotageCooldown);
            gameData.taskPointsLeft++;
            c.getServer().getStates().setString("gameData", JSON.stringify(gameData));
            statisticAdd(c.getWorld(), "ghostSabotage", 1);

            pluto.plutoData.setInt("VoiceSabotageFlag", 1);
            c.scheduleScript(10, function() {
                pluto.plutoData.remove("VoiceSabotageFlag");
            });
            playVoice(c, ghostType + "_sabotage" + Math.floor(mappet.random(1, ghostType == "male" ? 19 : 6)), pluto.npc.getPosition(), 0.3, true)
        }
    });
}

function collide(c, player) {
    let pluto = new Pluto(c.getNPC());

    let pos = pluto.npc.getPosition();

    pluto.npc.swingArm();
    playSoundToPlayers(c, "mp.sounds:trs.entity.ghost_" + pluto.npc.getNpcState() + "_attack" + Math.floor(mappet.random(1, 4)), pos, "voice", 0.5)
    pluto.plutoData.setBoolean("VoiceAttackFlag", true);
    c.scheduleScript(30, function(x) {
        pluto.plutoData.remove("VoiceAttackFlag");
    })
    ghostDisappear(c);
    if (pluto.npc.getNpcState() == "female") {
        pluto.plutoData.setInt("RespawnTimer", 0);
    } else {
        pluto.npc.setPosition(26.5, 24, 7.5);
        pluto.npc.setAIEnabled(false);
        pluto.plutoData.setInt("LimboTimer", 600);
    }
    player.executeScript("player.js", "hurt");
    player.executeScript("player.js", "stun", player, 60, "red");
    player.stopSound("mp.sounds:trs.events.ghost_losttarget");
    statisticAdd(c.getWorld(), "ghostDamageTaken", 1);
}

function respawn(c) {
    let gameSettings = JSON.parse(c.getServer().getStates().getString("gameSettings"));
    let pluto = new Pluto(c.getNPC());

    let pos = findFarthestSpawnPoint(c.getServer().getAllPlayers(), ghostSpawnPoints);

    pluto.npc.setPosition(pos.x, pos.y, pos.z);
    pluto.resetPoint();
    pluto.setTarget(null);
    pluto.plutoData.setList("Points", mappet.createList());
    pluto.plutoData.setInt("CurrentPoint", -1);
    pluto.plutoData.setInt("SabotageTimer", gameSettings.spawnSabotageCooldown)
    pluto.plutoData.setString("CurrentTask", "");
    pluto.plutoData.setString("CurrentPointType", "");
    pluto.plutoData.setBoolean("VoiceLostTargetFlag", true)
    pluto.plutoData.setInt("VoiceRoamTimer", pluto.plutoData.getInt("VoiceRoamTimer") + 40)

    if (pluto.npc.getNpcState() == "female") {
        lightsFlickering(c);
    }
    pluto.npc.setMorph(mappet.createMorph(ghostMorph[pluto.npc.getNpcState()]));
    pluto.npc.playAnimation("animation.ghost_spawn");
    pluto.npc.observe(null);
    pluto.npc.setSpeed(0.0);
    c.scheduleScript(20, function(x) {
        pluto.npc.setSpeed(0.3);
        pluto.plutoData.remove("VoiceLostTargetFlag");
    });

    pluto.npc.getWorld().playSound("mp.sounds:trs.entity.ghost_appear", pos.x, pos.y, pos.z, 0.5, 0.9);
}

function ghostDisappear(c) {
    let pluto = new Pluto(c.getNPC());
    let pos = pluto.npc.getPosition();

    pluto.plutoData.setBoolean("VoiceLostTargetFlag", true);
    c.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_ghostMorph\",Name:\"snowstorm\",trueSettings:0b}"), 1, pos.x, pos.y + 0.5, pos.z);
    if (!pluto.plutoData.has("VoiceAttackFlag")) {
        playSoundToPlayers(c, "mp.sounds:trs.entity.ghost_" + pluto.npc.getNpcState() + "_disappear" + Math.floor(mappet.random(1, 4)), pos, "voice", 0.5, 1, true)
    }
    playSoundToPlayers(c, "mp.sounds:trs.entity.ghost_dissapear", pos, "hostile");

    pluto.npc.setMorph(mappet.createMorph("{Skin:\"b.a:empty/skins/texture.png\",BodyParts:[{T:[0.0f,-1.0f,0.0f],Limb:\"cube\",Morph:{Label:\"" + pluto.npc.getNpcState() + "\",Billboard:1b,Name:\"label\",trueSettings:0b}}],Name:\"blockbuster.empty\",trueSettings:0b}"));

    c.scheduleScript(10, function(context) {
        pluto.setTarget(null);
        pluto.npc.observe(null);
        pluto.plutoData.remove("VoiceLostTargetFlag");
    });
}

function projectileHit(c) {
    let pos = c.getValue("pos");
    let target = c.getValue("entity");
    
    if (target == null || target.isNPC()) {
        return;
    } else {
        playSoundToPlayers(c, "mp.sounds:trs.interact.electric_hit", pos, "block");
        c.getServer().getEntities("@e[mpid=ghost]").forEach(function(npc) {
            let pluto = new Pluto(npc);
            let ghostType = pluto.npc.getNpcState();
            
            if (ghostType == "female") {
                playVoice(c, "female_shockhit" + Math.floor(mappet.random(1, 5)), pluto.npc.getPosition(), 0.3, true);
            }
        });
        target.executeScript("player.js", "stun", target, 40, "electric");
        statisticAdd(c.getWorld(), "moniqueShocksTaken", 1);
    }
    playSoundToPlayers(c, "mp.sounds:trs.loops.spark4", pos, "block", 1, mappet.random(1, 1.3));
    c.getWorld().displayMorph(mappet.createMorph("{Scheme:\"trs_shock\",Name:\"snowstorm\",trueSettings:0b}"), 1, pos.x, pos.y, pos.z);
}

function lightsFlickering(c) {
    playSoundToPlayers(c, "mp.sounds:trs.events.lights_off", mappet.vector(9, 14, 10), "ambient", 50, 1, true)
    playSoundToPlayers(c, "mp.sounds:trs.events.lights_switch", mappet.vector(9, 14, 10), "ambient", 50, 1, true)
    //    c.getWorld().playSound("mp.sounds:trs.events.lights_off", 9, 14, 10, 10000.0, 1.0);
    recursiveLamps(c, wallLamps.slice().sort(function() Math.random() - 0.5), ["trials:lampwall1a", "trials:lampwall1a_off"]);
    recursiveLamps(c, lamps.map(function(lamp) lamp[0]).slice().sort(function() Math.random() - 0.5), ["trials:lamp1_fix", "trials:lamp1_fix_off"]);

    c.scheduleScript(120, function(context) {
        playSoundToPlayers(c, "mp.sounds:trs.events.lights_on", mappet.vector(9, 14, 10), "ambient", 50, 1, true)
        playSoundToPlayers(c, "mp.sounds:trs.events.lights_switch", mappet.vector(9, 14, 10), "ambient", 50, 1.1, true)
        //        c.getWorld().playSound("mp.sounds:trs.events.lights_on", 9, 14, 10, 10000.0, 1.0);
        recursiveLamps(c, wallLamps.slice().sort(function() Math.random() - 0.5), ["trials:lampwall1a", "trials:lampwall1a_off"]);
        recursiveLamps(c, lamps.map(function(lamp) lamp[0]).slice().sort(function() Math.random() - 0.5), ["trials:lamp1_fix", "trials:lamp1_fix_off"]);
    });
}

function reset(c) {
    if (c.getPlayer().isSame(getUran(c.getServer()))) {
        ["ghost", "marker"].forEach(function(id) {
            c.getServer().getEntities("@e[mpid=" + id + "]").forEach(function(entity) {
                entity.remove();
            });
        });
    }
}

function checkStepladder(c, pluto) {
    let rotation = pluto.npc.getRotations();
    let pos = pluto.npc.getPosition();

    getBlocksInRadius(c.getWorld(), pos, 1.2, "trials:stepladder").forEach(function(stepladder) {
        c.getWorld().setBlock(mappet.createBlockState("minecraft:air"), stepladder.x, stepladder.y, stepladder.z);

        let item = spawnItem("trials:stepladderitem", stepladder.add(mappet.vector(0.5, 0, 0.5)), c.getWorld());
        let normalize = pluto.npc.getPosition().subtract(item.getPosition()).normalize().multiply(0.2);
        item.setMotion(normalize.x * 0.5, normalize.y + 0.3, normalize.z * 0.5);
        item.setRotations(rotation.x, rotation.y, rotation.z)
        playSoundToPlayers(c, "mp.sounds:trs.items.stepladder_drop", pos, "block", 0.5, 1)

        pluto.npc.swingArm();
    });
}

function checkLocker(c, pluto) {
    let pos = pluto.npc.getPosition();

    getBlocksInRadius(c.getWorld(), mappet.vector(pos.x, pos.y + 1, pos.z), 1.2, "trials:hidelocker").forEach(function(locker) {
        let meta = c.getWorld().getBlock(locker.x, locker.y, locker.z).getMeta()
        c.getWorld().removeBlock(locker.x, locker.y, locker.z);
        playSoundToPlayers(c, "mp.sounds:trs.interact.locker_open", pos, "block", 0.5, 0.9)

        c.getWorld().setTileEntity(
            locker.x, locker.y - 1, locker.z,
            mappet.createBlockState("blockbuster:model"),
            mappet.createCompound("{RotateY:-" + metaToRotation(meta) + ".0f,Shadow:0,Morph:{Loop:1,List:[{Random:0.0f,SetDuration:0b,Morph:{Animation:{Interp:9,Animates:1b,Duration:0},Skin:\"b.a:empty/skins/texture.png\",CustomPose:{Size:[1.0f,1.0f,1.0f],Poses:{head:{C:16777215},cube:{P:[" + 8 + "f,0.46875f,-3.0f]}}},BodyParts:[{T:[-0.5f,-1.46875f,-0.1875f],Limb:\"cube\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"trials:hidelocker\",Count:1b,Damage:0s}}}],Name:\"blockbuster.empty\",ForcedSettings:0b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Animation:{Interp:9,Animates:1b,Duration:15},Skin:\"b.a:empty/skins/texture.png\",CustomPose:{Size:[1.0f,1.0f,1.0f],Poses:{head:{C:16777215},cube:{P:[" + 21 + "f,0.46875f,-3.0f]}}},BodyParts:[{T:[-0.5f,-1.46875f,-0.1875f],Limb:\"cube\",Morph:{Transform:\"\",Name:\"item\",ForcedSettings:0b,Stack:{id:\"trials:hidelocker\",Count:1b,Damage:0s}}}],Name:\"blockbuster.empty\",ForcedSettings:0b},Duration:20.0f,EndPoint:0b}],Name:\"sequencer\",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]},id:\"minecraft:blockbuster_model_tile_entity\"}")
        );
        c.scheduleScript(10, function(ctx) {
            ctx.getWorld().setBlock(mappet.createBlockState("trials:hidelockeropen", meta), locker.x, locker.y, locker.z);
            c.scheduleScript(1, function(context) {
                ctx.getWorld().removeBlock(locker.x, locker.y - 1, locker.z);
            });
        });

        pluto.npc.swingArm();
    });
}
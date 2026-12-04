const MathUtils = Java.type("mchorse.mclib.utils.MathUtils");

const Pluto = (function() {
    function Pluto(npc) {
        this.npc = npc;

        const data = npc.getEntityData();

        if (!data.has("Pluto")) {
            data.setCompound("Pluto", mappet.createCompound("{}"));
        }

        this.plutoData = data.getCompound("Pluto");
        this.target = this.plutoData.getString("Target") == "" ? null : getServerFromWorld(this.npc.getWorld()).getEntity(this.plutoData.getString("Target"));
    }

    Pluto.prototype.init = function() {
        this.plutoData.setList("Points", mappet.createList());
        this.plutoData.setInt("CurrentPoint", -1);
        this.plutoData.setInt("PriorityPoint", -1);
        this.plutoData.setString("CurrentPointType", "");
        this.plutoData.setInt("TargetRange", 16);
        this.plutoData.setString("Target", "");
        this.plutoData.setCompound("Queue", mappet.createCompound("{After:-1}"));
        this.plutoData.addCompound("DataContext");
    };

    Pluto.prototype.addPoint = function(pos, consumer) {
        let points = this.plutoData.getList("Points");

        for (let i = 0; i < points.size(); i++) {
            if (points.getCompound(i).getString("Pos") == pos.toArrayString()) {
                return;
            }
        }

        points.addCompound(mappet.createCompoundFromJS({
            Pos: pos.toArrayString(),
            Consumer: consumer
        }));
    };

    Pluto.prototype.removePoint = function(index) {
        const points = this.plutoData.getList("Points");

        if (!points.has(index)) return;

        const pointIsCurrent = this.plutoData.getInt("CurrentPoint") == index;

        this.plutoData.getList("Points").remove(index);

        if (pointIsCurrent) {
            this.resetPoint();

            if (points.size() > 0) {
                this.plutoData.setInt("CurrentPoint", 0);
                this.plutoData.setString("CurrentPointType", "Default");
            } else {
                this.plutoData.setInt("CurrentPoint", -1);
                this.plutoData.setString("CurrentPointType", "None");
            }

            if (this.plutoData.getInt("PriorityPoint") != -1) {
                this.plutoData.setInt("PriorityPoint", -1);
                this.plutoData.getCompound("Queue").setInt("Remain", 0);
                this.plutoData.getCompound("Queue").setInt("After", -1);
                this.plutoData.getCompound("Queue").setBoolean("Mark", false);
            }
        }

        if (this.plutoData.getInt("PriorityPoint") == index) {
            this.plutoData.setInt("PriorityPoint", -1);
        }
    };

    Pluto.prototype.resetPoint = function() {
        this.npc.getMappetNpc().func_70661_as().func_75499_g();
    };

    Pluto.prototype.noPath = function() {
        return this.npc.getMappetNpc().func_70661_as().func_75500_f();
    };

    Pluto.prototype.execute = function(cons) {
        const consumer = cons.split("#");

        if (consumer[0] == "") return;

        this.npc.executeScript(consumer[0] + ".js", consumer[1]);
    };

    Pluto.prototype.update = function(speed, waiting) {
        const points = this.plutoData.getList("Points");
        let index = this.plutoData.getInt("CurrentPoint");

        if (this.target != null) {
            if ((this.target.isPlayer() && (this.target.getGameMode() == 3 || this.target.getGameMode() == 1)) || (this.target.getPosition().distance(this.npc.getPosition()) >= this.plutoData.getInt("TargetRange"))) {
                this.setTarget(null);
                return;
            }

            if (this.noPath()) {
                this.npc.getMappetNpc().func_70661_as().func_75497_a(this.target.getMinecraftEntity(), speed);
                this.plutoData.setString("CurrentPointType", "Target");
            }
            return;
        }

        if (points.isEmpty()) return;

        if (index == -1) {
            index = 0;
            this.plutoData.setInt("CurrentPoint", index);
            this.plutoData.setString("CurrentPointType", "Default");
        }

        if (index >= points.size()) {
            index = points.size() - 1;
            this.plutoData.setInt("CurrentPoint", index);
            this.plutoData.setString("CurrentPointType", "Default");
        }

        const point = points.getCompound(index);
        const parse = JSON.parse(point.getString("Pos"));
        const pos = arrayToVector(parse);

        if (this.plutoData.getInt("Waiting") > 0) {
            this.plutoData.setInt("Waiting", this.plutoData.getInt("Waiting") - 1);
            this.resetPoint();
            return;
        }

        if (!this.noPath()) return;

        if (this.npc.getPosition().distance(pos) < 2) {
            let next = Math.floor(mappet.random(points.size()));
            let queue = this.plutoData.getCompound("Queue");

            while (next == index && points.size() != 1) {
                next = Math.floor(mappet.random(points.size()));
            }

            if (next == index) return;

            if (this.plutoData.getInt("ScheduleWaiting") != 0) {
                this.plutoData.setInt("Waiting", this.plutoData.getInt("ScheduleWaiting"));
                this.plutoData.remove("ScheduleWaiting");

                if (this.plutoData.getString("WaitingCallback") != "") {
                    this.execute(this.plutoData.getString("WaitingCallback"));
                }
            }

            if (queue.getBoolean("Mark")) {
                this.removePoint(index);
                this.plutoData.setInt("CurrentPoint", index);
                this.plutoData.setString("CurrentPointType", "Queue");

                queue.setInt("Remain", queue.getInt("Remain") - 1);

                if (queue.getInt("Remain") < 0)
                    queue.setInt("Remain", 0);

                if (queue.getInt("Remain") == 0) {
                    this.plutoData.setInt("CurrentPoint", queue.getInt("After"));
                    this.plutoData.setString("CurrentPointType", "Default");
                    queue.setInt("After", -1);
                    queue.setBoolean("Mark", false);
                }
                return;
            }

            this.execute(point.getString("Consumer"));

            if (points.has(next)) {
                this.plutoData.setInt("CurrentPoint", next);
                this.plutoData.setString("CurrentPointType", "Default");
                this.plutoData.setInt("Waiting", waiting);

                if (this.plutoData.getString("WaitingCallback") != "") {
                    this.execute(this.plutoData.getString("WaitingCallback"));
                }

                const nextParse = JSON.parse(points.getCompound(next).getString("Pos"));
                const nextPos = arrayToVector(nextParse);

                this.navigateTo(nextPos, speed);
            } else {
                this.resetPoint();
                this.plutoData.setInt("CurrentPoint", -1);
                this.plutoData.setString("CurrentPointType", "None");
            }
        } else {
            this.navigateTo(pos, speed);
        }
    };

    Pluto.prototype.navigateTo = function(pos, speed) {
        const navigator = this.npc.getMappetNpc().func_70661_as();
        const path = navigator.func_75488_a(pos.x, pos.y, pos.z); // getPathToXYZ

        navigator.func_75484_a(path, speed); // setPath
    };

    Pluto.prototype.sight = function(radius, productValue, consumer) {
        try {
            const pos = this.npc.getPosition();
            const world = this.npc.getWorld();
            const entities = world.getEntities(pos.x, pos.y, pos.z, radius);

            let instance = this;

            entities.forEach(function(entity) {
                if (entity.isPlayer() && entity.getGameMode() != 3) {
                    const rayTrace = instance.npc.getWorld().rayTraceBlock(pos.x, pos.y + instance.npc.getEyeHeight(), pos.z, entity.getPosition().x, entity.getPosition().y + entity.getHeight() / 2, entity.getPosition().z);
                    const entityPos = entity.getPosition();

                    if (!rayTrace.isMissed() && world.getBlock(rayTrace.getBlock()).getBlockId() != "minecraft:air") return;

                    if (instance.npc.getLook().dotProduct(mappet.vector(entityPos.x - pos.x, 0, entityPos.z - pos.z).normalize()) > productValue) {
                        instance.plutoData.getCompound("DataContext").setString("Entity", entity.getUniqueId());
                        instance.execute(consumer);
                    }
                }
            });
        } catch (e) {}
    };

    Pluto.prototype.getContextValue = function(key) {
        return this.plutoData.getCompound("DataContext").get(key);
    };

    Pluto.prototype.getTarget = function() {
        return this.target;
    };

    Pluto.prototype.setTarget = function(target) {
        this.resetPoint();
        this.plutoData.setInt("Waiting", 0);
        this.target = target;
        this.plutoData.setString("Target", target == null ? "" : target.getUniqueId());

        if (target == null && this.plutoData.getString("TargetCallback") != "") {
            this.execute(this.plutoData.getString("TargetCallback"));
        }
    };

    Pluto.prototype.setTargetRange = function(range) {
        this.plutoData.setInt("TargetRange", range);
    };

    Pluto.prototype.setTargetCallback = function(consumer) {
        this.plutoData.setString("TargetCallback", consumer);
    };

    Pluto.prototype.setWaitingCallback = function(consumer) {
        this.plutoData.setString("WaitingCallback", consumer);
    };

    Pluto.prototype.walkToPriorityPoint = function(pos, consumer, ticks) {
        const points = this.plutoData.getList("Points");
        const index = this.plutoData.getInt("CurrentPoint");

        let queue = this.plutoData.getCompound("Queue");

        if (this.getTarget() != null)
            return;

        if (this.plutoData.getInt("PriorityPoint") != -1) {
            this.removePoint(index);
        } else {
            this.resetPoint();
            if (queue.getBoolean("Mark")) {
                for (let i = 0; i < queue.getInt("Remain"); i++) {
                    let pointIndex = points.size() - 1;
                    this.removePoint(pointIndex);
                }
            }
        }

        this.plutoData.setInt("CurrentPoint", points.size());
        this.plutoData.setInt("PriorityPoint", points.size());
        this.plutoData.setString("CurrentPointType", "Priority");
        this.plutoData.setInt("ScheduleWaiting", ticks);
        this.plutoData.setInt("Waiting", 0);

        queue.setInt("Remain", 1);
        queue.setInt("After", 0);
        queue.setBoolean("Mark", true);

        this.addPoint(pos, consumer);
    };
    
    //Стандартные модули
    Pluto.prototype.targetFollowTimer = function(maxTimerTicks) {
        if (this.target != null) {
            if (this.plutoData.getInt("TargetTimer") != maxTimerTicks) {
                const npcPos = this.npc.getPosition();
                const targetPos = this.target.getPosition();
                const distance = targetPos.subtract(npcPos).normalize();
                const rayTrace = this.npc.getWorld().rayTrace(npcPos.x + distance.x, npcPos.y + this.npc.getEyeHeight(), npcPos.z + distance.z, targetPos.x, targetPos.y + (this.target.getHeight() / 2), targetPos.z);

                if (rayTrace.isEntity() && rayTrace.getEntity().isSame(this.target)) {
                    this.plutoData.setInt("TargetTimer", 0);
                } else {
                    this.plutoData.setInt("TargetTimer", this.plutoData.getInt("TargetTimer") + 1);
                }
            } else {
                const targetPos = this.target.getPosition();

                this.target.playSound("mp.sounds:trs.events.ghost_losttarget", "player", targetPos.x, targetPos.y, targetPos.z, 500, mappet.random(0.8, 1.1));
                this.setTarget(null);
                this.plutoData.setInt("TargetTimer", 0);
            }
        }
    };

    Pluto.prototype.renderDebug = function() {
        const points = this.plutoData.getList("Points");

        if (points.isEmpty() || this.plutoData.getInt("CurrentPoint") == -1)
            return;

        const current = JSON.parse(points.getCompound(this.plutoData.getInt("CurrentPoint")).getString("Pos"));

        this.npc.displayMorph(mappet.createMorph("{Background:-16777216,Max:90,Label:\"[aGo to: [b" + Math.floor(current[0]) + ", " + Math.floor(current[1]) + ", " + Math.floor(current[2]) + " [aType: [b" + this.plutoData.getString("CurrentPointType") + "\",Billboard:1b,Name:\"label\",ForcedSettings:0b,Offset:5.0f}"), 1, 0, this.npc.getHeight() * 1.25, 0);

        if (this.npc.getWorld().getEntities(current[0], current[1], current[2], 2).length == 0) {
            this.npc.getWorld().spawnNpc("marker", current[0] + 0.5, current[1], current[2] + 0.5);
        }
    };

    //Модули триалса
    Pluto.prototype.setupPointsFromTask = function(task, consumer) {
        if (task == "")
            task = "none";

        if (this.plutoData.getString("CurrentTask") != task) {
            let taskPoints = mappet.createList();

            if (task == "none") {
                noTasks.forEach(function(pos) {
                    taskPoints.addCompound(mappet.createCompoundFromJS({
                        Pos: mappet.vector(pos.x, pos.y, pos.z).toArrayString(),
                        Consumer: consumer
                    }));
                });
            } else {
                let world = this.npc.getWorld();
                const link = baseTasks[task][2];

                link.forEach(function(block) {
                    let pos = block[0];
                    let meta = block[1];
                    let taskY = 1;

                    let underBlock = world.getBlock(mappet.vector(pos.x, pos.y - taskY, pos.z));
                    let direction = metaToVector(meta);

                    pos = mappet.vector(pos.x + direction.x, pos.y, pos.z + direction.z);
                    underBlock = world.getBlock(mappet.vector(pos.x, pos.y - taskY, pos.z));


                    while (!underBlock.hasCollision(world, pos.x, pos.y - taskY, pos.z) && underBlock.getBlockId() != "trials:hatchopen") {
                        taskY++;
                        underBlock = world.getBlock(mappet.vector(pos.x, pos.y - taskY, pos.z));
                    }

                    taskPoints.addCompound(mappet.createCompoundFromJS({
                        Pos: mappet.vector(pos.x, pos.y - taskY + 1, pos.z).toArrayString(),
                        Consumer: consumer
                    }));
                });
            }

            this.plutoData.setList("Points", taskPoints);
            this.resetPoint();
            this.plutoData.setInt("CurrentPoint", -1);
            this.plutoData.setInt("PriorityPoint", -1);
            this.plutoData.setString("CurrentPointType", "Default");
            this.plutoData.setString("CurrentTask", task);
            this.plutoData.getCompound("Queue").setInt("After", -1);
            this.plutoData.getCompound("Queue").setInt("Remain", 0);
            this.plutoData.getCompound("Queue").setBoolean("Mark", false);
        }
    };

    Pluto.prototype.avoidSafeZone = function(server) {
        if (this.npc.getWorld().getBlock(11, 12, 7).getBlockId() == "trials:app_on") {
            if (this.plutoData.getInt("CurrentPoint") != -1 && this.plutoData.getInt("CurrentPoint") >= this.plutoData.getList("Point").size()) {
                let currentPoint = this.plutoData.getList("Points").getCompound(this.plutoData.getInt("CurrentPoint"));
                let pointPos = JSON.parse(currentPoint.getString("Pos"));

                if (safeZoneBox.contains(arrayToVector(pointPos))) {
                    this.removePoint(this.plutoData.getInt("CurrentPoint"));
                }
            }
            if (this.target != null && safeZoneBox.contains(this.target.getPosition())) {
                this.target.playSound("mp.sounds:trs.events.ghost_losttarget", "player", this.target.getPosition().x, this.target.getPosition().y, this.target.getPosition().z, 500, mappet.random(0.8, 1.1));
                this.setTarget(null);
                //this.plutoData.setInt("ScheduleWaiting", 0);
            }
            if (safeZoneBox.contains(this.npc.getPosition())) {
                server.getStates().add("app", readStateSilently(server, "gameSettings").appGhost * -1);
                this.npc.getWorld().playSound("mp.sounds:trs.events.app_minus", 11, 12, 7);
                this.npc.executeScript("ghost.js", "ghostDisappear");
                statisticAdd(this.npc.getWorld(), "ghostsBanished", 1);

                if (this.npc.getNpcState() == "female") {
                    this.plutoData.setInt("RespawnTimer", 0);
                } else {
                    this.npc.setPosition(26.5, 24, 7.5);
                    this.npc.setAIEnabled(false);
                    this.plutoData.setInt("LimboTimer", 1200);
                }
            }
        }
    };


    Pluto.prototype.navigateThroughStairs = function() {
        const points = this.plutoData.getList("Points");
        const index = this.plutoData.getInt("CurrentPoint");

        if (points.size() == 0 || index == -1 || index >= points.size()) return;

        const point = points.getCompound(index);
        const parse = JSON.parse(point.getString("Pos"));
        const pointPos = mappet.vector(parse[0], parse[1], parse[2]);

        const pos = this.npc.getPosition();
        const instance = this;

        let queue = instance.plutoData.getCompound("Queue");

        if (onAnotherFloor(pos, pointPos)) {
            if (!queue.getBoolean("Mark")) {
                const stairs = getNearestStairs(pointPos);
                const closest = secondFloor(pos) ? stairs.slice().reverse() : stairs;

                if (instance.plutoData.getInt("PriorityPoint") != -1) {
                    instance.removePoint(index);
                } else {
                    instance.resetPoint();
                }

                instance.plutoData.setInt("CurrentPoint", points.size());
                instance.plutoData.setString("CurrentPointType", "Stairs");

                queue.setInt("Remain", closest.length);
                queue.setInt("After", index);
                queue.setBoolean("Mark", true);

                closest.forEach(function(stairPos) {
                    instance.addPoint(stairPos, "");
                });
            }
        }
    };

    Pluto.prototype.doors = function(consumer) {
        try {
            let rayTrace = this.npc.rayTrace(1);

            if (rayTrace == null || rayTrace.isMissed() || rayTrace.isEntity()) return;

            if (rayTrace.isBlock()) {
                let block = this.npc.getWorld().getBlock(rayTrace.getBlock());

                if (block.getBlockId().startsWith("trials:door") && !block.getBlockId().endsWith("open")) {
                    let look = this.npc.getLook();
                    let pos = this.npc.getPosition();

                    if (this.npc.getWorld().getBlock(Math.floor(pos.x + look.x), pos.y, Math.floor(pos.z + look.z)).getBlockId() == "minecraft:air") {
                        this.npc.setPosition(pos.x + look.x, pos.y, pos.z + look.z);

                        if (consumer != null) {
                            consumer();
                        }
                    }
                }
            }
        } catch (e) {}
    };

    //duct tapeeeed
    Pluto.prototype.ductTape = function() {
        try {
            let pos = floor(this.npc.getPosition());
            
            const box = mappet.box(8, 16, 23, 10, 19, 21);
            const points = this.plutoData.getList("Points");
            const index = this.plutoData.getInt("CurrentPoint");

            if (points.size() == 0 || index == -1 || index >= points.size()) return;

            const point = points.getCompound(index);
            const currentPoint = arrayToVector(JSON.parse(point.getString("Pos")));

            if (!this.npc.isWalking() && this.npc.getWorld().getBlock(pos).hasCollision(this.npc.getWorld(), pos.x, pos.y, pos.z)) {
                const look = this.npc.getLook();

                pos = mappet.vector(pos.x + look.x, pos.y, pos.z + look.z);

                if (!this.npc.getWorld().getBlock(pos).hasCollision(this.npc.getWorld(), pos.x, pos.y, pos.z)) {
                    this.npc.setPosition(pos.x, pos.y, pos.z);
                }
            }
            
            if (box.contains(pos) && !box.contains(currentPoint) && this.target == null) {
                this.npc.setPosition(pos.x, pos.y, pos.z + 3);
            }

            if (!this.npc.isWalking() && this.plutoData.getInt("LimboTimer") <= 0 && !this.plutoData.has("meetFlag")) {
                if (this.plutoData.getInt("DuctTapeTimer") != 60) {
                    this.plutoData.setInt("DuctTapeTimer", this.plutoData.getInt("DuctTapeTimer") + 1);
                } else {
                    this.plutoData.setInt("DuctTapeTimer", 0);
                    this.npc.setMotion(1.5, 0, 1.5);
                }
            } else {
                this.plutoData.setInt("DuctTapeTimer", 0);
            }
            
            if (this.npc.getObservedEntity() != null) {
                if (this.plutoData.getInt("ObserveTime") != 40) {
                    this.plutoData.setInt("ObserveTime", this.plutoData.getInt("ObserveTime") + 1);
                } else {
                    this.npc.observe(null);
                    this.plutoData.remove("ObserveTime");
                }
            } else {
                this.plutoData.remove("ObserveTime");
            }
        } catch (e) {
        }
    };

    Pluto.prototype.timer = function(id, func) {
        if (this.plutoData.getInt(id) > 0) {
            this.plutoData.setInt(id, this.plutoData.getInt(id) - 1);
        } else if (func != null) {
            func();
        }
    };

    return Pluto;
})();
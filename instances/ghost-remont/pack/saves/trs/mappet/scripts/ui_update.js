function main(c) {
    serversUpdate(c)
    computerUpdate(c)
}

function serversUpdate(c) {
    let players = c.getServer().getAllPlayers();
    for (let i in players) {
        let s = players[i]
        let entityData = s.getEntityData();
        let uiContext = s.getUIContext();
        for (let i = 1; i <= 2; i++) {
            if (!c.getServer().getStates().has("server"+ i)) continue
            let generatedFiles = JSON.parse(c.getServer().getStates().getString("server"+ i))
            let virusCount = countVirusFiles(generatedFiles[0])
            let textColor = virusCount >= generatedFiles[1] ? "[4" : virusCount >= generatedFiles[1] / 2 ? "[6" : virusCount == 0 ? "[2" : "[6";
            if (uiContext && entityData.get("inUI") == "server"+ i) {
                uiContext.get("CPU").label("\\["+ textColor + Math.round(Math.min(100, randomModify((50 + 50 / generatedFiles[1] * virusCount), mappet.random(0, 3)))) +"%[r]");
                uiContext.get("TEMP").label("\\["+ textColor + Math.round(Math.min(90, randomModify((40 + 50 / generatedFiles[1] * virusCount), mappet.random(0, 3)))) +"°[r]");
                uiContext.get("RAM").label("\\["+ textColor + Math.min(1, randomModify((0.5 + 0.5 / generatedFiles[1] * virusCount), (mappet.random(0, 0.07)))).toFixed(2) +"GB / 1GB[r]");
                uiContext.sendToPlayer();
            }
        }
        
    } 
}

function computerUpdate(c) {
    let players = c.getServer().getAllPlayers();
    let computer = JSON.parse(c.getServer().getStates().getString("computer"));
    for (let i in players) {
        let s = players[i]
        let entityData = s.getEntityData();
        let uiContext = s.getUIContext();
        if (uiContext && entityData.get("inUI") == "computer") {
            if (c.getServer().getStates().getNumber("app") > 30) {
                uiContext.get("ltAppWindow").visible(false)
            } else {
                uiContext.get("ltAppWindow").visible(true)
            }
            uiContext.get("balance").label("[l[2$[r"+ computer.balance)
            uiContext.sendToPlayer();
        }
    }
}

function randomModify(value, addValue) {
    let shouldAdd = Math.random() >= 0.5;
    return shouldAdd ? value + addValue : value - addValue;
}

function countVirusFiles(generatedFiles) {
    return generatedFiles.filter(function(file) {
        return file.type === "virus";
    }).length;
}
keys = [
    ["escape##36", "f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "f9", "f10", "f11", "f12"],
    ["grave#gravias", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "minus", "equals#plus", "back#backspace#36"],
    ["tab#tab#36", "q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "lbracket#left_bracket", "rbracket#right_bracket", "backslash"],
    ["capital#capslock#36", "a#A", "s", "d", "f", "g", "h", "j", "k", "l", "semicolon#semilicolon", "apostrophe#quotation_mark", "enter##36"],
    ["lshift#shift#36", "z", "x", "c", "v", "b", "n", "m", "comma", "period#dot", "slash", "rshift#shift#36"],
    ["lcontrol#ctrl#36", "lmeta#window", "lmenu#alt#36", "space#space_large#68", "rmenu#alt#36", "rmeta#window", "apps#equals", "rcontrol#ctrl#36"]
]
function main(c) {
    let s = c.getSubject();
    let keyBinds = getPlayerSettings(c.getPlayer()).keys;
//    c.send(JSON.stringify(keyBinds))
    let ui = mappet.createUI(c, "handler").background();
    
    let keyslt = ui.layout()
    keyslt.current.id("keyslt").rxy(0.5, 0.5).rw(0, 293).rh(0, 120).anchor(0.5);
    keyslt.graphics().rxy(0.5, 0.5).rw(1).rh(1).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xffffffff).rwh(1, 1);
    keyslt.graphics().rxy(0.5, 0.5).rw(1, -4).rh(1, -4).anchor(0.5, 0.5).rect(0, 0, 1, 1, 0xff222424).rwh(1, 1);
    let column = keyslt.column(1, 5);
    column.current.id("column").rxy(0, 0).anchor(0);

    for (let i = 0; i < keys.length; i++) {
        let row = column.row(1);
        row.current.id("row" + i).rxy(0, 0.5).anchor(0);

        for (let j = 0; j < keys[i].length; j++) {
            let keyData = keys[i][j];

            if (keyData === "") {
                continue; 
            }

            let parts = keyData.split("#");
            let keyName = parts[0];
            let iconName = parts[1] || keyName;
            let iconWidth = parts[2] || 18; 
            
            let button = row.icon("key_"+ iconName).id("key_"+ keyName);
            
            let block = true
            let tooltip = keyName;
//            s.send(hasKeyBind(keyBinds, keyName))
            if (hasKeyBind(keyBinds, keyName)) {
                block = false
                tooltip = hasKeyBind(keyBinds, keyName)
            }
            button.rxy(0, 0).wh(iconWidth, 18).anchor(0, 0.5).tooltip(tooltip).enabled(block);
//            button.context("close", "key_keyName", "отбиндить", 0xac0000);
        }
    }
    let uiContext = s.getUIContext();
    let data = uiContext.getData();
    s.openUI(ui);
    //--------------------------------Remove------------------------------------
    data.setDouble("trackrx", rx), data.setDouble("trackx", x), data.setDouble("trackry", ry), data.setDouble("tracky", y), data.setDouble("trackrw", rw), data.setDouble("trackw", w), data.setDouble("trackrh", rh), data.setDouble("trackh", h), data.setDouble("trackanchorX", anchorX), data.setDouble("trackanchorY", anchorY);
    uiContext.sendToPlayer()
    //--------------------------------------------------------------------
}

function handler(c) {
    let s = c.getSubject();
    let settings = JSON.parse(s.getStates().getString("settings"))
    let uiContext = c.getSubject().getUIContext();
//    c.player.getMousePosition(function (mouse) {
//        c.send(mouse.x)
//        c.send(mouse.y)
//    }, true);
    if (uiContext.getLast().startsWith("key_")){
        let keyName = uiContext.getLast().substring(4)
        settings.keys.skin = keyName 
        s.getStates().setString("settings", JSON.stringify(settings))
        s.closeUI()
    }
    //--------------------------------Remove------------------------------------
    if (uiContext.getLast() == "btnCopy") {s.setClipboard(".rx("+rx+", "+x+").ry("+ry+", "+y+").rw("+rw+", "+w+").rh("+rh+", "+h+").anchor("+anchorX+", "+anchorY+")")}
    if (uiContext.getLast().startsWith("track")) { rx = data.getDouble("trackrx"), x = data.getDouble("trackx"), ry = data.getDouble("trackry"),y = data.getDouble("tracky"), rw = data.getDouble("trackrw"), w  = data.getDouble("trackw"), rh = data.getDouble("trackrh"), h = data.getDouble("trackh"), anchorX = data.getDouble("trackanchorX"), anchorY = data.getDouble("trackanchorY"), uiContext.get("window").rx(rx, x).ry(ry, y).rw(rw, w).rh(rh, h).anchor(anchorX, anchorY)}
    //--------------------------------------------------------------------------
}

function hasKeyBind(obj, letter) {
    for (var key in obj) {
        if (obj.hasOwnProperty(key)) {
            if (obj[key] === letter) {
                return true && key;
            }
        }
    }
    return false;
}

function filterListByKey(list, key) {
    var result = [];
    for (var i = 0; i < list.length; i++) {
        if (list[i].indexOf(key) !== -1) {
            result.push(list[i]);
        }
    }
    return result;
}
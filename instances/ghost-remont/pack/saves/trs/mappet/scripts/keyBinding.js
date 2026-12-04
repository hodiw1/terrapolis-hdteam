const keyNames = {
    0: "none",
    1: "escape",
    2: "1",
    3: "2",
    4: "3",
    5: "4",
    6: "5",
    7: "6",
    8: "7",
    9: "8",
    10: "9",
    11: "0",
    12: "minus",
    13: "equals",
    14: "back",
    15: "tab",
    16: "q",
    17: "w",
    18: "e",
    19: "r",
    20: "t",
    21: "y",
    22: "u",
    23: "i",
    24: "o",
    25: "p",
    26: "lbracket",
    27: "rbracket",
    28: "enter",
    29: "lcontrol",
    30: "a",
    31: "s",
    32: "d",
    33: "f",
    34: "g",
    35: "h",
    36: "j",
    37: "k",
    38: "l",
    39: "semicolon",
    40: "apostrophe",
    41: "grave",
    42: "lshift",
    43: "backslash",
    44: "z",
    45: "x",
    46: "c",
    47: "v",
    48: "b",
    49: "n",
    50: "m",
    51: "comma",
    52: "period",
    53: "slash",
    54: "rshift",
    55: "multiply",
    56: "lmenu",
    57: "space",
    58: "capital",
    59: "f1",
    60: "f2",
    61: "f3",
    62: "f4",
    63: "f5",
    64: "f6",
    65: "f7",
    66: "f8",
    67: "f9",
    68: "f10",
    69: "numlock",
    70: "scroll",
    71: "numpad7",
    72: "numpad8",
    73: "numpad9",
    74: "subtract",
    75: "numpad4",
    76: "numpad5",
    77: "numpad6",
    78: "add",
    79: "numpad1",
    80: "numpad2",
    81: "numpad3",
    82: "numpad0",
    83: "decimal",
    87: "f11",
    88: "f12",
    100: "f13",
    101: "f14",
    102: "f15",
    103: "f16",
    104: "f17",
    105: "f18",
    112: "kana",
    113: "f19",
    121: "convert",
    123: "noconvert",
    125: "yen",
    141: "numpadequals",
    144: "circumflex",
    145: "at",
    146: "colon",
    147: "underline",
    148: "kanji",
    149: "stop",
    150: "ax",
    151: "unlabeled",
    156: "numpadenter",
    157: "rcontrol",
    167: "section",
    179: "numpadcomma",
    181: "divide",
    183: "sysrq",
    184: "rmenu",
    196: "function",
    197: "pause",
    199: "home",
    200: "up",
    201: "prior",
    203: "left",
    205: "right",
    207: "end",
    208: "down",
    209: "next",
    210: "insert",
    211: "delete",
    218: "clear",
    219: "lmeta",
    220: "rmeta",
    221: "apps",
    222: "power",
    223: "sleep"
};

//Костыль что бы оптимизировать нажатие клаааавиш
function main(c) {
    const keys = getPlayerSettings(c.getPlayer()).keys;
    let executable;

    if (keys == null)
        return;

    switch (keyNames[c.getValue("keyCode")]) {
        case keys.layDown:
            executable = "player#layDown"
            break;
        case keys.layUp:
            executable = "player#layUp"
            break;
        case keys.admin:
            executable = "!dev_ui_admin#main";
            break;
        case keys.gameMenu:
            executable = "ui_gameMenu#main";
            break;
    }

    if (executable != null) {
        consumer(executable).execute([c.getPlayer()]);
    }
}

function getPlayerSettings(player) {
    return player.getStates().has("settings") ? JSON.parse(player.getStates().getString("settings")) : {};
}
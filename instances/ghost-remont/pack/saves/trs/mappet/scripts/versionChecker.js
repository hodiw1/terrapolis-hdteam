const URL = Java.type("java.net.URL");
const BufferedReader = Java.type("java.io.BufferedReader");
const InputStreamReader = Java.type("java.io.InputStreamReader");
const Base64 = Java.type("java.util.Base64");
const String = Java.type("java.lang.String");

function main(c) {
    const mapVersion = "0.3.1".split(".");
    const actualVersion = receiveActualVersion().split(".");
    
    const length = Math.max(mapVersion.length, actualVersion.length);
    
    for (let i = 0; i < length; i++) {
        const x = i < mapVersion.length ? parseInt(mapVersion[i], 10) : 0;
        const y = i < actualVersion.length ? parseInt(actualVersion[i], 10) : 0;
        
        if (x < y) {
            const translate = JSON.parse(c.getServer().getStates().getString("gameSettings")).language == "ru" ? "§4Устаревшая версия карты. §fАктуальная версия: §6" : "§4Outdated version of map. §fActual version: §6";
        
            c.getPlayer().send(translate + actualVersion.join("."));
            return;
        }
    }
}

function receiveActualVersion() {
    const link = "https://api.github.com/repos/TheUranofficial/GhostRemont/contents/version.json";
    const connection = new URL(link).openConnection();

    connection.setRequestMethod("GET");
    connection.setRequestProperty("Accept", "application/vnd.github.v3+json");
    connection.setRequestProperty("User-Agent", "Mozilla/5.0");

    let content = "";
    let inputStream = null;

    try {
        const reader = new BufferedReader(new InputStreamReader(inputStream = connection.getInputStream()));
        let response = "";
        let line;

        while ((line = reader.readLine()) !== null) {
            response += line;
        }

        reader.close();

        content = JSON.parse(response).content.replace(/\n/g, "");
    } finally {
        if (inputStream) {
            inputStream.close();
        }
    }

    const decodedContent = new String(Base64.getDecoder().decode(content));

    return JSON.parse(decodedContent).actualVersion;
}
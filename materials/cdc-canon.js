/* node materials/cdc-canon.js > node.json */
global.window = global;
require("../assets/cdc-data.js");
process.stdout.write(JSON.stringify(require("../assets/cdc-live.js").canon(global.CDC_DATA), null, 1) + "\n");

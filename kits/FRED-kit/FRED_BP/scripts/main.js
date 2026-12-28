// FRED kit: FRED the guide, alone, for any Bedrock server. Made by TOAC Studios (Tales of AtheraCraft).
// config.js is yours to change. Everything else is the same everywhere.
import { CONFIG } from "./config.js";
import "./menu.js";
import { log } from "./store.js";
import { KIT } from "./version.js";
log(`ready (${KIT})${CONFIG.placeName ? ` in ${CONFIG.placeName}` : ""}`);

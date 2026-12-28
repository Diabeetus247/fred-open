// Everything this kit remembers lives in the world's own saved data, under "fredkit:". Nothing here touches anybody's inventory, builds or other packs.
import { world } from "@minecraft/server";
import { CONFIG } from "./config.js";
const P = "fredkit:";
// Saved data can't be read while the scripts themselves are still loading, so everything that needs it waits for the world.
const jobs = []; export const loaded = { yes: false }; export const whenLoaded = (f) => { if (loaded.yes) f(); else jobs.push(f); };
world.afterEvents.worldLoad.subscribe(() => { loaded.yes = true; for (const f of jobs.splice(0)) { try { f(); } catch (e) { console.warn(`[FRED KIT] start: ${e} ${e?.stack ?? ""}`); } } });
// What comes back always has the same kind as the fallback (a list stays a list, a set of fields stays a set of fields): a saved value that was
// damaged or edited by hand is treated as missing, never trusted.
const kind = (v) => (Array.isArray(v) ? "list" : v === null ? "null" : typeof v);
export const read = (k, d) => { try { const v = JSON.parse(String(world.getDynamicProperty(P + k) ?? "")); return v === null || v === undefined || (d !== undefined && d !== null && kind(v) !== kind(d)) ? d : v; } catch { return d; } };
export const write = (k, v) => { try { world.setDynamicProperty(P + k, v === undefined ? undefined : JSON.stringify(v)); return true; } catch (e) { console.warn(`[FRED KIT] could not save ${k}: ${e}`); return false; } };
// A long value (a long tour) is saved in pieces, because the game refuses one very long saved text. PIECE counts letters; even four bytes a letter stays under the limit.
const PIECE = 7000;
export function writeBig(k, v) {
  try {
    const t = JSON.stringify(v), n = Math.ceil(t.length / PIECE), old = Number(world.getDynamicProperty(P + k + "#n") ?? 0) || 0;
    for (let i = 0; i < n; i++) world.setDynamicProperty(P + k + "#" + i, t.slice(i * PIECE, (i + 1) * PIECE));
    world.setDynamicProperty(P + k + "#n", n); for (let i = n; i < old; i++) world.setDynamicProperty(P + k + "#" + i, undefined);
    world.setDynamicProperty(P + k, undefined); return true;                                // the one-piece value of kit 1.0.0 is not needed any more
  } catch (e) { console.warn(`[FRED KIT] could not save ${k}: ${e}`); return false; }
}
export function readBig(k, d) {
  try { const n = Number(world.getDynamicProperty(P + k + "#n") ?? 0) || 0; if (!n) return read(k, d); let t = ""; for (let i = 0; i < n; i++) t += String(world.getDynamicProperty(P + k + "#" + i) ?? ""); const v = JSON.parse(t); return v === null || kind(v) !== kind(d) ? d : v; } catch { return d; }
}
/** everything this kit ever saved in this world, gone: used by the reset an operator asks for, and by nothing else */
export function wipe() { let n = 0; try { for (const id of world.getDynamicPropertyIds()) if (id.startsWith(P)) { world.setDynamicProperty(id, undefined); n++; } } catch (e) { console.warn(`[FRED KIT] reset: ${e}`); } return n; }
export const say = (p, t) => { try { p.sendMessage(`§d[FRED]§r §f${t}`); } catch { /* left */ } };
export const log = (t) => console.warn(`[FRED KIT] ${t}`);
export const same = (a, b) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();
export const words = (s, n) => (typeof s === "string" || typeof s === "number" ? String(s) : "").replace(/[§\n\r\t"\\\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\ufeff]/g, "").replace(/\s+/g, " ").trim().slice(0, n);      // no colour codes, no line breaks, no hidden letters
/** who may open the kit's own menu: an operator of this server, or a gamertag from config.js */
export const isAdmin = (p) => { try { if (p?.typeId !== "minecraft:player") return false; const L = Array.isArray(CONFIG.admins) ? CONFIG.admins : []; return Number(p.commandPermissionLevel ?? 0) >= 1 || L.some((n) => typeof n === "string" && n.trim() && same(n, p.name)); } catch { return false; } };
export const num = (v, d, lo, hi) => ((typeof v === "number" || (typeof v === "string" && v.trim() !== "")) && Number.isFinite(Number(v)) ? Math.max(lo, Math.min(hi, Number(v))) : d);      // a number, or a number typed as text; anything else keeps what was there
export const valid = (e) => { try { return !!e && e.isValid; } catch { return false; } };

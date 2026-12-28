// FRED's menu, for the people who run this server: type /fred, or sneak and tap FRED, or type /scriptevent fred:menu
import { system, world, CommandPermissionLevel, CustomCommandStatus } from "@minecraft/server";
import { CONFIG } from "./config.js";
import { say, isAdmin, words, log } from "./store.js";
import { list, form } from "./forms.js";
import * as fred from "./guide.js";
import { KIT } from "./version.js";
export function open(p) {
  if (!isAdmin(p)) return say(p, "Only this server's operators can open that menu."); if (fred.recording(p)) return record(p);
  list(p, "FRED", `§fEverything you set here is saved in this world.`, [
    { text: "§lFRED§r\nWhere he lives and what he says", run: () => fredMenu(p) }, { text: "§lFRED's tour§r\nRecord it by walking it once", run: () => tourMenu(p) }, { text: "§lHealth§r\nIs everything working?", run: () => healthMenu(p) }]);
}
const again = (fn, p, e) => { if (e) say(p, e); system.runTimeout(() => fn(p), 6); };
function fredMenu(p) {
  const s = fred.state(), go = (w, a) => () => { fred.set(w, p, a); again(fredMenu, p); };
  list(p, "FRED", `§f${s.home ? "He has his place." : "§eHe has no place yet. Stand where he should live and press the first row."}\n§fHis words are size §e${s.text.toFixed(2)}§f, he stands §e${s.back.toFixed(1)}§f blocks back.${s.on ? "" : "\n§cHe is hidden right now."}`, [
    { text: "§lBring FRED here§r\nHe lives round where you stand", run: go("here") }, { text: "§lHis hello§r\nWhat he says when somebody arrives", run: async () => { const v = await form(p, "His hello", [{ kind: "text", label: "{name} becomes the player, {place} your place's name", value: s.hello }]); if (v) fred.set("hello", p, v[0]); again(fredMenu, p); } },
    { text: "§lHis small talk§r\nWhat he says to people nearby", run: async () => { const L = s.lines, v = await form(p, "His small talk", [0, 1, 2, 3, 4, 5].map((i) => ({ kind: "text", label: `Line ${i + 1}`, value: L[i] ?? "" }))); if (v) fred.set("lines", p, v.map((x) => words(x, 160)).filter(Boolean)); again(fredMenu, p); } },
    { text: "§lWords bigger", run: go("text", s.text + 0.08) }, { text: "§lWords smaller", run: go("text", s.text - 0.08) }, { text: "§lStand further back", run: go("back", s.back + 0.5) }, { text: "§lStand closer", run: go("back", s.back - 0.5) },
    { text: "§lRoam wider", run: go("roam", s.roam + 1.5) }, { text: "§lStay closer to his place", run: go("roam", s.roam - 1.5) }, { text: s.on ? "§lHide FRED" : "§lShow FRED", run: go(s.on ? "hide" : "show") }, { text: "Back", run: () => open(p) }]);
}
function tourMenu(p) {
  const t = fred.tour(); list(p, "FRED's tour", t.stops.length ? `§f${t.stops.length} stops, ${t.pts.length} paces.` : "§fNo tour yet. Press record, walk the way once, and add a stop wherever FRED should talk.", [
    { text: t.stops.length ? "§lRecord a new tour§r\nThe old one stays until you save" : "§lRecord a tour§r\nThen just walk", run: () => { const e = fred.recStart(p); say(p, e || "§aRecording. §fWalk the way FRED should take people. Open this menu again to add a stop."); } },
    ...(t.stops.length ? [{ text: "§lTry it§r\nFRED walks you round", run: () => { fred.lead(p); } }, { text: "§lChange what he says", run: () => stopsMenu(p) }, { text: "§4Delete the tour", run: async () => { const v = await form(p, "Delete the tour", [{ kind: "toggle", label: "Yes, delete it", value: false }]); if (v?.[0]) { fred.dropTour(); say(p, "The tour is gone."); } again(tourMenu, p); } }] : []), { text: "Back", run: () => open(p) }]);
}
function record(p) {
  const r = fred.recording(p); list(p, "Recording", `§f${r.pts.length} paces, ${r.stops.length} stops so far.`, [
    { text: "§lAdd a stop here§r\nFRED stops and talks at this spot", run: async () => { const v = await form(p, "A stop", [{ kind: "text", label: "Name of this place", hint: "The shop" }, { kind: "text", label: "What FRED says. Put | between two sentences", hint: "This is the shop. | Everything here is made by players." }]); if (v) { const e = fred.addStop(p, v[0], v[1]); say(p, e || `§aStop ${fred.recording(p).stops.length} added. §fKeep walking.`); } } },
    { text: "§lKeep walking", run: null }, { text: "§lFinish and save", run: () => { const e = fred.recSave(p); say(p, e || "§aSaved. §fTap FRED and try it."); } }, { text: "§4Throw it away", run: () => { fred.recDrop(); say(p, "Nothing was saved."); } }]);
}
function stopsMenu(p) { list(p, "Stops", "§fPick a stop to change it.", [...fred.tour().stops.map((s, i) => ({ text: `§l${s.name}`, run: async () => { const v = await form(p, s.name, [{ kind: "text", label: "Name", value: s.name }, { kind: "text", label: "What FRED says, | between sentences", value: s.say.join(" | ") }, { kind: "toggle", label: "Take this stop out", value: false }]); if (v) { const L = String(v[1]).split("|").map((x) => words(x, 160)).filter(Boolean); if (v[2]) fred.editStop(i, null); else if (words(v[0], 24) && L.length) fred.editStop(i, { name: words(v[0], 24), say: L }); } again(stopsMenu, p); } })), { text: "Back", run: () => tourMenu(p) }]); }
/** one look at everything, also in the log: /scriptevent fred:health */
export function health() {
  const f = fred.health(), s = fred.state(); return [`FRED kit ${KIT}`, `FRED: ${!s.on ? "hidden in the menu" : f.here ? "here" : f.home ? "not loaded, nobody is near his place" : "no place yet"}${f.home ? `, lives at ${f.home.x} ${f.home.y} ${f.home.z} (${f.home.dim ?? "overworld"})` : ""}`, `tour: ${f.tour.stops} stops, ${f.tour.paces} paces`, `leading: ${f.leading ? "somebody" : "nobody"}`];
}
function healthMenu(p) { list(p, "Health", health().map((x) => `§f${x}`).join("\n"), [{ text: "Back", run: () => open(p) }]); }
fred.more.admin = (p) => { if (!isAdmin(p)) return false; open(p); return true; };
// /fred: opens the menu. The game shows the command to everybody; whoever is no operator only gets a line of text.
system.beforeEvents.startup.subscribe(({ customCommandRegistry: C }) => {
  try { C.registerCommand({ name: "fred:fred", description: "FRED the guide: his menu, for this server's operators", permissionLevel: CommandPermissionLevel.Any, cheatsRequired: false }, (o) => { const p = o.sourceEntity; if (p?.typeId !== "minecraft:player") return { status: CustomCommandStatus.Failure, message: "Only a player can open that menu." }; system.run(() => open(p)); return { status: CustomCommandStatus.Success }; }); } catch (e) { log(`/fred could not be added: ${e}. /scriptevent fred:menu works all the same.`); }
});
system.afterEvents.scriptEventReceive.subscribe((ev) => {
  const p = ev.sourceEntity?.typeId === "minecraft:player" ? ev.sourceEntity : null; const [a, b] = String(ev.message ?? "").trim().split(/\s+/);
  if (ev.id === "fred:tour" && a === "lead" && p) { fred.lead(p, b ? Number(b) - 1 : -1); return; } if (p && !isAdmin(p)) return;      // the tour is for everybody, the rest is for operators
  if (ev.id === "fred:menu" && p) open(p); if (ev.id === "fred:health") for (const x of health()) log(x);
  if (ev.id === "fred:fred") fred.set(a, p, b);
  if (ev.id === "fred:tour" && p) {                                                     // the same as the menu, for people who like typing: record | stop <name> = <what he says> | save | drop | lead [stop number]
    const rest = String(ev.message ?? "").trim().slice((a ?? "").length).trim(), [name, say_] = rest.split("="); let e = "";
    if (a === "record") e = fred.recStart(p); else if (a === "stop") e = fred.addStop(p, name, say_); else if (a === "save") e = fred.recSave(p); else if (a === "drop") fred.recDrop(); else e = "tour: record, stop <name> = <words>, save, drop, lead [number]";
    say(p, e || "Done."); if (e) log(`tour: ${e}`);
  }
}, { namespaces: ["fred"] });
world.afterEvents.playerSpawn.subscribe((ev) => { if (!ev.initialSpawn) return; const p = ev.player; system.runTimeout(() => { try { if (isAdmin(p) && !fred.state().home) say(p, "FRED is new here and has no place yet. Stand where he should live and type §e/fred§f."); } catch { /* left */ } }, 120); });

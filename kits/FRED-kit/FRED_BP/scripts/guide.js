// FRED (always written in capitals): the guide, a little floating character of cracked rock. His name and looks are fixed; what he says and where he
// walks people is yours. He floats round the place you give him, comes over to whoever is near, talks, and takes people on a tour you record by walking it once.
// Looks and words only: he can't be hurt or pushed, blocks nothing, gives nothing.
import { world, system, MolangVariableMap, TextPrimitive } from "@minecraft/server";
import { CONFIG } from "./config.js";
import { read, write, readBig, writeBig, wipe, say, log, num, valid, words, loaded } from "./store.js";
import { list } from "./forms.js";

const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {}), fin = (v, lo, hi) => typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi;
const ON = obj(CONFIG?.parts).fred !== false, TYPE = "fred:fred", NAME = "FRED", FACE_UP = 1.45, C = obj(CONFIG?.fred), SAID = "fred_said:", DIMS = ["overworld", "nether", "the_end"], PACES = 1200, STOPS = 20;
const PLACE = words(CONFIG?.placeName, 40) || "this place";
const LINES = ["Tap me if you want a tour, or if you're lost. I never am.", "I know every corner of this place. Ask me.", "I used to be part of something bigger. So did everything here.", "Every crack in me leads somewhere."];
const HELLO = "There you are, {name}. I'm FRED. Welcome to {place}. Tap me and I'll show you round.";
let cache = null;
// Everything that was saved or typed into config.js is checked before it is used: a place needs three real numbers and a dimension the game has,
// a line is plain text, a dial stays between its ends. What does not pass counts as not set, so a damaged value can never stop FRED.
const goodHome = (h) => (h && typeof h === "object" && fin(h.x, -3e7, 3e7) && fin(h.y, -512, 1024) && fin(h.z, -3e7, 3e7) && (h.dim === undefined || DIMS.includes(h.dim)) ? { dim: h.dim ?? "overworld", x: h.x, y: h.y, z: h.z } : null);
export const state = () => cache ?? (cache = ((s) => { const L = (Array.isArray(s.lines) ? s.lines : []).map((x) => words(x, 160)).filter(Boolean).slice(0, 12); return { on: s.on !== false, home: goodHome(s.home), text: num(s.text, 0.72, 0.4, 1.4), back: num(s.back, 3.6, 2, 7), roam: num(s.roam, 4.4, 0, 12), hello: words(s.hello, 160) || HELLO, lines: L.length ? L : LINES }; })({ ...C, ...read("fred", {}) }));
const save = (patch) => { write("fred", { ...read("fred", {}), ...patch }); cache = null; };
/** a saved tour, checked: every pace is three real numbers (a way with a hole in it is no way), every stop sits on the way and has a name and words */
function goodTour(t) {
  t = obj(t); const pts = [], none = { dim: "overworld", pts: [], stops: [] };
  for (const q of Array.isArray(t.pts) ? t.pts.slice(0, PACES) : []) { if (Array.isArray(q) && fin(q[0], -3e7, 3e7) && fin(q[1], -512, 1024) && fin(q[2], -3e7, 3e7)) pts.push({ x: q[0], y: q[1], z: q[2] }); else return none; }
  const stops = []; for (const s of Array.isArray(t.stops) ? t.stops : []) { const o = obj(s), name = words(o.name, 24), L = (Array.isArray(o.say) ? o.say : []).map((x) => words(x, 160)).filter(Boolean).slice(0, 6); if (Number.isInteger(o.i) && o.i >= 0 && o.i < pts.length && name && L.length && !stops.some((x) => x.i === o.i)) stops.push({ i: o.i, name, say: L }); }
  stops.sort((a, b) => a.i - b.i); return { dim: DIMS.includes(t.dim) ? t.dim : "overworld", pts, stops: stops.slice(0, STOPS) };
}
const rawTour = (t) => ({ dim: t.dim, pts: t.pts.map((q) => [q.x, q.y, q.z]), stops: t.stops });
let route = null; export const tour = () => route ?? (route = goodTour(readBig("tour", obj(C.tour))));
const dimOf = (id) => { try { return world.getDimension(DIMS.includes(id) ? id : "overworld"); } catch { return world.getDimension("overworld"); } };
const dim = () => dimOf(state().home?.dim), dimName = (p) => p.dimension.id.replace("minecraft:", "");
const len = Math.hypot, far = (a, b) => len(a.x - b.x, a.y - b.y, a.z - b.z), flat = (a, b) => len(a.x - b.x, a.z - b.z);
const TINT = { fred: [0.72, 0.4, 1.0], fred2: [0.93, 0.56, 1.0], way: [0.45, 1.0, 0.55] }, MAPS = {};
const tint = (k) => { if (!MAPS[k]) { const c = TINT[k], m = new MolangVariableMap(); m.setColorRGB("variable.color", { red: c[0], green: c[1], blue: c[2] }); MAPS[k] = m; } return MAPS[k]; };      // made on first use: the game refuses to while scripts are still loading
const fill = (t, p) => String(t ?? "").replaceAll("{name}", p?.name ?? "traveller").replaceAll("{place}", PLACE);
// lines of about 28 letters. A word longer than a line is cut (a web address, or a language that writes without spaces); wide letters count double
const wide = (ch) => (ch.codePointAt(0) > 0x2e7f ? 2 : 1), width = (s) => { let n = 0; for (const ch of s) n += wide(ch); return n; };
export function wrap(t, n = 28) {
  const out = []; let line = ""; const push = () => { if (line) out.push(line); line = ""; };
  for (let w of String(t ?? "").split(" ")) {
    if (!w) continue;
    while (width(w) > n) { push(); let cut = "", k = 0; for (const ch of w) { if (k + wide(ch) > n) break; cut += ch; k += wide(ch); } if (!cut) break; out.push(cut); w = w.slice(cut.length); }
    if (line && width(line) + 1 + width(w) > n) push(); line = line ? `${line} ${w}` : w;
  }
  push(); return out.slice(0, 10);
}

let rock = null, tick = 0, yaw = 0, vel = { x: 0, y: 0, z: 0 }, moved = 0, hype = false, people = [], bubble = [], bubbleUntil = 0, talkUntil = 0, moan = 0;
let attend = null, walk = null;                                                        // who he hovers in front of; the walk he is leading
const seen = new Map(), lineAt = new Map(), tapped = new Map(), alone = new Map();        // alone: people walking the tour by the lights, because FRED is busy
function hush() { for (const b of bubble) { try { b.shape.remove(); } catch { /* gone */ } } bubble = []; try { for (const t of rock.getTags()) if (t.startsWith(SAID)) rock.removeTag(t); } catch { /* gone */ } }
export function speak(text, p, chat) {
  const t = fill(text, p);
  if (valid(rock)) {
    try {
      hush(); rock.setProperty("fred:talk", true); talkUntil = tick + 46; bubbleUntil = tick + hold(t); rock.addTag(SAID + t.slice(0, 180)); const size = state().text, at = rock.location, d = dim(); let y = 2.42;
      for (const r of [{ t: `§d§l${NAME}`, s: size * 1.3 }, ...wrap(t).map((x) => ({ t: `§f${x}`, s: size }))].reverse()) {      // laid from the bottom line up
        const h = 0.4 * r.s, shape = new TextPrimitive({ x: at.x, y: at.y + y + h / 2, z: at.z }, r.t); shape.scale = r.s; shape.maximumRenderDistance = 28; shape.depthTest = true; shape.backgroundColorOverride = { red: 0.06, green: 0.03, blue: 0.12, alpha: 0.74 }; shape.timeLeft = hold(t) / 20 + 2;      // the game takes the words down by itself a moment after FRED would: nothing can be left hanging
        world.primitiveShapesManager.addText(shape, d); bubble.push({ shape, dy: y + h / 2 }); y += h;
      }
      for (let k = 0; k < 10; k++) chip(0.5, k % 3 ? "fred" : "fred2");
    } catch (e) { if (moan++ < 5) log(`FRED's words: ${e}`); }
  }
  if (chat && p) { try { p.sendMessage(`§d[${NAME}]§r §f${t}`); } catch { /* left */ } }
}
const hold = (t) => Math.round(76 + t.length * 1.5);                                    // how long a line stays up: long lines longer
function chip(r, key = "fred") { try { const a = Math.random() * 6.283, l = rock.location; dim().spawnParticle("fred:guide_shard", { x: l.x + Math.cos(a) * r, y: l.y + FACE_UP - 0.45 + Math.random() * 0.9, z: l.z + Math.sin(a) * r }, tint(key)); } catch { /* nobody near */ } }
function next(p) { const L = state().lines, i = lineAt.get(p.id) ?? Math.floor(Math.random() * L.length); lineAt.set(p.id, i + 1); return L[i % L.length]; }
/** exactly one of him, near his place; none when he is hidden or has no place yet */
export function keep() {
  const s = state(); if (!s.on || !s.home) { hush(); sweep(null); rock = null; return; }
  const d = dim(), h = s.home; let L = []; try { L = d.getEntities({ type: TYPE }); } catch { return; }
  if (valid(rock)) { try { if (rock.dimension.id !== d.id) { rock.remove(); rock = null; } } catch { rock = null; } }      // his place was moved to another dimension
  rock = valid(rock) ? rock : (L[0] ?? null); for (const e of L) if (e.id !== rock?.id) { try { e.remove(); } catch { /* gone */ } }
  if (tick % 400 === 1) sweep(d.id);                                                     // a second FRED somebody summoned in another dimension
  try {
    if (!rock) {
      let hr = { min: -64, max: 320 }; try { hr = d.heightRange ?? hr; } catch { /* older game */ }      // his place may be above or below where blocks can be: the look "is this spot loaded" is taken inside the world
      if (d.getBlock({ x: Math.floor(h.x), y: Math.max(hr.min, Math.min(hr.max - 1, Math.floor(h.y))), z: Math.floor(h.z) }) === undefined) return; rock = d.spawnEntity(TYPE, { x: h.x, y: h.y + 1.2, z: h.z }); vel = { x: 0, y: 0, z: 0 };
    }
    else if (!walk && (flat(rock.location, h) > 60 || Math.abs(rock.location.y - h.y) > 30)) { rock.teleport({ x: h.x, y: h.y + 1.2, z: h.z }); vel = { x: 0, y: 0, z: 0 }; }
  } catch { /* not loaded yet */ }
}

function sweep(keepId) { for (const id of DIMS) { try { const dd = world.getDimension(id); if (dd.id === keepId) continue; for (const e of dd.getEntities({ type: TYPE })) e.remove(); } catch { /* not loaded */ } } }

// ---- walking somebody along a way: points a pace apart, with stops on it. The same code runs with FRED in front, or with only the lights when he is busy
class Walk {
  constructor(p, pts, stops, end) { Object.assign(this, { id: p.id, pts, stops, end, at: 0, k: 0, line: -1, next: 0, moved: tick, over: false }); }
  /** -> where FRED should be, and whom he looks at */
  step(p, talk) {
    const P = this.pts, l = p.location; let b = this.at, bd = 1e9; for (let i = Math.max(0, this.at - 4); i < Math.min(P.length, this.at + 30); i++) { const d = far(P[i], l); if (d < bd) { bd = d; b = i; } }
    if (b > this.at) { this.at = b; this.moved = tick; } let s = this.stops[this.k];
    while (s && (this.line >= 0 ? far(P[s.i], l) >= 6 : this.at > s.i + 6)) { this.k++; this.line = -1; this.next = tick; s = this.stops[this.k]; }      // they walked on before he was done, or past the stop: he comes along
    if (tick % 3 === 0) for (let i = this.at + (Math.floor(tick / 3) % 5), last = Math.min(P.length, this.at + 34, (s?.i ?? P.length) + 1); i < last; i += 5) { try { p.spawnParticle("fred:guide_dot", { x: P[i].x, y: P[i].y + 0.35, z: P[i].z }, tint("way")); } catch { /* far */ } }      // running lights, seen only by the one who walks
    if (s && (this.at >= s.i - 2 || this.line >= 0) && far(P[s.i], l) < 6) {                // at a stop: he turns round and tells his lines, one after the other
      this.moved = tick; if (tick >= this.next) { if (++this.line < s.say.length) { talk(s.say[this.line], p); this.next = tick + hold(s.say[this.line]) + 12; } else { this.k++; this.line = -1; this.next = tick; } }
      return { want: P[s.i], look: l };
    }
    if (!s && this.at >= P.length - 3) { this.over = true; if (this.end) talk(this.end, p); }
    if (tick - this.moved > 1200) this.over = true;                                       // a minute without a step: they are doing something else
    const j = Math.min(this.at + 5, s ? s.i : P.length - 1); return { want: P[j], look: null };
  }
}
const straight = (a, b) => { const n = Math.min(60, Math.max(1, Math.ceil(far(a, b) / 1.2))), out = []; for (let i = 0; i < n; i++) out.push({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n, z: a.z + (b.z - a.z) * i / n }); return out; };
const nearest = (pts, l) => { let b = 0, bd = 1e9; pts.forEach((q, i) => { const d = far(q, l); if (d < bd) { bd = d; b = i; } }); return b; };
/** take somebody on the whole tour (stop = -1) or straight to one stop */
export function lead(p, stop = -1) {
  const t = tour(); if (!t.pts.length) return false; if (dimName(p) !== t.dim) { say(p, "The tour is in another dimension."); return false; }
  let pts, stops; const l = p.location;
  if (stop < 0) { const go = straight(l, t.pts[0]); pts = [...go, ...t.pts]; stops = t.stops.map((s) => ({ ...s, i: s.i + go.length })); }
  else {
    const s = t.stops[stop]; if (!s) return false; const a = nearest(t.pts, l), way = a <= s.i ? t.pts.slice(a, s.i + 1) : t.pts.slice(s.i, a + 1).reverse(), go = straight(l, way[0]); pts = [...go, ...way]; stops = [{ ...s, i: pts.length - 1 }];
  }
  const w = new Walk(p, pts, stops, stop < 0 ? "That's the end of my tour. Tap me any time." : ""); seen.set(p.id, tick);
  if (valid(rock) && (!walk || walk.id === p.id) && dimName(p) === (state().home?.dim ?? "overworld")) { alone.delete(p.id); walk = w; attend = null; speak(stop < 0 ? "Follow me." : `Follow me. ${t.stops[stop].name} is this way.`, p, true); }
  else { const busy = !!walk && walk.id !== p.id; alone.set(p.id, w); try { p.sendMessage(`§d[${NAME}]§r §f${busy ? "I'm walking somebody right now. " : ""}Follow my green lights, I'll talk to you from here.`); } catch { /* left */ } }
  return true;
}
export const leading = () => (walk ? walk.id : null);

function step() {
  if (!loaded.yes) return; tick++; if (tick % 40 === 1 || (!valid(rock) && tick % 10 === 0)) keep();
  for (const [id, w] of alone) { const p = world.getAllPlayers().find((q) => q.id === id); if (!p || w.over) { alone.delete(id); continue; } try { w.step(p, (t, q) => { try { q.sendMessage(`§d[${NAME}]§r §f${fill(t, q)}`); } catch { /* left */ } }); } catch (e) { alone.delete(id); if (moan++ < 8) log(`a walk by the lights was stopped: ${e}`); } }
  if (!valid(rock)) return; const s = state(), d = dim(), h = s.home, at = rock.location;
  if (tick % 10 === 0) { try { people = d.getPlayers({ location: at, maxDistance: 48 }); } catch { people = []; } }
  if (bubbleUntil && tick >= bubbleUntil) { bubbleUntil = 0; hush(); } for (const b of bubble) { try { b.shape.setLocation({ x: at.x, y: at.y + b.dy, z: at.z }); } catch { /* gone */ } }
  if (talkUntil && tick >= talkUntil) { talkUntil = 0; try { rock.setProperty("fred:talk", false); } catch { /* ignore */ } }
  if (!people.length && !walk) { if (moved) { moved = 0; hush(); try { rock.clearVelocity(); } catch { /* ignore */ } } return; }      // nobody to see him: he waits where he is
  let who = null, want, look = null, vmax = 0.2;
  if (walk) { who = world.getAllPlayers().find((q) => q.id === walk.id); if (!who || walk.over || dimName(who) !== (h.dim ?? "overworld")) { walk = null; who = null; } }
  if (!walk && attend) { who = people.find((q) => valid(q) && q.id === attend.id); if (!who || tick > attend.until || flat(who.location, at) > 11) { attend = null; who = null; } }
  if (!walk && !attend && tick % 10 === 0) {                                             // someone came near: over he goes, with something to say
    let best = null, bd = 8.5; for (const q of people) { if (!valid(q)) continue; const g = far(q.location, at); if (g < bd && tick - (seen.get(q.id) ?? -9999) > 700) { best = q; bd = g; } }
    if (best) { attend = { id: best.id, until: tick + 150 }; seen.set(best.id, tick); who = best; speak(next(best), best, false); }
  }
  let g = null; if (walk && who) { try { g = walk.step(who, (t, q) => speak(t, q, true)); } catch (e) { walk = null; if (moan++ < 8) log(`a tour was stopped: ${e}`); } }      // whatever goes wrong on a walk ends that walk, never FRED
  if (g) { want = { x: g.want.x, y: g.want.y + 0.5 + Math.sin(tick * 0.3) * 0.15, z: g.want.z }; look = g.look; vmax = 0.42; if (walk.over) { attend = { id: who.id, until: tick + 80 }; walk = null; } }
  else if (attend && who && !walk) {                                                              // he keeps a place a few paces in front of them, and only drifts round when they turn their back on him for a while
    const v = who.getViewDirection(), hl = len(v.x, v.z) || 1, eye = who.getHeadLocation(), vx = v.x / hl, vz = v.z / hl; attend.dir ??= { x: vx, z: vz };
    const tx = at.x - eye.x, tz = at.z - eye.z, tl = len(tx, tz) || 1; attend.away = (vx * tx + vz * tz) / tl < 0.2 ? (attend.away ?? 0) + 1 : 0; if (attend.away > 45) { attend.dir = { x: vx, z: vz }; attend.away = 0; }
    want = { x: eye.x + attend.dir.x * s.back, y: eye.y - FACE_UP + 0.15, z: eye.z + attend.dir.z * s.back }; vmax = 0.36; look = who.location;
  } else { const k = tick / 20, sit = Math.floor(k / 22) % 3 === 2 && k % 22 < 7, R = sit ? 0 : s.roam; want = { x: h.x + R * Math.sin(k * 0.42), y: h.y + (sit ? 0.1 : 0.35) + 0.45 * Math.sin(k * 0.9) + 0.15 * Math.sin(k * 2.3), z: h.z + R * Math.sin(k * 0.31 + 1.3) }; }
  // he is steered by his own velocity, so every player sees one smooth flight
  const dx = want.x - at.x, dy = want.y - at.y, dz = want.z - at.z, gap = len(dx, dy, dz), m = Math.min(vmax, gap * 0.22) / (gap || 1); vel = { x: vel.x + (dx * m - vel.x) * 0.3, y: vel.y + (dy * m - vel.y) * 0.3, z: vel.z + (dz * m - vel.z) * 0.3 };
  try { const c = rock.getVelocity(); rock.applyImpulse({ x: vel.x - c.x, y: vel.y - c.y, z: vel.z - c.z }); moved = 1; } catch { try { rock.teleport({ x: at.x + vel.x, y: at.y + vel.y, z: at.z + vel.z }); } catch { /* unloaded */ } }
  const fx = look ? look.x - at.x : vel.x, fz = look ? look.z - at.z : vel.z; if (len(fx, fz) > 0.02) { const t = Math.atan2(-fx, fz) * 180 / Math.PI, turn = ((t - yaw + 540) % 360) - 180; yaw += Math.max(-22, Math.min(22, turn)); try { rock.setRotation({ x: 0, y: yaw }); } catch { /* ignore */ } }
  const hot = !!(walk || attend); if (hot !== hype) { hype = hot; try { rock.setProperty("fred:hype", hot); } catch { /* ignore */ } }
  if (tick % (hot ? 2 : 4) === 0) chip(0.85 + Math.random() * 0.4, Math.random() < 0.3 ? "fred2" : "fred");
  if (len(vel.x, vel.y, vel.z) > 0.06 && tick % 2 === 0) { try { d.spawnParticle("fred:guide_dot", { x: at.x, y: at.y + FACE_UP - 0.4, z: at.z }, tint("fred")); } catch { /* nobody near */ } }
  if (tick % (hot ? 18 : 34) === 0) { try { d.spawnParticle("fred:guide_pulse", { x: at.x, y: at.y + FACE_UP, z: at.z }, tint(tick % 68 === 0 ? "fred2" : "fred")); } catch { /* nobody near */ } }
}
if (ON) system.runInterval(() => { try { step(); } catch (e) { if (moan++ < 8) log(`FRED: ${e} ${e?.stack ?? ""}`); } }, 1);

// ---- people
if (ON) world.afterEvents.playerSpawn.subscribe((ev) => { if (!ev.initialSpawn) return; system.runTimeout(() => { try { const p = ev.player, s = state(); if (!valid(rock) || walk || !s.home || C.greet === false || dimName(p) !== (s.home.dim ?? "overworld") || flat(p.location, s.home) > 40) return; attend = { id: p.id, until: tick + 170 }; seen.set(p.id, tick); speak(s.hello, p, true); } catch { /* left */ } }, 50); });
export const more = { rows: null, admin: null };                                        // menu.js hooks the admin menu in: an admin who sneaks and taps FRED gets it
export function talk(p) {
  if ((tapped.get(p.id) ?? -99) > tick - 15) return; tapped.set(p.id, tick); seen.set(p.id, tick); if (p.isSneaking && more.admin?.(p)) return; if (!walk) attend = { id: p.id, until: tick + 200 }; const t = tour(), rows = [];
  if (t.pts.length && t.stops.length) { rows.push({ text: "§lShow me round§r\nThe whole tour, with FRED", run: () => lead(p) }); t.stops.slice(0, 12).forEach((s, i) => rows.push({ text: `§lTake me to ${s.name}`, run: () => lead(p, i) })); }
  rows.push(...(more.rows?.(p) ?? [])); if (!rows.length || !t.stops.length) speak(next(p), p, true); if (rows.length) list(p, NAME, `§fHello ${p.name}. What do you need?`, rows);
}
world.beforeEvents.playerInteractWithEntity.subscribe((ev) => { if (ev.target?.typeId !== TYPE) return; const p = ev.player; system.run(() => { try { talk(p); } catch (e) { log(`FRED: ${e}`); } }); });
world.afterEvents.entityHitEntity.subscribe((ev) => { try { if (ev.hitEntity?.typeId === TYPE && ev.damagingEntity?.typeId === "minecraft:player") talk(ev.damagingEntity); } catch { /* gone */ } });
world.afterEvents.playerLeave.subscribe((ev) => { for (const m of [seen, tapped, lineAt, alone]) m.delete(ev.playerId); if (attend?.id === ev.playerId) attend = null; if (walk?.id === ev.playerId) walk = null; if (rec?.id === ev.playerId) { log(`${ev.playerName} left while recording a tour: nothing was saved`); rec = null; } });

// ---- the tour: an admin presses record, walks the way once, and types what FRED says at each stop
let rec = null; export const recording = (p) => (rec && (!p || rec.id === p.id) ? rec : null);
export function recStart(p) { if (rec) return "Somebody is already recording a tour."; const l = p.location; rec = { id: p.id, dim: dimName(p), pts: [[r1(l.x), r1(l.y), r1(l.z)]], stops: [] }; return ""; }
const r1 = (v) => Math.round(v * 10) / 10;
export function recStep(p) { const l = p.location, q = rec.pts[rec.pts.length - 1]; if (dimName(p) !== rec.dim || rec.pts.length >= PACES) return; if (len(l.x - q[0], l.y - q[1], l.z - q[2]) >= 1.4) rec.pts.push([r1(l.x), r1(l.y), r1(l.z)]); }
export function addStop(p, name, text) {
  if (!recording(p)) return "You are not recording."; name = words(name, 24); const L = String(text ?? "").split("|").map((x) => words(x, 160)).filter(Boolean).slice(0, 6); if (!name || !L.length) return "A stop needs a name and something for FRED to say.";
  if (dimName(p) !== rec.dim) return "You left the dimension this tour started in. Go back there, or finish and save."; if (rec.stops.length >= STOPS) return `A tour holds ${STOPS} stops. Finish and save.`;
  const l = p.location; if (rec.pts.length < PACES) rec.pts.push([r1(l.x), r1(l.y), r1(l.z)]); const i = rec.pts.length - 1; rec.stops = [...rec.stops.filter((s) => s.i !== i), { i, name, say: L }]; return "";
}
export function recSave(p) { if (!recording(p)) return "You are not recording."; if (!rec.stops.length) return "Add at least one stop first."; if (!writeBig("tour", { dim: rec.dim, pts: rec.pts, stops: rec.stops })) return "It could not be saved. Nothing is lost: try Finish and save once more."; const n = rec.stops.length; rec = null; route = null; log(`${p.name} saved a tour with ${n} stops`); return ""; }
export function recDrop() { rec = null; }
export function editStop(k, patch) { const t = tour(); if (!t.stops[k]) return false; const stops = t.stops.map((s) => ({ ...s })); if (patch === null) stops.splice(k, 1); else Object.assign(stops[k], patch); const ok = writeBig("tour", rawTour({ ...t, stops })); route = null; return ok; }
export function dropTour() { writeBig("tour", { pts: [], stops: [] }); route = null; for (const m of [alone]) m.clear(); walk = null; }
/** forget everything this kit was taught in this world: FRED goes, his place, his words and his tour are gone. config.js counts again. */
export function reset() { hush(); sweep(null); rock = null; walk = attend = rec = null; alone.clear(); const n = wipe(); cache = null; route = null; log(`reset: ${n} saved values removed`); return n; }
system.runInterval(() => { if (!rec) return; const p = world.getAllPlayers().find((q) => q.id === rec.id); if (!p) return; try { recStep(p); const full = rec.pts.length >= PACES, off = dimName(p) !== rec.dim; p.onScreenDisplay.setActionBar(`§c● §fRECORDING FRED'S TOUR: ${rec.pts.length} paces, ${rec.stops.length} stops\n§e${full ? "That is as long as a tour gets. Type /fred and finish." : off ? "You left the dimension the tour is in. Go back to go on." : "Type /fred to add a stop or to finish"}`); } catch { /* left */ } }, 4);

// ---- set by an admin
export function set(what, p, arg) {
  const s = state(); let show = null;
  if (what === "here") { if (!p) return false; const l = p.location, h = goodHome({ dim: dimName(p), x: Math.floor(l.x) + 0.5, y: Math.floor(l.y * 2 + 0.01) / 2, z: Math.floor(l.z) + 0.5 }); if (!h) return false; save({ on: true, home: h }); }      // half blocks count: he can live on a slab
  else if (what === "at") {                                                              // typed: at x y z [overworld | nether | the_end]
    const a = typeof arg === "string" ? arg.trim().split(/\s+/) : null, h = a ? (a.length >= 3 && a.length <= 4 && a.slice(0, 3).every((v) => /^-?\d+(\.\d+)?$/.test(v)) ? goodHome({ x: Number(a[0]), y: Number(a[1]), z: Number(a[2]), dim: a[3] ?? "overworld" }) : null) : goodHome(arg);
    if (!h) return false; save({ on: true, home: h });
  }
  else if (what === "hide") save({ on: false }); else if (what === "show") save({ on: true });
  else if (what === "text") { save({ text: num(arg, s.text, 0.4, 1.4) }); show = `My words are size ${state().text.toFixed(2)} now. Can you read me?`; }
  else if (what === "back") { save({ back: num(arg, s.back, 2, 7) }); show = `I'll keep ${state().back.toFixed(1)} blocks back from now on.`; }
  else if (what === "roam") save({ roam: num(arg, s.roam, 0, 12) }); else if (what === "hello") save({ hello: words(arg, 160) });
  else if (what === "lines") save({ lines: (Array.isArray(arg) ? arg : String(arg ?? "").split("|")).map((x) => words(x, 160)).filter(Boolean).slice(0, 12) });
  else return false;
  log(`FRED ${what} by ${p?.name ?? "the console"}`); if (show) { if (p && valid(rock)) { attend = { id: p.id, until: tick + 170 }; seen.set(p.id, tick); speak(show, p, false); } return true; }
  attend = walk = null; if (["here", "at"].includes(what) && valid(rock)) { try { rock.remove(); } catch { /* gone */ } rock = null; } keep(); return true;
}
export const health = () => ({ here: valid(rock), at: valid(rock) ? rock.location : null, home: state().home, words: bubble.length, tour: { paces: tour().pts.length, stops: tour().stops.length }, leading: walk?.id ?? null, alone: alone.size });

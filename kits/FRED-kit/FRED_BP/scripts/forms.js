// The kit's own menus: the game's plain forms. This kit ships no menu file, so it can't clash with another pack's menus.
import { system } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import { log } from "./store.js";
export const show = (p, f) => new Promise((ok) => { let n = 0; const go = () => f.show(p).then((r) => (r.canceled && r.cancelationReason === "UserBusy" && n++ < 20 ? system.runTimeout(go, 10) : ok(r))).catch(() => ok({ canceled: true })); go(); });
/** a list of rows: [{ text, run }]. run gets nothing; a row without run only closes the menu */
export async function list(p, title, body, rows) {
  const f = new ActionFormData().title(title).body(body); for (const r of rows) f.button(r.text);
  const r = await show(p, f); if (r.canceled || r.selection === undefined) return; try { await rows[r.selection]?.run?.(); } catch (e) { log(`menu ${title}: ${e} ${e?.stack ?? ""}`); }
}
/** a form with boxes: [{ kind: "text" | "toggle" | "pick", label, hint, value, options }] -> their answers, or null when closed */
export async function form(p, title, boxes) {
  const f = new ModalFormData().title(title);
  for (const b of boxes) { if (b.kind === "toggle") f.toggle(b.label, { defaultValue: !!b.value }); else if (b.kind === "pick") f.dropdown(b.label, b.options, { defaultValueIndex: b.value ?? 0 }); else f.textField(b.label, b.hint ?? "", { defaultValue: String(b.value ?? "") }); }
  const r = await show(p, f); return r.canceled ? null : r.formValues;
}

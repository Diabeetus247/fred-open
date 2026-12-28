# FRED kit: instructions for the AI that helps the server's owner

You are helping somebody put FRED on their Minecraft Bedrock server. Read this whole file before you change anything. It is written for you; the owner only has to answer your questions. A person without an AI helper can follow the same steps.

FRED is a small floating character made of cracked rock. His name is always written FRED, in capitals. He lives at a place the owner picks, floats round it, comes over to players who are near, says hello to people who arrive, and walks players round a tour that the owner records by walking it once. He is looks and words only: he cannot be hurt or pushed, he blocks nothing, and he gives nothing.

Kit version 1.1.0. Made by TOAC Studios (Tales of AtheraCraft) for the FBNC, a network of Minecraft Bedrock hubs (joinfbnc.com), and shared as a public service. `CREDITS.md` says where FRED comes from.

## 1. How to work

1. **Ask first, one question at a time** (section 3). Do not guess the server type, folders or versions.
2. **Back up before every change**: copy the world folder and every file you are about to edit. Say where the copy is.
3. **Change only what this file names.** The owner's own packs, worlds, plugins and settings stay as they are. For setting FRED up you change `config.js` and nothing else. His words, his tour and his settings are the owner's. If the owner wants to add something to FRED (a script, a feature, an animation), tell them first: what is added to FRED is sent back so everybody gets it (`CONTRIBUTING.md`). His look and his name are not changed (`LICENSE.md`).
4. **Never ask for passwords.**
5. **Say plainly what you could not check.** You cannot see the game. Ask the owner to look and describe it.
6. If you can only chat and not edit files, give the owner the complete changed file to paste, not fragments.
7. Ask the owner before restarting a server with players on it.

## 2. What is in this folder

| Path | What it is |
|---|---|
| `FRED_BP/` | the behaviour pack (FRED's scripts and his entity) |
| `FRED_RP/` | the resource pack (his model, textures, animation, particles) |
| `FRED_BP/scripts/config.js` | **the owner's settings. The only file you may need to edit, and you do not have to** |
| `READ-ME-FIRST.txt` | a few lines for the owner |
| `CONTRIBUTING.md`, `CONTRIBUTORS.md` | how to send in what you made for FRED, and who helped |
| `LICENSE.md`, `CREDITS.md` (in both packs) | what the owner may do with FRED, and who made him. Keep both files with the packs |

In short: FRED is free, also on a server that earns money. What somebody adds to him is sent back so everybody gets it. His look and his name stay the same, and nobody sells him. Read `LICENSE.md` to the owner if they ask.

Scripts, if you need to read them: `guide.js` is FRED, `menu.js` is his menu and commands, `forms.js` draws the menus, `store.js` saves, `config.js` holds the settings.

What this kit does **not** do: it adds no items and no blocks, it has no menu file (`ui/server_form.json`), no font pages and no sounds, it gives players nothing, and it never sends anybody to another server.

## 3. Questions to ask the owner first

1. What runs the server: plain Bedrock Dedicated Server (BDS), a hosting panel, a Realm, a single-player or hosted world, or something else?
2. Which version of Minecraft Bedrock is it? The kit needs **1.26.30 or newer** (that is where its script version, `@minecraft/server` 2.8.0, came in). It was made and tested on Bedrock Dedicated Server 1.26.70.
3. Can you open the server's files, and where is the world folder (the one with `world_behavior_packs.json` in it)?
4. Do you already use packs that hang floating text in the world? (Section 8 says what to look for, and why it matters.)
5. Where should FRED live? He floats in a circle of about 4 blocks round that spot, so give him some air.

## 4. Install on a dedicated server (BDS, or a host that gives you the world folder)

This is the way we tested.

1. Stop the server. Back up the world folder.
2. Copy `FRED_BP` into the world's `behavior_packs` folder and `FRED_RP` into its `resource_packs` folder. Make those two folders if the world has none.
3. Add one entry to each list. Keep every entry that is already there. If a file does not exist yet, make it with just the entry inside `[` and `]`.
   - `world_behavior_packs.json`: `{ "pack_id": "f4ed0001-6a1c-4b7e-9d2f-5c0a7e11b001", "version": [1, 1, 0] }`
   - `world_resource_packs.json`: `{ "pack_id": "f4ed0001-6a1c-4b7e-9d2f-5c0a7e11c001", "version": [1, 1, 0] }`
4. **No experiment has to be switched on.** FRED uses only the stable script modules `@minecraft/server` 2.8.0 and `@minecraft/server-ui` 2.1.0. Both must be listed under `allowed_modules` in `config/default/permissions.json` on the server. They are there by default on BDS.
5. Do section 8 before the first start if question 4 was a yes.
6. Start the server.

Players get the resource pack from the server when they join. Our test server had `texturepack-required=true` in `server.properties`, and a player who joined was sent FRED's pack, FRED himself and his particles. FRED's looks are in that pack, so a player needs it to see him.

### On a Realm, or a world on your own device

We did not test these two. The kit asks for nothing that only a dedicated server has, and for no experiment, which is what such worlds need. Install it the way you install any add-on there: both packs go on the world, the behaviour pack and the resource pack together. If FRED does not load, look at section 5 with the owner and tell them plainly what you could not check.

## 5. What the log must say

Search the server log for `[FRED KIT]`. A good start has this line:

- `[FRED KIT] ready (1.1.0) in this place` (after `in` stands the name from `config.js`)

At any time, `scriptevent fred:health` in the server's console writes a short report into the log, so you can check FRED without seeing the game. In the console a command has no slash in front; in the game's chat it has one.

| The log says | What it means |
|---|---|
| nothing with `[FRED KIT]` | the pack is not loaded: check the two lists and the folder names. Or the lines are hidden: `content-log-console-output-enabled` in `server.properties` has to be `true` |
| `requested invalid version [2.8.0] of [@minecraft/server]` | the server is older than 1.26.30: it has to be updated first |
| `[FRED KIT] FRED: no place yet` in the health report | he is installed and waits for his place (section 6) |
| `[FRED KIT] FRED: not loaded, nobody is near his place` | fine: he only exists while that part of the world is loaded |

## 6. Give FRED his place

In the game, as an operator of the server:

1. Stand where FRED should live.
2. Type `/fred`. His menu opens. (Also possible: `/scriptevent fred:menu`, or later sneak and tap FRED.)
3. Press **FRED**, then **Bring FRED here**. He appears a moment later and floats round that spot.

The same menu changes his hello, his small talk, the size of the words over his head, how far he stands from a player, and how wide he roams. **Hide FRED** takes him out of the world without losing his settings; **Show FRED** brings him back.

Who may open the menu: the server's operators, and the gamertags listed under `admins` in `config.js`. Everybody else gets one line of text and nothing else.

Without a player, his place can be set in `config.js` instead: take the two slashes away in front of the `home` line and put the place in. Whatever is set in the game wins over the file.

## 7. Record the tour

1. Type `/fred`, press **FRED's tour**, then **Record a tour**.
2. Walk the way FRED should take people. A red line at the bottom of the screen counts the paces.
3. Wherever he should stop and talk, type `/fred` and press **Add a stop here**. Give the place a name and write what he says. Put `|` between two sentences and he says them one after the other.
4. At the end type `/fred` and press **Finish and save**. A tour needs at least one stop.

Players tap FRED (or hit him, it does not hurt him) and choose **Show me round** or one of the stops. He flies ahead and waits for them. If he is already walking somebody, the next player gets green lights on the ground to follow and hears him in chat.

For people who like typing, the same as commands: `/scriptevent fred:tour record`, `/scriptevent fred:tour stop The shop = This is the shop. | Everything here is made by players.`, `/scriptevent fred:tour save`, `/scriptevent fred:tour drop`. Any player can type `/scriptevent fred:tour lead` to be shown round, if the server lets players use that command.

## 8. If another pack hangs floating text in the world

Search the scripts of the owner's other packs for `getShapes(`. It asks the game for all text that hangs in the world. The game has a fault there (seen on 1.26.70): such a pack is handed FRED's words as well, and a while later the server can go down, often when players leave or when it is stopped. FRED himself never asks.

If you find `getShapes(` in another pack:

- tell the owner, and do not start FRED beside it. In the game **Hide FRED** takes him and his words out.
- the repair belongs in that other pack: it should remember what it hung up itself and count that, like this:

```js
const mine = [];      // what this pack has hung up itself
function hang() {
  for (const s of mine.splice(0)) { try { s.remove(); } catch { /* gone already */ } }
  for (const [words, place] of LINES) { const s = new TextPrimitive(place, words); world.primitiveShapesManager.addText(s, world.getDimension("overworld")); mine.push(s); }
}
```

A pack that hangs up text of its own and never calls `getShapes(` is fine next to FRED. We ran both together.

## 9. Change his words in the file

`FRED_BP/scripts/config.js`:

- `placeName`: the name of the server or hub. FRED says it wherever his words hold `{place}`.
- `admins`: gamertags that may open his menu besides the operators.
- `fred.greet`: `false` and he no longer says hello to people who arrive.
- `fred.hello` and `fred.lines`: his hello and his small talk. `{name}` becomes the player's name.

Keep the file's shape: every line ends with a comma, text stands between `"` and `"`. After a change the server has to be restarted.

## 10. Switch him off, or take him out

- **For a while:** `/fred` > **FRED** > **Hide FRED**. Nothing is lost.
- **For good:**
  1. In the game: `/fred` > **FRED** > **Hide FRED**. That removes him from the world. Do this first, while the packs are still there.
  2. Stop the server. Back up the world.
  3. Take the two entries out of `world_behavior_packs.json` and `world_resource_packs.json`, and delete the folders `FRED_BP` and `FRED_RP`.
  4. Start the server.

What stays behind in the world: a few saved settings under the name `fredkit:` (his place, his words, the tour). They are tiny and do nothing without the pack. We also took the packs out without hiding FRED first: the server started without him and without a complaint in its log. Hiding him first is still the tidy way.

## 11. Check list before you say it is done

- [ ] The world was backed up, and the owner knows where the copy is.
- [ ] The log has `[FRED KIT] ready`.
- [ ] `scriptevent fred:health` says `FRED: here` when somebody stands near his place.
- [ ] The owner sees FRED, sees words over his head, and can read them. If the words are too big or too small: `/fred` > **FRED** > **Words bigger** or **Words smaller**.
- [ ] If there is a tour: the owner tapped FRED and walked it once.
- [ ] You told the owner what you could not check yourself.

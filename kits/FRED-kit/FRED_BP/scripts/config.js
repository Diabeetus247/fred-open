// ===================================================================================================================================
// FRED KIT: YOUR SETTINGS. This is the only file you need to change, and you do not have to: everything here can also be set inside
// the game (type /fred). What is set in the game is saved in the world and wins over what stands here.
// ===================================================================================================================================
export const CONFIG = {
  placeName: "this place",                  // the name of your server or hub. FRED says it wherever his words hold {place}

  admins: [],                               // gamertags that may open FRED's menu. Operators of your server always may.

  fred: {                                   // FRED: his name and his looks are fixed, everything he says is yours
    greet: true,                            // he says hello to people who arrive near him
    hello: "There you are, {name}. I'm FRED. Welcome to {place}. Tap me and I'll show you round.",
    lines: [                                // his small talk, one line at a time
      "Tap me if you want a tour, or if you're lost. I never am.",
      "I know every corner of this place. Ask me.",
      "I used to be part of something bigger. So did everything here.",
      "Every crack in me leads somewhere.",
    ],
    // home: { dim: "overworld", x: 0.5, y: 65, z: 0.5 },          // or stand there in the game, type /fred and press "Bring FRED here"
    // tour: the tour is recorded in the game: /fred > FRED's tour > Record, walk the way once, add a stop wherever he should talk
  },
};

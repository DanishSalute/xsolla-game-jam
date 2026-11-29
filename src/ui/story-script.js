// Story scripts (lane C). Full outline: docs/story.md. Two scenes are built:
//   intro     (title -> round 1)  acts 1-3: break at home, the forgotten map, waking up inside the game
//   zombie    (when the Zombie enters)  the arena, the crowd and the zombie that rises twice (plays over the live game)
//   witch     (when the Witch enters)   the finale encounter, played over the live arena
//   turning   (between rounds 2 and 3) act 5: the old woman, the roof and the firewood
//   epilogue  (after CHAMPION)    act 6: home sweet home
//
// Line fields:
//   who   speaker id from SPEAKERS, or null for narration
//   mood  portrait expression (story-art MOODS) for speakers that have a portrait
//   text  what is said
//   hot   TV screen flares (flicker, max ~2.5 Hz)
//   bg    'game' = no backdrop, the live arena shows behind the box; 'dark' = black "inside the game" backdrop, 'village' = the cottage at dusk; omitted = the bedroom
//   tv    text on the TV screen (stays until the next `tv`; '' clears it)

export const SPEAKERS = Object.freeze({
  boboi: { name: 'AZFAR', portrait: true },   // Azfar Baharum (id kept as 'boboi'); only his mom calls him Boboi
  nenek: { name: 'OLD LADY', portrait: true }, // the old woman in act 5 (id kept as 'nenek')
  guard: { name: 'AGARTHA', portrait: true },  // Agartha, the iron sentinel at a gate (id 'guard'; moods: neutral, happy, angry)
  oldman: { name: 'MASTER WONG', portrait: true }, // Master Wong, the grumpy old man (id 'oldman'; moods: neutral, happy, angry)
  mom: { name: 'UMMI' },                      // Azfar's mom, heard from downstairs, never seen. She calls him Boboi; he calls her Ummi
  sys: { name: 'SYSTEM', system: true },      // the game's error messages
  zombie: { name: 'ZOMBIE' },                 // grunts from the pit (no portrait)
  witch: { name: 'WITCH', portrait: true },   // the finale boss, pixel portraits (story-witch.js; moods neutral, happy, angry + enraged r-neutral, r-happy, r-angry)
  voice: { name: '???' },                     // the NPC who explains the rules of the world
});

const INTRO = [
  { who: null, text: 'Azfar Baharum, whom his mom calls Boboi, is finally home for the semester break.' },
  { who: null, text: 'Assignments, projects, exams and endless deadlines left no time for his favourite hobby: gaming.' },
  { who: 'boboi', mood: 'sleepy', text: 'Finally. Time to play that old pixel RPG again.' },
  { who: null, text: 'He unpacks, switches on his computer, launches the game, and loses hours to it.' },
  { who: 'mom', text: 'Boboi! Stop playing that old game and come help me with the housework!' },
  { who: 'boboi', mood: 'neutral', text: "Later, Ummi! I'm almost done!" },
  { who: null, text: "He isn't almost done. He has just found a map he has never seen: no name, an unfinished area hidden outside the game's boundaries." },
  { who: 'boboi', mood: 'worried', text: 'What is this place...? Ummi can wait. Just a quick look.' },
  { who: 'sys', hot: true, tv: 'ERROR', text: 'ERROR: UNKNOWN LOCATION' },
  { who: 'sys', hot: true, text: 'PLAYER DATA FOUND' },
  { who: 'sys', hot: true, text: 'ENTERING UNREGISTERED STAGE...' },
  { who: null, bg: 'dark', tv: '', text: 'Everything goes black.' },
  { who: null, bg: 'dark', text: 'When Azfar opens his eyes, he is no longer in his bedroom. He is inside the game.' },
  { who: 'voice', bg: 'dark', text: 'This world is split into stages, each ruled by a boss. Defeat them all and unlock the final gate. That is the only way home.' },
  { who: 'boboi', mood: 'shocked', bg: 'dark', text: "No way... Fine. Then I'll beat every one of them." },
];

const G = 'game';
const ZOMBIE = [
  { who: null, bg: G, text: 'Torches flare. A roaring crowd, a sand floor, and a gate that slams shut behind Azfar.' },
  { who: 'boboi', mood: 'shocked', bg: G, text: 'An arena? Where did all these people come from?' },
  { who: null, bg: G, text: 'Something shambles out of the shadows. It smells like old gym socks and bad decisions.' },
  { who: 'zombie', bg: G, text: 'Ohhh... another one... always in a hurry...' },
  { who: 'boboi', mood: 'worried', bg: G, text: '...Please tell me you are friendly.' },
  { who: 'zombie', bg: G, text: 'Nobody... leaves... UURGH!' },
  { who: null, bg: G, text: 'The crowd chants it like a warning: the zombie rises twice.' },
  { who: 'boboi', mood: 'neutral', bg: G, text: "Then I'll just have to put it down twice." },
];

const WITCH = [
  { who: null, bg: G, text: 'The arena falls silent. A candle flame bends toward a figure floating above the sand.' },
  { who: 'boboi', mood: 'worried', bg: G, text: 'Please be the last boss. Please be the last boss.' },
  { who: 'witch', mood: 'happy', bg: G, text: 'Little traveller... you walked all this way, and for what?' },
  { who: 'boboi', mood: 'neutral', bg: G, text: 'To go home. My ummi is waiting for me.' },
  { who: 'witch', mood: 'neutral', bg: G, text: 'Home? There is only the game now. Stay, and I shall give you a thousand potions.' },
  { who: 'boboi', mood: 'neutral', bg: G, text: "No, thanks. I've kept her waiting long enough." },
  { who: 'witch', mood: 'r-angry', bg: G, text: 'Then stay... forever.' },
  { who: null, bg: G, text: "The Witch's smile thins. Magic crackles round her hands." },
  { who: 'boboi', mood: 'shocked', bg: G, text: '...Okay. Dodge first, talk later.' },
];

const V = 'village';
const TURNING = [
  { who: null, bg: V, text: "Between the Zombie's pit and the Witch's tower, Azfar finds a small cottage with a hole in its roof." },
  { who: 'nenek', mood: 'sad', bg: V, text: "Oh, young one! Could you help an old woman? My roof is leaking, and I have no firewood left for the night." },
  { who: 'boboi', mood: 'neutral', bg: V, text: "Sorry, I don't have time. I need to defeat the boss and get out of here." },
  { who: 'nenek', mood: 'kind', bg: V, text: 'Everyone is always in a hurry to reach somewhere.' },
  { who: 'nenek', mood: 'kind', bg: V, text: 'But sometimes, the people waiting for us are the ones we forget along the way.' },
  { who: null, bg: V, text: 'Azfar freezes. He hears a voice calling from downstairs, again and again, while he kept playing.' },
  { who: 'boboi', mood: 'worried', bg: V, text: '...Ummi.' },
  { who: 'boboi', mood: 'neutral', bg: V, text: "Where's your ladder, ma'am? And your axe?" },
  { who: 'nenek', mood: 'smile', bg: V, text: 'Bless you, child.' },
  { who: null, bg: V, text: 'He patches the roof and chops a pile of firewood. For the first time since he got here, he is not in a hurry.' },
  { who: 'sys', bg: V, text: 'SIDE QUEST COMPLETED: A ROOF OVER HER HEAD' },
  { who: 'boboi', mood: 'happy', bg: V, text: 'Okay. Now, about that Witch...' },
];

const EPILOGUE = [
  { who: null, text: 'The final gate opens. Azfar looks back at the world, and at the people who helped him. Then he steps into the portal.' },
  { who: 'sys', hot: true, tv: 'QUEST COMPLETED: HOME SWEET HOME', text: 'QUEST COMPLETED: HOME SWEET HOME' },
  { who: null, text: 'He wakes up in his bedroom. The computer is still running. Only a few minutes have passed.' },
  { who: 'mom', text: 'BOBOI! I told you to help me with the housework!' },
  { who: 'boboi', mood: 'happy', text: 'Coming, Ummi!' },
  { who: 'mom', text: 'Eh? What happened to you? Usually I have to call you ten times!' },
  { who: 'boboi', mood: 'happy', text: "Nothing, Ummi. I just thought I'd help." },
  { who: null, text: "Don't get so caught up in your own world that you forget the people waiting for you in the real one." },
];

export const VILLAGE_DIALOGUE = Object.freeze({
  samad: Object.freeze([
    { who: 'boboi', mood: 'shocked', text: "Ugh... where am I?! My bedroom... is gone!" },
    { who: 'samad', mood: 'happy', name: 'MASTER WONG', text: "You fell straight out of that glowing crack in the sky, young traveler!" },
    { who: 'boboi', mood: 'worried', text: "A crack in the sky? I was just playing that secret map on my computer..." },
    { who: 'samad', name: 'MASTER WONG', text: "This is Cozy Meadow village. But dark beasts have taken over our ancient coliseum ahead." },
    { who: 'samad', name: 'MASTER WONG', text: "The old legends say only a champion who defeats all three arena guardians can open the portal home." },
    { who: 'boboi', mood: 'neutral', text: "Three arena bosses? Okay... I'll take them all down and get back to Mom!" },
  ]),
  guard: Object.freeze([
    { who: 'guard', mood: 'angry', name: 'AGARTHA', text: "Halt! Beyond these iron doors lies the Arena of Trials." },
    { who: 'guard', name: 'AGARTHA', text: "Round 1 is guarded by the King Slime. Watch its shadow when it leaps, and dodge right before it lands!" },
    { who: 'guard', name: 'AGARTHA', text: "Step through the archway whenever you are ready for battle!" },
  ]),
});

// Zombie falls -> screen fades to black -> Azfar's inner voice, then he finds himself outside the coliseum (the stall quest below).
const D = 'dark';
const EXIT = [
  { who: null, bg: D, text: 'The roar of the crowd cuts off. Everything goes quiet, and dark.' },
  { who: 'boboi', mood: 'shocked', bg: D, text: "...Where did the arena go? I didn't even walk out. One second I was in the pit, now I'm standing in the street." },
  { who: 'boboi', mood: 'worried', bg: D, text: "And now what? Nobody told me what to do after the Zombie. Just 'defeat the bosses', and that's it." },
  { who: null, bg: D, text: 'Across the plaza, an old woman is wrestling with a leaking stall, trying to save her goods from the drip.' },
  { who: 'boboi', mood: 'neutral', bg: D, text: "She looks like she's struggling. Maybe she knows what I'm supposed to do next. I'll go ask her." },
];

// After the Zombie falls Azfar walks out of the coliseum into the village (village-hub.js, quest mode).
// The Old Lady (the "!" over her head) asks for help; he hammers her leaking stall awning; then back to the arena.
const OL = 'OLD LADY';
export const STALL_DIALOGUE = Object.freeze({
  ask: Object.freeze([
    { who: 'oldlady', mood: 'sad', name: OL, text: 'Oh, young one! Could you help an old woman? The roof of my stall is leaking and all my goods are getting soaked.' },
    { who: 'boboi', mood: 'neutral', text: "Sorry, I don't have time. I need to defeat the boss and get out of here." },
    { who: 'oldlady', name: OL, text: 'Everyone is always in a hurry to reach somewhere.' },
    { who: 'oldlady', name: OL, text: 'But sometimes, the people waiting for us are the ones we forget along the way.' },
    { who: 'boboi', mood: 'worried', text: '...Ummi.' },
    { who: 'boboi', mood: 'neutral', text: "Where's your hammer, ma'am? I'll fix it." },
    { who: 'oldlady', name: OL, text: 'Bless you, child. The hole is in the awning. Give it a few good knocks.' },
  ]),
  remind: Object.freeze([
    { who: 'oldlady', name: OL, text: 'The hole is in the awning, dear. A few good knocks with the hammer.' },
  ]),
  thanks: Object.freeze([
    { who: 'oldlady', mood: 'smile', name: OL, text: 'Dry at last! Thank you, child.' },
    { who: 'boboi', mood: 'happy', text: "For the first time since I got here, I'm not in a hurry." },
    { who: 'sys', name: 'SIDE QUEST', text: 'SIDE QUEST COMPLETED: A ROOF OVER HER HEAD' },
    { who: 'oldlady', name: OL, text: 'Go on now. The Witch is waiting. And do call your ummi.' },
  ]),
  after: Object.freeze([
    { who: 'oldlady', name: OL, text: 'Go on now, dear. The coliseum is waiting.' },
  ]),
});

export const SCRIPTS = Object.freeze({ intro: Object.freeze(INTRO), zombie: Object.freeze(ZOMBIE), witch: Object.freeze(WITCH), turning: Object.freeze(TURNING), exit: Object.freeze(EXIT), epilogue: Object.freeze(EPILOGUE) });

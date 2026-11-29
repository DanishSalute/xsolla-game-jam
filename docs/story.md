# Story outline: "Home Sweet Home" (protagonist: Azfar Baharum)

Naming: in dialogue he is **Azfar**; only his mom calls him **Boboi**, and he calls her **Ummi**. The old woman in act 5 is the **Old Lady**.

Theme: *don't get so caught up in your own world that you forget the people waiting for you in the real one.*
Not anti-gaming: Boboi deserves his break. It is about balance, family and small acts of kindness.

| Act | Beat | Status |
|---|---|---|
| 1. The Beginning | Semester break. Boboi unpacks, boots his favourite old pixel RPG. Mom calls him down for housework; "Later, Mom! I'm almost done!" | **Built**: intro scene (`src/ui/story-script.js`, `intro`) |
| 2. The Discovery | He finds an unnamed, unfinished map outside the game's boundaries. Screen flickers: ERROR: UNKNOWN LOCATION / PLAYER DATA FOUND / ENTERING UNREGISTERED STAGE... Black. | **Built**: intro scene, then glitch into round 1 |
| 3. The Realization | He wakes up inside the game. An NPC explains: defeat every stage boss, unlock the final gate, that is the only way home. | **Built**: short version on the black "inside the game" screen |
| 3b. The Zombie encounter | When the Zombie enters, the game pauses for a short scene over the live arena: the crowd, the zombie that rises twice, Azfar's "then I'll put it down twice". | **Built**: `zombie` scene (`src/ui/story-script.js`) |
| 4. The Adventure | Stages with their own environment, enemies, boss and mechanic: Forgotten Forest (Forest Guardian), Underground Ruins (Stone Golem), Frozen Kingdom (Frost Queen), Corrupted Realm (Dark Overlord). NPCs with side quests, items, info. | **Not built.** The game has 3 rounds today: Slime (meadow), Zombie, Witch (stone arena). New stages/bosses/NPCs are a scope decision, see DECISIONS.md. |
| 5. The Turning Point | An elderly NPC who reminds him of Mom needs help with her roof and firewood. He refuses ("I don't have time"); she says the people waiting for us are the ones we forget. He remembers Mom and decides to help. | **Built**: after the Zombie falls the game pauses and Azfar walks out of the coliseum into the village (hub quest mode, `src/ui/village-hub.js`). The Old Lady has a "!" over her head; he refuses, remembers Ummi, then hammers her leaking stall awning (3 hits, E/Space) and returns to the coliseum gate. The game resumes for the Witch. Presentation only: no reward, no gameplay change. |
| 6. The Ending | Final boss beaten, portal, he wakes up in his room; the PC shows QUEST COMPLETED: HOME SWEET HOME; only minutes passed. Mom: "BOBOI! I told you to help me with the housework!" He gets up at once: "Coming, Ummi!" | **Built**: epilogue scene over the CHAMPION screen |

Controls in story scenes: Enter / Space / click advance, Esc skips. Plays once per page load (epilogue after every win).
Turn off: `?nostory` in the URL or `UI_TUNING.story.enabled = false` (`src/ui/tuning.js`).

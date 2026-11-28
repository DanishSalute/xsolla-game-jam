# 01 — Idea: Terraria-style 2D sandbox (mine, build, fight)

## Honest verdict: do not build this as described

It is a great genre, and the wrong one for a one-day jam. The fun of a sandbox comes from many systems feeding each other, and every one of them is its own build job:

| System | Why it is expensive |
|---|---|
| Terrain generation | Noise, caves, ore placement, tuning so the world is interesting |
| Tile editing + tile collision | Custom platformer physics against a changing grid (three.js has none built in) |
| Mining | Block health, tool tiers, drops |
| Building | Placement rules, preview ghost, inventory of blocks |
| Inventory + crafting | UI, recipes, item data — a lot of UI for lane C |
| Mobs | Spawning, pathing on tiles, day/night |
| Progression | The reason to keep playing; needs hours of content |

That is 6-7 mechanics. Our rule is 1-2. A voter on GamePix also plays for about 60 seconds: a sandbox shows its fun after 20 minutes, not 60 seconds.

## If you love this idea: the distilled version, "Dig Down"

Keep the feeling (pixel dirt breaking, ore sparkling, monsters in the dark). Cut everything slow.

**Concept:** You dig straight down a narrow mine shaft to reach the deepest depth you can before your lantern burns out.

- **Mechanic 1 — Strike.** One directional hit (left, right, down). The same strike breaks blocks *and* hits monsters. No separate tool and weapon.
- **Mechanic 2 — Light.** Your lantern drains over time. Ore blocks refill it. Darkness shrinks the visible circle around you, so the timer is something you *see*, not a number.
- **Cut:** building, inventory, crafting, world generation beyond "random rows of blocks", day/night.
- **Loop:** 1-3 minute runs, score = depth, instant restart.

**Juice hooks:** blocks crumble into particles with a tiny hit-stop; ore bursts with a sparkle and a light pulse; the darkness vignette breathes as the lantern flickers; screen shake grows with depth.

**Risks:** tile collision and falling physics still need care. It is the safer half of the original idea, but it is still a platformer, and platformers take time to feel right.

Score: see the table in `README.md`.

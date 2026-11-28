# 00 — Engine and GamePix compatibility check

Source: the Xsolla Game Jam participant guide (PDF in the parent folder) and the repo's `CLAUDE.md` / `DECISIONS.md`.

## What GamePix itself needs

GamePix accepts any HTML5 build: a `.zip` (up to 2 GB) with `index.html` at the zip root. It also wants:

- the GamePix SDK wired in so the game pauses, resumes and handles focus;
- an icon (square, at least 256x256, under 1 MB) and a cover (1360x850, under 1.5 MB);
- title, description, how-to-play, orientation, 1-5 tags (include `vibe-coded`), desktop and/or mobile flag;
- the jam code `xsolla-game-jam-28-nov`, set when the game is created.

So technically GamePix would host a LÖVE (love.js) or Phaser build too. The blocker is the jam, not GamePix.

## What the jam allows

The guide says twice: **"Use three.js, Godot or Unity."** LÖVE2D is not on the list. Neither is Phaser, PixiJS or plain canvas.

| Option | Allowed by jam? | Browser build | Verdict |
|---|---|---|---|
| **three.js** (orthographic camera + sprite quads) | Yes | Native, no export step | **Use this.** Already set up in the repo, already logged in DECISIONS.md. |
| Godot 4 (2D) | Yes | Web export. Use Godot 4.3+ with thread support off, or the build may need cross-origin isolation headers that an iframe host does not send. | Good editor for 2D, but a binary-ish project is harder for three agents to merge, and the export step adds risk. Not worth switching now. |
| Unity | Yes | WebGL build, large, slow to build | No — too heavy for one day. |
| LÖVE2D (love.js) | **No** | love.js port; large download, audio and threading quirks | Do not use. Risk of disqualification. |
| Phaser / PixiJS | **No** (not listed) | Native | Easiest 2D option, but not on the list. Only if an organizer confirms in Discord that it is allowed. |

## Decision

Stay on **three.js** as `DECISIONS.md` already says. It plays fine as a 2D sprite engine:

- orthographic camera, one textured quad per sprite, sprite sheets via UV offsets;
- pixel art stays crisp with `NearestFilter` on textures;
- post-processing (bloom, chromatic aberration, vignette) is easy, which is exactly the "juice" we want to win on.

If the team still wants LÖVE or Phaser, ask an organizer in the jam Discord first and write the answer into `DECISIONS.md`. Do not switch on an assumption.

## Early test upload

Whatever we build, do a GamePix test upload on Saturday evening (see `JAM.md` timeline). The first upload often shows problems you never see locally: focus inside the iframe, keyboard not reaching the canvas until the player clicks, audio blocked until a user gesture.

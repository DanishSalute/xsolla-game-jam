---
name: jam-publish
description: Package and publish the game to GamePix for the Xsolla Game Jam via the xsolla MCP — zip with index.html at root, icon and cover, create/update the draft with jam code xsolla-game-jam-28-nov, and submit only after the user confirms. Use for the early test upload and the final submission. Only ONE teammate (lane C) publishes.
---

# Jam publish (GamePix)

Only one person publishes — the game must be created once, under one account, with the jam code.

1. `/jam-sync`, be on an up-to-date `main`, and run `/jam-test` (full card-less smoke: loop, restart, blur, mobile) and `node scripts/check.mjs` on main. FAIL = stop.
2. Check the xsolla MCP is connected. If its tools aren't available, tell the user to run
   `/mcp` → xsolla → Authenticate (registered email, tick **Connect GamePix**). Don't ask for tokens.
3. `node scripts/make-zip.mjs` → `dist/game.zip` (index.html at root, forward slashes).
   Never use Compress-Archive.
4. Store art in `assets/store/`: `icon.png` (square ≥256px, <1 MB) and `cover.png`
   (1360×850, <1.5 MB). Make them from a gameplay screenshot or `scripts/gen-image.mjs`.
5. Follow the participant guide's Option A steps with the GamePix tools:
   get_account (stop if canPublish is false) → list_tags (1–5, include `vibe-coded`) →
   create_game **only if it doesn't exist yet** (title, description 100–500 chars, howToPlay,
   tags, jam `xsolla-game-jam-28-nov`) → get_build_upload_url (zip) → upload with
   `Content-Type: application/zip` straight away (links expire in 5 min) → poll get_draft until
   buildStatus is `ready` → icon and cover via get_asset_upload_url / get_asset_status →
   update_draft (orientation, desktopFriendly/mobileFriendly, gameEngine three.js, sdkIntegration).
6. Never print upload URLs or tokens. Ask before each upload command.
7. Show the draft and **ask the user before submit_for_review.** To change after submitting:
   cancel_review → update_draft / new uploads → submit_for_review.
8. Record in DECISIONS.md: title, game id, what build (commit hash) was uploaded, and when.

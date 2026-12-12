# Meloorbit Playtest Lab — mandatory agent workflow

Founder decision, 2026-12-12: Every interactive gameplay prototype must be hosted as a playable web build in this lab by default. Do not treat an inline ChatGPT demo, a local HTML attachment, source preview, or an unverified URL as a delivered playable prototype.

## Delivery contract
1. Inspect the existing repository, latest versions, root index and deployment configuration before modifying files. Preserve all prior playtest builds and unrelated games.
2. Create a versioned route `games/<game-slug>/<version>/index.html` with relative asset references and a link back to the lab. Add a concise version/changelog and label placeholder assets honestly.
3. Optimize for portrait touch first and desktop mouse support; prevent unintended scroll during gesture input, respect safe areas, and supply restart/stop and clear instructions. Keep core gameplay scope small until founder validates game feel.
4. Music is required for music gameplay: include a real audio test triggered by an explicit user gesture, correct audio clock, meaningful audible feedback, stop/restart behavior and visible error status. Test Safari/iOS and Chrome/Android where available. No autoplay assumptions. If Web Audio is unavailable, report it rather than silently presenting a visual-only prototype as working.
5. This repository is PUBLIC. Only original, public-domain recordings with verified rights, or explicitly cleared public-playtest assets may be committed. Do not publish private R2 URLs, signed URLs, commercial library audio/stems, tokens, secrets or internal user data. Use original synthesized audio if permission is uncertain.
6. Check syntax, game load, input, audio signal/clock, restart and terminal state; check browser console and responsive layout. Record actual results and distinguish automated audio signal evidence from audible physical-device tests.
7. Update root `index.html` latest playable card and comparison links, without breaking existing routes. Commit to the established Pages publishing branch (currently main) or merge an approved PR. Verify deployment status and request the exact HTTPS URL; verify expected version and resources, not merely a 200 for an error page. Never claim live or tested without evidence.
8. Deliver direct hosted URL + version + concise changes + QA results + limitations + founder playtest questions. If publishing or validation fails, state the blocker and exact next action; do not substitute a local source attachment and call it deployed.
9. Founder feedback -> new version -> repeat checks -> update latest card. Never silently overwrite a prior version. Production integration into the private Meloorbit app is separate and requires its own approval and integration tests.

## Current routes
- Beat Detective: `games/beat-detective/`
- Melody Echo: `games/melody-echo/`
- Zen Flow: `games/zen-flow/zf-01b/`

Canonical lab: https://vubui-mesicgaming.github.io/Meloorbit-playtest-lab/

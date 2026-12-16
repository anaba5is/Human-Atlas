# CLAUDE.md

Read [AGENTS.md](AGENTS.md) and [docs/roadmap.md](docs/roadmap.md) first. `AGENTS.md` is the canonical cross-agent reference for architecture, commands, dataset gaps, and multi-agent coordination.

## Quick Guardrails for Claude Code

- **Baseline first:** Run `git status` and `npm test` before editing.
- **Verify before finishing:** Run `npm test && npm run build` (and `node scripts/validate-discovery.mjs --exhaustive` if search, systems, or anatomy metadata changed).
- **Never commit `dist/`.** Generated lesson packs and build artifacts stay untracked.
- **Keep lesson and structure IDs stable** so saved learner progress, spaced-review history, and shared links do not break.
- **Respect verified dataset limits:** Male BodyParts3D 4.0 has no peripheral limb/trunk nerves, no thyroid gland, no serous membranes, and only 3 lymphatic parts (spleen + 2 thymus lobes); Female HRA v1.10 has limited native muscles/skeleton.
- **Keep docs synchronized:** If curriculum, features, or architecture change, update `docs/roadmap.md` and `docs/course-map.md` in the same change. Pushing to `main` deploys to GitHub Pages after CI passes.

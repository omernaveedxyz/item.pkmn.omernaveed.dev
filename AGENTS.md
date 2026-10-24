# AGENTS.md

Offline Pokémon Gen I item lookup and bag/PC tracker. Static SvelteKit 3 app with Svelte 5 runes and Vite 8. Product overview is in `README.md`.

## Commands

- `pnpm install`: the `prepare` script runs `svelte-kit sync`.
- `pnpm dev`: dev server.
- `pnpm check`: `svelte-kit sync` + `svelte-check`. This is the only typecheck and lint step.
- `pnpm build`: static output to `build/`. Verify with `pnpm check` then `pnpm build`.
- `pnpm build:items`: regenerates `src/lib/data/items.json`. Needs network access to pokejisho. Exits 1 if any Gen I item fails to match.
- `pnpm deploy`: builds and publishes to Cloudflare Pages via wrangler. It is a live deploy, so only run it when the user asks.
- No test runner, linter, or formatter is configured. Do not assume `pnpm test` or `pnpm lint` exists. Verify behavior by running `pnpm dev` or `pnpm preview`.

## Architecture

- The whole app is client-rendered. `src/routes/+layout.ts` sets `prerender = true` and `ssr = false`. Do not add server `load` functions or `+server.ts` endpoints, since the adapter is `adapter-static` and there is no server runtime.
- Config is in `vite.config.ts`. There is no `svelte.config.js`. Runes mode is forced on for all files outside `node_modules`.
- `#lib/*` is a package import alias for `src/lib/*` (see `package.json` `imports`). Prefer it over deep relative paths.
- `src/lib/inventory.svelte.ts` is the single store. It persists to localStorage under `kata.inventory.v1`. Bag has 20 slots, PC has 50, and stacks max out at 99. Changing the saved shape needs a version bump or migration. `clean()` silently drops invalid slots.
- `src/service-worker.ts` is a cache-first worker with cache name `kata-bag-${version}`. Old caches are deleted on activate. It is excluded from `tsconfig.json`, so `pnpm check` does not typecheck it. Verify changes to it with `pnpm build`.
- `src/lib/data/items.json` is generated. Change `scripts/build-items.mjs` (the `GEN1` list, `ALIASES`, `OVERRIDES`) and rerun `pnpm build:items` instead of editing the JSON.
- `build/` and `.svelte-kit/` are generated and gitignored. Do not edit them.

## Style

- Match the existing code: tabs, single quotes, semicolons. There is no committed formatter config to enforce it.

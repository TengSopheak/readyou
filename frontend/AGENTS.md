<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## ReadYou frontend

Apply the [Design quality and anti-AI slop checklist](../AGENTS.md#design-quality-and-anti-ai-slop) to all frontend and design-related tasks.

Follow the [root rules](../AGENTS.md). Start interface work with both `emil-design-eng` and `apple-design`, then use other Emil Kowalski skills installed in this project as needed. Check [UI context](../context/ui-context.md) and [system boundaries](../context/architecture.md).

- The Next.js App Router serves Cove at `app/page.tsx`, a server component holding the landing sections. Keep browser state in `app/ask.tsx`, `app/evidence.tsx` and `app/lighthouse.tsx`, and the header, footer and account links in `app/site.tsx`. Step drawings live in `app/diagrams.tsx`, the map of where text goes in `app/crossing.tsx`, and both play through `app/play.tsx`, as does the lighthouse. The landscape is `app/scene.tsx` and the characters are `app/characters.tsx`. Check motion changes with and without reduced motion. Keep document metadata, fonts and the page shell in `app/layout.tsx`, shared theme values in `app/globals.css` and static assets in `public/`.
- Use strict TypeScript and the configured Tailwind 4 Turbopack loader. `app/samples.ts` holds the document list, suggested questions and the API client for `http://127.0.0.1:8000/api/ask`. Never substitute prepared answers when a request fails. Keep `allowedDevOrigins` in `next.config.ts` so the dev page works on 127.0.0.1. No upload or auth exists yet, so the log in and sign up links stay empty until `accountLinks` has destinations. Keep Python filesystem paths and model credentials out of the browser.
- Supabase clients live in `lib/supabase/`: `client.ts` for Client Components and `server.ts` for server code, created per request. No page uses them yet. Values come from `.env.local` (see `.env.example`), and only a publishable key belongs there. Before adding accounts, create `proxy.ts` that calls `updateSession` from `middleware.ts`, or sessions will not refresh. Verify users on the server with `getClaims()`, never `getSession()`. Load the `supabase` skill first, and `supabase-postgres-best-practices` for any table or policy.
- `components.json` exists only so the shadcn CLI can fetch Supabase blocks. Pass `--path lib/supabase` for client files. The CLI rewrites exact dependency versions to `^` ranges, so restore the pins. Blocks that add UI need the design rules above.
- From `frontend/`, use `npm run dev` for development. Check `npm run lint`, `.\node_modules\.bin\tsc.cmd --noEmit --incremental false` and `npm run build` for implementation changes. Type checking relies on generated Next types for `LayoutProps`. Check narrow and wide layouts, keyboard access and both color schemes for UI changes. Use Node 24 and `node --test tests/samples.test.mjs` to check the API client and answer formatting. Those tests mock `fetch`, so also ask a question with both servers running after contract changes.

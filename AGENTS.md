<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:documentation-requirements -->

## Documentation Requirements

Every change to this project MUST be documented in the `/docs` folder:

- Each substantive change (code, config, deployment, or docs policy) gets an
  entry at `docs/<YYYY-MM-DD>-<slug>.md` following `docs/TEMPLATE.md`, and is
  linked from the index in `docs/README.md`.
- The docs entry ships in the SAME commit as the change it documents — never a
  follow-up.
- The entry records: the originating request, what changed and why, the files
  touched, and how it was verified.
- Small/incremental changes update an existing entry instead of creating a new
  file. No change ships undocumented.

<!-- END:documentation-requirements -->

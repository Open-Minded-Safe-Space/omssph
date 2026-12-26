# 2026-12-26 — GitHub pull-request template

## Request

The user asked to turn the PR description written for the component-isolation
work into a reusable template so that future PRs follow the same pattern.

## What changed

- `.github/pull_request_template.md` (new) — GitHub's auto-loaded PR template:
  `Summary` / `What changed` / `Motivation / decisions` / `Verification` /
  `Docs` / `Open questions / follow-ups`, each with HTML-comment guidance. The
  section structure mirrors this repo's `docs/TEMPLATE.md`.
- `docs/README.md` — linked this entry in the index.

## Motivation / decisions

- Keeps every PR consistent with the repo's existing `/docs` workflow
  (mandated by `AGENTS.md`): the "Docs" checklist item makes shipping a docs
  entry in the same commit an explicit, unskippable step of every change.
- `.github/pull_request_template.md` is GitHub's standard location — the
  template is offered for every new pull request once its commit lands on the
  default branch.
- Reused the recently-written PR description as the canonical pattern rather
  than inventing a new shape, so future PRs look like the ones already merged.

## Verification

- Template renders correctly per GitHub PR-template conventions
  (`pull_request_template.md` inside `.github/`).
- `yarn check` — `yarn lint` + `yarn typecheck` pass; `yarn format:check`
  clean for the touched files (pre-existing unrelated `.kilo/*` warns remain).

## Open questions / follow-ups

- Template only takes effect for PRs opened after it merges to `main`.

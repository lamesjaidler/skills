# Changelog

All notable changes to the plugins in this marketplace are documented here. Each
plugin is versioned independently via its `plugin.json`; entries below are
grouped by plugin and release.

The format loosely follows [Keep a Changelog](https://keepachangelog.com/).

## product-critique

### Retired — 2026-10-18

- Plugin removed from the marketplace. `critique-spec` and
  `critique-implementation-plan` moved unchanged to `product-development`
  0.3.0. Install `product-development@skills`, then uninstall
  `product-critique@skills`.

### [0.1.1] — 2026-10-17

- `critique-spec` trigger narrowed to specs and design docs. PRDs now go to
  `critique-prd` in `product-development`, so the two skills no longer compete
  for the same requests.

### [0.1.0] — 2026-06-19

`critique-spec` refinements (still **experimental**):

- Added pass-mode guidance — when to run a single critique vs. fan out across
  diverse perspectives, with criteria for each.
- Expanded lifecycle checks: concurrency implications and a cross-check against
  deploy topology for gaps.
- Added internal-reference checks to the critique guidelines.

### [0.0.0] — 2026-06-18

Initial release. **Experimental** — both skills only lightly tested; expect
rough edges and breaking changes.

- `critique-spec` skill: critiques a spec / design doc / PRD before
  implementation planning, returning findings as concrete proposed spec edits.
- `critique-implementation-plan` skill: critiques an implementation plan before
  execution, returning findings as concrete proposed plan edits.

## qualitative-product-research

### [0.1.0] — 2026-06-18

Added to the marketplace. **Experimental.**

- `practicing-user-interviews` skill: roleplays a realistic potential user of
  your app and coaches your interview questions toward specific past behaviour.
- `live-interview-copilot` skill: suggests the single best next question during
  a real, live interview.
- Shared `interview-principles.md` at the plugin root, consumed by both skills
  via `${CLAUDE_PLUGIN_ROOT}`.

## product-development

### [0.16.0] — 2026-12-23

- `create-spec`: new optional step 2, best of N, between build vs buy and the
  design. It runs `best-of-n` on the PRD (6 agents) after you confirm the
  criteria and angles. The design and spec start from the winner, and the
  build-or-buy question is skipped because the winner settles it. The spec
  records the choice under `## Solutions considered`, `stop-and-think` can't
  replace the winner without asking you, and the hand-off gains a `Solution:`
  line.
- `improve-workflow`: `best-of-n` is now one of the skills a finding can blame.

### [0.15.0] — 2026-12-23

- New skill `best-of-n`: 5 agents (or your number) each propose one solution
  from a different angle without seeing the others, then a fresh reviewer
  checks their main claims, scores them against criteria you confirmed first,
  and picks one. A bundled workflow script runs the agents, so every run has
  the same shape.

### [0.14.0] — 2026-12-16

- `create-spec`: new optional step 2, design, between build vs buy and the
  brainstorm. If the PRD needs a new UI, a fresh subagent builds three
  `apply-laws-of-ux` prototypes on one "Design" artifact (not as local
  files); you comment on them and pick one or ask for a mix. Then,
  unless the picked prototype already shows the whole design, it makes a
  design artifact (from the Artifact type titled "Design", as `/design`
  does) showing the parts, data flow and user flows. You comment on the
  artifact; it reads each comment, revises, replies and resolves, until you
  say the design is final. Both artifacts are made from the Artifact type
  titled "Design", as `/design` does; without it, the step is skipped. The brainstorm starts from that design and asks
  only about what it leaves open. The old "Pick the UI" step after
  `stop-and-think` is removed: UI prototypes now come only from the design
  step. The hand-off gains a `Design:` line.

### [0.13.0] — 2026-12-08

- `create-spec`: new optional first step, build vs buy. It asks whether to
  search the web for existing products, open-source projects and services
  that already meet the PRD. If you say yes, a fresh subagent returns one
  table: solution, a one-sentence description, its website, and a match
  score from 1 to 10 (10 meets every PRD requirement). The brainstorm then
  starts by asking whether to build on one of them, the spec keeps the table
  under `## Build vs buy`, and the hand-off names the choice. In testing,
  the same search with no format given came back as 900–1,000 words of
  prose, with no scores and no single table.

### [0.12.1] — 2026-12-07

- `create-raw-prd`: requirements, assumptions and open questions are now
  written as bullet lists (`- R1. As a ...`, `- A1.`, `- Q1.`). Before, each
  line was plain text, so Markdown joined them into one paragraph.
- `critique-prd`: its example edits add `A` and `Q` items as bullets too, so
  a critique's additions match the list they go into.

### [0.12.0] — 2026-11-20

- `create-raw-prd`: the PRD is now one page, 500 words at most, with one
  line per decision, number or reason. When your answers hold more than the
  page does, it lists what the page left off and asks you to choose: cut it,
  or keep it in an appendix at the end of the same file. In testing the same
  grilling went from about 1,400 words to 500. The limit covers the raw
  draft: `critique-prd` then adds what it finds, about 150 to 220 words on a
  full page in testing when every decision was deferred.
- `critique-prd`: reads the appendix as the owner's words, the way it reads a
  grilling transcript. A question the appendix answers is no longer a
  finding, and appendix lines are no longer moved back above the heading.

### [0.11.0] — 2026-10-19

- `build-from-spec`: after it opens the PR, the run now ends with
  `summarise` on the carried-out plan. You get what was done, what changed
  from the plan, what was not done, and what still needs you, in the chat.

### [0.10.0] — 2026-10-19

- `create-spec`: the hand-off now starts with a summary of the finished spec.
  A fresh subagent, which never saw the brainstorming, runs `summarise` on the
  spec file, so you see its decisions and open items before you approve it.
- `summarise`: a summary of a PRD, spec or plan no longer ends by pointing to
  a `critique-*` skill. A summary of carried-out work still ends by pointing
  to `mattpocock-skills:code-review`.
- `create-prd`: its summary step now adds the `/create-spec` line, in place
  of replacing the `critique-prd` line that `summarise` no longer writes.

### [0.9.0] — 2026-10-19

- `create-prd` now asks first whether to make a new worktree and branch
  (`prd/<slug>`) for the project, and drafts the PRD there if you say yes.
  It ends by summarising the PRD with `summarise`, even when you chose no
  fixes, and points you to `/create-spec` next.

### [0.8.1] — 2026-10-19

- `summarise`: the argument hint now mentions a plan already carried out,
  not only a PRD, spec or plan.

### [0.8.0] — 2026-10-19

- `create-spec` skill: one command from a PRD to a finalised spec. You
  brainstorm the spec with `superpowers:brainstorming`, which starts from the
  PRD and asks only how it gets built. Then fresh subagents, which never saw
  the brainstorming, run `stop-and-think` on it, build three UI prototypes
  with `apply-laws-of-ux` for you to pick or mix (only if the spec has a UI),
  and run `critique-spec` against the PRD. Changes are applied for you; you're
  asked only when one undoes a decision you made while brainstorming or needs
  a product call. The chosen prototype is linked from the spec. The PRD is
  never edited: decisions that contradict it are listed in the hand-off for
  you to update. The hand-off points you to `/build-from-spec` next. You have
  to start it yourself (`/create-spec`); it never fires on its own.

### [0.7.0] — 2026-10-19

- `summarise` skill: summarises a PRD, spec or implementation plan for the
  person about to approve it. The reply lists what the doc decided and what it
  leaves open for them, each item with a pointer to its section or ID. It is
  written in ASD-STE100 Simplified Technical English (the writing rules in our
  own words, no dictionary). It is not a review: it ends by pointing to the
  matching `critique-*` skill. After an agent has carried out a plan, it
  summarises the work instead, from the branch's commits and diff: what was
  done, what changed from the plan, what was not done, and what still needs
  the user. It runs only read-only git commands.

### [0.6.0] — 2026-10-18

- `build-from-spec` skill: one command from a spec to an open PR. Fresh
  subagents write the plan with `superpowers:writing-plans` and critique it
  against the spec with `critique-implementation-plan`, applying the fixes;
  you answer only the decisions they need. It then implements the plan with
  `superpowers:subagent-driven-development`, runs `/simplify` and
  `/security-review` in fresh subagents that fix what they find, pushes the
  branch, opens a PR into `main` and rewrites it with `update-pr`. Expects the
  spec on its own branch or worktree. Manual-only: it never triggers on its
  own.
- `update-pr` is no longer manual-only, so `build-from-spec` can call it.
  You can still run it yourself with `/product-development:update-pr`.
- New dependency: `superpowers` from `claude-plugins-official`.

### [0.5.0] — 2026-10-18

- `stop-and-think` skill: steps back from a design, spec or plan and checks
  it against the goal, not against its earlier versions. It sketches the
  simplest design from scratch, then returns a Keep / Adjust / Rewrite verdict
  with up to 5 changes. It changes nothing until the user picks.
- `update-pr` skill: rewrites a GitHub PR's title and description so a reader
  with no context understands them, starting with a tl;dr in ASD-STE100
  Simplified Technical English. It keeps every fact from the old body and
  saves the result with `gh pr edit`. Manual-only: it never triggers on its
  own.
- Both skills copied unchanged from personal skills in `~/.claude/skills`.

### [0.4.0] — 2026-10-18

- `create-prd` skill: one command for the whole PRD flow. It runs
  `create-raw-prd` with you, then hands the draft to a fresh subagent that
  runs `critique-prd` without seeing the grilling, so the critique isn't
  biased by the drafting. It then runs `critique-prd`'s fix flow with you. You
  have to start it yourself (`/create-prd`); it never fires on its own, so "write a PRD"
  still goes to `create-raw-prd`.

### [0.3.0] — 2026-10-18

- `critique-spec` and `critique-implementation-plan` skills moved here,
  unchanged, from the retired `product-critique` plugin. One plugin now covers
  the PRD, UI, spec and plan.

### [0.2.0] — 2026-10-18

- `apply-laws-of-ux` skill: critiques an existing UI (screenshot, code, live URL, or
  description) against the 30 Laws of UX from lawsofux.com, or prototypes a new
  one. A critique returns numbered, severity-tagged findings, one law each,
  with a concrete change. It then asks which findings to act on and whether to
  prototype first or edit the code directly. Prototypes run through
  `mattpocock-skills:prototype`: each variant takes a different trade-off
  between laws and names the law behind each design choice. The laws live in
  `laws.md` next to the skill, grouped into seven lenses.

### [0.1.0] — 2026-10-17

- `critique-prd` skill: reviews a PRD before the spec is written and returns
  numbered, severity-tagged findings as proposed PRD edits. It keeps the PRD
  product-only (build details are removed and parked for the spec) and
  traceable (unchecked beliefs become `A` items; missing product decisions
  become `Q` items with a recommended answer). After fixes are applied it sets
  the status line to `critiqued · <date>`. Resolves `create-raw-prd`'s
  hand-off pointer.

### [0.0.0] — 2026-10-17

Added to the marketplace. **Experimental.**

- `create-raw-prd` skill: grills you on a product idea (via
  `mattpocock-skills:grilling`), checks that every PRD section can be written
  from your answers, then writes a product-only raw PRD to
  `docs/prd/<slug>.md`, ready for critique.
- Depends on the `mattpocock-skills` plugin from `claude-plugins-official`. The
  root `marketplace.json` now allowlists that marketplace for cross-marketplace
  dependencies.

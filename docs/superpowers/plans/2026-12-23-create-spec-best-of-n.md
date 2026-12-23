# create-spec Best-of-N Step Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an optional step to `/create-spec` that runs `best-of-n` on the PRD, so the design and spec start from the best of several different solutions.

**Architecture:** A new step 2 in `create-spec/SKILL.md` calls `product-development:best-of-n` through the Skill tool. Its winner feeds the design, brainstorm, `stop-and-think` and hand-off steps. `best-of-n` itself is unchanged.

**Tech Stack:** Markdown skills, `scripts/validate-marketplace.sh`, `claude -p` for trial runs.

**Spec:** `docs/superpowers/specs/2026-12-23-create-spec-best-of-n-design.md`

## Global Constraints

- No edits under `product-development/skills/best-of-n/`.
- Plugin version is `0.16.0`, set in `plugin.json` only.
- No push, PR or release without the user's say-so.

## Review Focus

- The user prefers a losing proposal: their choice is the winner everywhere after.
- No proposal is good enough, or the run fails: go on as if skipped.
- The winner builds on a bought solution: no second build-or-buy question, and the hand-off's `Build vs buy:` line names it.
- Design is skipped after a run: the brainstorm still starts from the winner.
- `best-of-n` says "then stop" after its report: the flow must carry on.

Each is pinned by wording in Task 1 and read back in Task 1, Step 4. Task 3 runs the last one for real.

---

### Task 1: The step in `create-spec`

**Files:** Modify `product-development/skills/create-spec/SKILL.md`

**Produces:** the term "the winner", used by every later step.

- [ ] **Step 1: Insert the new step 2** after build vs buy, with this text:

  > 2. **Best of N (optional).** Read the PRD and the code the feature builds on. Then ask with one AskUserQuestion: have 5 agents each propose a different solution to the PRD, and a reviewer pick the best, before the design? Say that it uses 6 agents. Options: **Run** and **Skip**. Recommend **Run** when the PRD leaves the approach open, **Skip** when the existing code mostly dictates it. On **Skip**, go to step 3. On **Run**, call the Skill tool with `product-development:best-of-n` and follow it, with these changes:
  >    - **Brief.** The problem is the PRD's problem and goal. The context is its requirements, non-goals and constraints, its absolute path, the code the feature builds on, and step 1's table if there is one. The criteria come from its goals and metrics. Each angle is a whole approach that could meet the PRD. If there is a table, one angle builds on its best match.
  >    - **Confirm.** Always send its confirmation message and wait: the angles decide how much of the solution space gets covered.
  >    - **Carry on.** After its report, go straight on to step 3 in the same turn, in place of its offer and stop. Don't ask the user to approve the pick.
  >
  >    **The winner** is the solution the reviewer picked, or the one the user chooses instead if they object. If the reviewer picked none or the run failed, say so and go on as if this step was skipped.

- [ ] **Step 2: Renumber** old steps 2–7 to 3–8 and fix every reference: "go to step N", "2.3", "if step 2 ran", "step 7".

- [ ] **Step 3: Carry the winner through the later steps.**
  - Intro and frontmatter `description`: mention the optional step.
  - Step 1: both routes lead to step 2.
  - Design, opening: drop "read the PRD and the code", which step 2 now always does. Say the design is of the winner, if there is one.
  - Design, build or buy: ask only if step 1 returned a table and there is no winner. A winner settles it.
  - Design, UI subagent prompt: after `Build or buy: <...>.` add `Solution to design for: <the winner's title and how it works, or "not picked">.`
  - Brainstorm: drop "read the PRD and the code… if step 2 didn't". The starting point includes the winner. New bullet: the winner settles the approach, so ask only about what it leaves open. The spec records it under `## Solutions considered`: the winner, why it won, one line on why each other proposal lost, and the biggest risk.
  - Brainstorm, build-or-buy bullet: the question is asked only if step 1 returned a table, there is no winner and the design step didn't run. The table is kept in the spec either way.
  - Check the approach: replacing the winner is a conflict too.
  - Hand off: add `> Solution: <the winner's title, or "skipped">.` after the `Build vs buy:` line.

- [ ] **Step 4: Check.** Run `grep -nE "step [0-9]|[0-9]\.[0-9]" product-development/skills/create-spec/SKILL.md` and confirm each reference points at the right step. Read the file against each Review Focus line. Run `bash scripts/validate-marketplace.sh`; expect a pass.

- [ ] **Step 5: Commit** the skill, design doc and plan: `create-spec: add optional best-of-n step`.

### Task 2: Docs and version

**Files:** Modify `product-development/skills/improve-workflow/reviewing-a-run.md:32`, `README.md:8,81`, `CLAUDE.md:66`, `product-development/.claude-plugin/plugin.json`, `CHANGELOG.md`

- [ ] **Step 1:** Add `best-of-n` to the list of called skills in `reviewing-a-run.md`.
- [ ] **Step 2:** Add the step, in order, to the `create-spec` descriptions in `README.md`, `CLAUDE.md` and `plugin.json`. Say it is optional and uses 6 agents in `README.md`.
- [ ] **Step 3:** Set `version` to `0.16.0`. Add a `### [0.16.0] — 2026-12-23` entry above 0.15.0 covering the new step, the `## Solutions considered` section, the `Solution:` line and the `improve-workflow` change.
- [ ] **Step 4:** Run `bash scripts/validate-marketplace.sh` and `node docs/superpowers/tests/best-of-n/script-test.mjs`; expect both to pass.
- [ ] **Step 5: Commit:** `product-development 0.16.0: document create-spec best-of-n step`.

### Task 3: Trial runs

**Files:** Create `docs/superpowers/tests/create-spec/best-of-n-step.md` (results)

- [ ] **Step 1:** In the scratchpad, write a small PRD whose approach is open, in an empty git repo.
- [ ] **Step 2: Skip run.** `claude -p --plugin-dir <plugin>` with `/product-development:create-spec <PRD>`, answering Skip to build vs buy and to best of N, resuming the session for each reply. Expect: the design question comes next, with no agents run.
- [ ] **Step 3: Run run.** Same, answering Run, then asking for 2 angles at the confirmation to limit cost. Expect: confirmation sent first, a report, then the design question in the same turn. Answer Skip to design. Expect: the first brainstorm message builds on the winner and doesn't ask build or buy.
- [ ] **Step 4:** If a check fails, fix the wording in `SKILL.md` and rerun that run. Record the setup, results, cost and anything untested, then commit: `create-spec: record best-of-n step trial runs`.

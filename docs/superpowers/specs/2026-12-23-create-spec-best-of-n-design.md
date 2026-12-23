# create-spec: optional best-of-n step

## Why

Today one session comes up with the approach and every later step refines that first idea.
This step covers more of the solution space before the approach is fixed.

- **Goal:** separate agents propose different solutions to the PRD, a reviewer picks one, and
  the design and spec start from it.
- **Non-goals:** changing `best-of-n` itself, or replacing `stop-and-think`.
- **Failure would be:** 6 agents spent on five versions of the same idea, or on a PRD whose
  approach was already settled.

## Approaches

1. **New step between build vs buy and design (picked).** Explores before anything is fixed, and
   works when design is skipped. Costs one more question per run.
2. Inside the design step. Saves a question, but skipping design skips this too.
3. After the draft, beside `stop-and-think`. Fuller brief, but a better answer means a rewrite.

## The new step 2

1. **Ask.** One AskUserQuestion, **Run** or **Skip**, saying it uses 6 agents. Read the PRD and
   the code the feature builds on first. Recommend **Run** when the PRD leaves the approach
   open, **Skip** when existing code mostly dictates it.
2. **Run `best-of-n`** through the Skill tool. The PRD supplies its brief:
   - Problem: the PRD's problem and goal.
   - Context: the PRD's requirements, non-goals and constraints, the PRD's path, the relevant
     code, and the build vs buy table if there is one.
   - Criteria: from the PRD's goals and metrics.
   - Angles: whole approaches that each meet the PRD. If there is a table, one angle builds on
     its best match.
3. **Confirm.** `best-of-n`'s own confirmation message stays: the user corrects the criteria and
   angles, or says go.
4. **Carry on.** Show its report, then go straight to the design step without asking for
   approval. This replaces `best-of-n`'s "then stop". If the user objects to the winner, their
   choice replaces it.
5. **No winner** (none good enough, or the run failed): say so and go on as if skipped.

## Changes to the other steps

- Steps 2–7 become 3–8, and every reference to them is updated.
- **Build or buy:** a winner settles it, so the design step and the brainstorm don't ask.
- **Design and brainstorm** start from the winner. They ask about what it leaves open.
- **Spec** gets `## Solutions considered`: the winner, why it won, one line on why each other
  proposal lost, and the biggest risk.
- **`stop-and-think`:** replacing the winner counts as a conflict, so the user is asked first.
- **Hand-off** gains a line: `Solution: <the winner's title, "none good enough", "run failed", or
  "skipped">`.

## Other files

- `improve-workflow/reviewing-a-run.md`: add `best-of-n` to the skills `/create-spec` calls.
- `README.md`, `CLAUDE.md`, `plugin.json` description, `CHANGELOG.md`; version 0.16.0.

## Checks

- `bash scripts/validate-marketplace.sh` passes, and no step reference points at the wrong step.
- Trial runs on a small PRD with the edited plugin loaded: **Run** reaches the design question
  with the winner carried over and no second build-or-buy question; **Skip** behaves as today.

## Left to the builder

Exact wording, kept in the skill's existing style.

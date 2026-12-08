---
name: create-spec
description: Turn a PRD into a finalised spec. Optionally searches the web first for existing solutions that already meet the PRD, as a scored table. You brainstorm the design, then fresh subagents check it's the best approach, prototype any UI for you to pick from, critique it against the PRD (applying every fix that doesn't need your decision), and summarise it for you to approve.
argument-hint: "<path to PRD>"
disable-model-invocation: true
---

# Create a spec

Optionally searches the web for existing solutions, then runs `superpowers:brainstorming`, `stop-and-think`, `apply-laws-of-ux`, `critique-spec` and `summarise` as one flow, from a PRD to a finalised spec. You draft the spec with the user in this thread. Then subagents check it with **fresh eyes**: they never saw the brainstorming, so they work from the files alone.

The PRD is the file the user named. If they named none, ask for its path. The PRD is read-only: every change this flow makes goes in the spec. When a decision contradicts a PRD line, the spec records the decision and the hand-off lists the line.

## Steps

1. **Build vs buy (optional).** Your first message is one AskUserQuestion: search the web for existing products, open-source projects and services that already meet the PRD, before designing? Options: **Search** (recommended) and **Skip**. On **Skip**, go to step 2. On **Search**, dispatch one `general-purpose` subagent with exactly this prompt, the PRD's absolute path filled in:

   > Read the PRD at `<PRD>`. Use web search to find existing products, open-source projects and services that could meet its problem and requirements, and open each one's own website to check what it does. Your reply is one Markdown table and nothing else, one row per relevant solution, highest match first, with these four columns: **Solution** (its name), **Description** (what it is, one sentence of at most 15 words), **Website** (the URL of its own site), **Match** (1–10: 10 meets every PRD requirement, 1 meets almost none). You are a subagent and the user can't be reached: edit no files.

   Show the user the table as it is, then go to step 2.

2. **Draft the raw spec.** Call the Skill tool with `superpowers:brainstorming`. Before its first message, read the PRD and the code the feature builds on. Then run it with the PRD as its starting point:
   - The PRD settles what to build and why. Every question, the first one included, is about how it gets built: which choices (platform, stack, existing code to build on) the user wants to make and which they hand to you, the constraints, and each PRD gap that changes the design (an open `Q`, a requirement two designs would read differently).
   - If step 1 returned a table, the first question is whether to build on one of its solutions or build from scratch. The spec keeps the table under `## Build vs buy`, with the choice and the reason.
   - The result is always a written design document.
   - When the spec is written and brainstorming's builder check is back, go straight on to step 3 in the same turn. The user approves the spec at step 7, and `/build-from-spec` plans it after that.

3. **Check the approach.** Dispatch one `general-purpose` subagent with exactly this prompt, absolute paths filled in:

   > Run the `product-development:stop-and-think` skill on the spec at `<spec>`. The goal comes from the PRD at `<PRD>`. You are a subagent and the user can't be reached: return the skill's full reply and edit no files.

   On **Keep**, go to step 4. On **Adjust** or **Rewrite**:
   - A change that undoes something the user decided while brainstorming is a conflict. Ask about each conflict, then each of the reply's Questions the brainstorming hasn't already answered. One per turn, with AskUserQuestion, recommended option first.
   - Rewrite the spec with every change the user didn't turn down. Tell them in a few lines what changed, and go on to step 4.

4. **Pick the UI.** Only if the spec describes screens or pages a user sees and acts on; otherwise go to step 5. Dispatch one `general-purpose` subagent with exactly this prompt:

   > Run the `product-development:apply-laws-of-ux` skill in Prototype mode on the UI described in the spec at `<spec>` (PRD: `<PRD>`). Build three variants, in new files only: change no existing file. You are a subagent and the user can't be reached: where a skill would ask them something, state your assumption and go on. Return the command to run the prototype, its URL, the hand-off table, and the files you created.

   Show the user the command, URL and table, then ask which variant to take or what to change. A mix or a change goes back to the same subagent by SendMessage, to be built as a new variant the user can open. Repeat until the user picks one variant they have opened, as it is. Then write it into the spec's UI section: each screen, what each user sees and does there, and the law behind each choice. Link the prototype (`<URL>?variant=<key>`) from that section and leave its files in place.

5. **Critique against the PRD.** Dispatch one `general-purpose` subagent with exactly this prompt:

   > Run the `product-development:critique-spec` skill on the spec at `<spec>`. Also check it against the PRD at `<PRD>`: a requirement, goal or metric the spec misses, a non-goal it breaks, and a PRD open question it settles are each a finding. You are a subagent and the user can't be reached: pick the pass mode yourself. Fixes are pre-authorized: apply every proposed edit except those marked **Needs owner**. A finding is **Needs owner** when its edit sets a product rule the PRD and the spec don't settle (who may do what, what users see or are told, money, scope) or answers a PRD open question. Return the skill's full report, with each finding marked **Applied** (with `path:line`) or **Needs owner** (with the question, 2–4 options, and your recommended option first).

   Every **Needs owner** finding is settled by the user: by what they said while brainstorming, or by asking now, one per turn with AskUserQuestion, recommended option first. Apply each answer. A "not now" goes in the spec's open questions.

6. **Summarise.** Dispatch one `general-purpose` subagent with exactly this prompt:

   > Run the `product-development:summarise` skill on the spec at `<spec>`. You are a subagent and the user can't be reached: return the skill's reply verbatim and edit no files.

7. **Hand off.** Your last message is the summary's reply, verbatim, then exactly this message:

   > Spec finalised: `<spec>`.
   > Build vs buy: <the solution chosen, "build from scratch", or "skipped">.
   > Approach: <Keep, Adjust or Rewrite>, <one line on what changed>.
   > UI: variant <key> from `<prototype URL>`, or "no UI".
   > Critique: <n> fixes applied, <n> decided by you.
   > Open questions: <list, or "none">.
   > PRD lines to update: <each line a decision contradicts, with the decision, or "none">.
   > Next: read and approve the spec, then build it with `/build-from-spec <spec>` from its own branch or worktree, not `main`.

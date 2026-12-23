---
name: create-spec
description: Turn a PRD into a finalised spec. Optionally searches the web first for existing solutions that already meet the PRD, as a scored table. Optionally has several agents each propose a different solution and a reviewer pick the best (`best-of-n`). Optionally shows you a proposed design to comment on and finalise first, as design artifacts: UI prototypes to pick from if the PRD needs a new UI, then the rest of the design. You brainstorm the spec, then fresh subagents check it's the best approach, critique it against the PRD (applying every fix that doesn't need your decision), and summarise it for you to approve.
argument-hint: "<path to PRD>"
disable-model-invocation: true
---

# Create a spec

Optionally searches the web for existing solutions, runs `best-of-n` to compare different solutions to the PRD, and shows the user a proposed design to comment on (with `apply-laws-of-ux` prototypes when the PRD needs a new UI), then runs `superpowers:brainstorming`, `stop-and-think`, `critique-spec` and `summarise` as one flow, from a PRD to a finalised spec. You draft the spec with the user in this thread. Then subagents check it with **fresh eyes**: they never saw the brainstorming, so they work from the files alone.

The PRD is the file the user named. If they named none, ask for its path. The PRD is read-only: every change this flow makes goes in the spec. When a decision contradicts a PRD line, the spec records the decision and the hand-off lists the line.

## Steps

1. **Build vs buy (optional).** Your first message is one AskUserQuestion: search the web for existing products, open-source projects and services that already meet the PRD, before designing? Options: **Search** (recommended) and **Skip**. On **Skip**, go to step 2. On **Search**, dispatch one `general-purpose` subagent with exactly this prompt, the PRD's absolute path filled in:

   > Read the PRD at `<PRD>`. Use web search to find existing products, open-source projects and services that could meet its problem and requirements, and open each one's own website to check what it does. Your reply is one Markdown table and nothing else, one row per relevant solution, highest match first, with these four columns: **Solution** (its name), **Description** (what it is, one sentence of at most 15 words), **Website** (the URL of its own site), **Match** (1–10: 10 meets every PRD requirement, 1 meets almost none). You are a subagent and the user can't be reached: edit no files.

   Show the user the table as it is, then go to step 2.

2. **Best of N (optional).** Read the PRD and the code the feature builds on. Then ask with one AskUserQuestion: have 5 agents each propose a different solution to the PRD, and a reviewer pick the best, before the design? Say that it uses 6 agents. Options: **Run** and **Skip**. Recommend **Run** when the PRD leaves the approach open, **Skip** when the existing code mostly dictates it. On **Skip**, go to step 3. On **Run**, call the Skill tool with `product-development:best-of-n` and follow it, with these changes:
   - **Brief.** The problem is the PRD's problem and goal. The context is its requirements, non-goals and constraints, its absolute path, the code the feature builds on, and step 1's table if there is one. The criteria come from its goals and metrics. Each angle is a whole approach that could meet the PRD. If there is a table, one angle builds on its best match.
   - **Confirm.** Always send its confirmation message and wait: the angles decide how much of the solution space gets covered.
   - **Report, then carry on.** Write its full report in the chat before anything else: every part, in its order, with each proposal's title beside its angle in the scores table, so the user can object to the pick. Then go straight on to step 3 in the same turn, in place of its offer and stop. Don't ask the user to approve the pick.

   **The winner** is the solution the reviewer picked, or the one the user chooses instead, even if the reviewer picked none. If they choose when you ask step 3's question, confirm the new winner in one line and ask that question again. If there is no winner, or the run failed, say so and go on as if this step was skipped.

3. **Design (optional).** Ask with one AskUserQuestion: see a proposed design and finalise it by commenting on it, before the spec is written? Options: **Design** (recommended) and **Skip**. On **Skip**, go to step 4. On **Design**, check the claude-artifacts `list_types` tool offers an Artifact type titled "Design"; if they don't, say so and go to step 4. Then design the winner, or your own proposal if there is no winner:
   1. **Build or buy.** A winner settles this. If there is none and step 1 returned a table, ask first whether to build on one of its solutions or build from scratch. The design follows the answer.
   2. **Pick the UI.** Only if the PRD needs a new UI: screens or pages a user sees and acts on that don't exist yet. Otherwise go to 3.3. Dispatch one `general-purpose` subagent with exactly this prompt, the PRD's absolute path filled in:

      > Run the `product-development:apply-laws-of-ux` skill in Prototype mode on the UI the PRD at `<PRD>` needs. Build or buy: <the solution to build on (the winner's, if it uses one), "build from scratch", or "not searched" if nothing settled it>. Solution to design for: <the winner's title and how it works, or "not picked">. Build the three variants as one new artifact, the way `/design` does: `create_from_type` with the Artifact type titled "Design" (the claude-artifacts `guide` tool with intent `design` gives its slug), then fill it by following the instructions that call returns, in place of the skill's `mattpocock-skills:prototype` step. Put each variant's laws on the artifact beside it. Change no file in the repo. You are a subagent and the user can't be reached: where a skill would ask them something, state your assumption and go on. Return the artifact's link, the hand-off table, and each variant's name.

      Give the user the link and table. Ask them to comment on the variants on the page, then say in chat which variant to take, which parts of several to combine, or what to change. Each time they reply, read every open comment on the artifact (`read_comments`) and send them, with what they said in chat, to the same subagent by SendMessage, to be built as one new variant on the same artifact. Reply to each comment with what changed, or why nothing did (`reply_comment`), and resolve it (`resolve_comment`). Tell the user the new variant's name and ask again. Repeat until the user picks one variant they have opened, as it is.
   3. **Design artifact.** If a variant was picked and it already shows the whole design (no new parts, data or flows beyond its screens), go to step 4. Otherwise make a new design artifact of the proposed design, titled after the feature, the way `/design` does: `create_from_type` with the Artifact type titled "Design" (the claude-artifacts `guide` tool with intent `design` gives its slug), then fill it by following the instructions that call returns. It shows the parts and how they connect, how data moves between them, and each flow from start to end (a user's, or a scheduled or triggered job's). If a variant was picked, it links the prototype artifact and names the variant instead of drawing its screens again. Each choice the PRD doesn't settle is labelled as a choice, with the option you didn't take. Give the user the link and ask them to comment on the page, then say in chat when they're done.
   4. **Finalise.** Each time the user replies, read every open comment on the artifact (`read_comments`), revise the design, and publish the new version. Reply to each comment with what changed, or why nothing did (`reply_comment`), and resolve it (`resolve_comment`). Tell the user in a few lines what changed and ask for more comments. Repeat until the user says the design is final and no comment is open, then go to step 4.

4. **Draft the raw spec.** Call the Skill tool with `superpowers:brainstorming`. Run it with the PRD, the winner if there is one, and the finalised design if step 3 ran, as its starting point:
   - The PRD settles what to build and why. Every question, the first one included, is about how it gets built: which choices (platform, stack, existing code to build on) the user wants to make and which they hand to you, the constraints, and each PRD gap that changes the design (an open `Q`, a requirement two designs would read differently).
   - The winner settles the approach. Ask only about what it leaves open. The spec records it under `## Solutions considered`: the winner, why it won, one line on why each other proposal lost, and the biggest risk. If the user chose it over the reviewer's pick, say so, give their reason, and take the risk from that proposal's likeliest failure.
   - The finalised design settles what it shows. Ask only about what it leaves open; the spec records the rest as decided.
   - If step 1 returned a table, there is no winner and step 3 didn't run, the first question is whether to build on one of its solutions or build from scratch. Whenever there is a table, the spec keeps it under `## Build vs buy`, with the choice and the reason.
   - If step 3 ran, the spec links the design artifact from a `## Design` section. If a variant was picked, the spec's UI section writes it out: each screen, what each user sees and does there, and the law behind each choice, linking the prototype artifact and naming the variant.
   - The result is always a written design document.
   - When the spec is written and brainstorming's builder check is back, go straight on to step 5 in the same turn. The user approves the spec at step 8, and `/build-from-spec` plans it after that.

5. **Check the approach.** Dispatch one `general-purpose` subagent with exactly this prompt, absolute paths filled in:

   > Run the `product-development:stop-and-think` skill on the spec at `<spec>`. The goal comes from the PRD at `<PRD>`. You are a subagent and the user can't be reached: return the skill's full reply and edit no files.

   On **Keep**, go to step 6. On **Adjust** or **Rewrite**:
   - A change that replaces the winner, or undoes something the user decided while designing or brainstorming, is a conflict. Ask about each conflict, then each of the reply's Questions the design and brainstorming haven't already answered. One per turn, with AskUserQuestion, recommended option first.
   - Rewrite the spec with every change the user didn't turn down. Tell them in a few lines what changed, and go on to step 6.

6. **Critique against the PRD.** Dispatch one `general-purpose` subagent with exactly this prompt:

   > Run the `product-development:critique-spec` skill on the spec at `<spec>`. Also check it against the PRD at `<PRD>`: a requirement, goal or metric the spec misses, a non-goal it breaks, and a PRD open question it settles are each a finding. You are a subagent and the user can't be reached: pick the pass mode yourself. Fixes are pre-authorized: apply every proposed edit except those marked **Needs owner**. A finding is **Needs owner** when its edit sets a product rule the PRD and the spec don't settle (who may do what, what users see or are told, money, scope) or answers a PRD open question. Return the skill's full report, with each finding marked **Applied** (with `path:line`) or **Needs owner** (with the question, 2–4 options, and your recommended option first).

   Every **Needs owner** finding is settled by the user: by what they decided while designing or brainstorming, or by asking now, one per turn with AskUserQuestion, recommended option first. Apply each answer. A "not now" goes in the spec's open questions.

7. **Summarise.** Dispatch one `general-purpose` subagent with exactly this prompt:

   > Run the `product-development:summarise` skill on the spec at `<spec>`. You are a subagent and the user can't be reached: return the skill's reply verbatim and edit no files.

8. **Hand off.** Your last message is the summary's reply, verbatim, then exactly this message:

   > Spec finalised: `<spec>`.
   > Build vs buy: <the solution chosen, or the one the winner builds on even if step 1 was skipped, "build from scratch", or "skipped" if nothing settled it>.
   > Solution: <the winner's title, "none good enough", "run failed", or "skipped">.
   > Design: <the design artifact's link, "prototype only", or "skipped">.
   > UI: <the picked variant's name and the prototype artifact's link, "no new UI", or "skipped">.
   > Approach: <Keep, Adjust or Rewrite>, <one line on what changed>.
   > Critique: <n> fixes applied, <n> decided by you.
   > Open questions: <list, or "none">.
   > PRD lines to update: <each line a decision contradicts, with the decision, or "none">.
   > Next: read and approve the spec, then build it with `/build-from-spec <spec>` from its own branch or worktree, not `main`.

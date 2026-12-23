---
name: best-of-n
description: Use when the user invokes /best-of-n, or asks for several agents to each come up with a separate solution and a reviewer to pick the best — "get 5 agents to solve this independently", "spawn agents with different solutions and judge them", "best of N", "run a judge panel on this". For open-ended problems with many possible answers. Not for a plain "what are my options?", which needs no extra agents.
---

# Best of N

N agents each propose one solution from a different angle, without seeing each other's work. A fresh reviewer then scores every proposal against the user's criteria and picks one. `best-of-n.js` runs the agents, so every run has the same shape.

The reviewer can only pick well if the criteria are right, so the user confirms them before anything runs.

## Steps

1. **Write the brief.** Take what you can from the conversation and any files it names:
   - **Problem:** the outcome the user needs, in one or two sentences.
   - **Context:** facts and limits every agent needs. Mark an unknown as "unknown"; the agents will state their assumptions.
   - **Criteria:** 3–5, most important first, each specific enough to score ("reps still use it after 3 months", not "good UX").
   - **Angles:** one per agent. Use the user's N, or 5 if they gave none. Each angle leads to a different kind of solution for this problem, not a different tone. Make one the simplest thing that could work and one unconventional.

2. **Confirm once.** Send one message with the problem, the numbered criteria, the angles, the agent count (N + 1), and up to 2 questions whose answers would change the solutions. Ask the user to correct it or say "go", then wait. Skip this step only when the user gave the criteria themselves and told you to start.

3. **Run it.** Read `${CLAUDE_PLUGIN_ROOT}/skills/best-of-n/best-of-n.js`, then call the Workflow tool with its full text, unchanged, as `script` (`scriptPath` is refused for files outside the working directory) and `args` as a JSON object:

   ```json
   {
     "problem": "...",
     "context": "...",
     "criteria": ["most important", "next", "..."],
     "angles": [{ "name": "Simplest", "brief": "What this agent should explore" }]
   }
   ```

   If there is no Workflow tool, make the script's calls with the Agent tool: all proposers in one message, then one new agent as the reviewer. If there is no Agent tool either, say so and stop: solutions written in one session are not independent.

4. **Report.** In this order:
   1. **Pick:** the winning solution and the main reason, in two sentences. If the reviewer picked none, say what was missing.
   2. **Scores:** a table with one row per proposal, named by its angle, and one column per criterion.
   3. **Why the others lost:** one line each.
   4. **Checked claims:** any that were wrong or could not be confirmed.
   5. **Biggest risk**, and what would change the pick.
   6. **Your view:** one line, only if you disagree with the reviewer.

   Say so if any agent failed. Offer the full proposals, then stop. Carry out the winner only when the user asks.

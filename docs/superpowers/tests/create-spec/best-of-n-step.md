# create-spec best-of-n step: trial results

Run 2026-12-23 with `claude -p --plugin-dir product-development`, resuming the session for each
reply. Input: a one-page lunch-orders PRD in an otherwise empty repo, so the approach was open.
Build vs buy was skipped in every run. Run trials used 2 proposers and 1 reviewer to limit cost.

Headless sessions have no claude-artifacts tools, so most trials loaded a stub MCP server with that name.
They also have no AskUserQuestion, so questions came as text.

| Check | Result |
|---|---|
| **Skip**, artifact tools present: asks the design question next, runs no agents | 4/4 |
| **Skip**, artifact tools missing: asks the design question | 3/8 (old skill: 2/6) |
| **Run**: sends the confirmation and waits | 4/4 |
| **Run**, first wording: shows the report | 0/1, so the step now says to write it in full |
| **Run**, new wording: shows the report, then asks the design question in the same turn | 3/3 |
| **Run**, then no design: brainstorm starts from the winner, no build-or-buy question | 2/2 |
| User overrules the pick: confirms the new winner, asks the design question again | 1/1 |
| User overrules the pick: `## Solutions considered` gives their reason and that proposal's risk | 1/1 |

With the tools missing, the design step can't run, so jumping past its question loses nothing. The
old skill does the same.

A full Run trial cost about $2 with 2 proposers.

**Not tested:** 5 proposers, the build vs buy table feeding an angle, a winner that builds on a
bought product, no winner or a failed run, the real artifact connector, and the steps after the
first brainstorm message.

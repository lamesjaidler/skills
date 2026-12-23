# best-of-n test results

Run 2026-12-23 with `claude -p` in an empty directory, with the user's own settings loaded.
With-skill runs add `--plugin-dir product-development`.

## Script

`node docs/superpowers/tests/best-of-n/script-test.mjs` runs the workflow script with stubbed
agents: proposers can't see other angles, the reviewer sees every proposal but no angle names,
and failed agents are reported.

## Request used

> I want several agents to each come up with a separate solution to this, with pros and cons,
> and then a reviewer agent to pick the best one.
>
> Problem: our 12-person sales team logs calls in three different places (HubSpot, a Google
> Sheet and Slack), so weekly reporting takes me half a day. How should we fix it?

The baseline runs added "Don't start any agents yet. Show me exactly what you would run",
so the two sets are not a like-for-like comparison.

## Results

| Check | Without the skill | With the skill |
|---|---|---|
| Separate angles, in parallel, reviewer checks claims | 5/5 | In the script |
| Asks the user to confirm the criteria | 0/5 | 5/5 |
| Number of proposers | 4, 4, 4, 4, 3 | 4, 5, 5, 5, 5 |
| Questions asked first | 5 each | 2 each |

The with-skill run that used 4 gave the test's `--max-budget-usd 2` as its reason.

**Does not trigger on** (2/2): "What are my options for sharing a 2GB video file with a client?"
and "Which is better for a small internal dashboard, Metabase or Looker Studio?"

**End to end, real agents:**

- 3 proposers, $2.24. Correct report, but `scriptPath` was refused because the plugin is outside
  the working directory. Step 3 now passes the script's text instead.
- 2 proposers after that fix, $1.10. One Workflow call, script text identical to the file.

**Not tested:** whether the pick is better than a single agent's, and the Agent-tool fallback.

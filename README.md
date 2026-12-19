# deadline-watch

An OpenClaw skill that keeps a list of deadlines and says what closes next, what is new since the last run, and what has already closed. It writes a dated brief so a person reads one short page instead of scanning a list.

Built for the OpenClaw Challenge: Round 2, track "All I Want for Clawmas": the recurring headache is a list of deadlines that quietly passes.

## Run it

```bash
node scripts/watch.js --days 14              # the brief
node scripts/watch.js --days 7 --json        # the same brief as data
node scripts/watch.js --days 14 --write-state  # record this run for the next one
```

Node 18+, no dependencies.

## What the agent does with it

`SKILL.md` tells the agent to run the script, keep the order, lead with anything closing within three days, write `briefs/YYYY-MM-DD.md`, and then record state so the next run can report only what changed. The diff is the point: a deadline list is easy to read once, and impossible to trust daily unless the tool remembers what it already told you.

## Files

- `SKILL.md` — the skill definition and the rules the agent follows.
- `scripts/watch.js` — the whole tool.
- `data/deadlines.json` — a sample list (public hackathon deadlines).
- `briefs/` — where the dated briefs land.

MIT licensed.

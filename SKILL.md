---
name: deadline-watch
description: Keep a list of deadlines and say what closes next, what is new since the last run, and what has already closed. Use when asked what is due soon, what changed in a deadline list, or to produce a dated brief.
version: 1.0.0
metadata:
  openclaw:
    requires:
      bins:
        - node
    emoji: "⏰"
---

# Deadline watch

Turns a JSON list of deadlines into a short brief: what closes in the next N days, what appeared since the last run, and what has already closed.

## When to use it

- "What closes this week?"
- "Anything new in the list?"
- A scheduled run that writes a dated brief before the day starts.

## How to run it

```bash
node scripts/watch.js --days 14
node scripts/watch.js --days 7 --json
node scripts/watch.js --days 14 --write-state
```

- `--days N` sets the horizon (default 14).
- `--json` prints the same brief as structured data.
- `--write-state` records what this run saw, so the next run can say what changed. Run it after the brief has been produced.
- `--data path/to/list.json` points at another list.

The list is a JSON array of objects: `title`, `url`, `closes_at` (ISO 8601 with an offset), and optional `prize` and `note`.

## What to do with the output

1. Read the brief, do not re-sort it: it is already ordered by deadline.
2. If anything closes within 3 days, say so first and name the single next action for each.
3. Write the brief to `briefs/YYYY-MM-DD.md` with a one-line heading, then run with `--write-state`.
4. If the run reports items gone since the last run, mention them once, in one line, and do not carry them into the next brief.

## Rules

- Never invent a deadline that is not in the list. If a date is missing or unparseable, say which entry and stop on that entry only.
- The brief states dates as they are in the list, with the timezone offset kept.
- No personal data: the list holds public deadlines only.

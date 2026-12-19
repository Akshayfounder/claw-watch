#!/usr/bin/env node
// deadline-watch: reads a list of deadlines, says what closes next and what changed since the last run.
// No dependencies. Node 18+.
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DATA = process.argv.includes("--data") ? process.argv[process.argv.indexOf("--data") + 1] : path.join(ROOT, "data", "deadlines.json");
const STATE = path.join(ROOT, "data", "state.json");
const DAYS = process.argv.includes("--days") ? Number(process.argv[process.argv.indexOf("--days") + 1]) : 14;
const WRITE_STATE = process.argv.includes("--write-state");
const AS_JSON = process.argv.includes("--json");

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { return fallback; }
}

const all = readJson(DATA, []);
if (!Array.isArray(all) || !all.length) {
  console.error("No deadlines found in " + DATA + ". Expected a JSON array of {title, url, closes_at, prize, note}.");
  process.exit(2);
}

const now = new Date();
const horizon = new Date(now.getTime() + DAYS * 86400000);
const state = readJson(STATE, { seen: {}, last_run: null });

function id(d) { return (d.url || d.title).trim(); }
function daysLeft(d) { return Math.ceil((new Date(d.closes_at) - now) / 86400000); }

const open = all
  .filter((d) => new Date(d.closes_at) > now)
  .sort((a, b) => new Date(a.closes_at) - new Date(b.closes_at));

const due = open.filter((d) => new Date(d.closes_at) <= horizon);
const closed = all.filter((d) => new Date(d.closes_at) <= now);

const seen = state.seen || {};
const fresh = open.filter((d) => !seen[id(d)]);
const closedSince = Object.keys(seen).filter((k) => !open.some((d) => id(d) === k) && seen[k]);

function line(d) {
  const left = daysLeft(d);
  const when = left <= 0 ? "closes today" : left === 1 ? "1 day left" : left + " days left";
  const bits = [d.title, when];
  if (d.prize) bits.push(d.prize);
  if (d.note) bits.push(d.note);
  return bits.join(" · ");
}

if (AS_JSON) {
  const out = { generated_at: now.toISOString(), horizon_days: DAYS, due: due.map((d) => ({ ...d, days_left: daysLeft(d), is_new: !seen[id(d)] })), open_count: open.length, closed_count: closed.length, new_count: fresh.length, closed_since_last_run: closedSince };
  console.log(JSON.stringify(out, null, 2));
} else {
  console.log("Deadline watch — " + now.toDateString() + ", next " + DAYS + " days");
  console.log("");
  if (!due.length) console.log("Nothing closes in the next " + DAYS + " days. " + open.length + " still open further out.");
  due.forEach((d) => console.log((seen[id(d)] ? "  " : "+ ") + line(d) + (d.url ? "\n    " + d.url : "")));
  if (fresh.length) {
    console.log("");
    console.log("New since the last run (" + fresh.length + "):");
    fresh.forEach((d) => console.log("  + " + line(d)));
  }
  if (closedSince.length) {
    console.log("");
    console.log("Gone since the last run (" + closedSince.length + "):");
    closedSince.forEach((k) => console.log("  - " + (seen[k].title || k)));
  }
  console.log("");
  console.log(open.length + " open in total, " + closed.length + " past their date.");
}

if (WRITE_STATE) {
  const next = { last_run: now.toISOString(), seen: {} };
  all.forEach((d) => { next.seen[id(d)] = { title: d.title, closes_at: d.closes_at }; });
  fs.writeFileSync(STATE, JSON.stringify(next, null, 2) + "\n");
  if (!AS_JSON) console.log("\nState written to " + path.relative(process.cwd(), STATE) + ".");
}

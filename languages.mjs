// Reads the languages of all my GitHub repos and writes data/languages.json, which make-cards.mjs draws.
// Only language names and percentages are saved, never repo names. Try it out: node languages.mjs Rust=300000
import fs from "node:fs"; import { createHash } from "node:crypto"; import { execFileSync } from "node:child_process";
const SKIP = ["58808cf94cc8"];        // left out completely (hashed so the names stay private)
const NAMES_ONLY = ["1dc07687363e"];  // shows the languages, but mostly someone else's code, so not in the percentages
const IGNORE = ["Dockerfile", "Makefile", "Shell", "Batchfile", "PowerShell", "Procfile", "CMake"]; // helper files, not what an app is written in
const token = process.env.PROFILE_TOKEN || (process.env.CI ? "" : execFileSync("gh", ["auth", "token"]).toString().trim());
if (!token) { console.log("No PROFILE_TOKEN, keeping the saved languages"); process.exit(0); }
const api = async p => { const r = await fetch("https://api.github.com" + p, { headers: { Authorization: "Bearer " + token, "User-Agent": "profile-cards", "X-GitHub-Api-Version": "2022-11-28" } }); if (!r.ok) throw new Error("GitHub answered " + r.status); return r.json(); };
const repos = []; for (let p = 1; ; p++) { const l = await api(`/user/repos?affiliation=owner&per_page=100&page=${p}`); repos.push(...l); if (l.length < 100) break; }
const hash = n => createHash("sha256").update(n).digest("hex").slice(0, 12), own = {}, extra = {};
const use = repos.filter(r => !r.fork && r.name !== r.owner.login && !SKIP.includes(hash(r.name)));
await Promise.all(use.map(async r => { const l = await api(`/repos/${r.full_name}/languages`), into = NAMES_ONLY.includes(hash(r.name)) ? extra : own, sum = Object.values(l).reduce((a, b) => a + b, 0);
  for (const [n, v] of Object.entries(l)) if (!IGNORE.includes(n) && v / sum >= .01) into[n] = (into[n] || 0) + v; }));
for (const a of process.argv.slice(2)) { const [n, v] = a.split("="); own[n] = (own[n] || 0) + +v; }
const sort = o => Object.entries(o).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])), ranked = sort(own);
if (!ranked.length) throw new Error("No languages found, keeping the saved ones");
const total = ranked.reduce((a, l) => a + l[1], 0), top = ranked.length > 5 ? [...ranked.slice(0, 4), ["Other", ranked.slice(4).reduce((a, l) => a + l[1], 0)]] : ranked;
const share = top.map(([n, v]) => [n, Math.floor(v / total * 100), v / total * 100 % 1]); // whole percentages that add up to 100
[...share].sort((a, b) => b[2] - a[2]).slice(0, 100 - share.reduce((a, s) => a + s[1], 0)).forEach(s => s[1]++);
const out = { all: [...ranked, ...sort(extra).filter(l => !own[l[0]])].map(l => l[0]), percent: share.filter(s => s[1]).map(s => s.slice(0, 2)) };
fs.writeFileSync("data/languages.json", JSON.stringify(out, null, 1) + "\n"); console.log(out.all.join(", "));

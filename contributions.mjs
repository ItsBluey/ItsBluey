// Draws the contribution graph (last 12 months) into out/. Runs every day on GitHub, see .github/workflows/contributions.yml.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const query = '{user(login:"ItsBluey"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date weekday contributionCount}}}}}}';
const cal = JSON.parse(execFileSync("gh", ["api", "graphql", "-f", "query=" + query], { encoding: "utf8" })).data.user.contributionsCollection.contributionCalendar;
const days = cal.weeks.flatMap(w => w.contributionDays);
if (!cal.totalContributions) throw new Error("No contributions visible: is the profile private again?"); // keeps the last good picture

// Streaks. Today may still be empty, so the current streak can also end yesterday.
let run = [], best = [], cur = [];
days.forEach((d, i) => { if (d.contributionCount) { run = [...run, d.date]; if (run.length >= best.length) best = run; cur = run; } else { run = []; if (i < days.length - 1) cur = []; } });
const nice = s => new Date(s + "T00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const span = r => r.length > 1 ? `${nice(r[0])} to ${nice(r.at(-1))}` : r.length ? nice(r[0]) : "", count = n => n + (n === 1 ? " day" : " days");

// Four shades, spread evenly over my own days, so one huge day does not make all the others look the same.
const sorted = days.map(d => d.contributionCount).filter(Boolean).sort((a, b) => a - b), cut = [.25, .5, .75].map(q => sorted[Math.floor(sorted.length * q)]);
const level = n => n ? 1 + cut.filter(c => n > c).length : 0;

const THEMES = {
  dark: { shades: ["#161b22", "#0f2f6b", "#1554c0", "#388bfd", "#79c0ff"], text: "#f0f6fc", dim: "#8b949e", line: "#21262d", blue: "#58a6ff" },
  light: { shades: ["#ebedf0", "#b6dcff", "#6cb6ff", "#1f6feb", "#0f3d91"], text: "#1f2328", dim: "#59636e", line: "#d1d9e0", blue: "#1f6feb" },
};
fs.mkdirSync("out", { recursive: true });
for (const [name, t] of Object.entries(THEMES)) {
  const X = 30, Y = 26, P = 11.7, S = 9.5, r = n => +n.toFixed(1);
  let b = "", month = "", lastX = -99;
  const cell = (x, y, fill, extra = "") => `<rect x="${r(x)}" y="${r(y)}" width="${S}" height="${S}" rx="1.8" fill="${fill}"${extra}/>`;
  const pop = s => ` class="p" style="animation-delay:${r(s)}s"`;
  cal.weeks.forEach((w, c) => {
    const x = X + c * P, m = nice(w.contributionDays[0].date).split(" ")[0];
    if (m !== month) { if (c && x - lastX > 26 && c < cal.weeks.length - 1) { b += `<text x="${r(x)}" y="12" font-size="10" fill="${t.dim}">${m}</text>`; lastX = x; } month = m; }
    w.contributionDays.forEach(d => { const y = Y + d.weekday * P, l = level(d.contributionCount), k = best.indexOf(d.date);
      b += cell(x, y, t.shades[0]); if (l) b += cell(x, y, t.shades[l], pop(c * .05));
      if (k >= 0) b += cell(x, y, t.shades[4], ` stroke="${t.text}"` + pop(3.2 + k * .1)); });
  });
  ["Mon", "Wed", "Fri"].forEach((n, i) => b += `<text x="0" y="${r(Y + (1 + i * 2) * P + 8.5)}" font-size="10" fill="${t.dim}">${n}</text>`);
  const end = X + cal.weeks.length * P - 2;
  b += `<text x="${r(end)}" y="138" font-size="10" text-anchor="end" fill="${t.dim}">More</text><text x="${r(end - 88)}" y="138" font-size="10" text-anchor="end" fill="${t.dim}">Less</text>`;
  t.shades.forEach((s, i) => b += cell(end - 84 + i * P, 129.5, s));
  b += `<path d="M672 6V162" stroke="${t.line}"/>`;
  [[cal.totalContributions.toLocaleString("en-US"), "contributions", "last 12 months"], [count(cur.length), "current streak", span(cur)], [count(best.length), "longest streak", span(best)]].forEach(([v, l, s], i) => { const y = 24 + i * 56;
    b += `<text x="688" y="${y}" font-size="22" font-weight="700" fill="${i === 2 ? t.blue : t.text}">${v}</text><text x="688" y="${y + 15}" font-size="12" fill="${t.dim}">${l}</text>` + (s ? `<text x="688" y="${y + 28}" font-size="10" fill="${t.dim}">${s}</text>` : ""); });
  fs.writeFileSync(`out/contributions-${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="788" height="168" viewBox="0 0 788 168" font-family="ui-monospace,'Cascadia Code',Consolas,Menlo,monospace"><title>My contributions in the last 12 months</title><style>@keyframes p{0%{opacity:0;transform:scale(.2)}2.4%{opacity:1;transform:scale(1.18)}4%,95%{opacity:1;transform:none}98%,100%{opacity:0;transform:scale(.2)}}.p{animation:p 18s ease-out infinite backwards;transform-box:fill-box;transform-origin:center}@media(prefers-reduced-motion:reduce){.p{animation:none}}</style>${b}</svg>`);
}
console.log(cal.totalContributions, "contributions, current streak", cur.length, span(cur), "| longest", best.length, span(best), "| shades above", cut.join(", "));

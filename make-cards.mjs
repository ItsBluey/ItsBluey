// Draws the cards in assets/, README.md and preview.html. Edit the lists below, then run: node make-cards.mjs
import fs from "node:fs";
const ABOUT = ["I like adding missing features to the apps I use every day,", "and building random bots and mini programs with AI."];
// What I make: name, text lines, icon (# = square, o = bright blinking square), filter for the repo list it opens.
// The filters never name a private repo: I see mine, visitors only see public ones that match.
const MAKE = [
  ["App mods", ["Tweaks and extras for the", "apps and websites I use"], ["..ooo......", "##ooo######", "..ooo......", "...........", "......ooo..", "######ooo##", "......ooo..", "..........."], "type=source&language=java"],
  ["Bots", ["They live on a Raspberry Pi 5", "and have their own dashboards"], [".....o.....", ".....#.....", ".#########.", ".#.......#.", "##.oo.oo.##", "##.......##", ".#..###..#.", ".#########."], "q=bot"],
  ["Mini programs", ["Random little tools I build", "with AI when I want one"], ["###########", "#.........#", "#.#.......#", "#..#......#", "#.#..ooo..#", "#.........#", "#.........#", "###########"], "type=source&language=python"],
];
const { all: ALL, percent: LANGS } = JSON.parse(fs.readFileSync("data/languages.json", "utf8")); // made by languages.mjs
const ICON = { Go: "go", HTML: "html", CSS: "css", Python: "py", JavaScript: "js", TypeScript: "ts", Java: "java", Kotlin: "kotlin", Rust: "rust", C: "c", "C++": "cpp", "C#": "cs", Swift: "swift", Dart: "dart", Ruby: "ruby", PHP: "php", Lua: "lua", Vue: "vue", Svelte: "svelte", SCSS: "sass", Elixir: "elixir", Haskell: "haskell", Scala: "scala", R: "r", Perl: "perl", GDScript: "godot", Solidity: "solidity", Zig: "zig", Julia: "julia", Clojure: "clojure" };

const B = ["#0f2f6b", "#1554c0", "#1f6feb", "#58a6ff", "#a5d6ff"], OFF = "#161b22";
const F = `font-family="ui-monospace,'Cascadia Code',Consolas,Menlo,monospace"`;
const G = { W:"10001 10001 10001 10101 10101 11011 10001", F:"11111 10000 10000 11110 10000 10000 10000", D:"11110 10001 10001 10001 10001 10001 11110", P:"11110 10001 10001 11110 10000 10000 10000", V:"10001 10001 10001 10001 10001 01010 00100", L:"10000 10000 10000 10000 10000 10000 11111", Y:"10001 10001 01010 00100 00100 00100 00100", G:"01111 10000 10000 10011 10001 10001 01111", U:"10001 10001 10001 10001 10001 10001 01110", B:"11110 10001 10001 11110 10001 10001 11110", N:"10001 11001 10101 10101 10011 10001 10001", R:"11110 10001 10001 11110 10100 10010 10001", T:"11111 00100 00100 00100 00100 00100 00100", E:"11111 10000 10000 11110 10000 10000 11111", C:"01111 10000 10000 10000 10000 10000 01111", H:"10001 10001 10001 11111 10001 10001 10001", S:"01111 10000 10000 01110 00001 00001 11110", A:"01110 10001 10001 11111 10001 10001 10001", K:"10001 10010 10100 11000 10100 10010 10001", O:"01110 10001 10001 10001 10001 10001 01110", M:"10001 11011 10101 10101 10001 10001 10001", I:"11111 00100 00100 00100 00100 00100 11111" };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const sq = (x, y, s, f, extra = "") => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s > 9 ? 2.5 : 1}" fill="${f}"${extra}/>`;
const svg = (w, h, title, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" ${F}><title>${esc(title)}</title><style>@keyframes t{50%{opacity:.25}}.t{animation:t 2.4s ease-in-out infinite}@keyframes b{50%{opacity:0}}.b{animation:b 1.1s step-end infinite}@media(prefers-reduced-motion:reduce){.t,.b{animation:none}}</style>${body}</svg>`;
// Every card is saved twice, for GitHub's dark and light modes. crop = the part of the drawing to show.
const LIGHT = { "#f0f6fc": "#1f2328", "#8b949e": "#59636e", "#21262d": "#d1d9e0", [OFF]: "#ebedf0" };
const save = (n, s, crop) => { if (crop) s = s.replace(/width="\d+" height="\d+" viewBox="[^"]*"/, `width="${crop[2]}" height="${crop[3]}" viewBox="${crop.join(" ")}"`);
  if (/^h-/.test(n)) return fs.writeFileSync(`assets/${n}.svg`, s);
  fs.writeFileSync(`assets/${n}-dark.svg`, s); fs.writeFileSync(`assets/${n}-light.svg`, s.replace(/#(?:f0f6fc|8b949e|21262d|161b22)/g, c => LIGHT[c])); };

// A heading in squares, with blue squares next to it that keep popping in and out.
function heading(name, text) {
  const cols = s => [...s].flatMap(ch => ch === " " ? [0, 0, 0] : [...[0, 1, 2, 3, 4].map(c => G[ch].split(" ").reduce((v, row, r) => v | (row[c] === "1" ? 1 << r : 0), 0)), 0]).slice(0, -1);
  for (const mode of ["dark", "light"]) {
    seed = 7; const head = cols(text), start = head.length * 5 + 15, n = Math.floor((840 - start) / 5);
    let b = "<style>@keyframes n{0%,100%{opacity:0}45%,60%{opacity:1}}.n{animation:n 3s ease-in-out infinite}@media(prefers-reduced-motion:reduce){.n{animation:none}}</style>", base = "", blue = "";
    head.forEach((v, c) => { for (let r = 0; r < 7; r++) if (v >> r & 1) b += sq(c * 5, 4 + r * 5, 4, mode === "dark" ? "#f0f6fc" : "#1f2328"); });
    for (let c = 0; c < n; c++) for (let r = 0; r < 7; r++) { const x = start + c * 5, y = 4 + r * 5; base += `M${x} ${y}h4v4h-4z`;
      if (rnd() < .6) { const s = 2.4 + rnd() * 2.6; blue += sq(x, y, 4, B[Math.floor(rnd() * 5)], ` class="n" style="animation-duration:${s.toFixed(1)}s;animation-delay:-${(rnd() * s).toFixed(1)}s"`); } }
    save(`h-${name}-${mode}`, svg(840, 44, text, b + `<path fill="${mode === "dark" ? "#11161d" : "#eaeef2"}" d="${base}"/>` + blue));
  }
}
heading("stats", "MY NUMBERS"); heading("contrib", "CONTRIBUTIONS");

{ let b = `<text x="0" y="16" font-size="14" fill="#8b949e">~/bluey $ ls stuff-i-make</text><rect class="b" x="222" y="3" width="9" height="17" fill="#58a6ff"/>`;
  ABOUT.forEach((t, i) => b += `<text x="0" y="${48 + i * 22}" font-size="16" font-weight="600" fill="#f0f6fc">${esc(t)}</text>`);
  b += '<path d="M0 90H788" stroke="#21262d"/>';
  MAKE.forEach(([n, lines, icon], k) => { const x = k * 272; icon.forEach((row, r) => [...row].forEach((v, c) => { if (v !== ".") b += sq(x + c * 5, 112 + r * 5, 4, v === "o" ? "#a5d6ff" : ["#58a6ff", "#58a6ff", "#388bfd", "#388bfd", "#1f6feb", "#1f6feb", "#1554c0", "#1554c0"][r], v === "o" ? ` class="t" style="animation-delay:-${((c * .3 + k * .7) % 2.4).toFixed(1)}s"` : ""); }));
    b += `<text x="${x}" y="178" font-size="16" font-weight="600" fill="#f0f6fc">${esc(n)}</text>` + lines.map((s, i) => `<text x="${x}" y="${200 + i * 19}" font-size="13" fill="#8b949e">${esc(s)}</text>`).join(""); });
  save("about", svg(788, 91, "About me", b), [0, 0, 788, 91]);
  MAKE.forEach(([n], k) => save(`make-${k + 1}`, svg(788, 228, n, b), [k * 272, 104, k < 2 ? 272 : 244, 124])); }

// Logos for the languages list. A language without a logo gets a tile with its first letters, and Other gets a plus.
const icons = await Promise.all(LANGS.map(async ([n], k) => { const plain = `<rect width="256" height="256" rx="60" fill="#242938"/><text x="128" y="160" font-size="96" font-weight="700" text-anchor="middle" fill="#58a6ff">${n === "Other" ? "+" : esc(n.slice(0, 2))}</text>`;
    if (!ICON[n]) return plain; const r = await fetch(`https://skillicons.dev/icons?i=${ICON[n]}`).catch(() => null), s = r?.ok ? await r.text() : ""; if (!s.includes("<path") && !s.includes("<rect")) return plain;
    return s.slice(s.indexOf(">") + 1, s.lastIndexOf("</svg>")).replace(/\bid="([^"]+)"/g, `id="k${k}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#k${k}-$1)`).replace(/href="#([^"]+)"/g, `href="#k${k}-$1"`); }));

// The three totals. On my PC they are counted from data/commits.json, which is not uploaded; on GitHub the saved totals are used.
if (fs.existsSync("data/commits.json")) {
  const D = JSON.parse(fs.readFileSync("data/commits.json", "utf8")), day = 864e5, days = Object.keys(D).sort();
  const nice = s => new Date(s + "T00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  let run = 0, best = { n: 0 }; days.forEach((k, i) => { run = i && Date.parse(k) - Date.parse(days[i - 1]) === day ? run + 1 : 1; if (run > best.n) best = { n: run, from: days[i - run + 1], to: k }; });
  fs.writeFileSync("data/numbers.json", JSON.stringify([[Object.values(D).reduce((a, c) => a + c, 0), "commits", "since " + new Date(days[0]).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" })], [days.length, "days active", "days with at least one commit"], [best.n, "day longest streak", nice(best.from) + " to " + nice(best.to)]]) + "\n");
}
const NUMS = JSON.parse(fs.readFileSync("data/numbers.json", "utf8"));
{ let b = '<path d="M356 8V236" stroke="#21262d"/><text x="380" y="20" font-size="16" font-weight="600" fill="#f0f6fc">Languages</text>';
  NUMS.forEach(([v, l, s], i) => { const y = 52 + i * 82; b += `<text x="0" y="${y}" font-size="52" font-weight="700" fill="${["#58a6ff", "#388bfd", "#1f6feb"][i]}">${v}</text><text x="118" y="${y - 19}" font-size="17" font-weight="600" fill="#f0f6fc">${l}</text><text x="118" y="${y}" font-size="12.5" fill="#8b949e">${s}</text>`; });
  const c = ["#a5d6ff", "#58a6ff", "#1f6feb", "#1554c0", "#0f2f6b"], cells = LANGS.flatMap(([, p], i) => Array(p).fill(c[i]));
  for (let i = 0; i < 100; i++) b += sq(380 + (i % 10) * 20, 40 + Math.floor(i / 10) * 20, 17, cells[i] ?? OFF);
  LANGS.forEach(([n, p], i) => { const y = 40 + i * 42; b += sq(604, y + 8, 12, c[i]) + `<g transform="translate(626 ${y}) scale(.109375)">${icons[i]}</g><text x="664" y="${y + 19}" font-size="14" fill="#f0f6fc">${esc(n === "Other" ? ALL.length - LANGS.length + 1 + " more" : n)}</text><text x="788" y="${y + 19}" font-size="13" text-anchor="end" fill="#8b949e">${p}%</text>`; });
  save("stats", svg(788, 242, NUMS.map(n => n[0] + " " + n[1]).join(", ") + ". " + LANGS.map(l => l.join(" ") + "%").join(", "), b)); }

save("line", '<svg xmlns="http://www.w3.org/2000/svg" width="788" height="3" viewBox="0 0 788 3"><path d="M0 1.5H788" stroke="#21262d"/></svg>'); // divider between sections

const h = (n, alt) => `<h3 align="center"><picture><source media="(prefers-color-scheme: light)" srcset="assets/h-${n}-light.svg"><img src="assets/h-${n}-dark.svg" width="100%" alt="${alt}"></picture></h3>`;
const img = (n, alt) => n === "banner" ? `<p align="center"><img src="assets/banner.svg" width="100%" alt="${alt}"></p>` : `<p align="center"><picture><source media="(prefers-color-scheme: light)" srcset="assets/${n}-light.svg"><img src="assets/${n}-dark.svg" width="100%" alt="${alt}"></picture></p>`;
const snake = "https://raw.githubusercontent.com/ItsBluey/ItsBluey/output/snake.svg";
let md = [img("banner", "Bluey"), img("about", ABOUT.join(" ")),
  `<p align="center">${MAKE.map(([n, lines, , q], k) => `<a href="https://github.com/ItsBluey?tab=repositories&amp;${q.replace("&", "&amp;")}"><picture><source media="(prefers-color-scheme: light)" srcset="assets/make-${k + 1}-light.svg"><img src="assets/make-${k + 1}-dark.svg" width="${k < 2 ? 34.5 : 30.9}%" alt="${n}: ${lines.join(" ")}"></picture></a>`).join("")}</p>`,
  img("line", ""), h("stats", "My numbers"), img("stats", NUMS.map(n => n[0] + " " + n[1]).join(", ") + ". Languages: " + LANGS.map(l => l.join(" ") + "%").join(", ")),
  img("line", ""), h("contrib", "Contributions"), `<p align="center"><picture><source media="(prefers-color-scheme: light)" srcset="${snake.replace(".svg", "-light.svg")}"><img src="${snake}" width="100%" alt="A snake eating the squares of my contribution graph"></picture></p>`,
  img("line", ""), `<p align="center">With 💙 from New Zealand</p>`].join("\n\n") + "\n";
// GitHub opens a picture when it is clicked, unless it is inside a link. This link goes nowhere, so a click stays on the page.
// The three boxes already have their own links, so they are skipped.
md = md.replace(/(?<!repositories[^>]*>)<picture>.*?<\/picture>|<img src="assets\/banner\.svg"[^>]*>/g, m => `<a href="#bluey">${m}</a>`);
fs.writeFileSync("README.md", md);

if (process.env.CI) process.exit(0); // the rest is only the preview on my PC
let ex = await (await fetch("https://raw.githubusercontent.com/Platane/snk/output/github-contribution-grid-snake-dark.svg")).text();
const m = { cs: "#5cc8ff", ce: "#0b1a2b", c0: "#0b1a2b", c1: "#16293f", c2: "#134a78", c3: "#1f7fc4", c4: "#5cc8ff" };
ex = ex.replace(/--(cs|ce|c[0-4]):[^;}]+/g, (_, k) => `--${k}:${m[k]}`);
ex = ex.replace(/<svg [^>]*>/, `<svg viewBox="0 -18 848 132" width="848" height="132" xmlns="http://www.w3.org/2000/svg">`).replace("</style>", ".u{display:none}</style>").replace(/(\d+)ms/g, (_, n) => Math.round(n * 1.8) + "ms");
fs.writeFileSync("preview.html", `<!doctype html><meta charset="utf-8"><title>GitHub profile draft</title><style>body{margin:0;background:#0d1117;color:#f0f6fc;font:16px/1.5 "Segoe UI",Helvetica,Arial,sans-serif}main{max-width:848px;margin:24px auto;border:1px solid #3d444d;border-radius:6px;padding:24px}img{max-width:100%}p{margin:0 0 16px}h3{margin:24px 0 12px}small{color:#9198a1}</style><main><small>ItsBluey / README.md</small><br><br>${md.replace(/<source[^>]*>/g, "").replace(snake, "data:image/svg+xml;base64," + Buffer.from(ex).toString("base64"))}<script>let v;setInterval(()=>{const s=document.createElement("script");s.src="data/version.js?"+Date.now();s.onload=()=>{s.remove();if(v&&v!==window.V)location.reload();v=window.V};document.head.append(s)},1500)</script><p align="center"><small>Draft note: this snake is an example. Yours will use your own commits.</small></p></main>`);
fs.writeFileSync("data/version.js", `window.V=${Date.now()}`);

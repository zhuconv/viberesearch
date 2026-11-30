#!/usr/bin/env node
// Bootstrap: the author's whole skill setup, each skill from where it lives,
// through the skills CLI (https://github.com/vercel-labs/skills). One copy of
// each skill goes in ~/.agents/skills: Codex reads it there, Claude Code gets a
// link in ~/.claude/skills, and the Antigravity CLI (agy) one in
// ~/.gemini/config/skills. Re-run it any time to refresh everything.
// README.md, "What the bootstrap installs", lists the same sources.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const home = os.homedir();
const args = process.argv.slice(2);

function has(cmd) {
  return spawnSync("bash", ["-lc", `command -v ${cmd}`], {
    stdio: "ignore"
  }).status === 0;
}

function run(cmd, cmdArgs, opts = {}) {
  console.log(`\n$ ${cmd} ${cmdArgs.join(" ")}`);
  const r = spawnSync(cmd, cmdArgs, { stdio: "inherit" });
  if (!opts.allowFail && r.status !== 0) process.exit(r.status ?? 1);
  return r.status ?? 0;
}

// VS Code's (or Cursor's) DebugMCP extension, which debug-live drives.
// --debug-live installs debug-live without it.
function debugMcp() {
  if (args.includes("--debug-live")) return true;
  return [".vscode/extensions", ".vscode-server/extensions", ".cursor/extensions"].some((dir) => {
    try {
      return fs.readdirSync(path.join(home, dir)).some((d) => d.startsWith("ozzafar.debugmcpextension"));
    } catch {
      return false;
    }
  });
}

// Every skill installed, by source. `skills` is "*" for all a source has;
// `agents` limits a source to some agents; `when` makes it conditional.
const SOURCES = [
  { from: "zhuconv/viberesearch", skills: "*", what: "this repo's sets: writing, visual, code" },
  { from: "mattpocock/skills/skills/engineering", skills: "*", what: "Matt Pocock's engineering skills" },
  { from: "mattpocock/skills/skills/productivity", skills: "*", what: "Matt Pocock's productivity skills" },
  { from: "cathrynlavery/diagram-design", skills: ["diagram-design"], what: "diagrams as HTML, SVG or PNG" },
  { from: "vercel-labs/skills", skills: ["find-skills"], what: "finding and installing more skills" },
  {
    from: "openai/skills",
    skills: ["playwright", "playwright-interactive", "screenshot"],
    agents: ["codex"],
    what: "browser automation and screenshots, for Codex"
  },
  {
    from: "microsoft/DebugMCP",
    skills: ["debug-live"],
    when: debugMcp,
    what: "live debugging, with VS Code's DebugMCP extension installed"
  }
];

// Skills a source stopped shipping: removed where an earlier run left them.
const RETIRED = ["resolving-merge-conflicts", "writing-great-skills"];

// This repo's set plugins (and their older names) load the same skills a
// second time in Claude Code, so the bootstrap takes them out.
function removeSetPlugins() {
  let installed = {};
  try {
    installed = JSON.parse(fs.readFileSync(path.join(home, ".claude/plugins/installed_plugins.json"), "utf8")).plugins ?? {};
  } catch {
    return;
  }
  for (const id of Object.keys(installed)) {
    if (id.endsWith("@viberesearch")) run("claude", ["plugin", "uninstall", id], { allowFail: true });
  }
}

// diagram-design's skin with system fonts, so a diagram makes no request to
// Google Fonts. Kept as a diagram-design profile (its references/profiles.md)
// and loaded into the installed working copy, which an update overwrites:
// re-run this bootstrap after updating diagram-design.
function diagramDesignSkin() {
  const guide = path.join(home, ".agents/skills/diagram-design/references/style-guide.md");
  if (!fs.existsSync(guide)) return;
  const library = path.join(home, ".diagram-design/profiles");
  const today = new Date().toISOString().slice(0, 10);
  const header = (file, name, slug, url, notes) => {
    let created = today;
    try {
      created = fs.readFileSync(file, "utf8").match(/^created: (\d{4}-\d{2}-\d{2})$/m)?.[1] ?? today;
    } catch {}
    return `<!-- diagram-design-profile\nname: ${name}\nslug: ${slug}\nsource-url: ${url}\ncreated: ${created}\nupdated: ${today}\nnotes: ${notes}\n-->\n`;
  };
  const web = "Font source: `web`";
  const system = "Font source: `system`";
  const shipped = fs.readFileSync(guide, "utf8");
  fs.mkdirSync(library, { recursive: true });
  const fallback = path.join(library, "default.md");
  if (shipped.includes(web) && !fs.existsSync(fallback)) {
    fs.writeFileSync(fallback, header(fallback, "Default", "default", "none", "Pristine shipped style guide") + shipped);
  }
  if (!shipped.includes(web) && !shipped.includes(system)) {
    console.log("\ndiagram-design: no Font source line in its style guide; skin left as shipped.");
    return;
  }
  const ours = shipped.replace(web, system);
  const profile = path.join(library, "viberesearch.md");
  fs.writeFileSync(
    profile,
    header(profile, "viberesearch", "viberesearch", "https://github.com/zhuconv/viberesearch", "Shipped skin with system fonts, so diagrams make no network request") + ours
  );
  fs.writeFileSync(guide, ours);
  console.log(`\ndiagram-design: profile viberesearch (system fonts) saved in ${library} and loaded.`);
}

console.log("Installing the viberesearch skill setup...");

for (const cmd of ["git", "node", "npm"]) {
  if (!has(cmd)) {
    console.error(`Missing ${cmd}.`);
    process.exit(1);
  }
}

const agy = has("agy") || fs.existsSync(path.join(home, ".gemini/antigravity-cli"));
const agents = [
  ...(has("claude") ? ["claude-code"] : []),
  ...(has("codex") ? ["codex"] : []),
  ...(agy ? ["antigravity-cli"] : [])
];
if (agents.length === 0) {
  console.log("\nNone of claude, codex and agy is on PATH; nothing to install. Re-run after installing one.");
  process.exit(0);
}

if (agents.includes("claude-code")) removeSetPlugins();

for (const source of SOURCES) {
  const to = source.agents ? source.agents.filter((a) => agents.includes(a)) : agents;
  if (to.length === 0 || (source.when && !source.when())) {
    console.log(`\nSkipping ${source.from} (${source.what}).`);
    continue;
  }
  console.log(`\n${source.from}: ${source.what}`);
  const skills = source.skills === "*" ? ["*"] : source.skills;
  run("npx", ["-y", "skills", "add", source.from, "-g", "-a", ...to, "--skill", ...skills, "-y"], { allowFail: true });
}

diagramDesignSkin();

const retired = RETIRED.filter((name) => fs.existsSync(path.join(home, ".agents/skills", name)));
if (retired.length > 0) run("npx", ["-y", "skills", "remove", ...retired, "-g", "-y"], { allowFail: true });

if (has("gh")) {
  run("gh", ["auth", "status"], { allowFail: true });
}

if (has("op")) {
  run("op", ["whoami"], { allowFail: true });
}

console.log(`
Done. Start a new Claude Code, Codex or agy session, then check with /skills.
`);

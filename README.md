# viberesearch

A personal, opinionated skill setup for vibe-coding and vibe-research with Claude Code, Codex and the Antigravity CLI (`agy`).

This repo is three things at once:

1. A **skills repo** in the [skills.sh](https://www.skills.sh) catalog layout (`skills/<set>/<name>/SKILL.md`), holding the skills we write and maintain ourselves. `npx skills add zhuconv/viberesearch` installs them into Claude Code, Codex, Cursor and any other agent the [`skills` CLI](https://github.com/vercel-labs/skills) supports.
2. An **`npx` bootstrap** (`bin/viberesearch.mjs`) that installs the whole setup on a machine: these skills plus the ones we use from elsewhere, each straight from its source.
3. A **Claude Code plugin marketplace** (`.claude-plugin/marketplace.json`) with one plugin per set. The same file groups the skills CLI's install picker into sets.

> **What's shipped today** lives in [`CONTENT.md`](./CONTENT.md), the live inventory of this repo's skills, sub-agents, MCP servers and hooks.
> **How to add new artifacts** (decision framework, schemas, examples) lives in [`INSTRUCTION.md`](./INSTRUCTION.md).

---

## Quick install

On any machine with `git`, `node` and `npm`:

```bash
npx --yes github:zhuconv/viberesearch     # the whole setup: every source below
npx skills add zhuconv/viberesearch -g    # only this repo's sets
```

Re-run either command any time to refresh. Then start a new Claude Code, Codex or agy session and check with `/skills`.

npm 12 and later refuse packages from git by default (`EALLOWGIT`). There, run the bootstrap from a clone:

```bash
git clone --depth 1 https://github.com/zhuconv/viberesearch && node viberesearch/bin/viberesearch.mjs
```

Where each account may run only a few threads (TACC's login nodes allow 100), the skills CLI's git clones can fail with `unable to create thread`. Copy the setup there from a machine that has it: the folders in `~/.agents/skills`, their links in `~/.claude/skills`, `~/.agents/.skill-lock.json`, and diagram-design's profiles in `~/.diagram-design/profiles`.

---

## This repo's sets

Skills here are ours to maintain, not live aliases of someone else's repo. Where a skill started from someone else's work, its row in [`CONTENT.md`](./CONTENT.md) names the source and the exact commit it was taken from, so a later update check has something concrete to diff against.

| Set | Skills | For |
| --- | --- | --- |
| `writing` | `academic-humanizer`, `anti-defensive-writing`, `readme-generator`, `release-notes` | Text for people to read: papers and proposals, READMEs, release notes |
| `visual` | `slidev-deck`, `svg-to-png-render` | Slidev decks and exact-size SVG to PNG rendering |
| `code` | `reclaim-code-entropy`, `done` | Codebase simplification passes and branch/PR wrap-up |

Each set is one directory under `skills/` and one plugin entry in `.claude-plugin/marketplace.json`, which claims its skills through an explicit `skills` path array. In the `npx skills add` interactive picker the sets show as toggleable groups; a skill no entry claims would show under "Other".

---

## What the bootstrap installs

Skills we didn't write aren't vendored or aliased here. The bootstrap installs each from its source, so it stays exactly what its author ships.

| Source | Skills | Note |
| --- | --- | --- |
| [`zhuconv/viberesearch`](https://github.com/zhuconv/viberesearch) | the three sets above | |
| [`mattpocock/skills`](https://github.com/mattpocock/skills) | his `engineering/` (20) and `productivity/` (7) folders | His curated list, the same 27 his own Claude plugin ships; not his `in-progress/` or `misc/` folders |
| [`cathrynlavery/diagram-design`](https://github.com/cathrynlavery/diagram-design) | `diagram-design` | With a system-fonts skin (below) |
| [`vercel-labs/skills`](https://github.com/vercel-labs/skills) | `find-skills` | |
| [`openai/skills`](https://github.com/openai/skills) | `playwright`, `playwright-interactive`, `screenshot` | Codex only |
| [`microsoft/DebugMCP`](https://github.com/microsoft/DebugMCP) | `debug-live` | Only where VS Code's DebugMCP extension is installed, or with `--debug-live` |

What it does, in order:

1. Checks that `git`, `node` and `npm` exist.
2. Takes the agents to install for: Claude Code if `claude` is on `PATH`, Codex if `codex` is, and the Antigravity CLI if `agy` is (or `~/.gemini/antigravity-cli` exists). With none, it stops.
3. Uninstalls this repo's set plugins from Claude Code, under their current or older names: they would load the same skills a second time.
4. Installs each source with `npx skills add <source> -g -a <agents> --skill <names> -y`. One copy of each skill lands in `~/.agents/skills/`, which Codex reads; Claude Code gets a link in `~/.claude/skills/`, and the Antigravity CLI one in `~/.gemini/config/skills/`.
5. Gives `diagram-design` its skin: `Font source` set to `system`, so a diagram makes no request to Google Fonts. The skin is saved as the diagram-design profile `viberesearch` in `~/.diagram-design/profiles/`, beside a `default` copy of the shipped guide, and loaded into the installed style guide.
6. Removes skills an earlier run installed that their source no longer ships (`resolving-merge-conflicts`, `writing-great-skills`).
7. Runs `gh auth status` and `op whoami` where those CLIs exist, so you know token-using MCP servers will resolve.

`npx skills update` refreshes skills from their sources too, but it overwrites diagram-design's skin: re-run the bootstrap after it.

---

## Claude Code plugins (the other route)

The sets are also Claude Code plugins. Pick one route per machine: with both, Claude Code loads every skill twice. The bootstrap uses the skills CLI and removes these plugins.

```bash
claude plugin marketplace add zhuconv/viberesearch
claude plugin marketplace update viberesearch
claude plugin install writing@viberesearch --scope user
claude plugin install visual@viberesearch --scope user
claude plugin install code@viberesearch --scope user
```

Then verify inside a Claude Code session with `/reload-plugins`, `/skills`, `/mcp` and `/doctor`. The plugin route adds value over the skills CLI only for artifact types the skills standard doesn't cover (sub-agents, hooks, MCP servers), which are empty today. Codex has no plugin here: it gets skills through the skills CLI like every other non-Claude agent.

---

## Repository layout

```
viberesearch/
├── package.json                      # Declares the `viberesearch` npx bin
├── bin/
│   └── viberesearch.mjs              # Bootstrap: every source, through the skills CLI
├── .claude-plugin/
│   └── marketplace.json              # Claude marketplace; defines each set-plugin inline
│                                     #   (strict: false + a skills array)
├── .mcp.json                         # MCP server registrations (Claude plugin route)
├── skills/                           # Skills (shared) — skills.sh catalog layout
│   ├── writing/                      #   set: academic prose, READMEs, release notes
│   ├── visual/                       #   set: Slidev decks, SVG→PNG
│   └── code/                         #   set: simplification passes, branch/PR wrap-up
├── agents/                           # Sub-agents (Claude Code only) — see CONTENT.md
├── hooks/
│   └── hooks.json                    # Lifecycle hooks (Claude Code only); empty by default
├── scripts/
│   └── doctor.sh                     # Pre-push validator
├── README.md                         # This file — structure + authoring grammar
├── CONTENT.md                        # Live inventory of what this repo ships
├── INSTRUCTION.md                    # Authoring guide: when to add what
└── .gitignore                        # Ignores node_modules, .env, .DS_Store, *.log
```

The repo root is the plugin root, and one file does double duty: Claude Code plugins can't auto-discover skills nested two levels deep (`skills/<set>/<name>/`), so each Claude set-plugin lists its skill directories explicitly in `marketplace.json` (a `strict: false` entry with a `skills` array — no separate `plugin.json` needed), and the `skills` CLI reads those same skill claims to group its install picker into sets.

### Mental model: three layers

When something looks broken, ask which of these three layers it lives in.

1. **Marketplace manifest** — `.claude-plugin/marketplace.json`. A catalog of the plugins this repo exposes (one per set). Also read by the `skills` CLI for set grouping.

2. **Plugin manifest** — the plugin definitions live inline in `marketplace.json`: each set entry carries `strict: false` plus an explicit `skills` path array, because Claude does not auto-discover skills nested under set directories. There is no separate `plugin.json`.

3. **Artifacts** — the actual content the model uses at runtime: `skills/<set>/<name>/SKILL.md`, `agents/<name>.md`, `hooks/hooks.json`, and the entries in `.mcp.json`. This is what you'll touch most often. Their current contents are catalogued in [`CONTENT.md`](./CONTENT.md).

So when you "add a skill," you're editing layer 3 (and its CONTENT.md row). When you "add a plugin," you're editing all three layers. When you "publish to a new marketplace," you'd edit layer 1.

Quick glossary, since these terms collide:

- **Skill** — a Markdown file the CLI auto-loads when its `description` matches user intent. Triggered conversationally, not by a slash command.
- **Sub-agent** — a separate Claude conversation the main one can delegate work to. Has its own model, effort, and turn budget.
- **MCP** (Model Context Protocol) — a standard for plugging external tools and data sources into the CLI. An MCP server is a process the CLI spawns and talks to over stdio (or a remote endpoint).
- **Hook** — a shell command the CLI runs at a defined lifecycle event (before a tool call, after a prompt, on stop, etc.).
- **Marketplace** — a catalog of plugins. A repo can be its own marketplace.

---

## Extending the plugin

For the full authoring guide — when to add a skill vs. a sub-agent vs. a hook vs. an MCP server vs. a new plugin, with schemas, examples, and verification steps for each — see [`INSTRUCTION.md`](./INSTRUCTION.md).

The short version, by intent:

| You want to…                                       | Add a…       | Lives at                                                            |
| -------------------------------------------------- | ------------ | ------------------------------------------------------------------- |
| Give the agent a reusable workflow                 | Skill        | `skills/<set>/<name>/SKILL.md` + claim it in the set's `marketplace.json` entry |
| Use a skill someone else maintains                 | Source       | a `SOURCES` entry in `bin/viberesearch.mjs` + its row above          |
| Dispatch a specialist with its own context         | Sub-agent    | `agents/<name>.md`                                     |
| Enforce a deterministic lifecycle rule             | Hook         | `hooks/hooks.json`                                     |
| Provide a deterministic CLI / utility              | Script       | `scripts/<name>.sh` or `bin/<name>.mjs`                |
| Connect to an external system / API                | MCP server   | `.mcp.json`                                            |
| Carve a different audience or risk profile         | New plugin   | `plugins/<new-plugin>/` + register in both `marketplace.json` files |

After any change: update [`CONTENT.md`](./CONTENT.md) to reflect the new artifact, run `bash scripts/doctor.sh`, push, then re-run the bootstrap and start a new session.

---

## Authoring tips

- **Be specific in skill descriptions.** "Reviews code" loses to "Reviews the recent git diff for correctness, hidden assumptions, and reproducibility issues." The model routes on these strings.
- **Read current code, don't bake constants.** A skill that says "the loss is MSE" goes stale; one that says "open `train.py` and report the loss function" stays correct.
- **Never commit secrets.** Tokens go in `.env` (gitignored) or 1Password; `.mcp.json` only ever holds `${VAR}` placeholders. CONTENT.md lists which env vars each MCP server needs.
- **Run `bash scripts/doctor.sh` before pushing.** It catches most of the structural mistakes that would only surface inside the CLI.
- **One skill, one job.** If a skill description starts to grow conjunctions ("and also..."), split it. The router picks one skill at a time.

---

## Validation

Before pushing or filing a bug:

```bash
bash scripts/doctor.sh
```

It checks that:

- `package.json` exists and parses as JSON.
- `.claude-plugin/marketplace.json`, `.mcp.json`, and `hooks/hooks.json` exist and parse.
- Every `skills/<set>/<name>/SKILL.md` on disk is claimed by exactly one set entry in `.claude-plugin/marketplace.json`, every claimed path exists, and at least one skill is present.

It does not validate frontmatter inside `SKILL.md` or `agents/*.md` — those errors only show up when the CLI tries to load them. So after a structural pass and a push, also re-run `npx --yes github:zhuconv/viberesearch` and check `/skills` in a new session.

---

## Troubleshooting

**Skill appears twice in `/skills`.** Both routes are active on this machine: a set plugin and the skills CLI's link in `~/.claude/skills/`. Re-run the bootstrap, which uninstalls the plugins, or uninstall them yourself (`claude plugin uninstall writing@viberesearch`, and so on).

**Skill not appearing in `/skills`.** Check the YAML frontmatter — it must start with `---` on the first line, end with `---`, and contain at least `name:` and `description:`. The directory name and `name:` should match. Then start a new session.

**MCP server fails to start (red status in `/mcp`).** Copy the `command` and `args` from `.mcp.json` and run them in a normal terminal. The real error (missing package, bad token, network) will print there. Most often: the CLI was launched from a shell that didn't have the required env var. CONTENT.md lists which servers need which vars.

**`marketplace not found` when running `claude plugin install`.** You haven't run `claude plugin marketplace add zhuconv/viberesearch` yet, or the marketplace was added under a different name. List with `claude plugin marketplace list` and re-add if missing.

**Hook not firing.** The `matcher` is the most common culprit. `Bash` matches the Bash tool literally; partial strings and unanchored patterns may not. Reduce to a hook with `"matcher": "Bash"` and an obvious side effect (e.g., `command: 'echo fired >> /tmp/hook.log'`) to confirm the event itself is reaching you, then narrow the matcher.

**Sub-agent not delegated to.** The parent decides based on the `description`. If it never picks your agent, the description is too generic or overlaps with another agent. Tighten it, then `/reload-plugins`.

**Codex doesn't see the skills.** Confirm they landed in `~/.agents/skills/`, then start a new Codex session. Don't add `--all` to a manual `npx skills add`: it overrides `-a` and links the skills into every agent the CLI detects.

**Plugin install fails with a manifest validation error.** Run `claude plugin validate .` for the real message. The Claude set entries in `marketplace.json` rely on `strict: false` plus explicit `skills` arrays; a typo in a claimed path, or a claimed directory missing its `SKILL.md`, fails the install. `bash scripts/doctor.sh` catches path/claim mismatches before pushing.

---

## License

MIT.

# CONTENT — what this repo ships

Live inventory of every artifact this repo contributes to Claude Code and Codex — and of every skill `npx skills add zhuconv/viberesearch` installs. Skills here are ours to maintain, not live aliases of someone else's repo (that pattern — a marketplace entry that just points at upstream — is what the README's "Useful content from elsewhere" is for). Where a skill started from someone else's work, its row below names the source and the exact commit it was taken from, so a later update check has something concrete to diff against. Skills are grouped into sets by directory; each set is a Claude plugin, and every other agent (Codex included) gets them through the `npx skills add` route. README.md describes the structure and authoring grammar; this file describes the artifacts.

**Update this file every time you add or remove an artifact** — the README intentionally avoids naming specifics so that drift only ever happens here.

---

## Skills (auto-invoked)

Skills load when their `description` matches user intent. There is no `/<name>` slash command unless one is explicitly added.

### Set: `coding` — code-adjacent documentation (`coding@viberesearch`)

| Name               | Trigger description                                                                                                                                                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`readme-generator`](skills/coding/readme-generator/SKILL.md) | Use when creating or rewriting README.md for projects. Triggers on "write README", "create README", "update README". Creates human-focused documentation with proper structure. Takes content from [serejaris/personal-corp-skills](https://github.com/serejaris/personal-corp-skills/tree/b517d36f4e047fcc38f3430df6e0bfe86ed44555/skills/readme-generator) at that pinned commit — diff against it to pick up upstream changes. Step 1 calls `mcp__exa__web_search_exa`; without an Exa MCP server configured, that step has nothing to call. |

For the broader coding toolkit (grilling, spec/ticket flows, TDD, code review, domain modelling) install [Matt Pocock's skills](https://github.com/mattpocock/skills) directly — see the README's "Useful content from elsewhere". They are deliberately not vendored or aliased here.

### Set: `writing` — academic prose and proposals (`writing@viberesearch`)

| Name               | Trigger description                                                                                                                                                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`academic-humanizer`](skills/writing/academic-humanizer/SKILL.md) | Improve the clarity and voice of AI-assisted academic writing (papers, theses, rebuttals) and funding proposals (NSF, NIH): strip AI tells without casualizing, match every claim to its evidence (or, for proposals, to feasibility), match the author's voice; never changes a number, result, or citation. Taken from [AIScientists-Dev/academic-humanizer](https://github.com/AIScientists-Dev/academic-humanizer/tree/94b88b23703bed7df507acae7d6d5876209a0cdf) at that pinned commit (MIT, © AIScientists-Dev; itself built on blader/humanizer). `SKILL.md` only; upstream's `examples/` are not copied. Diff against upstream to pick up changes. |
| [`anti-defensive-writing`](skills/writing/anti-defensive-writing/SKILL.md) | Reduce defensive writing in drafts and revisions — unnecessary caveats, disclaimers, hedges, apology-like framing, "not X but Y" structures — while preserving limits needed for accuracy, ethics, safety, or method. Use when text should read clearer, more direct, or less caveated. Taken from [Kiterlin/anti-defensive-writing](https://github.com/Kiterlin/anti-defensive-writing/tree/b12d7d768d9c52ef90102c5e70f761be38ed5782/skill/anti-defensive-writing) at that pinned commit (MIT, © Kiterlin), including its Codex `agents/openai.yaml`. Diff against upstream to pick up changes. |

### Set: `workflow` — engineering chores (`workflow@viberesearch`)

| Name               | Trigger description                                                                                                                                                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`done`](skills/workflow/done/SKILL.md) | Use when finished with a branch or PR and ready to wrap up — clears legacy worktrees and branches (remote and local) whose PR has landed, and switches back to the default branch. Triggers on "I'm done with this branch/PR", "clean up this worktree", "wrap up and go back to main", "close out this PR". |
| [`reclaim-code-entropy`](skills/workflow/reclaim-code-entropy/SKILL.md) | Find, rank, and safely remove accidental codebase complexity by proving consumers, dynamic entrypoints, compatibility obligations, duplicate representations, and lifecycle ownership. Adapted from [Yevanchen/reclaim-code-entropy](https://github.com/Yevanchen/reclaim-code-entropy/tree/491cbff12cdc6988dfb18dec15b2c3bc4db512f1/skills/reclaim-code-entropy) at that pinned commit; this repository owns the copy, and future upstream updates should be reviewed as diffs rather than followed automatically. |
| [`slidev-deck`](skills/workflow/slidev-deck/SKILL.md) | Author or refactor a Slidev deck (a `slides.md`, especially under jiajun's `slides-hub` repo) following the concise "one-claim-per-slide" house style; covers layout grammar, page-size budgets, the build/verify loop, `diagram-design` (`slide-16x9`) illustration embeds, and recurring overflow / separator pitfalls. |
| [`svg-to-png-render`](skills/workflow/svg-to-png-render/SKILL.md) | Render arbitrary standalone SVG files to exact-dimension PNG screenshots using a real Chromium browser (for GitHub README display, documentation, or visual verification). For authoring or redrawing diagrams themselves, `bin/viberesearch.mjs` installs [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) alongside this repo — see the README's "Useful content from elsewhere". |

The set a local skill belongs to is declared in `.claude-plugin/marketplace.json` (the `skills` array of the set's plugin entry) — the directory placement under `skills/<set>/` mirrors it for humans, and `scripts/doctor.sh` enforces that the two stay in sync.

---

## Sub-agents (Claude Code only)

None shipped by default. Add to `agents/<name>.md` when a sub-task warrants its own context, persona, or tool budget — see [`INSTRUCTION.md`](./INSTRUCTION.md) §2.

---

## MCP servers (Claude Code plugin route)

None registered by default. Add to `.mcp.json` when the agent needs a new tool or data source — see [`INSTRUCTION.md`](./INSTRUCTION.md) §5. Spawned MCP servers receive the live shell environment at startup; required env vars must be exported before launching the CLI.

---

## Hooks (Claude Code only)

`hooks/hooks.json` is `{ "hooks": {} }`. Add `PreToolUse` / `PostToolUse` / `Stop` etc. entries when a deterministic lifecycle rule is needed — see [`INSTRUCTION.md`](./INSTRUCTION.md) §3.

---

## Scripts

| Path                | Role                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------ |
| `scripts/doctor.sh` | Pre-push validator. Confirms manifests parse and expected files exist. Run before pushing. |
| `skills/workflow/svg-to-png-render/scripts/render_svg_png.py` | Skill-bundled helper that renders SVG diagrams to exact-dimension PNGs through Playwright/Chromium. |

---

## Verification

### Inside Claude Code

```
/reload-plugins
/skills           # should list every skill above (prefixed `coding:` / `writing:` / `workflow:` when ambiguous)
/mcp              # should be empty until MCP servers are added to .mcp.json
/doctor           # plugin health summary
```

### Inside Codex

After running the bootstrap (or installing manually with `npx skills add zhuconv/viberesearch -g -a codex -y --skill '*'`), start a new Codex session and run:

```
/skills           # same skill list (only skills ship to Codex)
```

### From the shell

```bash
bash scripts/doctor.sh
```

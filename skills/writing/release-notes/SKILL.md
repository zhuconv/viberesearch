---
name: release-notes
description: "Use when writing or rewriting release notes: a GitHub Release body or a CHANGELOG entry."
---

# Release notes

Release notes tell users what changed for them and what to do about it. Write for someone who uses the product and has never seen its code, issues or team chat.

## Steps

1. **Gather.** List every commit since the previous release: `git log --oneline <previous tag>..<release commit>`. Where a message leaves the effect unclear, read the commit's PR, issue or brief. Done when every commit is marked *user-visible* or *internal*.
2. **Filter.** Keep the user-visible changes: what a user can see, feel or must act on. Internal changes (tests, refactors, CI, comments, log lines, contributor docs) stay in the commit log. Merge commits that make one effect into one change. Done when each change left is one effect a user would notice.
3. **Sort** each change into one section of the template. Done when every change sits in exactly one section.
4. **Write** one entry per change, by the entry rules. Done when every entry meets every rule.
5. **Edit** every sentence by the sentence rules. Done when every rule has been applied to every entry.
6. **Cold read** the notes, by the reader test. Done when a reader finds no P0, or after round two and your recorded decision.

## Template

```markdown
## What's new in <version>

### Action needed
- **<what you must do>** <who it's for, if not everyone>: <what goes wrong otherwise>.

### New
- **<feature>**: <what you can do now, in one sentence>.

### Improved
- **<area>**: <what got better>.

### Fixed
- <the symptom users saw>: <what happens now>.

### Install
<the project's install commands and checksum line>
<how to upgrade: numbered steps, in the order users do them>
```

- Leave out a section with no entries. Keep the order: Action needed comes first because users must act on it.
- Action needed holds only what a user must do, such as dropping a removed option or a step a fix leaves to them. A change that asks nothing of users goes under Improved or Fixed.
- A fixed vulnerability goes under Fixed: say what it exposed. When users must act on it, the action also gets an entry under Action needed.
- Keep the project's standing lines word for word, such as its tagline, install commands and checksum line, with this release's version and hash.
- The upgrade lines are numbered steps in the order users do them, each saying when it happens where that matters: before quitting, or after reopening. They name the command to run, what carries over, and how users can check the version they have. Check each against the installer's code.
- An Action needed entry with steps points to its step in the upgrade lines. For older versions, one line links to their notes.

## Entry rules

- **One change, one line**: at most 25 words per entry.
- **The user's words**: name what users see on screen or type, such as a button's label or a command. Notes are public: internal names, hosts and people stay out.
- **The effect**: say what users can do now, or what stopped going wrong. The mechanism belongs in the docs. When the change extends a feature users already have, say what's new about it.
- **The symptom** opens a Fixed entry: what users saw go wrong, in their words.
- **Edge cases, limits and history** belong in the docs. Link to the section when users need it.
- **One screen**: the What's new part fits in about 20 lines. Merge related entries when it runs over.

## Sentence rules

Six of Strunk's rules from *The Elements of Style*:

- **Active voice**: "the installer keeps your settings", not "your settings are kept".
- **Positive form**: "the box looked disabled", not "the box didn't look like one you could tick".
- **Concrete language**: "stops within a second", not "stops much sooner".
- **Omit needless words**: cut each word the meaning survives without.
- **Parallel form**: every entry in a section has the same shape.
- **Related words together**: keep the subject next to its verb. One old note put 23 words between "the box" and its verb "was".

## Reader test

A **cold reader** has seen nothing but the notes.

1. Start a fresh subagent, or a new session, and give it only the draft: no repo, no commits, no conversation. Tell it to read as a user who knows the product's screens but has never seen its code, issues or team chat, and to answer from the notes alone.
2. Ask it, for each entry: "In one sentence: what changed for you, and what will you do differently?" Then have it walk the install and upgrade lines as if doing them, and quote each place where it would get stuck, do steps in the wrong order, or break something.
3. An entry passes when its answer is right and specific, and no flag shows the reader misread it. These don't fail it: a question the docs answer, a word kept on purpose for the notes' readers (record why), and a remark on style that leaves the meaning as the entry means it.
4. Grade every finding yourself, against what the product and its installer really do. The reader's own label is a hint, not a grade:
   - **P0**: a user who follows the notes on the usual path breaks something, loses data, is left with something that stops working, or can't go on. So is an entry whose answer is wrong, or a flag that shows a misreading: the reader took a word in a sense the entry doesn't mean, or found two entries that really disagree.
   - **P1**: it goes wrong only on a rarer path, such as a failed step, going back to the previous version or an unusual setup, or an entry's answer comes out vague.
   - **P2**: anything step 3 says doesn't fail an entry, or a question the reader is merely curious about.
5. Fix each P0 by rewording or cutting the lines it names; add a step only when no rewording can do it. Fix a P1 only when one short sentence does it, and leave the rest to the docs. P2 stays as it is.
6. Round two runs only after a P0 fix: a new cold reader, one that hasn't read a draft, reads the whole draft and reports P0 only.

Done when a reader finds no P0, or after round two. Then decide what is left yourself and record why, with what the readers flagged: keep an entry, or rewrite it once more without a new reader. A P0 still in the install or upgrade lines after round two means the release is hard to follow, not just its notes: simplify what users must do (an upgrade script, fewer steps), or ask the user.

A pass proves meaning, not brevity: a cold reader parses long entries that people skip, so the entry rules still bind.

<!--
HOW THIS SKILL WAS MADE (for maintainers; not part of the instructions)

Made on 2026-11-27 for zenius, whose release notes readers found hard to
follow: each entry packed every edge case into one long sentence, and a "For
contributors" part described test internals. The skill joins four sources:
the structure of changelog-generator, six of Strunk's sentence rules, the
reader test of doc-coauthoring, and the fixed-template approach of pr.

1. Structure: changelog-generator, from ComposioHQ/awesome-claude-skills
   https://github.com/ComposioHQ/awesome-claude-skills/blob/master/changelog-generator/SKILL.md
   Taken: start from the commits between two releases (Step 1); leave out
   internal commits such as tests and refactors (Step 2); sort changes into
   categories (Step 3 and the template); translate developer language into
   what users see (entry rule "The user's words"); the entry shape
   "**Name**: what you can do now" (template).
   Changed: its five categories (features, improvements, fixes, breaking
   changes, security) became four. Breaking became Action needed and moved to
   the top, since it is the one section users must act on, and a fixed
   vulnerability is filed under Fixed, with any action it asks under Action
   needed. Its emoji headings were dropped.
   Missing from it, so added here: a length limit, sentence rules and a
   reader test.

2. Sentence rules: writing-clearly-and-concisely, from obra/the-elements-of-style
   https://github.com/obra/the-elements-of-style/blob/main/skills/writing-clearly-and-concisely/SKILL.md
   It condenses William Strunk Jr.'s The Elements of Style (1918, public
   domain).
   Taken: rules 10 (active voice), 11 (positive form), 12 (definite,
   specific, concrete language), 13 (omit needless words), 15 (parallel form)
   and 16 (keep related words together), each restated with a release-note
   example.
   Left out: the grammar rules (1-7), rule 18 and its 12,000-token reference
   file. Long release notes fail on length and vagueness, which these six
   rules cover.

3. Reader test: doc-coauthoring, Stage 3 "Reader Testing", from anthropics/skills
   https://github.com/anthropics/skills/blob/main/skills/doc-coauthoring/SKILL.md
   Taken: give the draft to a fresh Claude with no context, ask it questions,
   ask what is ambiguous and what the doc assumes readers already know, then
   fix and test again (Reader test, steps 1, 2 and 6). Its questions on what
   is ambiguous and what the doc assumes were dropped on 2026-12-14 (see the
   last paragraph).
   Changed: its 5-10 predicted questions became one question per entry ("what
   changed for you, and what will you do differently?"), since each entry
   must stand on its own. Each retest uses a new reader, since one that has
   read a draft is no longer cold.
   Left out: Stages 1 and 2 (gathering context from the user, then writing
   section by section with them). Here the commits and their PRs are the
   context.

4. Approach: pr, from mattpocock/skills
   https://github.com/mattpocock/skills/blob/main/skills/engineering/pr/SKILL.md
   Taken: the approach, not the content: one fixed template, no preamble,
   brief prose, and proof before publishing. The reader test plays the part
   of pr's Before/After evidence.

Considered, not used: humanizer (https://github.com/blader/humanizer). Its
checks for AI-sounding prose overlap the sentence rules, and it flags bold
labels, which this template keeps on purpose so users can scan the list.

Chosen here, from no source: at most 25 words per entry; the What's new part
on one screen; edge cases and history moved to the docs; the install
section's standing lines kept word for word.

Tested on 2026-11-27 by rewriting zenius 0.1.9 and 0.1.10, whose 1198 and
490 words became about 500 and 190. Cold readers flagged vague nouns
("protections"), an extended feature that read as a new one, and an
upgrade line that named neither the command nor what carries over. The
rules on extended features and on upgrade lines come from those flags. A
second reader's question showed that the first rewrite's upgrade line was
wrong for sandboxed installs, whose Node must come first on PATH again;
hence "check each against the installer's code". A cold reader of the old
0.1.9 notes understood them too, which is why the reader test says a pass
proves meaning, not brevity. Later the team found that users with an old
secret step should clear Zen's cache once. A third reader nearly skimmed
past that step under a "Breaking" heading, since nothing broke, and couldn't
tell whether to clear before quitting or after reopening. Hence the name
Action needed, and numbered upgrade steps that say when.

Changed on 2026-12-07, the reader test's pass and its limit. Under "an
entry fails when the reader flags it", zenius 0.2.8's one entry took 11
readers and 0.2.9's two took 4 each, though every reader's one-sentence
answer was right: the step asks each reader to flag anything unclear, a
new reader always finds something, and the flags didn't converge (each
reader flagged a different word, and a fix for one, inside 25 words,
often made the next). So an entry now passes on meaning: a right,
specific answer with no misreading, the docs answering what's left; and
after three readers the writer decides and records why.

Changed on 2026-12-14, the findings' grades and a limit for the whole read.
Deskmate 0.1.3's notes took five cold readers, each reporting a "blocking"
problem in the upgrade steps, which the limit per entry didn't cover, and the
user asked why so many. Three of those problems came from the previous
round's own fixes, each of which had added a step or a check, and step 2's
open questions ("what is unclear?") always drew an answer. So the reader now
walks the install and upgrade lines instead, the writer grades each finding
P0, P1 or P2 against what the product really does, fixes a P0 by rewording,
and stops after round two: the three readers per entry became two rounds for
the whole read. A P0 left then is a design problem: that upgrade asked users
to rebuild a driver, swap three agents' MCP entries and remove the old
driver, which wanted a script, not more readers.
-->

# PR quality

Open **PR quality** in the sidebar. Paste a pull request link and press **Score it**: in a few seconds the pull request gets a card from what GitHub and Golemworks already know. Nothing is set up in the repo, no Claude usage is spent unless the AI judge and its three lines run, and nothing is posted to GitHub. `gw pr score <link>` does the same from a terminal. A golem's own pull request is scored and judged on its own: when it reports a step with it (`gw step self <n> --pr <link>`) or its open-PR step's map check passes, and again when it merges. Each scored pull request also shows its summary on its PR Walkthroughs card: one plain line for each problem and look (what the measure found), a line when it needs a person's review before it merges and why, and **Open its PR quality card** for the whole card. Other people's pull requests are scored only when you paste them.

The scored pull requests are a table, 50 to a page: click a column's name to sort all of them by it. Click a pull request to open its card on its own page, and **PR quality** at the top left, or the back arrow, to return.

## The card

Each line is one measure: its size (production code only: tests, docs, generated and lock files are left out) against its reviewer's limit and the repo's usual pull requests, whether tests changed with the code, whether CI went green without struggle, added lines that switch a check off or skip a test, review rounds, whether it was reverted or needed follow-up fixes in the 30 days after merging, and whether the golem that made it followed every step of its flow. A golem's pull request also gets **Tests failed before the code** (each test file it adds to failed in a `gw slot run` that named it before it first passed, for example "test/export.test.js failed at 10:02 UTC, passed at 10:15 UTC") and **Factory reviewer findings** (what the golem's own reviewer found by severity, and how many were fixed before merge; an unfixed blocking finding is a problem). Golemworks keeps both records as the golem works, so pull requests from golems that ran before them show not measured. Each says **fine**, **look**, **problem**, or **not measured** with the reason, such as "it is not merged yet" or "the repo runs no CI on pull requests".

### Risk

Above the measures, the **Risk** line says how far the change reaches and whether it touches something sensitive. It is worked out from the repo's map at the pull request's base, with no AI: the files that import the changed code (two imports back) and the parts they belong to, the data flows between parts it touches, and whether it changes sign-in, money, migrations, infra or a contract (an API schema or route table). Open it to see those lists.

- **Low:** nothing outside the changed parts depends on it.
- **Medium:** files in 1 to 3 other parts depend on it, a connection between parts is added or removed, or it adds to a contract.
- **High:** files in 4 or more other parts (or a quarter of the repo's parts, or 50 or more files) depend on it, it changes non-test code in a sensitive area, or it removes or renames part of a contract.

A high-risk pull request gets a closer look: the AI judge runs five times instead of three and is shown the sensitive files and what depends on the change, and the card says **Needs a person's review**, whoever usually reviews. For a golem's pull request, the Overlord hears it before merging. Risk is context, not part of the score: a risky pull request can still be well made.

The sensitive folders are found by name and asked about once, with the repo's other questions on Waiting on you: keep them, add folders, drop some, or say none are sensitive.

### When a person should look

Besides high risk, a few things flag a pull request for a person's review, said under the Risk line and, for a golem's pull request, to the Overlord:

- **Size is a problem:** a person should decide if this size is justified.
- **A check is switched off without a reason.** A switch-off that says why (ESLint's `-- why`, biome's `: why`, a comment after `# noqa`, a skip's `reason=`), or one the description names, is a look instead.
- **It changes the config of a linter, type-check, tests, coverage or CI**, such as `biome.json`, `tsconfig.json` or a workflow file.

The flag comes before the merge. A golem's ready pull request is scored first without the AI judge, in seconds, and the Overlord hears the flag then; the judge follows. `gw pr check <PR link>` exits 1 while a flagged pull request has no acknowledgment, and a `gh pr merge` into Golemworks is held until it has one. Once someone has reviewed it, `gw pr check <PR link> --ack "<who reviewed it and what they decided>"` records that for the pull request's current commit. A new commit needs a new acknowledgment.

### Every grade but Risk at 4 or higher (Golemworks' own repos)

A pull request into Golemworks or its hub merges only when each of the AI judge's grades but Risk is 4 or 5. Risk is graded and shown, and holds nothing: a change's risk is part of it, so the pull request merges once that risk is named and limited. When one is lower, the golem that made the pull request gets the low grades, the judge's reasons and the lines, fixes them and pushes; the new commit is judged on its own. Golemworks does the judging itself, once per commit: judging it again never changes a grade it has, and a golem can't judge its own. Files the judge is not shown, such as built files and agent instructions, need a person's review. After three rounds with the same grade still low, or five without a pass, the Overlord decides what to do. Only the Overlord or you can accept a pull request with a low grade, with a reason and the name of who read it: `gw pr check <PR link> --ack "<why>" --reviewer "<who>"`. The golem that wrote it can't. `gw pr rounds` shows each pull request's rounds, what was fixed, the tokens it took and what was accepted.

With **Running the code** on, two more notes come from the changed files: a changed function past 60 lines of code, or past the repo's own limit when ESLint's `max-lines-per-function` or biome's `noExcessiveLinesPerFunction` is on, that is new or grew is a look on **Not harder to work with**, and a new test that repeats an existing one is a look on **Tests come with the code**. **Not harder to work with** also notes added comment blocks longer than one line, without changing its status. When the repo uses a component library, such as MUI, Chakra, Mantine, a shadcn `components/ui` folder or its own `packages/ui`, it also notes raw buttons, inputs, selects, text areas and dialogs added in UI files, where the library has that component. When the repo has design tokens (a tokens or theme file, or a Tailwind config), it notes colors written out by hand. If the repo depends on more than one library and neither is clearly the main one, the Repos page asks once which one new UI should use. Its Profile tab shows both lines.

A pull request that changes the UI or a language file gets one more line, **UI change shown, translated and accessible**, with no AI and without running its code:

- **Shown:** a change to UI or style files should have a screenshot or video in its description. Without one it is a look, unless the description says there is no visual change.
- **Translated:** strings added to one language's file, such as `locales/en.json`, should be added to the others too. Strings the others lack are a look, naming the languages and the strings. If the repo uses a translation service such as Crowdin, the others are filled in later, so the line only notes the new strings.
- **Accessible:** with **Running the code** on, Golemworks' own accessibility linter (jsx-a11y) reads the changed React files before and after, in a container with no network. Only problems the change adds count, such as an image with no alt text or a link with no address: one or two are a look, more a problem. It uses Golemworks' settings, not the repo's, so it reads forks too.

### The green lane

A golem's pull request in Golemworks itself (golemworks or golemworks-hub) can merge on its own, with no review round and no step for the Overlord, when everything says it is safe. It takes the green lane when, at its newest commit:

- its card says **low risk** and nothing flags it for a person's review, and it touches no sign-in or money code;
- the AI judge graded every line 4 or more, and was sure of each;
- no line on its card is a problem, such as an unfixed blocking finding from the golem's own reviewer;
- the newest nightly test run passed, and ran in the last two days;
- `gw pr check` passes (no changelog entry that would break main), the live rehearsal check passes, and the repo's `gw repo merge-go` gate passes when it has one (lint belongs there: the lane runs no code from the PR);
- GitHub calls it mergeable, with no change asked for and every review thread resolved;
- every pull request its **Merge after** line names is merged (see below).

The golem must be waiting at its merged gate, the step after it reported the pull request with `gw step self <n> --pr <link>`. Golemworks waits while the golem is in a turn, while a question or a Waiting on you item names the pull request, or while GitHub is still working out whether it can merge, and looks again every 5 minutes for up to an hour. One that waits for another pull request is looked at for as long as its golem stays at that gate; if golemd restarts meanwhile, it goes to the Overlord instead. When it merges, the golem and the merge steward hear "merged:", the golem carries on, and the Overlord sees a line in its digest. Anything that does not qualify goes the usual way, through review. Every repo besides these two keeps its own rules.

It is off until you or the Overlord turn it on: tick **Merge small, safe PRs without a review round** in Settings > Flows, or run `gw settings --green-lane on`. Clearing the box, or `gw settings --green-lane off`, stops it at once. `gw analytics lane` shows how often green-lane merges needed a fix within 7, 14 and 30 days, against reviewed ones. If more than 5% of them needed a fix within 7 days, turn it off.

### Merge one pull request after another

When a pull request must not merge before another one, put a line of its own in its description:

```
Merge after: https://github.com/you/your-app/pull/12
```

Use the full link. For more than one, put them on the same line or write more lines, up to 10; they can be in any repo your GitHub sign-in can read. The line does not count inside a quote, a code block or a comment, or when it starts with a quotation mark.

Until every one of them is merged, the green lane, a merge rule and a golem's `gh pr merge` all hold the pull request, and `gw pr check` and `gw pr waiting` name the one it waits for. It is also held, with the reason, when:

- a link in the line can't be read, or GitHub does not say what became of that pull request: correct the link;
- that pull request was closed without merging: reopen it, name the one that replaced it, or take the line out;
- the two name each other: take the line out of one of them. Three or more in a circle are held too, but each only names the one it waits for.

The line only ever holds a merge. It lifts no other check, and `gw pr check --ack` does not waive it: to merge anyway, take the line out. The merge button on GitHub's own page does not read it.

### Who reviews sets the bar

Size and review rounds are graded by who reviews the pull request. A GitHub review by a person who is not the author makes it a person's. Reviews only from bots, such as Copilot or CodeRabbit, make it an AI agent's. With no review, the repo's default applies: a person when half or more of its last 50 merged pull requests had a person's review, or when it has fewer than 10, otherwise an AI agent. The Repos page asks once, "Who reviews PRs here: a person or an AI agent?", with that guess first, and your answer wins.

| | Person | AI agent |
|---|---|---|
| Size, fine | up to 200 lines | up to 200 lines |
| Size, look | 201 to 400 | 201 to 500 |
| Size, problem | above 400 | above 500 |
| Review rounds, fine | 1 or fewer | 2 or fewer |
| Review rounds, look | 2 | 3 or 4 |
| Review rounds, problem | 3 or more | 5 or more |

Size also keeps its check against the repo's usual sizes, and the card shows the worse of the two. Each reason names the bar used, for example "above the AI reviewer's 500 lines". An added line over 160 characters counts as the lines it would fill at 160, so putting several statements on one line does not make a pull request smaller; the card says how many such lines it found. Data and built files that are one long line by nature (JSON, CSV, SVG, source maps, minified code) count as GitHub counts them. So do the repo's usual sizes, since GitHub's list of pull requests has no text. When GitHub sends no text for a file, because the change is too large, its lines count once each and the card says that too. When a judged pull request is above 500 lines, the AI judge's line says it may have missed things. `gw pr score` and its JSON give the reviewer type and where it came from.

## The 30 days after merge

Lines 14 to 18 tell how a merged pull request held up. Each reads "so far: day N of 30" until day 30, when the numbers settle. Golemworks reads them again on days 1, 7 and 30 after merge, on its own; a missed day is caught up once. They read only Golemworks' own copy of the repo and GitHub, never run the pull request's code, so pull requests from forks get them too.

- Line 14, **Reverted**: a later pull request or commit that reverts it.
- Line 15, **Hotfixes**: later hotfix pull requests, by the repo's hotfix marking (a label, a branch prefix, or pull requests into a release branch), that changed lines this pull request wrote. Any is a problem. When the repo has no way to tell a hotfix, it asks once; **This repo doesn't do hotfixes** makes the line fine with that said.
- Line 16, **Bugs traced back**: for each later bug-fix pull request (the repo's bug-fix marking), `git blame` on the lines it changed or removed shows who touched them last. Each fix where this pull request was last counts: one is a look, two or more a problem. A marking of "the linked ticket's type is Bug" is not read yet.
- Line 17, **Follow-up fixes**: later pull requests that call themselves a fix or follow-up to it. One that says so outright ("follow-up to #12", "fixes #12") counts at once; one that names it as the fix ("fixed by #12") does not count; a looser mention is checked by Haiku, up to about 4,000 tokens each, once. If Claude can't run, the card lists it as **possible**.
- Line 18, **Rework**: the share of its added lines (generated files left out) changed or deleted within 30 days, against the median of up to 10 of the repo's merged pull requests of similar size from 30 to 120 days ago. 10 points above the usual is a look, 30 a problem. A repo with no such pull requests says **no baseline for this repo yet**.

Open the card to see the pull requests behind each line, with the files and lines they changed.

## Proving the measures in a repo

A before-merge line is only worth trusting in a repo if bad scores there really go with more trouble. `gw pr backtest owner/repo` checks that: it scores the repo's pull requests merged 30 to 120 days ago (the newest 40, `--limit` to change it), whose 30 days after merge are known, each against the architecture map at its merge. One limit: line 3, Size, is graded against the repo's usual sizes today, not as they were then. A pull request had trouble if it was reverted or lines 15 to 18 found a hotfix, a bug traced back, a follow-up fix or rework above the repo's usual. For each line, the worst-scored quarter of pull requests is compared with the rest, with the same test Golemworks uses to compare factory changes.

Each before-merge line then shows one of three labels for that repo:

- **proven here**: the worst-scored quarter had more trouble.
- **not proven yet**: too few pull requests to tell (30 are needed, measured on that line), or every one scored the same. With fewer than 30 merged in the window, every line says **not proven yet, only N PRs merged so far**.
- **dropped here**: no link with trouble. The line stays on the card, greyed, with the counts behind it.

The Plan review line gets a label the same way, with or without a backtest, once the repo has 30 reviewed factory pull requests read again on or after day 30: plans passed first time and after a send back against plans not reviewed, on trouble and on the AI judge's score.

By default the backtest uses only the lines that need no Claude and no container, with no Claude usage; a follow-up fix then counts only when a later pull request names this one outright, as Haiku is not asked about looser mentions. `--judge` adds lines 1, 2, 12 and 13, about 120,000 tokens a pull request (about 3.6 million for 30), and `--run` adds 5, 6, 9 and 10, up to about 21 minutes of a heavy-job slot each. It says the estimate before it starts, and stops at once with the reason if Golemworks can't make its copy of the repo. Each pull request's result is saved as it lands; `--minutes <n>` stops it after that long, and the next `gw pr backtest` with the same switches carries on. Nothing runs on a repo you haven't backtested yourself; for one you have, golemd reruns it monthly without `--judge` or `--run`, up to 20 minutes a day, and those lines keep their last labels. A newer run left short by pull requests that failed to score doesn't replace an older label. A repo never backtested shows labels only on the Plan review line.

## Scoring past pull requests

`gw pr backfill owner/repo` scores the repo's past merged pull requests, each against the map as it was at its base, so old pull requests are judged against the code they changed rather than today's. It first says what it would cost: the pull requests to score (those already scored at their head commit are skipped), the base maps to scan, minutes of heavy-job slot and GitHub calls. Nothing runs until you add `--yes`. It uses only the measures that read GitHub and git: no pull request's code runs and no Claude is used. Each pull request is saved as it is scored, so a stopped run carries on where it stopped. `--since <date>` and `--limit <n>` (500 by default) narrow it.

With `--judge`, it then judges a sample, 2 pull requests each by Opus at high effort, Opus at medium and Sonnet at medium in 4 size bands, and says what the sample cost and what judging the rest would cost, then stops. Judging every pull request (`--judge --full`) takes about 130,000 to 210,000 tokens each and needs the operator's go, which the Overlord records in Settings. `--judge --ours` judges only the pull requests your golems made that are not judged yet, the ones the model and effort comparison reads, and says their count and cost first from this repo's judged ones. It needs a go too, for the repo or for its own pull requests only (`owner/repo:ours`).

`gw pr trend owner/repo` then shows the repo month by month, by the month each pull request merged: how many were scored, the share with any problem, the share rated high risk, the share flagged for a person's review, and the measures that found problems most often. `--since <date>` starts later, and `--json` adds each measure's ok, look and problem counts for a script.

`gw pr compare owner/repo` asks which model and effort make better pull requests. It takes our own pull requests joined to the golem runs that opened them (the same join as Tokens), groups them by model and effort (`--by model` or `--by effort` for one), and compares them at the same size: each group's share with a problem and, where the judge ran, its judge number are worked out per size band and then weighted by how many pull requests of the whole repo fall in each band, so a group that made smaller pull requests gets no credit for that. Each figure carries its 95% range; overlapping ranges mean the data cannot tell the groups apart yet. It also lists each group's flows and says when the groups ran mostly under different flows, since then part of the difference is the flow's.

`gw pr compare owner/repo --variant g1` reads one trial, such as the jobs you launched with `gw launch --variant g1-sonnet` and `--variant g1-opus`, each group listed job by job. A job counts once its golem is closed, even when it made no pull request. Which one it opened is read from the golem's transcript, which Claude Code deletes after a while (30 days unless you changed it), so read a trial within that time; after it, a job may say "PR not known". Each shows its pull request's state and size, the judge's number with the model and rubric that gave it, its problem lines, review rounds, tokens and cost at Claude API prices. A job is its brief file, so a relaunch adds to it. When another golem finishes a job, launch that one from the same brief with `-handed` after the label (`g1-sonnet-handed`): its tokens count for the first group, and the job's judge number is left out of the group's mean. Each group's judge mean and problem count are worked out per version, and the command says so when pull requests were judged by different models or rubrics. It only reads: nothing is scored or judged.

## Which version measured it

Rubrics and measures change, and a score from one rubric says nothing next to a score from another. So Golemworks labels its measuring, and every grading keeps the labels it was made with: its card shows them under **Measured with**, `gw pr score` prints them, and the table of scored pull requests has a column for them. A line such as `github-only/5+pr-judge/2 claude-opus-5-5` reads:

- `github-only`: the lines worked out from GitHub, the repo and your own records (line 17 may ask Haiku whether a later pull request is a follow-up). `after merge` is added when the 30-day lines were last read with a later version than the rest.
- `container`: the lines `--run` adds.
- `pr-claude`: lines 1, 2 and 12.
- `pr-judge`: the AI judge's rubric, always with the model that judged. Opus and Sonnet count as two versions.
- `plan-arch`: the plan reviewer's rubric.

A label goes up whenever its rubric, model, effort or way of measuring changes, in the same change. A card scored before Golemworks kept this is read from what it did record, and says `unknown` where that cannot tell. An unknown group may hold more than one way of measuring.

`gw pr compare`, `gw pr trend`, `gw pr tokens`, `gw pr telemetry` and the panels in the app work each version out on its own and name it. To put versions together anyway, add `--mix-versions`; the answer then says it did. `gw pr backfill` says which version it scores with and how many pull requests are judged on each. A "proven here" from another version than the card's names it. A backtest reads one version, and one left unfinished under an older version starts over.

## Running the code

`gw pr score <link> --run` adds five lines from throwaway Docker containers, all in one heavy-job slot, each read on the changed files only, before and after the change:

- Line 5, **Tests run the new code**: how much of the added code the PR's own tests run.
- Line 6, **Tests would catch a break**: after the tests pass, Stryker plants small bugs on the pull request's added JavaScript or TypeScript code lines, one at a time, and reruns the tests for each; the line gives the share caught. 80% or more is fine, 60 to 79% a look, under 60% a problem, and the missed bugs are listed. It plants about one bug per 3 changed lines and fits the whole run in 20 minutes, so it samples the lines (the same commit always tries them in the same order; how many depends on how long its tests take) and says so: "sampled 4 of 30 changed lines". A repo with Stryker set up uses its own, installed at the repo's root, with its root config; otherwise it is asked once per repo, and a yes uses Golemworks' own copy of Stryker, which reruns the whole test command for each bug, with nothing added to the repo. Python (mutmut), Java (PIT) and other languages are not measured yet.
- Line 8 gains its linter part, **No new warnings or switched-off checks**: the repo's own linter (ESLint, Biome, Ruff or flake8; `go vet` for Go, also when the repo uses golangci-lint) counts warnings at the base and at the head, matched by file and message, so moved lines are not new. 1 or 2 new warnings are a look, 3 or more a problem, and the worse of the two parts sets the line.
- Line 9, **No new security findings**: GitHub code scanning's new alerts on an open pull request when the repo has code scanning (a merged one is not measured: its alerts are on the base branch by then). Otherwise, or when CodeQL in its CI left no analysis of the pull request, Semgrep's default rules, once you answer yes to the repo's security scanner question; **No, skip measure 9 here** leaves it not measured. Any new high, critical or error finding is a problem, any other new finding a look. When the pull request changes a lock file, such as `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, pinned `requirements.txt`, `poetry.lock`, `Cargo.lock` or `Gemfile.lock`, the package versions it adds or upgrades are looked up on [OSV](https://osv.dev), with or without Running the code. A version with a known high or critical vulnerability is a problem, or a look when the description names the package or the vulnerability, and it makes the Risk line high. A lower one is a look. Only the package names and versions are sent to OSV, and only for public registry packages. OSV answers with what is known when the pull request is scored, so an older pull request can show a vulnerability found after it merged.
- Line 10, **Not harder to work with**: lizard's complexity count for each changed function, and copied blocks where most of one copy is added lines. Test files are left out of copied blocks, since tests repeat their setup on purpose. A function that grew past 10 is a look, past 15 a problem; one that cannot be told apart from its old version, such as one of several unnamed functions, is not counted. One copied block is a look, two or more a problem. lizard reads JavaScript, TypeScript, Python and Go; a pull request with no changed file in those says "language not supported by the complexity tool".

Lines 5, 6 and 8 run the repo's code (its tests, its linter config), so they need your yes to the running code question and never run for a fork. Lines 9 and 10 only read the files, so forks get them too, still inside a container with the files copied in. Semgrep and lizard run with the network off; only installing lizard, with none of the pull request's files present, uses the network. The card's container line gives the time each part took.

## The AI judge

Line 13, **AI judge**, is an outside read of the change on six questions, each scored 1 to 5: correctness, tests, design, readability, risk, and whether it fits the repo's architecture. A pull request is judged once per head commit. A golem's pull request is judged on its own when its open-PR step's map check passes; at merge, or when the golem reports it ready again, the judge runs again only if new commits changed the change: a clean rebase onto a newer main, with the same title and description, keeps its grade. For any other pull request, press **Judge it** on its card, or run `gw pr score <link> --judge`. On a commit already judged, **Judge it** asks for a second click before judging again, the same as `gw pr score <link> --rejudge`. Judging takes a few minutes and about 130,000 to 210,000 tokens (measured on two PRs) of your Claude plan: three runs on Opus, or on Sonnet while token saving is on or once your usage reaches the launch hold. To stop automatic judging, set `prQuality.judge` to `false` in the config.

The judge sees the diff, the changed files, the title and description, and the repo's map with the pull request's map changes. It is never told who made the pull request: names, emails, sign-off and tool lines, @mentions, golem branch names, claude.ai and claude.com links and the factory's own words are stripped first. Agent instruction files (`.claude/`, `.golemworks/`, `CLAUDE.md`, `AGENTS.md`) are counted but neither named nor shown, and it never sees the plan review. To strip more words, such as an assistant's name, list them in `prQuality.blindWords` in the config. Each score has to point at files and lines in the diff, or it is thrown out. A score that cites anything outside the diff is thrown out too, and the judge is asked once more. If one of the three runs fails, the other two still count, and the card says so under **Could not judge**. If no usable answer comes back, the line says **not measured, because the judge gave no usable evidence**. The card shows the middle score of the three runs. When the runs disagree by 2 or more, the card shows the range and **judge unsure**. On a very large change the judge reads only the riskiest files, and the card says **judged on part of the change**. Open the card to see each score's reason and evidence.

The judge also marks down three things that cost reviewers time: a clearly slower approach on a path that runs often (a nested loop where a lookup would do it in one pass, named with its line and the faster way), new tests that repeat existing ones, and comments that restate what the code does or narrate the change. Pull requests judged before these were added keep their earlier rubric on the card; judging one again uses the new one.

On a card with both a plan review and a judge score, the **Plan review** line shows the judge's Fits the architecture score beside the plan's verdict. The judge never sees the plan review, so the two reads stay independent.

## Ticket, description and review comments

Three more lines run with the judge, once per head commit, and **Judge it**, `--judge` and `--rejudge` run them too. Lines 1 and 2 also run again when the title, description or ticket changes. They add about 40,000 tokens, plus about 500 per review comment.

- Line 1, **Fits the ticket**: Claude finds the linked ticket (a key in the title, branch or description, or an issue the pull request closes) and marks each acceptance criterion covered, partly or missing, naming the files, then lists changed files that serve no criterion. It shows, for example, "4 of 4 criteria". It reads Golemworks tasks (G-123) and GitHub issues in the pull request's own repo. A Jira or Linear key, with a prefix the repo's profile found, says **not measured, because the ticket system isn't connected**. No linked ticket, or a ticket with no acceptance criteria, is not measured too.
- Line 2, **Description matches the change**: Claude checks each claim in the description against the diff (supported, unsupported or contradicted) and names large changes the description never mentions. Test results, process, reviews and merge-order notes can't be checked against a diff, so they are listed as not checked and never count against the pull request. A contradicted claim is a problem. An empty description is not measured.
- Line 12, **Serious review comments**: Haiku sorts each reviewer's comment (never the author's own) as blocking, should-fix, nit or question. Each blocking or should-fix comment is fixed once a later commit changed its lines. A review summary or a comment on a whole file is fixed by any later commit except a merge. Otherwise the comment is open until merge and dismissed after, or dismissed as soon as its thread is resolved. A closed pull request that never merged keeps its comments open. A dismissed blocking comment is a problem. Scoring again after merge updates the line without a new Claude run. Each comment is sorted once and keeps its severity across commits. Only the newest 200 comments are sorted, 40 in each Haiku call. If sorting fails twice on one commit, the line stays not measured until the next commit.

Lines 1 and 2 are blinded like the judge and run on the judge's model. Line 12 always runs on Haiku. Every file a reply names must be in the diff, or it is thrown out and Claude is asked once more. A second miss says **not measured, because Claude gave no usable evidence**. Open the card to see each criterion, claim and serious comment, and what it cost.

Under the measures, **Map changes** lists what the pull request changes in the repo's architecture map: a new connection between parts, a new part, or a connection that breaks a rule.

## Repos

What Golemworks knows about each repo (its profile, its architecture rules and your answers) is on the repo's page on **Repos** in the sidebar.

The repo's **PR quality** tab opens with its merged pull requests by month, the last 12 months that have any. Each month has two bars: the share with a problem (red) and the share flagged for a person's review (amber). Point at a month to read it in words, such as "some with a problem, none flagged for a person's review". Months measured with different versions are shown as separate rows of bars, each under its version. The figures behind it are in `gw pr trend`.

## Tokens against quality

The **Tokens** panel (and `gw pr tokens`) sets what each golem run spent against how its PR scored. It measures our own pull requests: a golem run counts only for a scored PR it made, written by our GitHub account (gh's sign-in). Golemworks records the maker when the golem opens the pull request, so a golem that crashed or never reported it still counts; `gw pr maker <PR link>` says who made one and how that is known. A run that only reviews or names a PR, someone else's or one an earlier run opened, is left out. Each counted run counts once in the medians (a run with several scored PRs takes the median of their shares) and appears in the run list once per scored PR: its flow, model, effort, its tokens per flow step (input, output, cache read and write, already kept with the run) and the PR's latest card as fine, look and problem counts. Quality is fine divided by fine, look and problem, so measures that could not be measured do not count; a PR with none measured has no share. Where the runs' PRs were measured with more than one version, Quality shows one median for each. The table gives medians (not means) per flow, per step and per model, effort and context window (1M or 200k), split by variant label when a run was launched with `gw launch --variant <label>`, then lists the runs with a link to each PR. The panel covers the last 90 days; `gw pr tokens --since <YYYY-MM-DD>` picks another start. Read it as a question to ask, not a verdict: a flow whose step costs more and scores no better is where to look.

## What a pull request cost

`gw pr cost` lists each merged pull request a golem made with what it cost: its golem's own tokens, the tokens spent judging it, and the tokens of the later pull requests that fixed a bug it caused, beside the judge's grade at the commit that merged. Golemworks stores the numbers once a day and updates them for 37 days, since a fix can come later; `gw stats costs` does it now.

- Tokens are weighted by price, since an output token costs far more than one read from the cache: output counts 5 times, cache writes twice, cache reads a tenth. `--json` has each kind on its own.
- A golem that made several pull requests has its tokens split evenly over them, and the line says so.
- A later pull request adds its tokens when it fixed a bug traced to this one within 30 days, the same bugs Stats counts. A fix no pull request could be blamed for adds none, and the report says how many there were.
- What cannot be known is said, never guessed: a pull request your Overlord or a standing watcher opened, one made without a golem, or one whose golem is still running, has no cost of its own yet. A total with a **+** leaves out a part its line names, and stays out of the averages.

Below the list come medians and means by flow, model with effort, size and week. Pull requests graded by different versions of the judge are kept apart. `gw pr cost owner/repo --since <YYYY-MM-DD>` picks one repo and another start than the last 30 days.

## How the newer checks are doing

Under Tokens, the **How the newer checks are doing** panel keeps the checks added for risk, the person flag and the AI judge's newer rubric honest. For each one, it says how often the check fires, what it costs a pull request (whether it uses Claude tokens, and whether it takes under a second, seconds or minutes), and whether the pull requests it fired on more often went on to need a later fix, drew findings from a golem's own reviewer, or got a low score on the matching AI judge question than the ones it passed. Under five pull requests on either side reads **too few to tell**. The panel shows the newest version's pull requests, with **Measured with earlier versions** to open below it. It uses words only; `gw pr telemetry [owner/repo]` gives the counts and shares behind them.

## Plans and repos with no map

A golem changing code in a GitHub repo writes its plan with a **Where it goes** section and has it checked against the repo's map with `gw plan review <plan.md>`. The Plan step's check, `gw plan check`, holds the step until that review passes. A golem with nothing to change in code is not held: with no plan reviewed and its folder still on the repo's default branch, the check passes.

When the repo has no map yet, the golem runs `gw repo map request` and waits. The first golem to ask tells the Overlord, which launches one golem on the **Map a repo** flow (it ships with Golemworks): it builds and names the map, checks each guessed line against the code, puts what the code cannot settle on the repo's question card on Waiting on you, and finishes with `gw repo map ready`. That tells every golem still waiting to carry on. A second golem that asks for the same repo joins the wait.

Urgent work does not wait: `gw plan check --urgent` records the plan as not reviewed and still requests the map. A map build past 2 hours lets the waiting golems go ahead the same way, and the Overlord is told once. Their pull request cards show the plan line as **not measured** because the plan was not reviewed: no map when it was planned. That pass holds only for the plan it was recorded for, and only until the map exists.

## Who wrote a post

Golems post to GitHub as your account, so each pull request description, comment and review a golem writes in your own repos starts with a line naming it, such as `golem: fix-login`. A post without that line is yours, but only if it was written after the marker went live: Golemworks records that time the first time it runs with the marker, and an unmarked post from your account before then is "unknown author", never yours. Repos owned by others (an employer's or a client's) are left as golems write them, since other people read them there.

`gw pr posts <link>` lists every post on a pull request with who wrote it: a golem by name, you, unknown author, or another account. When a golem waits on a pull request's reviews, your own comment now wakes it, and another golem's does not. To stop marking, set `golemMarker.enabled` to `false` in config.json; golems then post as written.

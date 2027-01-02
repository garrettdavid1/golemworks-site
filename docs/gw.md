# The gw command

`gw` drives Golemworks from a terminal. Golems use it all the time; you do not need it to use the app yourself. Setup's "gw on PATH" step makes it available to both. Open a new terminal after adding it.

## Look around

| Command | What it does |
|---|---|
| `gw docs` | Lists these guide pages |
| `gw docs search <words>` | Searches them |
| `gw status` | Says whether golemd is running and how many golems need you |
| `gw list` | Lists your golems and their states |
| `gw usage` | Shows plan usage |
| `gw chrome` | Says which golem is using Chrome and which are waiting their turn |
| `gw waiting` | Lists what is waiting on you |
| `gw ok` | Lists the OKs golems asked for, such as one production count. See "Asks and approvals" |

## Work with golems

| Command | What it does |
|---|---|
| `gw launch --brief <file> --workspace <name>` | Starts a golem on a brief |
| `gw title <golem> "App: What"` | Sets the title a running golem shows on the Board, in Chat and on Mobile. `gw title --check` lists golems that share a title or are titled by a flow's name |
| `gw launch ... --queue` | Waits in the launch queue for room instead of being refused at the cap; `--now` starts at once. See "Golem priority" |
| `gw queue [list\|start\|cancel\|move]` | The launch queue: what waits and why; start, cancel or move one |
| `gw launch ... --project <key>` | Starts the golem in a project and its workspace. See "Projects" |
| `gw project move <item> <key>` | Puts one thing in a project, or takes it out with `none` |
| `gw launch ... --keys <NAME,NAME>` | Gives the golem the variables of yours that hold a key it needs, by name. It starts without every other one but the logins Claude and GitHub use. Only you or the Overlord can do this, each from your own terminal; `gw list` and the golem's card show the names. `gw watch` and `gw routine add` take `--keys` too |
| `gw launch ... --variant <label>` | Records an A/B trial label (one word) on the run, for `gw pr tokens`. Records only: nothing starts a trial |
| `gw chat` | Chat with the Overlord in the terminal. Ctrl+C leaves. Only you and the Overlord can read Chat this way: a golem that runs it is refused |
| `gw chat --thread <n>` | Reply in the thread message #n starts: the Overlord's answer lands there too |
| `gw chat --search "<words>"` | Lists the Chat messages, in threads too, that hold every word, newest first |
| `gw notes` | Lists your notes. `gw notes show N-3` prints one |
| `gw resume <golem>` | Starts an exited or parked golem again |
| `gw park <golem>` | Stops a golem to free the computer. It stays on the Board |
| `gw park self` | A golem stops itself, once it has a watch with `--wake` or a gate that will start it again |
| `gw close <golem>` | Ends a golem and removes it from the Board |

Use the golem's name as `gw list` shows it.

With `messages.wakeParked` set to true in Golemworks' `config.json`, a message one golem sends another with `gw say <golem>` reaches it even when it is parked: Golemworks starts it so it reads the message. It is off by default, so a message to a parked golem waits for its next start. If it still has not taken the message 2 minutes later, it is started again, up to 3 times and never more than once in 2 minutes, and then the sender is told the message did not land. A message that repeats one the golem already got and worked on arrives marked as a resend, so it does not redo that work. Only a golem's or the Overlord's message starts a parked golem; your own `gw say` waits for its next start. The resend mark also needs it on. Turning it on or off applies at once, with no restart. With it on, a golem that tries to park itself while a message from another golem is still waiting for it is told to read the message first; a golem you or the Overlord park with such a message waiting is started again 2 minutes later to read it.

If you press Esc in a golem while a message is on its way to it, the message is typed into the golem once its line is free, so it still starts a turn.

`gw deliveries [<golem>]` lists the newest messages between golems and what became of each: taken, typed, started a parked golem to read it, or did not land.

With `names.unique` set to true in Golemworks' `config.json`, every golem gets a name no other golem has. If the name a launch would use belongs to a running or parked golem, or to a closed golem that still has a worktree or a pull request, the new golem gets the next free one: `-2`, `-3` and so on. `gw launch` prints the name it picked. A name you give with `--name` is refused while a running or parked golem has it. A new golem never takes over an older golem's worktrees. If `gw say <name>` finds two golems with that name, it sends nothing and lists their pane ids, so you can send to one with `gw say <pane id>`. It is off by default, so a launch takes a name a parked or closed golem has and `gw say` sends to the first golem with the name, as before. Turning it on or off applies at once, with no restart.

## Wait on a pull request's checks

| Command | What it does |
|---|---|
| `gw ci wait <pr>` | Waits until the pull request's checks pass, or says which one failed |
| `gw watch <name> --ci <pr>,<pr> --for self` | Keeps watching one or more pull requests in the background, checking every 3 minutes, and tells the golem once when all pass or one fails |

Give each pull request as its number or its link, never a run number. A golem's watch started from its starting folder looks the number up in the golem's own worktree.

The background watch survives a restart of the app and slows down by itself when GitHub asks it to.

When a watch ends, the message about it shows only its last lines. `gw watch output <name>` prints all of it, for 7 days after it ends.

A watch whose command fails is started again, up to 3 times in 30 minutes, so a dropped connection does not end it. The golem it is for, or the Overlord when it is for none, is told at each restart if it is running then. The message at the end names every earlier run that failed, with its exit code and last line (the newest 20, and how many came before them). `gw watch output <name> <run>` prints all of one failed run, such as `gw watch output tests 1`, for 7 days after that run.

`gw watch list` shows the open watches: whom each is for, since when, how many times it has run and its last exit code. A golem sees its own first.

A golem that has to check something later rests in between with `gw watch <name> --for self --wake -- gw sleep --until <HH:MM>`, then `gw park self`: Golemworks starts it again at that time. `gw sleep <minutes>` waits that many minutes instead.

## Wait on reviewers

| Command | What it does |
|---|---|
| `gw watch <name> --reviews <pr> --from alice,bob --for self` | Tells the golem once when Alice or Bob reviews or comments on the pull request |
| `gw watch <name> --reviews <pr> --until approved --from alice --for self` | Tells the golem once Alice approves it, or it merges |
| `gw watch <name> --reviews <pr> --until merged --for self` | Tells the golem once it merges |
| `gw reviews wait <pr> --from alice` | Waits in this terminal instead |

Without `--from`, a review or comment from anyone but the pull request's author and bots counts. With `--until approved`, only a reviewer's latest decision counts. Only reviews and comments made after the watch starts count.

Add `--wake` so a golem that was parked or stopped is started again, with the news as its next message. Without it, a stopped golem's news goes to the Overlord.

The watch checks every 3 minutes and keeps going for 7 days. It says once if the pull request is closed. Reviews often come as a burst of comments. After the first one, the watch waits until 2 minutes pass with nothing new (10 minutes at most), then tells the golem all of them at once: who, what kind, which file and line, and what they wrote. Change the wait with `--settle 5m`, or turn it off with `--settle 0`.

The written text is passed on only for people you name with `--from`; without it you get who, where and when. Long text is cut, with a link to the rest. Reviewer names and their text stay on your computer.

A golem with nothing to do until the review can stop itself: start the watch with `--for self --wake`, then run `gw park self`. It is refused without such a watch. If that watch is closed before it fires, the golem is started again.

A flow's gate can wait on reviewers too: see "Flows and gates".

## Ask the hub how a computer's machine has been

`gw analytics machine` and `gw analytics jobs` read this computer's own records: memory, CPU and the heavy test and build jobs over the last day or week. Add `--from hub` to read the same from your hub instead, which keeps an hourly summary from each of your computers for 180 days. Add `--workshop "Laptop"` to see another of your computers. Each computer sends its hours on its own once paired, starting with the last 30 days it holds. The hub has whole hours only, so its answer starts on the first whole hour of the window and leaves out the hour still running.

The hub's copy has numbers and kinds of job only: no golem names, commands, file paths or error text. Process lists and alerts stay on their own computer, so run `gw analytics machine` there for those.

## See how long work takes to merge

`gw analytics cycle` shows, for pull requests merged in the last 7 days, how long the work took per flow: from the task being created, from the golem starting, and from the pull request opening, each to the merge. Each column gives how many pull requests it counted, the median and the slowest tenth, in hours. A task time is there only when the golem's brief named its task (`Task: G-123`). Add `--days 30` to look further back, or `--json` for the raw numbers. The Monday factory review reports the same numbers.

`gw analytics rebases` shows what rebasing cost your golems over the last 7 days: each golem's, flow's and repository's rebases, pulls and merges of its branch, how many hit conflicts and in which files, the turns and tokens spent resolving them, and how many test runs followed before the next push. `--days` looks further back.

`gw analytics lane` sets Golemworks pull requests that merged through the green lane (see PR quality) against reviewed ones: of those merged at least 7, 14 or 30 days ago, how many needed a later fix within that time, and whether the green lane is over its 5% line for 7 days. It looks back 30 days; `--days` changes that.

## Say what a change is for

`gw analytics changes` compares golems' runs before and after each change to Golemworks: a merge, a flow or step edit, a plugin update. A change can name the one measure it should improve and one it must not make worse. For a merge, put two lines in a commit message:

    Target: slot wait
    Guardrail: success %

For anything else, run `gw analytics target #714 "slot wait" --guardrail "success %"` (a pull request number, a commit, or a flow or step from `gw analytics changes --json`) before any golem runs on the change: a target named later is shown but not used, since it could be picked from the results. The measures are wall-clock, slot wait, full-suite reruns, step backs, needs-you minutes, tokens and success rate. You can also name a Stats measure by its card label (cycle time, review rounds per PR, PR quality grade, bugs per 1,000 lines, PRs that are fixes, first-pass ready, PR size, tokens per PR, tokens per changed line): it puts the change on that measure's chart. `gw analytics changes` does not test those measures, so a change naming one is judged on any measure. Such a change is called helped only when its target got better, the guardrail did not get worse, and no other measure got clearly worse. A target with no guardrail counts as naming nothing. A change that names nothing is judged on any measure, as before. Only you can turn this off: `gw settings --target-verdict off` judges every change that way.

## See whether golems are getting better

`gw stats queue` shows what Golemworks' own merged pull requests waited for between ready and merged over the last 14 days (`--days`): grades, a fix, a shared run or nightly, their turn, or a hold. A wait whose start or end has no record is shown as not known. `--prs` lists each one.

`gw stats` shows how well golems work tasks and pull requests: how long work takes from the golem starting to the merge, how many golems on a flow finished, how many pull requests golems merged (a sum per day and week, compared with the average of the 3 weeks before), how many review rounds a golem needed before its pull request, the AI judge's grade, how big pull requests are, and the tokens each pull request and each changed line took. Each line compares the last 7 days with the 3 weeks before and says whether that is better or worse. `gw stats tokensPerPr` shows one measure week by week and day by day. Add `--json` for every number, 26 weeks back. It reads what Golemworks already recorded, so a pull request appears once its golem's record or its quality card does. Pull requests merged is the exception: Golemworks reads GitHub's merged pull requests by your GitHub sign-in, in the repos golems have worked in, once an hour (and the Board's Merged today, which counts the same way, reads the last day and a half every minute), so it matches GitHub within the hour; `gw stats merges` reads them now. Its chart line is the 7-day total, not an average.

It also shows bugs per 1,000 lines of product code, with each bug counted against the pull request that caused it, the share of pull requests that are fixes, and how many the merge steward found ready on its first look. A bug counts when it is fixed within 30 days, so that line compares the newest week that has had its 30 days, names it, and marks later days as still counting. Golemworks traces new fixes once a day; `gw stats bugs` traces them now. The merge steward's verdict counts when its line starts `ready: gw:<number> ... at <commit>` or `fix: gw:<number> ... at <commit>`.

`gw stats --repo golemworks --model "opus 5.5"` counts only the pull requests and golems that match. The filters are `--repo`, `--model`, `--effort`, `--workspace`, `--flow`, `--account`, `--project` and `--variant`; each takes several values with commas, and `none` for the ones with nothing recorded. A name it does not know prints the ones there are.

`gw stats <measure> --summary` shows an AI summary of a measure: 3 to 5 sentences on its direction, its biggest move, the changes that could have contributed and what to watch, with the model, when it was made and the tokens it took. Golemworks remakes each summary once a day; add `--refresh` to remake it now (it asks again only when the numbers changed). Name two or three measures with commas (`gw stats grade,prSize --summary`) to compare them. A summary that names a number the data does not have (a data number rounded to a decimal, such as 4.3 for 4.29, or a percent rounded from a percent, counts as the data's) is asked for once more, told which numbers the data lacks; refused a second time, the last good one stays with its date, and `--summary` prints the refused words.

`gw stats <measure> --changes` lists the changes that could have moved a measure, by day, and why each one could: the change names the measure as its target or guardrail, changes how the measure is counted, is a new version of a step or flow whose runs the measure counts, or changes a setting the measure depends on, such as the model or the slots. It does not say a change caused a move. Merges that could not have moved any measure are counted separately.

## See how long reviews take

`gw analytics reviews` shows, for merged pull requests your golems worked on or linked in the last 30 days, how long each reviewer took from being asked to review to sending their review. It lists each pull request and each reviewer's median and slowest times, and who never reviewed before the merge. Add `--days 90` to look further back, or `--json` for the raw numbers.

It reads GitHub with `gh` the first time it sees each merged pull request. Reviewer names stay on your computer: they are not in the factory review, the hub or anything Golemworks sends. Pull requests from private workspaces are left out.

## See the factory's defects

Golems log what slows them down with `gw feedback`. When the daily factory review is on (Settings > Flows), it groups those lines by cause into defects, and files one task for each new defect in the review's workspace. A later line with a known cause joins that defect instead of filing another task.

`gw defect list` shows each defect with its lines, the minutes they cost and its task. `gw defect show FD-3` lists one defect's lines. `gw defect weekly` shows the minutes lost each week, from the minutes golems gave with `--cost`.

When a merged pull request fixes a defect, run `gw defect fixed FD-3 --pr 123`. The defect closes by itself if no golem reports that problem again in the 7 days after the merge (it waits one more day, so the morning review can sort the last reports first). If one does, the defect reopens and its task gets a note that the fix did not hold. The last line of `gw defect weekly` shows how many fixed defects came back.

## Read what Golemworks knows about a repo

`gw repo profile owner/repo` shows what Golemworks worked out about the repo by reading it: where its tickets live, how its tests are named and run, its linter and scanner, how it marks hotfixes and bug fixes, and its usual pull request size. Each line says whether it was found, guessed or is still unknown. Golemworks reads its own copy of the repo, so your checkouts are never touched.

## Read a repo's map

`gw repo map owner/repo` shows the repo's parts (its main folders), how they connect (which part imports which, with an example file and line) and which connections run backwards, from shared code up into an app. Vite and Vitest config files at the top of the repo, such as `vitest.shared.ts`, are build setup, not a part. A repo that holds only a published GitHub Pages site (a `.nojekyll` file at the top and no `package.json` or other build manifest anywhere) is shown as one part, `published build`, with the reason; it gets no part names, no connections and no question about running its pull requests' code. Golemworks reads its own copy of the repo, so your checkouts are never touched, and brings the map up to the main branch first. `--check` prints only whether the map is current, behind or stale. `gw repo map history owner/repo` lists what changed and which pull request changed it.

In a worktree, `gw repo map check` lists what your changes would change on the map: a new connection, a new part, or one the map says is not allowed. With `--pr <n>` a change the pull request's description explains passes. A repo with no map passes. The starter flow Change in a repo runs it when a golem leaves its Open a pull request step (on installs set up after this change; on an older one, add `gw repo map check` as that step's check in the flow editor, after `&&` when the step already has one), and a golem starting work in a mapped repo finds the map in its brief.

`gw repo map name owner/repo` asks Claude once (Sonnet, on your Claude sign-in) to name each part, say what it does and how things like routes or tables are normally added there, citing files. It runs about a minute and uses your plan's usage once per repo. Afterwards a new folder shows as a part not named yet until `gw repo map name owner/repo --new-only` names it.

`gw repo map flows owner/repo` asks Claude once (Haiku) to read the code behind each data flow the map found, drop the wrong guesses and say in a few words what moves. It also runs after `gw repo map name`; `--new-only` checks only flows found since.

A golem that finds no map runs `gw repo map request` (in the repo's checkout, or with owner/repo) and waits: the first golem to ask tells the Overlord to launch a golem on the Map a repo flow, its STATUS becomes waiting on the map build, and a second golem asking for the same repo joins the wait. When no Overlord can be reached it exits 1 and keeps the request: run it again. A repo already mapped needs no request. `gw repo map ready` is that flow's last check: it checks the map like `--check`, exits 1 with the reason when it fails, and otherwise tells each waiting golem still running to carry on with its Plan step. A golem golemd could not tell keeps its request open and the check exits 1, so run it again; golems that went ahead (urgent or past 2 hours) are not told.

## Review a plan against the map

A golem's plan carries a `## Where it goes (map: owner/repo at <commit>)` table: each change, its part, its files, the map change it makes (none, new connection, new part, outside a house pattern, breaks a rule, redesign) and why when it departs from the map. `gw plan review plan.md` checks the table against the map, then asks Claude once (Opus, on your Claude sign-in) to apply rubric plan-arch/1: pass, pass with stated departures, or sent back with what would fit. A send back is confirmed by a second run first. The header's commit must be the worktree's merge base with the main branch or the map's latest commit. After two send backs it prints the line to take the third to the Overlord; it messages no one itself.

`gw plan check` is the Plan step's done check: it passes when the plan's current table passed at its map commit, in a folder GitHub does not host, or on the repo's default branch when this golem has no plan reviewed there (nothing to change in code); on any other branch it needs a review. With no map, `gw plan check --urgent` records the newest plan as not reviewed, requests the map without making the golem wait, and passes; a golem whose map request is past 2 hours goes ahead the same way, and the Overlord is told once per repo. Editing the table after the pass needs a new review. `gw plan show` lists the rounds, newest first. A scored pull request's card gets a Plan review row: the map changes the code made against the ones the plan named, with the AI judge's Fits the architecture score beside it once judged.

## Score a pull request

`gw pr score <PR link>` (or `owner/repo#N`, or just the number inside the repo's folder) gives the PR a quality card from what GitHub and Golemworks already know, in a couple of seconds and with no Claude usage: its size against the repo's usual PRs, whether tests changed with the code, whether CI went green without struggle, added lines that switch a check off or skip a test, review rounds, whether it was reverted or needed follow-up fixes within 30 days, and whether the golem that made it followed every step of its flow. Each line says fine, look, problem, or not measured and why. Nothing is posted to GitHub. `gw pr scores` lists the PRs scored so far, marks each one the AI judge hasn't read yet as not judged, and ends with the PRs Golemworks is still scoring or judging (queued or running, and since when), so a golem's new PR shows there before its card is ready.

On a merged PR the card also has lines 15 to 18 from Golemworks' own copy of the repo: hotfixes and bug fixes that changed lines the PR wrote, follow-ups (Haiku confirms a loose mention, up to about 4,000 tokens), and rework, the share of its added lines changed within 30 days against the repo's usual. golemd reads them again on days 1, 7 and 30 after merge with `gw pr score <link> --after`, which updates only lines 14 to 18 and keeps the rest of the card.

`gw pr backtest <owner/repo> [--judge] [--run] [--limit <n>] [--minutes <n>] [--json]` scores the repo's PRs merged 30 to 120 days ago (the newest 40), each against the map at its merge (Size against today's usual sizes), and labels each before-merge line **proven here**, **not proven yet** or **dropped here** by whether its worst-scored quarter had more 30-day trouble (reverted, hotfix, bug traced back, follow-up fix, rework above usual); the Plan review line is labeled from the repo's settled factory PRs. It prints the estimated cost first (on stderr with `--json`): no Claude usage by default (follow-up fixes then count only when named outright), about 120,000 tokens a PR with `--judge`, up to about 21 heavy-slot minutes a PR with `--run`. `gw pr score` then prints each line's label. Each PR is saved as it lands; `--minutes` stops it and the next run carries on. golemd reruns it monthly, without `--judge` or `--run` and up to 20 minutes a day, only for repos you backtested.

`gw pr backfill <owner/repo> [--since <YYYY-MM-DD>] [--limit <n>] [--judge [--ours | --full]] [--model opus|sonnet] [--yes] [--json]` scores the repo's past merged PRs (the newest 500, less those scored at their head commit), each against the map kept for its base, static measures only (no PR code runs, no Claude). It prints the cost first: PRs, base maps to scan, heavy-slot minutes and GitHub calls, and with `--judge` tokens. Only `--yes` runs it, each PR in a heavy-job slot, saved as it lands so the next run carries on. `--judge` then judges a sample of 24 (Opus high, Opus medium, Sonnet medium, by size band), prints its cost and the rest's, and stops; `--full` judges the rest and is refused unless the repo is in `prQuality.fullBackfillGo`, set only on the operator's go; `--ours` judges only the golems' own merged PRs not judged yet (the Tokens join), after printing their count and cost, and is refused unless that list holds the repo or `owner/repo:ours`.

`gw pr score` cards carry a **risk:** line (low, medium or high, and why) worked out from the base map; a high-risk PR is judged five times and flagged for a person's review.

`gw pr check [<PR link>] [--ack "<why>"] [--json]` answers before a merge: exit 1 when the PR needs a person's review that nobody acknowledged at its current commit, or adds or changes a changelog/ entry that fails the changelog tests (`--ack` does not waive that, and the text names the file and what is wrong), or has a `Merge after: <PR link>` line naming a pull request that is not merged yet (`--ack` does not waive that either; see PR quality), 0 when it may merge, 2 when GitHub can't be read. It scores the PR first, without Claude, when its card is older than its head. With no PR it checks the current branch's. `--ack` records who reviewed it and what they decided, and whether an agent (gw run in a golem's or the Overlord's pane) or a person did; the check's text and `--json` say which. Golemworks' merge guard runs it on every `gh pr merge` into Golemworks or its hub, and only a 0 merges. Those two repos take a merge only as a command of its own: `gh pr merge <number>`, with at most one `cd <folder> &&` before it. In those two repos it also exits 1 while any of the AI judge's grades but Risk is under 4 or missing at the PR's head, and prints each one's reason and lines; there `--ack "<why>" --reviewer "<who read it>"` works only for the Overlord and the operator. Before it passes a PR there, it reads GitHub again: a push or a new base during the check fails it, so merge with `gh pr merge <number> --match-head-commit <head>`, the head `--json` gives. There it also says which tests this change needs that have no recorded pass on this exact code, or failed there, and the one command that runs them; it holds nothing for that yet, and a run counts only when a golem made it on committed code. When no golem run is recorded as the maker of one of your pull requests it says that too, without holding the merge.

Risk is graded and shown, but holds no merge: a change's risk is part of it, so the PR merges once that risk is named and limited. In these two repos `gw pr score --judge` judges no open PR: Golemworks does, once per commit, after the PR is reported ready. Low grades go to the golem that made the PR, also when it set up the branch or worktree itself; when no open golem is known to have made it, the Overlord is told.

`gw pr rounds [owner/repo] [--json]` lists each graded PR's rounds: the grades, what was fixed, the tokens spent judging and fixing, and who accepted what.

`gw pr cost [owner/repo] [--since <YYYY-MM-DD>] [--json]` lists what each merged PR cost, its golem's tokens, its judging and the later PRs that fixed a bug it caused, beside its grade, then medians and means by flow, model with effort, size and week, apart for each version of the judge. Golemworks stores the costs once a day; `gw stats costs [--days <n>]` stores them now.

`gw pr makers [--since <YYYY-MM-DD>] [--json]` shows, per repo, how many of your merged pull requests have a known maker, by which evidence, and lists each one without. The default is the last 7 days. `--check` first reads GitHub and the golems' transcripts for makers not recorded yet; Golemworks does this once a day and tells the Overlord of each pull request still without one. `--backfill --since <day> --yes` does the same for older ones, after backing up what was recorded.

`gw pr maker <PR link> [--golem "<name>" | --outside "<who>"] [--json]` says which golem made a pull request and how that is known. `--golem` names the maker by hand, and `--outside` names one made without a golem, such as `--outside "office laptop"`.

`gw pr trend`, `compare`, `telemetry` and `tokens` never average across measurement versions: each gives its numbers once per version and names it, and `--mix-versions` puts them together and says so. In `--json`, trend has one entry per month and version, compare and telemetry one entry per version, and a tokens line lists its quality share per version (`shares`) when it has more than one. `gw docs pr-quality` explains the versions, under "Which version measured it".

`gw pr trend <owner/repo> [--since <YYYY-MM-DD>] [--mix-versions] [--json]` prints the repo's merged PRs by merge month: how many were scored, the share with any problem, the share rated high risk, the share flagged for a person's review, and the measures that found the most problems; `--json` adds each measure's ok, look and problem counts.

`gw pr compare <owner/repo> [--by model,effort] [--mix-versions] [--json]` compares our own PRs by the model and effort of the run that opened them, at equal size: per group the share with a problem and the judge's number, weighted to the repo's size bands, each with a 95% range, plus the group's flows and a note when the groups ran under different flows. `--variant <label>` lists one trial's jobs instead, those launched with `gw launch --variant <label>-<group>`, by group: merged, closed, no pull request or handed over, the judge's number with its model and rubric, review rounds, tokens and cost.

`gw pr telemetry [owner/repo] [--mix-versions] [--json]` reports on each check added for risk, the person flag and the judge's newer rubric, over the scored PRs: how many it ran on and fired on, its median time and tokens per PR, and whether the PRs it fired on more often had a later fix, factory reviewer findings or a judge score of 3 or below on the matching question than those it ran on quietly.

`gw pr tokens [--flow <name>] [--since <YYYY-MM-DD>] [--mix-versions] [--json]` joins each golem run that opened a scored PR of ours (our GitHub account wrote it while the run was going; review runs are left out) with its per-step tokens and the PR's latest quality card, and prints per flow, per step and per model, effort and context window (plus the variant label a run got from `gw launch --variant <label>`, when any has one) the number of runs, the median input + output tokens, the median cache read tokens and the median quality share (fine over fine, look and problem). Medians, not means; the same table is the Tokens panel in PR quality.

`gw pr score <link> --judge` adds line 13, the AI judge. It scores correctness, tests, design, readability, risk and fit with the architecture from 1 to 5, and the card prints each score's reason and the file and line behind it. The judge is never told who made the PR. It takes three runs on Opus: a few minutes and about 130,000 to 210,000 tokens (measured on two PRs) of your Claude plan. `--model sonnet` runs it on Sonnet instead. A PR is judged once per head commit: `--judge` again on the same commit keeps the judge's line without a new run, and so does scoring again without `--judge`. A new commit that leaves the change as it was (a clean rebase onto a newer main, the same title and description) keeps the judge's grade too, so its scores don't move when nothing changed. `gw pr score <link> --rejudge` judges the same commit again.

`--judge` and `--rejudge` also add lines 1, 2 and 12, once per head commit (a clean rebase runs these again; only the judge's line is kept): **Fits the ticket** (each acceptance criterion of the linked Golemworks task or GitHub issue covered, partly or missing; Jira and Linear keys are not measured, because the ticket system isn't connected), **Description matches the change** (each claim in the description supported, unsupported or contradicted by the diff) and **Serious review comments** (Haiku sorts each reviewer's comment as blocking, should-fix, nit or question; each serious one is fixed, open, or dismissed at merge). Lines 1 and 2 run on the judge's model, and 12 always on Haiku. The card prints each criterion, claim and serious comment, and the tokens and time each line cost.

A golem's pull request also gets lines 20 and 21 from records the golem keeps as it works. Each test run through `gw slot run` in a git worktree is kept with its commit as it was when the run asked for its slot, the test files it named by path and whether it passed, for 60 days. After its factory reviewer reports, the golem runs `gw review record findings.json` (a JSON list of findings, each with `severity` blocking, should-fix, nit or question, `text`, and optionally `file` and `line`), or `gw review record --none` for a clean review, then `gw review fixed <id>...` for each finding it fixes. `gw review show` lists them.

### Running the code

`gw pr score <PR link> --run` also runs the PR's tests in a throwaway Docker container and adds how much of the new code those tests actually run (for example "71% of added lines", with the lines they miss). Docker must be running. It runs only after you answered yes to the repo's running code question, and never for a PR from a fork. The container gets a copy of the PR's files and nothing else from your machine: no folders, keys, accounts or settings. Dependencies install with the network on and install scripts off; the tests run with the network off. It waits for a heavy-job slot like any test run, and the container is removed afterwards, also when something fails.

After the tests pass, the same container plants small bugs on a sample of the added JavaScript or TypeScript lines with Stryker (the repo's own, or Golemworks' copy once you say yes to the repo's mutation testing question) and line 6 gives the share the tests caught, for example "85% caught" with "sampled 4 of 30 changed lines"; it stops at 20 minutes. The same run adds the linter's new warnings to line 8 (the repo's own linter at the base and at the head, under the same rules as the tests), line 9's new security findings (GitHub code scanning's new alerts, or Semgrep's default rules after you say yes to the repo's security scanner question) and line 10's functions grown more complex and copied blocks (lizard, for JavaScript, TypeScript, Python and Go). Lines 9 and 10 only read the changed files, so they run for forks too, in containers with the network off. The card's first lines give the seconds each part took.

## Answer what Golemworks could not tell about a repo

After the first profile or naming pass, what Golemworks could not settle goes on **Waiting on you** as one card for the repo, one question at a time: whether its pull requests' code may run in a throwaway container, where its tickets live, how it marks hotfixes and bug fixes, whether a connection that runs backwards should be flagged, and whether the parts are right. Its best guess is the first option. "Don't measure this here" turns that measure off for the repo. Each answer is kept and the card moves to the next question, then goes away. Dismiss it and it stays away until there is something new to ask; `gw repo questions owner/repo` lists what is still open and puts the card back.

Golemworks keeps the map of each repo it has mapped up to date on its own: once a day, and when a golem starts work in one. Once you have named a repo's map (`gw repo map name`), a new folder is named with Haiku, new data flows are checked with Haiku, and the whole map again with Sonnet once a month; a map you never named is never named for you. Settings `prQuality.background: false` stops it.

## Take screenshots

| Command | What it does |
|---|---|
| `gw shot <link or file>` | Saves a picture of a web page or an HTML file at laptop width (1440) and phone width (390), the whole page top to bottom |
| `gw shot <link> --widths 1280,720` | Uses the widths you name instead |
| `gw shot <link> --selector "<css>"` | Saves just that part of the page, cropped to it, for putting on a page others read |
| `gw shot <link> --scale 1` | Saves at one pixel per screen point; the default, 2, stays sharp on phones and high-resolution screens |

A golem saves the pictures with its other files for you. Run from your own terminal, add `--out <folder>` to say where they go. It uses Edge or Chrome, already on your computer, and opens no window.

## Look after the app

| Command | What it does |
|---|---|
| `gw running <program>` | Says whether a program runs, such as `gw running game.exe`. For scripts: exit code 0 is running, 3 is not running, 4 is unknown. Only 3 means closed. On macOS and Linux a program it does not find is unknown |
| `gw restart` | Restarts golemd safely. If a restart is already running it says so and starts no second one |
| `gw restart --wait` | Restarts golemd and returns with the result, or waits for the restart already running |
| `gw settings --software-development on|off` | Shows or hides the Software Development group (PR Walkthroughs, PR quality) in the sidebar. On by default; nothing else changes |
| `gw settings --live` | Shows the running golemd's settings without changing any. Keys and passwords show only as set or not set |
| `gw stop` | Stops golemd |
| `gw autostart on` | Starts golemd when you log in |
| `gw update` | Shows the version and the last update |
| `gw update wait --pr <n>` | Waits until Golemworks runs a merged pull request (`--timeout <minutes>`) |
| `gw doctor` | Runs the setup checks, says when golemd runs but does not answer, then looks for stray processes and says how to end them |
| `gw tokens save on` | Turns token saving on |

Golems use many more commands among themselves. You can ignore those.

## Commands only you can run

Some commands are yours alone, a few of them your Overlord's too: changing Claude accounts, Chat, notes, the calendar, approving routines, closing your tasks. gw proves they come from you with a key Golemworks keeps for you and never gives a golem. It works in any terminal you open yourself, and in a terminal tab you open in the Golemworks window. The same command run by a golem, a routine's command or a Claude Code session is refused with "no operator proof". Run it from your own terminal or do it in the window. A terminal tab or a Golemworks window opened before this check came in does not count: open a new tab, or restart the app.

Only you, your Overlord and a golem itself type into that golem's terminal. If that refuses something it should not, `gw settings --typing-guard off` lets any caller type into a golem again, and each time is logged. `gw settings --typing-guard on` puts the rule back. Only you can change it; a golem cannot. Your own terminal tabs stay yours either way.

A guard turned off by editing config.json, not with `gw settings`, stays on when Golemworks restarts: `gw settings` shows it under "kept on at start" and your Overlord tells you. Run `gw settings` with that guard's switch, on or off, to settle it.

# The gw command

`gw` drives Golemworks from a terminal. You do not need it to use the app. Setup's "gw on PATH" step makes it available. Open a new terminal after adding it.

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

## Work with golems

| Command | What it does |
|---|---|
| `gw launch --brief <file> --workspace <name>` | Starts a golem on a brief |
| `gw launch ... --variant <label>` | Records an A/B trial label (one word) on the run, for `gw pr tokens`. Records only: nothing starts a trial |
| `gw chat` | Chat with the Overlord in the terminal. Ctrl+C leaves |
| `gw chat --thread <n>` | Reply in the thread message #n starts: the Overlord's answer lands there too |
| `gw chat --search "<words>"` | Lists the Chat messages, in threads too, that hold every word, newest first |
| `gw notes` | Lists your notes. `gw notes show N-3` prints one |
| `gw resume <golem>` | Starts an exited or parked golem again |
| `gw park <golem>` | Stops a golem to free the computer. It stays on the Board |
| `gw park self` | A golem stops itself, once it has a watch with `--wake` or a gate that will start it again |
| `gw close <golem>` | Ends a golem and removes it from the Board |

Use the golem's name as `gw list` shows it.

## Wait on a pull request's checks

| Command | What it does |
|---|---|
| `gw ci wait <pr>` | Waits until the pull request's checks pass, or says which one failed |
| `gw watch <name> --ci <pr>,<pr> --for self` | Keeps watching one or more pull requests in the background, checking every 3 minutes, and tells the golem once when all pass or one fails |

Give each pull request as its number or its link, never a run number. A golem's watch started from its starting folder looks the number up in the golem's own worktree.

The background watch survives a restart of the app and slows down by itself when GitHub asks it to.

When a watch ends, the message about it shows only its last lines. `gw watch output <name>` prints all of it, for 7 days after it ends.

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

## See how long reviews take

`gw analytics reviews` shows, for merged pull requests your golems worked on or linked in the last 30 days, how long each reviewer took from being asked to review to sending their review. It lists each pull request and each reviewer's median and slowest times, and who never reviewed before the merge. Add `--days 90` to look further back, or `--json` for the raw numbers.

It reads GitHub with `gh` the first time it sees each merged pull request. Reviewer names stay on your computer: they are not in the factory review, the hub or anything Golemworks sends. Pull requests from private workspaces are left out.

## Read what Golemworks knows about a repo

`gw repo profile owner/repo` shows what Golemworks worked out about the repo by reading it: where its tickets live, how its tests are named and run, its linter and scanner, how it marks hotfixes and bug fixes, and its usual pull request size. Each line says whether it was found, guessed or is still unknown. Golemworks reads its own copy of the repo, so your checkouts are never touched.

## Read a repo's map

`gw repo map owner/repo` shows the repo's parts (its main folders), how they connect (which part imports which, with an example file and line) and which connections run backwards, from shared code up into an app. Golemworks reads its own copy of the repo, so your checkouts are never touched, and brings the map up to the main branch first. `--check` prints only whether the map is current, behind or stale. `gw repo map history owner/repo` lists what changed and which pull request changed it.

In a worktree, `gw repo map check` lists what your changes would change on the map: a new connection, a new part, or one the map says is not allowed. With `--pr <n>` a change the pull request's description explains passes. A repo with no map passes. The starter flow Change in a repo runs it when a golem leaves its Open a pull request step (on installs set up after this change; on an older one, add `gw repo map check` as that step's check in the flow editor, after `&&` when the step already has one), and a golem starting work in a mapped repo finds the map in its brief.

`gw repo map name owner/repo` asks Claude once (Sonnet, on your Claude sign-in) to name each part, say what it does and how things like routes or tables are normally added there, citing files. It runs about a minute and uses your plan's usage once per repo. Afterwards a new folder shows as a part not named yet until `gw repo map name owner/repo --new-only` names it.

`gw repo map flows owner/repo` asks Claude once (Haiku) to read the code behind each data flow the map found, drop the wrong guesses and say in a few words what moves. It also runs after `gw repo map name`; `--new-only` checks only flows found since.

A golem that finds no map runs `gw repo map request` (in the repo's checkout, or with owner/repo) and waits: the first golem to ask tells the Overlord to launch a golem on the Map a repo flow, its STATUS becomes waiting on the map build, and a second golem asking for the same repo joins the wait. When no Overlord can be reached it exits 1 and keeps the request: run it again. A repo already mapped needs no request. `gw repo map ready` is that flow's last check: it checks the map like `--check`, exits 1 with the reason when it fails, and otherwise tells each waiting golem still running to carry on with its Plan step. A golem golemd could not tell keeps its request open and the check exits 1, so run it again; golems that went ahead (urgent or past 2 hours) are not told.

## Review a plan against the map

A golem's plan carries a `## Where it goes (map: owner/repo at <commit>)` table: each change, its part, its files, the map change it makes (none, new connection, new part, outside a house pattern, breaks a rule, redesign) and why when it departs from the map. `gw plan review plan.md` checks the table against the map, then asks Claude once (Opus, on your Claude sign-in) to apply rubric plan-arch/1: pass, pass with stated departures, or sent back with what would fit. A send back is confirmed by a second run first. The header's commit must be the worktree's merge base with the main branch or the map's latest commit. After two send backs it prints the line to take the third to the Overlord; it messages no one itself.

`gw plan check` is the Plan step's done check: it passes when the plan's current table passed at its map commit, in a folder GitHub does not host, or on the repo's default branch when this golem has no plan reviewed there (nothing to change in code); on any other branch it needs a review. With no map, `gw plan check --urgent` records the newest plan as not reviewed, requests the map without making the golem wait, and passes; a golem whose map request is past 2 hours goes ahead the same way, and the Overlord is told once per repo. Editing the table after the pass needs a new review. `gw plan show` lists the rounds, newest first. A scored pull request's card gets a Plan review row: the map changes the code made against the ones the plan named, with the AI judge's Fits the architecture score beside it once judged.

## Score a pull request

`gw pr score <PR link>` (or `owner/repo#N`, or just the number inside the repo's folder) gives the PR a quality card from what GitHub and Golemworks already know, in a couple of seconds and with no Claude usage: its size against the repo's usual PRs, whether tests changed with the code, whether CI went green without struggle, added lines that switch a check off or skip a test, review rounds, whether it was reverted or needed follow-up fixes within 30 days, and whether the golem that made it followed every step of its flow. Each line says fine, look, problem, or not measured and why. Nothing is posted to GitHub. `gw pr scores` lists the PRs scored so far.

`gw pr tokens [--flow <name>] [--since <YYYY-MM-DD>] [--json]` joins each golem run that opened a scored PR of ours (our GitHub account wrote it while the run was going; review runs are left out) with its per-step tokens and the PR's latest quality card, and prints per flow, per step and per model, effort and context window (plus the variant label a run got from `gw launch --variant <label>`, when any has one) the number of runs, the median input + output tokens, the median cache read tokens and the median quality share (fine over fine, look and problem). Medians, not means; the same table is the Tokens panel in PR quality.

`gw pr score <link> --judge` adds line 13, the AI judge. It scores correctness, tests, design, readability, risk and fit with the architecture from 1 to 5, and the card prints each score's reason and the file and line behind it. The judge is never told who made the PR. It takes three runs on Opus: a few minutes and about 130,000 to 210,000 tokens (measured on two PRs) of your Claude plan. `--model sonnet` runs it on Sonnet instead. A PR is judged once per head commit: `--judge` again on the same commit keeps the judge's line without a new run, and so does scoring again without `--judge`. `gw pr score <link> --rejudge` judges the same commit again.

`--judge` and `--rejudge` also add lines 1, 2 and 12, once per head commit like the judge: **Fits the ticket** (each acceptance criterion of the linked Golemworks task or GitHub issue covered, partly or missing; Jira and Linear keys are not measured, because the ticket system isn't connected), **Description matches the change** (each claim in the description supported, unsupported or contradicted by the diff) and **Serious review comments** (Haiku sorts each reviewer's comment as blocking, should-fix, nit or question; each serious one is fixed, open, or dismissed at merge). Lines 1 and 2 run on the judge's model, and 12 always on Haiku. The card prints each criterion, claim and serious comment, and the tokens and time each line cost.

### Running the code

`gw pr score <PR link> --run` also runs the PR's tests in a throwaway Docker container and adds how much of the new code those tests actually run (for example "71% of added lines", with the lines they miss). Docker must be running. It runs only after you answered yes to the repo's running code question, and never for a PR from a fork. The container gets a copy of the PR's files and nothing else from your machine: no folders, keys, accounts or settings. Dependencies install with the network on and install scripts off; the tests run with the network off. It waits for a heavy-job slot like any test run, and the container is removed afterwards, also when something fails.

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
| `gw restart` | Restarts golemd safely. If a restart is already running it says so and starts no second one |
| `gw restart --wait` | Restarts golemd and returns with the result, or waits for the restart already running |
| `gw settings --software-development on|off` | Shows or hides the Software Development group (PR Walkthroughs, PR quality) in the sidebar. On by default; nothing else changes |
| `gw settings --live` | Shows the running golemd's settings without changing any. Keys and passwords show only as set or not set |
| `gw stop` | Stops golemd |
| `gw autostart on` | Starts golemd when you log in |
| `gw update` | Shows the version and the last update |
| `gw update wait --pr <n>` | Waits until Golemworks runs a merged pull request (`--timeout <minutes>`) |
| `gw doctor` | Looks for stray processes and says how to end them |
| `gw tokens save on` | Turns token saving on |

Golems use many more commands among themselves. You can ignore those.

## Commands only you can run

Some commands are yours alone, a few of them your Overlord's too: changing Claude accounts, Chat, notes, the calendar, approving routines, closing your tasks. gw proves they come from you with a key Golemworks keeps for you and never gives a golem. It works in any terminal you open yourself, and in a terminal tab you open in the Golemworks window. The same command run by a golem, a routine's command or a Claude Code session is refused with "no operator proof". Run it from your own terminal or do it in the window. A terminal tab or a Golemworks window opened before this check came in does not count: open a new tab, or restart the app.

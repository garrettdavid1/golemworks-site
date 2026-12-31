# What runs by itself, and its off switches

## Turning one off or back on

Each thing below has one switch. Use whichever is closer:

- **Settings:** open the section named in the table and clear its box to turn it off, or tick it to turn it back on. The line under each switch says what it does and when it runs.
- **Terminal:** `gw settings <switch> off` turns it off and `gw settings <switch> on` turns it back on. `gw settings automatic` lists every switch with its state.

A change applies at once, except where the table says it takes effect when golemd next starts (`gw restart`).
You or the Overlord flip these switches. Only you flip the switches that guard golems (`golem-marker`, `merge-head-check`, `post-merge-watch`, `output-mask`, the seven guards, `ask-guard` to `env-guard`, `timeout-guard`, `pages-account`, `browser-account` and `golem-keys`), the two that decide how golems' PRs are graded (`pr-quality-judge`, `pr-quality-background`), `stats`, which measures golems' work, `hub-machine-hours`, which sends this computer's figures off it, `repo-nightly`, which runs commands by itself at night, `package-install`, which installs packages by itself, and `use-up-week`, which decides whether golems are asked to use up your plan. The Overlord cannot flip these, so a golem cannot get a guard turned off by asking it. While Golemworks is paired with your phone, `auto-update` is switched in Settings > Account (with Windows Hello or Touch ID) or in Mobile.

## Switches in Settings

| Switch | What it does, and when | Where | Default |
| --- | --- | --- | --- |
| `auto-close` | Closes a golem whose status says done once it has been quiet for 10 minutes. The box takes minutes: 0 is off. | General | On |
| `watcher-done-check` | Marks a watcher golem done when its PR is merged or closed; its PR is read every 5 minutes. Works only while `auto-close` is on. | General | Off |
| `free-merged-modules` | Deletes node_modules in worktrees whose pull request GitHub shows as squash merged, after a golem is idle 30 minutes or parked 24 hours. A parked golem is told when it resumes. A worktree with newer commits, uncommitted changes or new files is left alone. Your code stays. | General | On |
| `golem-temp-sweep` | Deletes what Golemworks' own test runs (untouched for a day) and ended `gw` commands left in the Temp folder of a golem still open, or beside it on Windows. The golem's own files, notes and screenshots stay. Once a day; the first run only lists them in golemd.log. | General | On |
| `token-saving` | Launches golems on a cheaper model and effort, and nudges idle golems hourly. | General | Off |
| `walkthroughs` | Golems publish a walkthrough page for each PR they open; PR states are read every 5 minutes. | General | On |
| `context-reset` | Shortens a golem's conversation, or starts it fresh with notes, once it passes 20% of its context window, when its turn ends. The row under it picks which. Applies to golems launched after you change it; **Use for running golems too** changes the others (`gw context-reset default --running`). | AI accounts > Claude | On |
| `remote-control` | Types /remote-control again when a golem's link drops, every 15 seconds. Only when your launch commands include it. | AI accounts > Claude | On |
| `repo-nightly` | Runs the tests of each repo you turned on in its Profile tab on the Repos page (or with `gw nightly repo`), on this computer, and tells the Overlord the result. Once a night, one repo at a time, starting between 2:00 and 6:00 unless you set another hour. Nothing runs until you choose a repo. | General | On |
| `git-cleanup` | Packs the loose objects git leaves in a repo your golems have worktrees in, once there are over 5,000, so a fetch does not stop to do it. It deletes none of them. Once a night, after the nightly tests, when no full test run is going. Only on a computer where nightly tests are on. A repo where you turned git's own cleanup off (`gc.auto` 0 or `maintenance.auto` false) is left alone. | General | On |
| `golem-marker` | Adds the golem's name to the PRs and comments it posts with gh, for the GitHub owners you list. | AI accounts > Claude | On |
| `untasked-report` | Tells the Overlord about a golem that has run 30 minutes without a task. | Overlord | On |
| `use-up-week` | Tells the Overlord when a Claude account would lose part of its weekly limit at its reset: how much, how many golems still fit and which tasks can start. It starts nothing. Only you turn it off or on. See "Plans and AI accounts". | Overlord | On |
| `needs-you-push` | Tells the Overlord when a golem starts or stops needing you. | Overlord | On |
| `project-asks` | Asks you again, through the Overlord, about decisions your top projects wait on, every 3 hours outside your quiet hours, which can differ by day (Settings > General). | Overlord | On |
| `ready-pr-reminder` | Reads golems' green PRs from GitHub and tells the Overlord about one that waited an hour to be merged; checked every 3 minutes. Off, the launch queue's near-merge order and the digest's ready-PR line have no PRs to go on. | Overlord | On |
| `chat-thread-titles` | A small, cheap model names each new Chat thread. | Overlord | On |
| `reply-cap` | Sends an Overlord Chat reply over the word limit back to be rewritten shorter. | Overlord | On |
| `promise-watch` | Sends an Overlord reply that promises to report back or watch, in a turn that set up no watch, task or reminder, back to set one up or drop the promise. | Overlord | On |
| `unnamed-wait-nudge` | Asks a flow golem that rested 30 minutes without saying what it waits on to name it. | Flows | On |
| `token-breaker` | Reads flow golems' token spend and pauses one whose step passes its token ceiling with no progress; checked every 60 seconds. Off, it reads nothing, so `gw breaker` lists no spend. | Flows | Off |
| `pr-quality-background` | Keeps mapped repos' repo maps current, reads merged PRs again 1, 7 and 30 days after they merge, and once a month checks its grades again on repos you tested them on. Uses Claude. | Flows | On |
| `pr-quality-judge` | Has Claude grade a golem's PR when it is reported ready and when it merges. In Golemworks' own repos it grades every new commit too and sends low grades to the PR's golem; switched off, a commit there without grades waits for your or the Overlord's acknowledgment to merge. | Flows | On |
| `brief-footer` | Adds a short list of working rules and the launch's own details to the end of a golem's brief, once per brief. Each new launch with a brief. See "Writing a brief". | Flows | On |
| `review-round` | Has one to four fresh reviewers read a golem's change before its pull request. Off, a flow step that asks for the review is skipped. Each reviewer uses tokens. When a golem reaches a flow step that runs the review skill, such as in Verified change. | Flows | On |
| `lesson-capture` | Keeps the lessons golems save in an inbox on this computer, up to three when a golem finishes its work. It changes no memory or CLAUDE.md file. See "Memory and lessons". | General | On |
| `lesson-digest` | Starts a routine golem, Mondays at 9:00, that reads new lessons and proposes memory and CLAUDE.md edits for you to approve. It uses Claude. Pausing it on the Board turns this off too. | General | Off |
| `factory-review` | Starts a golem every day at 5:15, or when this computer wakes, that reads what slowed your golems down and writes a report with proposed fixes. It uses Claude, up to 3,000,000 tokens for a report, and skips a day with little to read. Pausing it on the Board turns this off too. | Flows | Off |
| `stats` | Reads your golems' merged PRs from GitHub once an hour, has Haiku trace each new fix to the pull request that caused the bug once a day, and has Claude write a short summary of each Stats card once a day, all for the Stats page, and only while golems name PRs and `pr-quality-background` is on. Where this computer runs your hub, it also sends Stats to Mobile. Off, the Stats page keeps what it has. | Stats | On |
| `merge-head-check` | Stops a gh pr merge when the PR changed since a golem reported it ready. | Flows | On |
| `post-merge-watch` | When a golem's PR merges with a risky grade, adds a step to its flow that holds it until the next nightly test run and a day have passed, watching for that risk. Each merge of a flow golem's PR; a merge not graded yet is asked again once its grade lands. | Flows | On |
| `ask-guard` | Sends a golem's question to the Overlord first, and back when context, a description or the (Recommended) pick is missing. Each question a golem asks you. Off, the Overlord's word cap (`reply-cap`) still applies. | AI accounts > Claude | On |
| `worktree-guard` | Stops removing a worktree in a way that also deletes what its links point at, such as a shared node_modules. Each shell command a golem or the Overlord runs. | AI accounts > Claude | On |
| `plain-add-guard` | Stops a golem's plain git worktree add once and gives it the gw line, so the worktree is cleaned up later. The same command then goes through. Each shell command a golem runs. | AI accounts > Claude | On |
| `slot-guard` | Stops a golem running a heavy job, such as an install or a test suite, outside gw slot run, and gives it the wrapped command. Each shell command a golem runs. | AI accounts > Claude | On |
| `pipe-guard` | Stops a test run piped through tail or head, which hides failures and the run's exit code. Each shell command a golem or the Overlord runs. | AI accounts > Claude | On |
| `git-guard` | Stops a commit that adds conflict markers; in Golemworks' own repos, also a commit with a session trailer, and a push with lint errors. Each git commit or push a golem or the Overlord runs. | AI accounts > Claude | On |
| `heredoc-guard` | Stops an unquoted heredoc that writes files and holds a backslash, which the shell would change. Each shell command a golem or the Overlord runs. | AI accounts > Claude | On |
| `env-guard` | Stops a command that would print every environment variable, or a file known to hold keys, and says how to list names only. Each shell command a golem or the Overlord runs. | AI accounts > Claude | On |
| `timeout-guard` | On Windows, stops a command that uses Git Bash's timeout, which can end other golems' commands when its limit runs out. Each Bash or Monitor command a golem or the Overlord runs. | AI accounts > Claude | On |
| `output-mask` | Replaces each key Golemworks gives out (gws_, gwsk1. and the like) in what a tool returns with a marker, so neither Claude nor the transcript gets it. Each tool call a golem or the Overlord makes. | AI accounts > Claude | On |
| `pages-account` | Stops a golem on another Claude account from publishing a page itself, and has it hand the page to the account you picked for browser and pages; with none picked it stops nothing. Uses a little of that account's usage per page. Each page a golem publishes, with more than one Claude account. | AI accounts > Claude | On |
| `browser-account` | Refuses a golem's Claude in Chrome call on another account than the one picked for browser and pages, moves that golem there after its turn, and warns you at 85% and 95% of that account's week. With none picked it does nothing. Each Claude in Chrome call, and once a minute, with more than one Claude account. | AI accounts > Claude | On |
| `golem-keys` | Leaves your variables that hold a key (a token, password or secret) out of what a golem or the Overlord starts with, but the ones granted by name (`gw launch --keys <NAME>`) and the logins Claude and GitHub use. An MCP server that needs a key needs it granted too. A Claude session you open by hand with `gw open` starts without them as well; a plain terminal you open keeps them, and so does a `claude` you run in it. Each start or resume of a golem, the Overlord or a watch. | AI accounts > Claude | On |
| `empty-tab-cleanup` | Drops a tab from Board > Other Tabs once none of its panes exist any more. | General | On |
| `park-over-cap` | Parks a working golem at the end of its turn once its workspace has been over its cap for 5 minutes, checked every 15 seconds. Launches queued for room keep waiting either way. | Workspaces | On |
| `stale-status-note` | Tells the Overlord, and the golem itself, when a golem's status says working but it has been idle 10 minutes with no background job, or it has a brief and no status. The Board flags it either way. Checked every minute. | Overlord | On |
| `compact-retry` | Types /compact into the Overlord's empty input line when its own /compact could not be queued. After the Overlord has been idle 30 seconds, while one waits. | Overlord | On |
| `overlord-self-compact` | Has the Overlord queue /compact once its conversation passes 20% of its context window. At the end of each Overlord turn. | Overlord | On |
| `morning-note` | Gives the Overlord a note on your active projects to look at today. Once a day, from 8 in the morning. | Overlord | On |
| `stall-nudge` | Tells the Overlord about a top project that has had nothing running and nothing waiting on you for 30 minutes. Checked every 15 minutes. | Overlord | On |
| `artifact-deleters` | Launches a golem to delete the Claude artifacts you marked for deletion on the Artifacts page, 2 minutes after the mark. Off, they stay marked. Checked every 30 seconds. | General | On |
| `waiting-pr-check` | Reads each PR on Waiting on you from GitHub and closes the ones that merged or closed. Every 10 minutes. | General | On |
| `merged-today` | Searches GitHub for your PRs merged in the last 36 hours, for the Board's Merged today. At most once a minute, while the Board is shown. | General | On |
| `hub-machine-hours` | While paired, sends this computer's hourly CPU and memory figures to your hub, as numbers only. Every minute while connected, each closed hour once. | Mobile | On |
| `claude-update` | Updates Claude Code for your golems and checks it still starts; if not, the version that worked goes back. Golems start with Claude's own updates off. Off, or if you turned Claude's updates off, golemd leaves Claude Code alone. Once a day, when no golem is starting. | golemd | On |
| `keep-running-claude` | Keeps the version running golems use through an update, to protect their Documents access. Takes about 300 MB. On a Mac: at each golem's start and once a minute; unused versions go once an hour. | golemd | On |
| `old-builds` | Deletes older Golemworks builds once golemd runs on a new one; a build still open in an app window stays. 10 minutes after golemd starts on a new build. | golemd | On |
| `tab-cleanup` | The Chrome extension closes walkthrough tabs and tabs closed golems left open. | Browser | On |
| `machine-samples` | Samples CPU and memory every 60 seconds for Stats and the heavy-job limit. Takes effect when golemd next starts. | golemd | On |
| `setup-check` | Checks that Claude Code is installed and signed in, Git is there, the Overlord runs, setup was finished, and the data folder can be written and has 2 GB free, 20 seconds after start and every 5 minutes; each problem it can't fix is a Waiting on you card. Takes effect when golemd next starts. | golemd | On |
| `setup-fix` | When the setup check finds a problem it can fix, fixes it: looks again for Claude Code and Git in your terminal's PATH (Mac and Linux), reconnects to Golemworks online, asks once more for an approval that ran out, starts the terminal broker, or puts missing or damaged plugin files back. At most 3 times an hour each. | golemd | On |
| `exit-loops` | Resumes the Overlord when its Claude exits, up to 3 times in 15 minutes, and starts a fresh one once if it never takes its first message. A golem that exits 3 times in 30 minutes after automatic starts is left down with a Needs you. | golemd | On |
| `stop-runaways` | Stops a process a golem started that keeps a CPU core busy for minutes with no output. Takes effect when golemd next starts. | golemd | On |
| `content-packs` | Downloads newer flows, skills and the Overlord's charter from the hub, 30 seconds after start and every 6 hours. Takes effect when golemd next starts. | golemd | On in an installed app |
| `auto-update` | Installs a new build and restarts golemd when no golem is busy; checks every 10 minutes. | golemd | On on Windows |
| `package-install` | Installs packages beside the ones in use, then restarts golemd onto them when no golem is busy. Off, older packages wait for Install and restart. | golemd | Off |
| `resume-on-start` | Resumes the golems, shells and watches that were open when golemd stopped. Takes effect when golemd next starts. | golemd | On |

## Switches kept somewhere else

| What | What it does, and when | Where to turn it off |
| --- | --- | --- |
| `rules` | Built-in rules: close a golem whose task is verified done, send a golem back to review comments, merge reviewed PRs where you allowed it. | `gw rules off <id>`, or ask the Overlord |
| `routines` | Starts each routine golem you made on its timetable. None ship turned on. | The Routines page, or `gw routine pause <name>` |
| `account-failover` | At a Claude account's weekly limit, turns token saving on, asks you, or moves golems, as you set it. | Settings > AI accounts > Claude, or `gw account failover <name> off` |
| `watch-rearm` | Starts a `gw watch` command again when it fails or is killed, up to 3 times in 30 minutes. | The Board, or `gw close <watch>` |
| `hub-link` | While paired, sends the Board, Chat and asks to Golemworks Mobile through the hub. | Settings > Mobile, Unpair |

## Always on

Three things have no switch:

- One guard: golems cannot read or copy Golemworks' own installed code. It protects the app you licensed, and blocks only commands aimed at the app's own folders, never your files or repos.
- Another guard: a golem's `rm` on a path that could be empty, such as `rm -f $DIR/*.png`, is refused at once and the golem is told the safe way to write it. Without it, Claude Code would ask for permission and the golem would wait. It only refuses; it never approves a delete.
- The Overlord is started again when it is closed or can't start. It answers your Chat messages and passes golems' questions to you, so with none running both go unanswered. Its `/compact` retry and its own compaction each have a switch above.

## Everything else

The rest of what golemd does on a timer keeps its own state current, such as reading each golem's status for the Board or delivering messages already sent. It acts only on what you or a golem asked for.

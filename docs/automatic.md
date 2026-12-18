# What runs by itself, and its off switches

## Turning one off or back on

Each thing below has one switch. Use whichever is closer:

- **Settings:** open the section named in the table and clear its box to turn it off, or tick it to turn it back on. The line under each switch says what it does and when it runs.
- **Terminal:** `gw settings <switch> off` turns it off and `gw settings <switch> on` turns it back on. `gw settings automatic` lists every switch with its state.

A change applies at once, except where the table says it takes effect when golemd next starts (`gw restart`).
You or the Overlord flip these switches. Only you flip `golem-marker` and `merge-head-check`, which guard golems, and `pr-quality-judge` and `pr-quality-background`, which decide how golems' PRs are graded, and `hub-machine-hours`, which sends this computer's figures off it. While Golemworks is paired with your phone, `auto-update` is switched in Settings > Account (with Windows Hello or Touch ID) or in Mobile.

## Switches in Settings

| Switch | What it does, and when | Where | Default |
| --- | --- | --- | --- |
| `auto-close` | Closes a golem whose status says done once it has been quiet for 10 minutes. The box takes minutes: 0 is off. | General | On |
| `watcher-done-check` | Marks a watcher golem done when its PR is merged or closed; its PR is read every 5 minutes. Works only while `auto-close` is on. | General | Off |
| `free-merged-modules` | Deletes node_modules in worktrees whose branch is merged, after a golem is idle 30 minutes. Your code stays. | General | On |
| `token-saving` | Launches golems on a cheaper model and effort, and nudges idle golems hourly. | General | Off |
| `walkthroughs` | Golems publish a walkthrough page for each PR they open; PR states are read every 5 minutes. | General | On |
| `context-reset` | Compacts a golem's conversation once it passes 20% of its context window, when its turn ends. Applies to golems launched after you change it; `gw context-reset off --running` stops it in running golems too. | Claude accounts | On |
| `remote-control` | Types /remote-control again when a golem's link drops, every 15 seconds. Only when your launch commands include it. | Claude accounts | On |
| `golem-marker` | Adds the golem's name to the PRs and comments it posts with gh, for the GitHub owners you list. | Claude accounts | On |
| `untasked-report` | Tells the Overlord about a golem that has run 30 minutes without a task. | Overlord | On |
| `needs-you-push` | Tells the Overlord when a golem starts or stops needing you. | Overlord | On |
| `project-asks` | Asks you again, through the Overlord, about decisions your top projects wait on, every 3 hours outside quiet hours. | Overlord | On |
| `ready-pr-reminder` | Reads golems' green PRs from GitHub and tells the Overlord about one that waited an hour to be merged; checked every 3 minutes. Off, the launch queue's near-merge order and the digest's ready-PR line have no PRs to go on. | Overlord | On |
| `chat-thread-titles` | A small, cheap model names each new Chat thread. | Overlord | On |
| `reply-cap` | Sends an Overlord Chat reply over the word limit back to be rewritten shorter. | Overlord | On |
| `promise-watch` | Sends an Overlord reply that promises to report back or watch, in a turn that set up no watch, task or reminder, back to set one up or drop the promise. | Overlord | On |
| `unnamed-wait-nudge` | Asks a flow golem that rested 30 minutes without saying what it waits on to name it. | Flows | On |
| `token-breaker` | Reads flow golems' token spend and pauses one whose step passes its token ceiling with no progress; checked every 60 seconds. Off, it reads nothing, so `gw breaker` lists no spend. | Flows | Off |
| `pr-quality-background` | Keeps mapped repos' repo maps current, reads merged PRs again 1, 7 and 30 days after they merge, and once a month checks its grades again on repos you tested them on. Uses Claude. | Flows | On |
| `pr-quality-judge` | Has Claude grade a golem's PR when it is reported ready and when it merges. | Flows | On |
| `merge-head-check` | Stops a gh pr merge when the PR changed since a golem reported it ready. | Flows | On |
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
| `old-builds` | Deletes older Golemworks builds once golemd runs on a new one; a build still open in an app window stays. 10 minutes after golemd starts on a new build. | golemd | On |
| `tab-cleanup` | The Chrome extension closes walkthrough tabs and tabs closed golems left open. | Browser | On |
| `machine-samples` | Samples CPU and memory every 60 seconds for Stats and the heavy-job limit. Takes effect when golemd next starts. | golemd | On |
| `stop-runaways` | Stops a process a golem started that keeps a CPU core busy for minutes with no output. Takes effect when golemd next starts. | golemd | On |
| `content-packs` | Downloads newer flows, skills and the Overlord's charter from the hub, 30 seconds after start and every 6 hours. Takes effect when golemd next starts. | golemd | On in an installed app |
| `auto-update` | Installs a new build and restarts golemd when no golem is busy; checks every 10 minutes. | golemd | On on Windows |
| `resume-on-start` | Resumes the golems, shells and watches that were open when golemd stopped. Takes effect when golemd next starts. | golemd | On |

## Switches on their own page

| What | What it does, and when | Where to turn it off |
| --- | --- | --- |
| `rules` | Built-in rules: close a golem whose task is verified done, send a golem back to review comments, merge reviewed PRs where you allowed it. | The Rules page, or `gw rules off <id>` |
| `routines` | Starts each routine golem you made on its timetable. None ship turned on. | The Routines page, or `gw routine pause <name>` |
| `account-failover` | At a Claude account's weekly limit, turns token saving on, asks you, or moves golems, as you set it. | Settings > Claude accounts, or `gw account failover <name> off` |
| `watch-rearm` | Starts a `gw watch` command again when it fails or is killed, up to 3 times in 30 minutes. | The Board, or `gw close <watch>` |
| `hub-link` | While paired, sends the Board, Chat and asks to Golemworks Mobile through the hub. | Settings > Mobile, Unpair |

## Always on

Two things have no switch:

- One guard: golems cannot read or copy Golemworks' own installed code. It protects the app you licensed, and blocks only commands aimed at the app's own folders, never your files or repos.
- The Overlord is started again when it exits. It answers your Chat messages and passes golems' questions to you, so with none running both go unanswered. Its `/compact` retry and its own compaction each have a switch above.

## No switch yet

These run by themselves today and get their own switch next:

- After a risky PR merges, its golem's flow gets a watch step that holds it until the next nightly test run and a day have passed.
- Guards stop some things golems do: a question to you with no context, option descriptions or recommended option; removing a worktree in a way that deletes what its links point at; a heavy job outside a slot; a test run piped through `tail` or `head`; a commit with conflict markers; and an inline script whose backslashes the shell would change.

## Everything else

The rest of what golemd does on a timer keeps its own state current, such as reading each golem's status for the Board or delivering messages already sent. It acts only on what you or a golem asked for.

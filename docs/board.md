# The Board

The Board is the main screen. Your Overlord is at the top, then any standing golems (golems that run for the whole fleet, such as the merge steward; see [Golems off the list](golem-priority.md#golems-off-the-list)), then your golems, then any Routine Golems (golems that check something again and again) at the bottom. The Routine Golems header shows how many there are and starts closed; click it to open or close the list, and this computer remembers your choice. While it is closed, a routine golem that needs you or whose last run failed still shows under the header.

Your Overlord's card shows **Merged today**: how many pull requests golems made that GitHub merged since midnight on this computer's clock, with a crystal for each. It counts the way Stats > PRs merged does: your pull requests in the repos golems have worked in. A pull request a golem linked or paired with a walkthrough counts too, unless GitHub shows someone else opened it. Golemworks asks GitHub through gh once a minute. Until GitHub has answered (just after golemd starts, or while gh is signed out or rate limited) the count shows "?" instead of a number. If GitHub stops answering later, the last count it gave stays for 30 minutes, then the count shows "?" again.

Click the count to see what merged today, newest first. Each row has the pull request's title (click it to open the PR on GitHub), its repo and number, the workspace and Claude account of the golem that made it, the time it merged, and three of the AI judge's grades from 1 to 5: Correctness, Tests and Risk. A dash means Golemworks does not know: a PR no golem made has no workspace or account, and a PR the judge has not graded shows "Not graded". A PR you wrote that merged without grades, such as one kept as a draft until it merged, is graded in the background within a few minutes of showing up in the list, so "Not graded" there is usually brief.

Mobile shows the same count on each Overlord's card. Tap it for the same list. A workspace that sends names and steps only keeps its PR titles off the phone, so those rows show the repo and number instead.

## A card

A card shows the golem's name, workspace, place in the list, last activity, flow, steps, latest activity and STATUS line. Click it to open the golem's terminal. Golems are grouped by bucket: Urgent, Normal, Background. Drag a card to change its place, or into another group to change its bucket; Alt+Up and Alt+Down do the same. Hover its place (#3) to see why it is there. The order is the golem priority list: golems higher on it get test and build slots first. See "Golem priority". "Open brief" and "Artifacts" open its files. Its Artifacts also lists, under "Published pages", the Claude Artifact pages it published or sent you, newest first, with the caption it gave each; click one to open it on claude.ai. "Park" ends its session to free the computer, and "Resume" continues the conversation. To close a golem, open it, press "Close", then press "Close?".

A card's title says what the golem is for, in the form "App: What", such as "Acme: Fix the claims retry". A golem launched with `--title` gets that. Without one, Golemworks takes the title from the first `# ` heading of its brief, else from its task's title, and puts the workspace in front. A golem with neither shows its name, and Golemworks warns when it launches. To change a title while the golem runs, use `gw title <golem> "App: What"` (you or your Overlord; a golem cannot). `gw title --check` lists golems that share a title or still carry a flow's name.

Two small tags show the model the golem runs (such as "Opus 5.6") and its effort level (such as "effort high"). Hover over one to see where it came from: your launch, the golem itself once it has replied, or token saving. "model default" and "effort default" mean you named none and the golem has not said yet. "effort none" means its model takes no effort level.

| State | Meaning |
|---|---|
| Working | It is busy |
| Idle | It is waiting for input |
| Listening | Your Overlord is waiting for your next message |
| Needs you | It needs your answer or approval |
| Usage limit | It reached a Claude usage limit. Its card says which limit, on which account, and when it resets. It goes on by itself at the reset |
| Waiting | It is waiting on something it named |
| Queued for a heavy slot | It is waiting for a slot to run a full test suite or a build |
| Queued for a light slot | It is waiting for a slot to run a short test. A short test also uses a heavy slot when one is idle |
| Done | Its task is finished |
| Resuming | It is starting again. "Not started yet" on its card says what it waits for: your computer has not said whether its last session still runs, and a second one must not start beside it. It starts by itself |
| Parked | Stopped on purpose until you press "Resume" |
| Exited | Its session ended |

Each card's golem acts out its state. To save power, the golems stand still while the window is hidden or minimized, while you use another window, or when untouched for a minute, and a card scrolled out of view stands still too. When you come back they carry on from where they would be by then, at their usual speed, and every card shows its current status at once instead of replaying what changed while you were away.

## Standby and Completed

Standby holds parked golems, golems with a paused flow, golems waiting on something, and sessions added with `gw standby add`. A golem that needs you stays on the Board. Only you or the Overlord can resume or remove an added session.

Completed is a table of closed golems, newest first: how each ended, its workspace, when it ended, how long it ran and was active, its tool calls and output tokens. Click a header to sort by it. Click a row for that golem's page: Purpose, Did, Result, its steps, its report and the files it wrote. A Done golem closes by itself after 10 quiet minutes. Change this in Settings > General, or set 0 to turn it off. One that would leave unsaved work behind stays and says why.

The same setting tidies up three other leftovers. The first two ship off, and your Overlord turns them on after checking them on your computer:

- A terminal whose command has finished (a CI run, a test, a sign-in tab) closes after the same 10 minutes, unless it would leave unsaved work or a running container behind. Its last screen is saved first, in the closed-screens folder inside Golemworks' data folder (the newest 100 are kept), so a failed run's output is still there to read. A watch that Golemworks still restarts or reports on stays until it is finished.
- A watcher golem closes once the PR its STATUS names is merged or closed, or once it reports the same error five times in a row. If Golemworks cannot tell which repo the PR is in, your Overlord is told once, and the watcher stays until someone closes it. A refused close shows on the card as "Watch over, couldn't close" with the reason.
- A golem started without a task is never closed. If no message gives it one within 30 minutes, your Overlord is told once, as urgent, and its card reads "No task since launch at" and the time. Send it its task or close it.
- A golem whose task never reached it as it started is flagged: its card says its kickoff did not go in, or sits unsent. Open its terminal; if the pane is too short to show the whole input line, make it taller first. If the task sits in the input line, press Enter; if not, send the task again or close the golem and launch it again.

## Long lists

A list with more than 25 rows shows one page at a time, with the total, "Previous", "Next" and "Rows per page" (25, 50 or 100) under it. Sorting, filters and search cover the whole list, not just the page you see. You come back to the page you left while the window stays open, and each list remembers its rows per page. This holds for Completed, Tasks, Artifacts, PR quality, PR Walkthroughs, Waiting on you, Notes and the other tables. Mobile does the same for Tasks, Artifacts and Waiting on you, 25 rows at a time.

## Slots and caps

Slots limit how many heavy jobs (full test runs and builds) run at once, so your computer stays usable. The "Slots" meters appear when jobs use them. Set "Heavy-job slots" in Settings > General. The default is 2. Golems are sent to a slot for installs and whole test suites (browser tests, pytest, Cargo, Gradle, .NET and Go); a run of one test file goes ahead. To add a command of your own, list it in `config.json`, such as `"slots": { "heavyCommands": ["make test"] }`. It counts from the golem's next command. "Keep heavy jobs in slots" in Settings > Claude accounts turns this off and on. At most two full test runs go at once ("Full test suites at once" in Settings > General, or `gw settings --full-suites <n>`; a change applies at once); other jobs use the remaining slots. "Caps" show active golems against each workspace's limit. See "Workspaces".

## Chrome turns

Golems that browse with Claude in Chrome take turns: when two drive Chrome at once, every golem's tabs can freeze for minutes. The golem using Chrome shows a "Chrome" badge on its card, and one waiting shows its place, such as "Chrome queue: 1st of 2". A golem gives up Chrome after 5 minutes without a Chrome call, or when its pane closes. While others wait, it also gives it up when it finishes its turn or once they have waited 10 minutes, never in the middle of a Chrome call. Run `gw chrome` to see who has it.

## Usage meters

At the bottom of the sidebar, "Weekly" shows how much of your Claude plan's week is used, with a mark for an even pace. If your plan has a 5-hour limit, turn on "Show the 5-hour usage window" in Settings. "stale" means no golem has replied lately. "System" shows disk and memory. With more than one Claude account, click "Accounts" to show one line per account.

## Sidebar

| Item | What it holds |
|---|---|
| Board | Active, Standby, Completed and Other Tabs (documents and plain terminals) |
| Software Development | A group with the development pages below. Click its heading (or press Enter on it) to fold it; Golemworks remembers that on this computer. Settings > General > Software Development hides it. That only hides the pages from the sidebar: scoring, repo maps and golems keep running, and a link straight to one of its pages still opens it |
| PR Walkthroughs (in Software Development) | Guided reviews of pull requests golems opened: a flowchart of what the change does, where clicking a step shows its essentials, with what was verified and what was not. You can turn it off in Settings |
| PR quality (in Software Development) | A quality card for any pull request, and what Golemworks knows about each repo. See "PR quality" |
| Products (in Software Development) | Each product drawn as one architecture picture. See "Products" |
| Waiting on you | Everything that needs your answer. See "Asks and approvals" |
| Tasks | Your to-do list. See "Tasks" |
| Notes | Notes you type and send to the Overlord with Finish. See "Notes" |
| Artifacts | Pages and documents golems published; pin one to keep it at the top (below) |
| Flows | Steps golems follow. See "Flows and gates" |
| Plugins | Skills your golems can use |
| Files | Your documents folder |
| Settings | App settings |

Lower down are "Pause all golems", "Launch Golem" (the arrow beside it offers a plain terminal) and "Open document".

## The Artifacts page

Artifacts lists the Claude Artifact pages golems published and the Markdown reports they wrote, newest first. A page opens at its link; a Markdown file opens read only beside the list. Golems' pages mostly share one Claude Artifact page per repository and month (see "Plans and Claude accounts"): the list shows that shared page, and each page in it by its own title, which opens that part. A row for one page in a shared one has no Pin, Delete or project button: those act on the shared page's row.

With more than one Claude account, each Claude Artifact page shows the account it was published from in a small chip beside its title, such as "Work". A page opens only for that account. To rarely need to switch, pick one account that pages come from (see "Plans and Claude accounts"). The same chip follows the page's link in Chat and Waiting on you, on the desktop and in Mobile. A link Golemworks did not see a golem publish has no chip.

Press "Pin" on one to keep it in a Pinned section at the top of the page, in the order you pinned them. "Unpin" puts it back in the list below. Pins stay after a restart and are the same on Mobile's Artifacts page, where each pinned one also names its computer. Search and the filters apply to pinned ones too, and a pinned match stays in the Pinned section. A deleted artifact leaves the Pinned section. From a terminal: `gw artifacts pin <id>` and `gw artifacts unpin <id>` (`gw artifacts list` shows the ids and marks pinned ones).

A pinned one has no "Delete": unpin it first. "Delete" asks first, then deletes it after about 2 minutes; "Unmark" takes it back until then. A Markdown file goes to the Recycle Bin. A Claude Artifact is gone for good: Golemworks starts a golem to delete it, and Claude asks you to confirm each page in that golem's terminal. Only pages you own can be deleted. One that Claude refuses shows "Delete failed" with the reason. To delete everything in a project at once, see "Delete a project's Artifacts" in [Projects](projects.md).

## Resize panels

On the desktop, drag the thin line between two side-by-side panels to change their widths: the sidebar, a Chat thread, the Notes list, the Tasks and Artifacts lists beside what you are reading, the file tree and the editor beside its preview in Artifacts and documents, and two terminals in one tab. The pointer turns into a resize arrow over the line. Each panel keeps the width you give it on this computer, and stops before it squeezes the other side out.

To use the keyboard, press Tab until the line is focused, then press the Left and Right arrows (hold Shift for bigger steps; Home and End go to the narrowest and widest). Double-click the line or press Enter to put the panel back to its usual width.

On a narrow window or on your phone, panels stack instead of sitting side by side, so there is nothing to resize.

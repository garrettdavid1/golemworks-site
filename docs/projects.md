# Projects

A project is one piece of work that takes more than a task or two. It says what the work is, how you will know it is finished, and where it stands today. A project gets a number such as P-1 and belongs to one workspace. A single reply or a quick check does not need one: it stays a task.

## Make one

Tell your Overlord "make a project for this". It drafts the description and the criteria, and makes the project once you agree. You can also make one yourself in a terminal:

```
gw project add "Token cost" --workspace Golemworks --description "Cut what a pull request costs without lowering quality." --done-when "Two weeks in a row at 5.0M tokens per pull request or less" --done-when "The weekly report is published"
```

The description is at most 240 characters. A project needs at least one criterion.

### What your Overlord does

Your Overlord names the project on the golems and tasks it starts for it, and brings the status line and criteria up to date when a golem reports. Every morning Golemworks tells it which numbers to check again, which projects are ready to finish and which had nothing done for 14 days. For a quiet one it asks you whether to continue, pause or cancel.

Through the day Golemworks also watches your top projects, 3 by default. When one has nothing running and nothing waiting on you, the Overlord launches its next step or asks you what blocks it. When one waits on your decision, the Overlord asks you again, one question at a time, every 3 hours outside quiet hours. Change the count and the interval in Settings > Overlord and the quiet hours in Settings > General (see [Keep the top projects moving](overlord.md#keep-the-top-projects-moving)).

### From a card in Chat

Your Overlord can offer a project too. The card in Chat shows the name, what it is, how it is finished and what it would bring in. Nothing is made until you answer:

- **Make it** makes the project and puts what the card listed in it. Anything that went to another project meanwhile stays there, and the card says so. A page the card names by its link that Golemworks has not seen yet joins the Artifacts page then too.
- **Edit…** lets you change the name, the description and the criteria first.
- **Not now** makes nothing. Your Overlord does not offer the same one for 14 days, unless you ask for it.

A card can also offer to finish a project once every criterion is met, or to cancel one. The cancel card opens the same list as Cancel project, so you see what stops first. On Mobile a card reads as a note. Answer it on your computer.

## What finishes it

A criterion must be something that can be checked:

| Kind | Example |
|---|---|
| A number with a limit | Two weeks in a row at 5.0M tokens per pull request or less |
| A thing that exists | The weekly report is published |
| Your yes | The operator approves the new page |

"Improve quality" is refused, because nobody could say when it is done.

Each criterion reads Not started, In progress or Met. Met needs evidence: what shows it, with a link to the page, pull request or task if there is one, and the date it was checked. A golem can report evidence. You or your Overlord mark the criterion.

Your Overlord changes the criteria only when you say so, and notes your words in the project's history. Rewording one keeps the old wording there and starts that criterion again.

## The Projects page

Projects in the sidebar, under Waiting on you, lists every project. A row has its name and description, then:

| Column | What it says |
|---|---|
| Priority | Its place among every open project, in every workspace. 1 is first |
| Workspace | The workspace it belongs to |
| Done when | How many criteria are met. Under the description is the first one not met yet |
| Next due | The soonest date. Red when it has passed, with how many are late |
| Needs you | What waits on you, your dated tasks and the project's deadlines, together |
| Running | How many of its golems are running |

The order is the priority, and it runs across workspaces: a project in one workspace can sit between two of another workspace's. The others move over when one moves, so the numbers always run from 1 with none missing. A new project goes last.

The Active tab is one list of every workspace's projects. Click the **Priority** or **Workspace** column to sort by it:

- **Sorted by priority** (the default), drag a project above or below any other, whatever its workspace, use its ↑ and ↓ buttons, or press Alt+Up or Alt+Down on its row: ↑ and ↓ move it one place.
- **Sorted by workspace**, each workspace's projects sit together, in priority order, with their numbers from the one order, so a gap in a workspace's numbers is where another workspace's projects sit. Drag a project among its workspace's projects, or use ↑ and ↓: it takes the place of the next project of its workspace. At the top or bottom of its workspace's projects, ↑ and ↓ move it one place in the whole order, past the other workspace's project next to it.

With one workspace picked in the menu above the list, it shows only that workspace's projects and moves them as when sorted by workspace. The page remembers the sort and the workspace picked on this computer.

Click a row to open its project, where its priority shows as, for example, "Priority 4 of 10". Sorted by another column, projects cannot be moved: click Priority or Workspace to go back. Active, Finished and Canceled are tabs, and a paused project is under Active with its priority. The page keeps itself up to date.

## A project's page

It opens with the description and what finishes it: each criterion with its evidence and the date it was checked. Click the evidence to open the page or task behind it. Then:

- **Now** says where the work stands today.
- **Needs you** lists what waits on you, your dated tasks and the project's deadlines, soonest first.
- **Running** has its running golems. Click one to open it.
- **Tasks, Artifacts, PRs and History** are tabs.

Click Rename beside the title to give the project a new name: Enter saves it, Escape keeps the old one. The key, such as P-1, stays the same, and History shows both names. Click Edit beside the description to change it there.

**Ask about this project**, at the bottom, sends your question to your Overlord. Each project has its own thread in Chat: the first question starts it, and the answers come there. "Open its Chat thread" takes you to it.

**Move to project** is on each task, Artifact and pull request on this page, on each row of the Artifacts page, and on a task you open in Tasks. Pick another project or No project, then click Move.

## Delete a project's Artifacts

Open the project's Artifacts tab. "Delete" on a row deletes that one, and "Delete all Artifacts" deletes every one in the project, also after it is finished or canceled. Finish project and Cancel project ask too, and keep them unless you tick the box.

Each time you see the titles first. Deleting starts about 2 minutes after you agree, and "Unmark" on a row takes it back until then. Markdown files go to the Recycle Bin. Claude Artifacts cannot be brought back: their links stop working for everyone, and Claude asks you to confirm each page in the terminal of the golem that deletes them, so 10 pages are 10 answers. A page you do not own stays and shows "Delete failed" with the reason.

"Pin" on a row keeps that Artifact at the top, here and on the Artifacts page. A pinned one has no "Delete" until you unpin it. When you delete several, the pinned ones are left out, and then you are asked about them separately: they stay unless you say yes.

Only you can do this. A golem or your Overlord cannot delete them for you.

## Change a project from a terminal

| Command | What it does |
|---|---|
| `gw project list` | Open projects in priority order, with how many criteria are met. Add `--state all` for every one |
| `gw project show P-1` | The description, criteria with their evidence, deadlines and history, then what needs you and everything in the project |
| `gw project rename P-1 "<name>"` | Gives it a new name; P-1 stays its key |
| `gw project describe P-1 "<text>"` | Changes the description |
| `gw project status P-1 "<one line>"` | Says where it stands now |
| `gw project check P-1 2 met --evidence "<what shows it>" --link <address>` | Marks criterion 2 |
| `gw project criteria P-1 --add "<text>"` | Adds a criterion. `--edit 2 "<text>"` rewords one, `--drop 2 --reason "<why>"` removes one |
| `gw project deadline P-1 "<what>" --due 2026-12-18` | Sets or moves a date. `--due none` removes it |
| `gw project priority P-1 2` | Puts it second of every open project, in any workspace. `--up` and `--down` move it by one place. `gw project rank` is the same command |
| `gw project rank-undo` | Puts back each workspace's own order from before priority ran across workspaces, for going back to the earlier version. Yours or the Overlord's |
| `gw project pause P-1` | Marks it paused. `gw project resume P-1` makes it active again |
| `gw project link P-1 P-2` | Ties two projects together, for work across two workspaces |

Golems can read every project. Only you and your Overlord change one.

## What needs you

`gw project show P-1` has a "Needs you" list: the project's items under "Waiting on you", your tasks with a due date and the project's deadlines. The soonest date is first, dates that passed say overdue, and items with no date are last. Each date says where it comes from:

| It says | The date is from |
|---|---|
| the task's date | The task's due date, or the day to follow up with someone |
| promised to Julius | A task you promised to someone: `gw task add "<title>" --due 2026-12-18 --promised-to Julius` |
| the Waiting item's date | An item your Overlord posted with `gw waiting post --due 2026-12-18` |
| project deadline | `gw project deadline` |

`gw task update G-12 --promised-to none` takes a promise back. Promises stay on this computer and do not show in Mobile yet.

## Put work in a project

Your Overlord names the project when it starts a golem or files a task for it. From a terminal:

| Command | What it does |
|---|---|
| `gw launch --project P-1 --brief <file>` | Starts a golem in the project. It starts in the project's workspace |
| `gw task add "<title>" --project P-1` | Files a task in the project, in its workspace |
| `gw task update G-12 --project P-1` | Puts a task in the project. Add `--workspace <name>` if the task is in another workspace. `--project none` takes it out |
| `gw task list --project P-1` | Lists the project's open tasks |
| `gw routine add <name> --project P-1 ...` | Saves a routine in the project. The golems it starts join too |

A golem started on a task in a project joins that project. So does one whose brief has a line such as `Project: P-1`. If more than one names a project, `--project` wins, then the brief, then the task. `gw launch --project none` starts a golem outside every project.

A finished or canceled project takes no new work.

## Cancel, reopen or finish a project

Only you can do these, from the project's page or a terminal.

**Cancel project** on the page opens a list of everything that stops. Give a reason, untick a task or pull request you want to keep open, then click Cancel project. Keep it closes the list and changes nothing. Afterwards the page says why it ended and what went with it, and has a Reopen button.

From a terminal, `gw project cancel P-1 --dry-run` shows the same list, and `gw project cancel P-1 --reason "<why>"` cancels. A cancel does this:

| Thing | When you cancel | When you reopen |
|---|---|---|
| Open tasks | Canceled, with your reason in their notes | Back to the status they had |
| Finished tasks | Stay Done | No change |
| Waiting on you | The project's items close | Not posted again |
| Routines | Paused | The ones the cancel paused start again |
| Pull requests | Open ones your golems opened close. Their branches stay. Any other pull request is left alone | Listed, so you can reopen them on GitHub |
| Launches held by a pause | Dropped | Not brought back |
| Artifacts and plans | Stay, marked "Canceled project", unless you tick "Delete its Artifacts too". No golem starts from a plan in it | The mark goes. Deleted ones do not come back, and ones still waiting to be deleted stay marked: the page says how many, and "Unmark" keeps them |
| Golems | Each is told to save its work and stop. Golemworks closes it once its turn is over, the worktrees it made hold nothing unsaved and nothing it started still runs | Listed, so you can start them again |

No golem is cut off: a merge, deploy or migration that is running finishes first. One still open after 15 minutes shows under "Waiting on you" with the reason. Close it yourself or let it finish. Its pull requests close after it does. Files a golem changed in a folder of yours stay there as they are.

While golems are still stopping you can take the cancel back with Reopen or `gw project reopen P-1`. The ones still open are told to carry on.

Add `--keep G-12` to leave a task open, outside the project, or `--keep <address>` to leave a pull request open. A pull request that would not close is named in `gw project show P-1` with the reason.

`gw project reopen P-1` opens the project again. A task or routine you changed after the cancel stays as you left it.

**Finish project** shows on the page once every criterion is met. `gw project finish P-1` does the same. Nothing in the project changes, and the command lists any task still open. On the page, a project with Artifacts first asks whether to delete them too: leave it unticked to keep them.

## What joins by itself

What a golem makes while it is in a project joins that project: the tasks it files, its Artifacts and plans, its pull requests, its items under "Waiting on you" and its routines. Only work in the project's workspace joins. A pull request joins when it is from a branch the golem created with `gw worktree add`, so one it only reviews stays out.

An Artifact or plan joins at the moment the golem makes it. One that another golem edits later stays where it is. A few are missed, such as a plan written while Golemworks was restarting. Put those in with `gw project move`. A claude.ai Artifact link that the Artifacts page never listed works too: it is added to the page and moved in one step.

What you or your Overlord make joins only when you name the project. Add `--project P-1` to `gw waiting post` or `gw routine add`.

## Move work in or out

| Command | What it does |
|---|---|
| `gw project move <item> P-1` | Puts one thing in the project |
| `gw project move <item> none` | Takes it out. Nothing puts it back by itself |
| `gw project adopt P-1 --search "token cost"` | Takes in the tasks, golems, Artifacts, plans, routines and items under "Waiting on you" in the project's workspace that have all those words in their title or their golem's name. Add `--dry-run` to see the list first |

An item is a task key, a golem's or routine's name, the address of a pull request or an Artifact, a plan's file, or the id of an item under "Waiting on you". If a golem and a routine share a name, write `golem:<name>` or `routine:<name>`.

`gw project adopt` leaves anything that is in another project, in another workspace or was taken out by hand. It lists each one with the reason. It takes no pull requests: move those by their address.

When you move a golem, what it makes from then on joins the new project. What it already made stays where it is. To bring that along too, use `gw project adopt` with the golem's name.

Only you and your Overlord move work. A golem can name a project when it files a task or saves a routine, and asks your Overlord to change it later.

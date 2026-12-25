# Tasks

The Tasks page is your list of things to do, grouped by workspace. A task gets a number such as G-12.

## Add and find

Type a title in "New task", pick a workspace, priority and due date if you like, and press "Add". The list shows open tasks. Filter it by workspace or status, or search it. A long list comes in pages; a workspace's heading counts all its tasks, on every page (see "Long lists" in "The Board").

## Edit

Click a task's title, change the fields and press "Save".

| Field | Use |
|---|---|
| Priority | Urgent, High, Normal or Low |
| Due | A date |
| Status | To do, Doing, Waiting, Done or Canceled |
| For | Who it is for. Empty means you |
| Waiting on, Follow up | Who you wait on and when to check again |
| Area, Notes | Your own grouping and details |

## Start a golem

Press "Start golem". The golem gets the title and notes as its brief and starts in the task's workspace (General if it has none), and in its project if it is part of one. The task changes to Doing. If the golem stops before it can begin, Waiting on you says why and the task goes back to how it was, so you can start it again. Write notes the golem can act on. See "Writing a brief".

The button is missing if the task is closed, already has a golem, or belongs to a workspace this computer does not have.

On your phone, "Start golem" starts the task with the words the phone shows you. If the task has changed since, nothing starts and Mobile asks you to look again. If Mobile says to reload it, close it and open it again. A workspace set to "Names and steps only" does not send its notes to your phone, so start a task that has notes there from the computer.

## Finish

A golem does not close your task. It says the work is done and shows why. Press "Confirm done" if you agree. "Done" closes a task yourself, and "Reopen" brings it back. Your Overlord can close one when you tell it to.

## Waiting on a reply

When a task's title starts with "Waiting on" (for example "Waiting on Sam's quote") and the task was made from an email, Golemworks watches that email thread for you. Every 10 minutes a small, low-cost model (Claude Haiku, on your Overlord's Claude sign-in) reads the thread through the Gmail connector you already use in Claude. If your mail is reached through another connector, name its thread-reading tool in config.json as `"waitingWatch": { "tool": "mcp__<server>__<tool>" }`; the task's email account is passed to it. When someone other than you replies, your Overlord gets one urgent message right away that names the task, who wrote and a one-line gist. Your own replies never trigger it. The watch stops when you close the task. Each computer watches only the tasks its own Overlord or golems made, so a paired computer never sends a second message for the same reply. A "Waiting on" task with no email, or with only a Slack link, is not watched. If the Gmail connector isn't available, your Overlord instead gets a reminder that lists the threads to check. Each thread is listed again only after a wait, 3 hours the first time and twice as long after each one, up to a day. To turn it off, set `"waitingWatch": { "enabled": false }` in config.json.

## Where else tasks show

Due and high priority tasks also appear on Waiting on you. When your computer is paired, tasks are shared with Mobile and your other computers. Changes made offline wait until the connection returns. An urgent task of yours notifies your phone once, when it is made or raised to urgent; high ones come together in one notification at the summary times (8 AM and 5 PM unless you change them). A task made over a day ago never notifies on its own, and when more than 3 arrive within a minute they come as one notification that says how many.

To hide some workspaces' tasks on this computer, use Settings > General, "Task workspaces shown". Nothing is deleted.

## From a terminal

| Command | What it does |
|---|---|
| `gw task add "<title>"` | Adds a task |
| `gw task add "<title>" --project P-1` | Adds one to a project, in its workspace. See "Projects" |
| `gw task list` | Lists tasks |
| `gw task show <key>` | Shows one |
| `gw task start <key>` | Starts a golem on it |
| `gw task add "<title>" --thread <n>` | Adds one that came from Chat thread #n: a golem started on it posts its progress there. See "The Overlord and Chat" |
| `gw task done <key>` | Closes it |
| `gw task note <key> "<line>" --expect-title "<words>"` | Adds a line only if that task's title has those words, so a wrong number changes nothing. Works on note, propose-done, done, start and update |

When two computers add a task at the same moment, they can pick the same number. The one Mobile gets first keeps it. So `gw task add` waits for Mobile to confirm the number before printing it. If Mobile doesn't confirm it within a few seconds, it prints the task's id instead and says the number may still change. The id always works: `gw task show <id>` shows the final number later.

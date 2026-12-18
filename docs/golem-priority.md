# Golem priority

The Board's golem list is also the priority order. Golems higher on it get heavy and light slots (test runs, builds, installs) first, and their messages are typed first.

## Buckets

The list has three buckets, always in this order:

| Bucket | Who goes there |
| --- | --- |
| Urgent | Golems you put there, and golems working an urgent task |
| Normal | Everything else |
| Background | Routine golems (watchers), and golems you put there |

A job in a lower bucket never starts ahead of one in a higher bucket.

Put a golem in a bucket from a terminal:

    gw priority <golem> --bucket urgent

Use `normal`, `background`, or `default` to give it back to Golemworks' choice. `gw slot priority <golem> 1` does the same: 1 is Urgent, 2 and 3 are Normal, 4 is Background.

A job outside every golem waits first in Normal. The nightly run's jobs wait first in Urgent, since every merge waits on them. That holds for the scheduled run and for `gw nightly run` from a terminal or the Overlord; one a golem starts goes by that golem's place. To move a terminal's jobs or one run, use `gw slot priority <terminal> 1`, or `gw slot priority "pid 1234" 1` with the name `gw slot list` shows.

## Where a new golem starts

Inside its bucket, Golemworks places a new golem for you:

1. Golems with a project go in the order of their projects (the Projects page's priority).
2. Golems with no project go below them, in the workspace order (Settings > Workspaces, or `gw workspace <name> --priority <n>`, 1 is the top).
3. Then by when they were launched.

When you move a project or a workspace, these places update by themselves.

## Your own order

Drag a card on the Board, use Alt+Up and Alt+Down, or run `gw priority <golem> <place>`. A golem you place yourself stays where you put it. Golemworks fits the golems it places around yours. A move keeps a golem in its bucket.

## Why a golem is where it is

    gw priority

lists every golem, bucket by bucket, with its place and why it is there: placed by you, its project's place in the project order, or its workspace's priority. It also says why the golem is in its bucket (set by you, a routine golem, an urgent task, or a rule in `config.json`) and which tests or builds it holds or waits for, with the waiting lift. `gw priority --json` gives the same list for scripts.

## Waiting on you follows the list

Under Waiting on you, golems' questions, approvals and gates are listed in the golems' order: an Urgent golem's card comes before a Normal golem's, and inside a bucket the golem higher on the list comes first. Each card shows its golem's place, such as "#3 · Urgent". What holds up every golem comes first: golems paused, Golemworks stopped updating, or the Overlord's own question. An Overlord's request that is for no golem, such as a PR to OK, goes at the end of the bucket its own priority matches: urgent or high with Urgent, normal with Normal, low with Background. Your own tasks stay below the golems' cards. On your phone, Waiting on you keeps its own order for now.

## Waiting moves a job up

A test or build that waits 60 minutes for a slot moves up 2 places, and one waiting 120 minutes moves up 4. After 3 hours it goes to the top of its own bucket. It never moves into a higher bucket, so old work cannot pass an urgent fix.

`gw slot` lists who holds the slots and who waits, with each waiter's bucket and place.

## The launch queue

A golem launched with `gw launch --queue` waits for room instead of being refused at its workspace's cap. The Overlord's launches wait this way unless it passes `--now`. When there is room and nothing waits ahead in that workspace, the golem starts at once.

Golemworks starts queued golems in the list's order: bucket first, then place. It waits while golems are paused, while memory is short, while the CPU has been at 85% or more for 5 minutes, or while too many tests wait for slots. It starts at most one a minute from the queue. A launch that has waited 3 hours goes to the top of its bucket, and one waiting 2 hours is reported to the Overlord. A queued golem has no pane yet, so `gw say` or `gw wait` on its name says it is queued. If a start is refused for a reason that passes, such as token saving or the usage hold, it stays queued and tries again 5 minutes later. Any other refusal takes it off the queue and tells the Overlord.

    gw queue list                      what waits, in order, and why
    gw queue start <id>                start it now
    gw queue cancel <id>               take it off the queue
    gw queue move <id> <place> [--bucket urgent]

Only you and the Overlord can start, cancel, or move a queued launch. To turn the queue off, set `queue.enabled` to false in `config.json`: launches then start at once, as before.

When a golem's PR is green and waiting to be merged, a queued golem that would change the same files waits, and the next one in its bucket that touches none of them starts first. A queued launch's files are the ones its brief names and its PR's; a waiting resume's are its worktree's changes. It waits 30 minutes at most, and never when you placed it by hand. `gw queue list` shows the overlap, such as "overlaps #768: fleet.js; near merge". To turn this off, set `queue.overlapTiebreak` to false; `queue.overlapMaxMinutes` changes the 30 minutes.

## When a workspace is full

A parked golem that something wakes (a watch, a gate decision, a rule, or another golem's message) waits in the launch queue if its workspace is at its cap, unless it ranks above a golem working there. Its messages wait for it, and Golemworks starts it again when there is room. `gw queue list` marks it "(resume)". Your own `gw resume` always starts it at once.

If a workspace stays over its cap for 5 minutes, Golemworks parks its lowest-ranked working golem when its turn ends, never in the middle of one, never one running a test, build, or deploy, and only one that a golem working there outranks. `gw resume` or the Board's parking button calls that park off until the workspace is back within its cap. The parked golem is told why and comes back from the queue when there is room. When Golemworks restarts or a pause ends, golems come back in list order.

To stop the parking but keep the waiting, set `caps.parkOverCap` to false in `config.json`. `caps.parkAfterMinutes` changes the 5 minutes.

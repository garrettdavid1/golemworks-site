# Golem priority

The Board's golem list is also the priority order. Golems higher on it get heavy and light slots (test runs, builds, installs) first, and their messages are typed first.

## Buckets

The list has three buckets, always in this order:

| Bucket | Who goes there |
| --- | --- |
| Urgent | Golems you put there, and golems working an urgent task |
| Normal | Everything else |
| Background | Golems you put there |

A job in a lower bucket never starts ahead of one in a higher bucket.

Standing golems and routine golems are not on the list. See [Golems off the list](#golems-off-the-list).

Put a golem in a bucket from a terminal:

    gw priority <golem> --bucket urgent

Use `normal`, `background`, or `default` to give it back to Golemworks' choice. `gw slot priority <golem> 1` does the same: 1 is Urgent, 2 and 3 are Normal, 4 is Background.

A job outside every golem waits first in Normal. The nightly run's jobs wait first in Urgent, since every merge waits on them. That holds for the scheduled run and for `gw nightly run` from a terminal or the Overlord; one a golem starts goes by that golem's place. To move a terminal's jobs or one run, use `gw slot priority <terminal> 1`, or `gw slot priority "pid 1234" 1` with the name `gw slot list` shows.

## Where a new golem starts

Inside its bucket, Golemworks places a new golem for you:

1. Golems with a project go in the order of their projects (the Projects page's priority).
2. Golems with no project go below them, in the workspace order (Golem Priority, or `gw workspace --order a,b,c`; 1 is the top).
3. Then by when they were launched.

When you move a project or a workspace, these places update by themselves.

## The Golem Priority page

Open **Golem Priority** in the sidebar. Across the top, **Resulting run order** shows every golem in the order its tests and builds get slots: standing golems first, then the list, launches waiting for room after their bucket's golems, routine golems last. Golems show by their title, as on the Board; point at one to see its name.

Drag a golem by its handle (⠿), in the run order or in the Golems list, to change its place. A line shows where it would land.

Under the run order is every input that decides the order:

- **Workspace order** and **Project order**: drag a row, or use its arrows.
- **Golems**, in Urgent, Normal and Background bands, each with its place and why it is there. Pick a bucket, move a golem with its arrows or Alt+Up and Alt+Down, drag it within its band or into another band, or click **Unpin** on one you placed. A drop on a band's heading puts it at the top of that band; a heading repeated on a later page takes no drop.
- **Waiting to launch**: launches the launch queue holds, with **Start now** and **Cancel**.
- **Waiting lift**: how far a waiting test or build moves up, and after how long. Change the numbers, add a step, or remove one. **Look ahead** shows how far each waiting job will have moved up by then; it changes nothing.
- **Bucket rules**: the rules in `config.json` (`slots.priorities`) that pick a bucket, with the golems each one places now. Edit them in the file.

A list of more than 25 shows a page at a time. To drag a row to another page, hold it over **Next** or **Previous** until the page turns.

Each change shows its result in the run order at once, marks the golems it moves and saves nothing. Click **Apply** to save them all together, or **Reset** to drop them. If the list changed while you looked, Apply says so and shows the preview again on the new list.

## Your own order

The Board shows the list in three groups: Urgent, Normal and Background. Drag a card inside its group to change its place. Drag it into another group to change its bucket too: the group is outlined, a line says where the golem would run and how many golems move, and each card shows its new place. Let go to save, or press Esc to put the card back.

From the keyboard, Alt+Up and Alt+Down move the card you are on one step. At the edge of its group, the next step takes it into the group beside it.

If the list changed while you moved a card to another group, nothing is saved and the Board says so. Move it again.

A golem you place yourself stays where you put it. Golemworks fits the golems it places around yours. `gw priority <golem> <place>` and a drag on the golem tabs change the place only, never the bucket.

## Golems off the list

Two kinds of golem keep no place on the list, so a golem you put on top is #1:

- **Standing golems** run all the time for the whole fleet, such as the merge steward. They have their own Standing golems section on the Board, above the golem list, with a Standing tag instead of a place. Their tests and builds go before every other golem's, Urgent included.
- **Routine golems** (watchers) are listed under Routine Golems. Their tests and builds wait behind every other golem's.

Make a golem standing with `gw standing <golem> on`, or launch one with `gw launch --standing`. Only you or the Overlord can do this. To put it back on the list, click **Return to your order** on its card, or run `gw standing <golem> off`. It goes back where Golemworks' rules place it.

A standing or routine golem cannot be dragged, given a place or put in a bucket. Golemworks says how to put it back on the list instead.

## Why a golem is where it is

    gw priority

lists the standing golems, then every golem on the list, bucket by bucket, with its place and why it is there, then the routine golems: placed by you, its project's place in the project order, or its workspace's priority. It also says why the golem is in its bucket (set by you, a routine golem, an urgent task, or a rule in `config.json`) and which tests or builds it holds or waits for, with the waiting lift. `gw priority --json` gives the same list for scripts.

## Waiting on you follows the list

Under Waiting on you, golems' questions, approvals and gates are listed in the golems' order: an Urgent golem's card comes before a Normal golem's, and inside a bucket the golem higher on the list comes first. Each card shows its golem's place, such as "#3 · Urgent". What holds up every golem comes first: golems paused, Golemworks stopped updating, or the Overlord's own question. A standing golem's cards come next, tagged Standing, and a routine golem's come last. An Overlord's request that is for no golem, such as a PR to OK, goes at the end of the bucket its own priority matches: urgent or high with Urgent, normal with Normal, low with Background. Your own tasks stay below the golems' cards. Your phone lists them in the same order.

## Waiting moves a job up

A test or build that waits 60 minutes for a slot moves up 2 places, and one waiting 120 minutes moves up 4. After 3 hours it goes to the top of its own bucket. You can change these numbers on the Golem Priority page. It never moves into a higher bucket, so old work cannot pass an urgent fix.

`gw slot` lists who holds the slots and who waits, with each waiter's bucket and place.

## A quiet window for a big test run

A nightly or release test run gives cleaner results with nothing else running beside it. You, the Overlord, or the standing merge steward can book a quiet window:

    gw slot quiet --for 60 --why "release tests"
    gw slot quiet --end

Jobs already running finish. Until the window ends, new tests, builds and installs wait, and each says whose window it waits for and until when. Only the booker's own jobs start, and those of a golem set to Urgent: by you, by the Overlord, or by a bucket rule with priority 1 in `config.json`. A golem that is Urgent only because of its task waits like the rest. `gw slot` shows the open window, who booked it, and why.

To let a golem that runs a release book one too, name it. It may book until it closes:

    gw slot quiet --allow release-golem

A window lasts 90 minutes at most, or 120 for the nightly run. A nightly you start by hand books its own only from a Golemworks terminal. It also ends when the golem or the Golemworks terminal that booked it closes, and after the computer restarts. One booked from a terminal outside Golemworks lasts until its time or until you end it. `gw slot quiet --end --all` ends every open window. The nightly run books its own window and ends it when its tests are done. `gw release e2e` does the same when someone who may book runs it.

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

From 15 minutes before the daily factory review, the last free place in its workspace is kept for the review. A queued golem that would take that place waits, an Urgent one too, and so does a parked golem that something wakes. So do messages to an open golem whose next turn would take it, except the ones you send. `gw launch --now`, `gw queue start` and your own `gw resume` still start a golem at once. See "Flows and gates".

To stop the parking but keep the waiting, set `caps.parkOverCap` to false in `config.json`. `caps.parkAfterMinutes` changes the 5 minutes.

## On your phone

Open Golem Priority from Fleet. It shows the same run order with the same reasons. **Run order** moves golems and changes their buckets, **Order** moves projects and workspaces, and **Rules** changes the waiting lift. Each change shows the new order first; Apply saves it after Face ID, and Reset drops it. Launches waiting to start can be started, canceled or moved there too.

Fleet groups golems into Urgent, Normal and Background, as the Board does. The run order reaches your phone only encrypted, so your phone needs encryption set up.

# Flows and gates

A flow is a list of steps a golem follows. A gate is a step that holds the golem until you approve it.

## Flows you start with

| Flow | For |
|---|---|
| Standard task | The built-in flow, used when a workspace has no default |
| Change in a repo | A code change in its own worktree, tested, opened as a pull request |
| Research and write up | A question answered from sources and written up |
| Quick task | A small, clear job done and checked |
| Map a repo | Built in: builds a repo's architecture map when a golem asks for one |
| Verified change | Built in: a code change planned, built, tested, reviewed by fresh reviewers, checked where people use it, merged and checked again live |
| Plan, approve, build in slices | Built in: a plan you approve, then a larger change as several pull requests, each merged before the next |
| Research and answer | Built in: a question, an audit or a check, reading only |
| Measure a change | Built in: a change whose result is a number, measured the same way before and after |
| Merge steward | Built in: one golem gets a repo's open pull requests ready to merge, one by one, and never merges them |

Change in a repo, Research and write up and Quick task are added by first-time setup. The built-in ones are in every install. Each is added once: edit one and your version stays, delete one and it stays deleted, and a flow of yours with the same id is never touched.

Two of them wait at a gate. Verified change waits for its pull request to merge, and Plan, approve, build in slices waits for you to approve the plan. The others have no gate until you add one.

### The merge steward

When several golems open pull requests in one repo, each merge can break the next. Launch one golem on Merge steward with the repo in its brief. It takes the pull requests golems wrote, oldest first: it brings each up to date, fixes clear conflicts, runs the repo's tests, has the change reviewed and posts a comment that says it is ready, at which commit and what ran. You merge, or the Overlord does where you let it. A person's pull request only gets a comment from it, never a push. It runs only when you launch it, and stops when its list is merged or handed back.

### The review round

Verified change, Plan, approve, build in slices and Merge steward have fresh reviewers read each change before it is called ready. Each reviewer uses tokens. To turn that off, use "Review round in flows" in Settings > Flows, or run `gw settings review-round off`. `gw settings review-round on` brings it back. Golems already on a flow follow the change from their next step.

## Use a flow

Pick it in "Flow" when you press "Launch Golem", or choose "None". On a running golem's card, use "Start flow" or "Change flow", and choose a starting step or "Let the golem decide". "Pause flow", "Resume flow" and "Open flow" are on the card too. To take a flow off, press "Change flow", then "Remove flow". The card shows the step the golem is on.

## Make or change one

Only you or the Overlord can change flows and steps. A golem that wants a change asks the Overlord.

Open the Flows page. Use "New flow" or "New step", or "Edit", "Duplicate" and "Delete" on a row. The steps are a table under a heading per workspace: click a header to sort, or a row to edit that step. A flow has a name, a description, an optional workspace and its steps in order. Flows share steps, so editing a step changes every flow that uses it. A golem already running keeps the version it started with.

| Step field | Use |
|---|---|
| What the step does | Instructions, One skill, Skills in order, Loop, or Gate |
| Instructions | What to do. For a gate, what you are approving |
| Done when | How the golem knows the step is finished |
| Warn after | Minutes before the step's time is highlighted. Empty means 30 |
| Check command | Optional. The step is done only when this command succeeds. Run from the golem's starting folder, it runs in the golem's worktree. Not for gates. On Windows, a command that runs a script or program kept in its own folder needs `.\` in front: `.\check.cmd`, not `check.cmd`. `node check.js` and programs found on your PATH need no change. |

After a gate that waits for the merge, a check looks at the pull request that passed the gate, also when the worktree is gone. To check another one, the golem names it: `gw step self <n> --pr <number>`.

A golem sometimes adds a follow-up pull request that merges while its flow is still on an early step. When it reports the next step with `--pr`, the checks before the flow's first merge gate pass without running if that pull request is its own, merged into the main branch, and your merge steward (a golem whose name ends in `merge-steward`) had said it was ready at exactly the commit that merged. Otherwise the checks run, and `gw step` says why.

With the `flows.rerunCutChecks` setting on (it ships off), if golemd restarts while a check runs, for example for an update, it runs the check again by itself once it is back, and the golem's step moves when it passes. A test the check waits to run keeps its place in the line for a heavy slot. After a fourth restart in the same check, the check fails and the golem reports the step again.

A check's time limit counts only the time it runs. While a test it starts waits in the line for a heavy slot, `gw step` shows "waiting for a heavy slot (3rd of 9 in line)" and that time is not counted. The wait has its own limit, 8 hours by default (the `flows.checkQueueCapMinutes` setting, 0 for none); past it the check fails and says it waited too long for a slot.

## Loops

A Loop step repeats: "until" its done check holds, or once for "each" item of a list, up to its pass limit. It can also list the steps one pass runs (for example Build, Test, PR, Merged) and say what a pass is called (for example "Slice"). Both are optional; a loop without them works as before.

A golem reports a loop like this:

| Command | What it records |
|---|---|
| `gw step self 4 --pass 3` | Pass 3 starts. A golem reaching the loop is already on pass 1 |
| `gw step self 4 --of 11` | The loop has 11 passes. The pass limit becomes 13 (11 plus 2) when that is more than the step's own |
| `gw step self 4 --label "Off switch"` | The current pass's name |
| `gw step self 4.2` | The pass is on its second step inside the loop |
| `gw step self 4.4 --pass 2` | Pass 2 reached its fourth step, for example its PR merged while pass 3 is being built. The golem stays where it is, on pass 3 or on a step after the loop |
| `gw step self 4` | The next pass. The golem's first report of a loop it was launched onto, or moved into by a gate approval or the operator, joins pass 1 instead; after the operator starts a pass, the golem's next report joins that pass |

Add `--pr <number>` to name the pass's pull request; on its own it stays on the current pass. A label or total is always recorded, even past the pass limit; only a new pass is refused there. `gw flows runs <golem>` shows where it is, for example `4/6 slice 3 of 11 · Test`.

Where you see it:

| Where | What it shows |
|---|---|
| The Board card | One line under the step bar: "↻ Slice 3 of 11 · Test" and a mark per pass, the done ones filled |
| The golem's tab | The same line with the pass's name, the steps inside the pass (done, current, still to come) and each earlier pass with its PR and the step it reached |
| Mobile | The same line on the golem's card: "↻ Slice 3 of 11 · Test" |
| Flows | A loop that lists its steps is drawn as a dashed loop around them in the flow's chain: "↻ Build › Test › PR › Merged · at most 10" |
| Completed | The loop's pass count in its own word, for example "11 slices" |

In the step editor, a Loop step has "Steps inside each pass", one per line, and "A pass is called". Leave both empty for a plain loop.

## Add a gate

1. Create a step and set "What the step does" to "Gate (the operator approves)". The operator is you.
2. Say in "Instructions" what you want to approve.
3. Add it to a flow where the golem should stop, such as before it pushes.

## Answer a gate

The golem stops and its card shows the gate. It cannot approve its own gate, and neither can another golem, except the Overlord or the golem that launched it.

If that refuses a golem it should not, run `gw settings --gate-guard off` in a terminal outside Golemworks: any golem but the gate's own then answers it, and each one is logged. `gw settings --gate-guard on` puts the rule back. Only you can change it; a golem cannot.

| Where | Approve | Send back |
|---|---|---|
| The card | "Approve" | "Reject", then say what to change |
| Waiting on you | "Approve" | Type the reason and press "Send" |
| A terminal | `gw flow <golem> approve` | `gw flow <golem> reject --note "<what to change>"` |

After a rejection the golem reworks the step and asks again. See "Asks and approvals".

## What a gate's card shows

Under Waiting on you, on the computer and on your phone, a gate's card says what you approve in one plain sentence, such as "Approve the plan: one busy state everywhere. Approving lets the golem build 4 slices, each its own PR." Below it are up to 4 key points, such as the slices, the cost or the risk, and an "Open the plan" button for the page to read first. The golem writes these when it reaches the gate:

`gw step self <n> --goal "<what approving starts>" --page <link> --point "<key point>"`

A golem that gives none of them still shows a card: its title, a short ask, and the last page link it sent the Overlord, if any.

A gate can insist on its page. Turn that on for a step with `gw flows step edit <step> --page on`. A golem that then reports the gate without `--page` is refused and told to attach the page first, so the gate never reaches you without one.

A golem waiting at a gate may stop itself to free the machine. Your Approve or Reject starts it again with your decision.

When the `flows.gateWaits` setting is on (it ships off), Golemworks counts a golem as waiting on a gate while the gate holds, even if its session is still running: on a merge or review when GitHub can pass the gate, otherwise on you. The step's timer shows that time as waiting for approval or for GitHub, not as idle, and the factory review counts it under that reason. After a rejection the golem is reworking, so the gate's wait ends until it asks again.

## Let GitHub pass a gate

A gate can also pass when a reviewer approves the golem's pull request on GitHub, or when the pull request merges. You do not have to press Approve.

1. Export your flows with `gw flows export <file>`.
2. In the file, add a `github` line to the gate step: `"github": { "until": "approved", "from": ["alice"] }`. Use `"until": "merged"` to wait for the merge instead. Leave out `from` to accept an approval from anyone but the pull request's author.
3. Run `gw flows import <file> --replace`.

The golem reports the gate with its pull request: `gw step self <n> --pr <number>`. The pull request must be open. One exception: a gate that waits for the merge passes at once if the pull request has already merged, as long as the golem opened it during this flow from a worktree it created with `gw worktree add` (the worktree's own branch, or another branch it switched to there for a second pull request). Golemworks then checks GitHub every 3 minutes. The card says "Waiting on GitHub", and the gate does not show under Needs you. If the golem reports the gate again with another pull request, Golemworks watches the new one instead.

Only a reviewer's latest decision counts: an approval followed by "request changes" does not pass the gate. Bots never count unless you name them in `from`.

When the approval or merge comes, the golem moves to the next step. If it was parked or had stopped, Golemworks starts it again and tells it what happened. If the pull request is closed, or nothing comes for 7 days, the gate goes back to you. You can still approve or reject it yourself at any time.

Reviewer names stay on your computer.

## Watch a risky merge

When a pull request merges while the AI judge graded its Risk 3 or lower, or `gw pr check` called it high risk, Golemworks adds a step called Post-merge watch to the golem's flow, right after Verify live. This covers Golemworks' own repositories.

On that step the golem writes down what would show the risk happening and how to switch the change off, checks those signals every hour or few, and rests in between. If the risk shows up, it switches the change off or opens a fix at once and tells the Overlord.

The step lasts until the next nightly test run has finished and at least a day has passed since the merge. Until then the card says "Watching PR #<n> until <time>", and the golem cannot move past the step. You can move it on early: click the next step in the golem's step bar and press **Move on to this step**. The Overlord can too. To stop adding the step, set `"postMergeWatch": { "enabled": false }` in config.json.

## Go back or skip a step

A golem that has to redo earlier work, such as a follow-up pull request asked for after merge, moves back with `gw step self <n> --reason "<why>"`. The reason is kept with the flow's history.

A golem can skip only a step it added to its own run. To skip one of the flow's own steps, such as the live check when you close a golem out before its merge, click the step in the golem's step bar, on its card or above its terminal, write why and press **Skip this step**. The step shows as skipped, not done. Skipping a step behind or ahead of the golem leaves it where it is; skipping the step it is on moves it to the next one. A gate is never skipped: approve or reject it instead.

The same window has **Move on to this step** and **Go back to this step**, which move the golem there. Moving on counts the steps in between as done without running their checks, and approves any gate among them: the window names those gates before you press. The golem is told what you did and why, and a parked one starts again when you move it.

## Share flows

`gw flows export <file>` saves your flows and `gw flows import <file>` adds them.

## How the daily review changes flows

The factory review reads what slowed golems down and proposes fixes. It is off until you turn it on, because it uses Claude: tick **Review my golems' work every day** at the end of setup, turn on **Daily factory review** in Settings > Flows, or run `gw settings factory-review on`. `gw settings factory-review off` stops it. It runs at 5:15 each day, or when the computer next wakes, and you can change the time under Routine Golems on the Board. To run it once, use `gw factory-review run`. When the workspace is at its cap of golems, the review's golem waits in the launch queue (`gw queue list`) instead of failing, and only one review a day waits there. From 15 minutes before its time, Golemworks keeps the workspace's last free place for it. Queued golems wait, and `gw queue list` says what the place is kept for and until when. An open golem finishes the turn it is in, but messages to it wait if its next turn would take that place, and its card on the Board says so. The hold ends when the review starts, or 15 minutes after its time, and the messages then go in by themselves. These open golems never wait: the Overlord, a merge steward, a golem at a nightly, a release or a merge, one that holds a test slot, and one you wrote to, answered, or gave a gate decision in the last hour. They can still fill the workspace, so the review may wait a few minutes.

Each run has a token limit of 3,000,000 tokens, about twice the largest run of its first month. A review that reaches it is asked to stop and write up what it has, and is closed five minutes later. Its report then says the limit was hit.

Each fix that would change a flow, a step or a rule is then checked blind. A second golem gets only the proposed change and real past runs and feedback it would touch, never the review's reasoning, and tries to find a case where the change would go wrong. The report ends with each change's result. One that passes ships the usual way: a pull request your Overlord merges. One that fails does not ship, and the report names the case it failed on.

`gw settings --factory-blind-check off` turns the blind check off, so proposed changes go to your Overlord unchecked as before; `on` turns it back on. Only you can change it, and it applies to the next review.

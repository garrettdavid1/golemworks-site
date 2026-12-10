# Plans and Claude accounts

Golems use your own Claude plan or API key. Many golems working at once reach plan limits sooner, and work then pauses until the limit resets.

## Usage meters

The bottom of the sidebar shows bars for your plan and your computer.

| Bar | What it shows |
|---|---|
| Weekly | How much of your weekly plan limit is used |
| 5-hour window | The 5-hour limit. Off by default: turn on "Show the 5-hour usage window" in Settings > General |
| Disk and Memory | Space and memory on this computer |

The mark on a plan bar is the even pace: where you would be if you spread use evenly. A bar turns amber when you are ahead of it and red at 95%. The numbers come from your golems, so a bar can be empty until a golem has replied. `gw usage` prints plan usage.

At 90% usage, launches nobody asked for, such as scheduled ones, are refused. A launch you make yourself only warns.

## More than one Claude account

Open Settings > Claude accounts.

1. Choose "Add a Claude account" and give it a name.
2. A tab opens. Sign in there.
3. Check that the account says "signed in".

| To do this | Use |
|---|---|
| Run one workspace on its own account | `gw workspace <workspace> --account <name>` |
| Send new launches elsewhere | "Use for new launches" |
| Move every golem to another account | "Move everything to", then click again |
| Keep an employer's account apart | Tick "Employer account" and list its workspaces |
| Remove an added account | Remove. It signs out and moves that account's folder aside |

Golemworks does not switch accounts on its own unless you ask it to. You can set "At N% weekly, move everything to" an account. At that point token saving turns on and Waiting on you offers the move. Nothing moves until you tap it.

Tick "Automatic" on that rule (or add `--auto` to `gw account failover`) to skip the tap. Past the percent, each golem on the account moves, including golems in workspaces set to it. Each moves to the other account when it next gets work. A golem never moves in the middle of a turn or while a deploy runs in the background. New launches that would start on the account start on the other one. After the account's week resets, golems go back the same way. The Overlord is told when each happens.

Check two settings on each account:

| Setting | What it means |
|---|---|
| Permission mode | How much golems may do without asking. Until you pick one, golems use Claude Code's normal mode, shown as "Ask before tools". "Bypass permissions" lets them act without asking |
| Remote Control for its golems | Turns on Claude Code's Remote Control for those golems. It is on for the built-in account and off for added ones |

## Token saving

Turn it on in Settings > General, or run `gw tokens save on`. It is off by default. While it is on:

| What | Change |
|---|---|
| New golems | Use Sonnet, one effort level lower. Work such as review, diagnosis or planning keeps its model |
| Automatic launches | Wait |
| Idle golems | Are asked to close out after 15 minutes |
| Routine Golems (golems that keep checking on something) | Check half as often |

Running golems keep their model. Turn it off with `gw tokens save off`. `gw tokens` says whether it is on, since when, and who turned it on.

The "At N% weekly, move everything to" rule also turns token saving on. Token saving the rule turned on goes off by itself once that account's weekly limit resets, or once its usage is back under the rule (say you raised the percent). The Overlord gets one Chat message saying so. Token saving you turned on yourself stays on until you turn it off. If the rule turned it on and you then run `gw tokens save on`, it counts as yours.

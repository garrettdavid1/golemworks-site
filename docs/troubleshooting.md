# When something is wrong

Start with `gw status`. It says whether golemd is running and how many golems need you.

## The app and golemd

| Problem | Try this |
|---|---|
| "golemd unreachable, retrying" | Wait a minute. Close the window and open Golemworks again. Then try `gw restart` |
| Golemworks seems stuck | Settings > golemd > "Restart golemd" |
| Still failing | Settings > golemd shows where the log file is |
| Stray processes slow the computer | Run `gw doctor` |
| An update failed | The app goes back to the previous version. Settings > golemd shows the reason |

## Setup and golems

| Problem | Try this |
|---|---|
| Claude Code "Not found" | Install it from code.claude.com, open a new terminal, run `claude` once, then press "Check again" |
| "Not signed in" | Run `claude` and sign in, then press "Check again" |
| git "Not found" | Install it from git-scm.com |
| `gw` is not recognized | Open a new terminal. Add it in setup's "gw on PATH" step |
| Golems fail to start on Windows | Smart App Control may be blocking this build, which is not code-signed |
| A launch says Claude Code is "probably mid-update" | Claude Code was replacing itself. Golemworks waits up to 30 seconds for the update to finish; if it takes longer, launch again in a minute |
| A golem says Needs you | Open it and answer. It may be asking you to trust a folder |
| A golem stopped working | Check the usage bars. At a plan limit, work pauses until the limit resets |
| A golem exited or is Parked | Press Resume, or run `gw resume <golem>` |
| Several exited without you closing them | Run `gw resume --all` |
| Golems did not come back after a restart | Resume each from its card |
| A "Golems paused" banner shows | Unpause |
| Tests or a build wait in a queue | Only so many run at once. See the "Heavy-job slots" setting under Settings > General. Short runs (up to 8 test files) and installs whose packages are already downloaded use a separate quick line, so they rarely wait behind long ones. After a few stuck jobs Golemworks lowers how many run at once for a while; `gw slot` says so, and `gw settings --heavy-floor 2` keeps that limit from dropping below two (it never goes above Heavy-job slots, and a second job still waits while memory is short) |
| A test or build was ended as hung | Golemworks ends a run that prints nothing, uses no CPU and writes nothing to its log for 10 minutes. A run that is only reading or writing the disk is ended after 40 minutes at most. `gw testd start` waits longer to start when the computer is busy |
| A golem's worktree lost its node_modules | Its branch was merged and the golem sat idle for 30 minutes, so Golemworks freed that disk space. The files you changed are still there. Run `gw worktree add <name>` again to reinstall. `gw worktree free-merged <golem>` frees them right away |
| A golem says it can't share how Golemworks is built | Golems help you use Golemworks and do your own work, but they don't explain, show or copy how Golemworks itself works inside. For how to use it, run `gw docs` or ask a golem to look it up there |

## Phone

| Message | Try this |
|---|---|
| Not paired | Pair in Settings > Mobile |
| Not connected, retrying | Check this computer's internet connection and that golemd is running |
| Revoked from Mobile | Pair again |
| This computer isn't approved yet | Approve it in Settings > Account |
| A pairing code is refused | A code works once, for 10 minutes. Get a new one |

## More help

See "Asks and approvals".

See "Plans and Claude accounts".

See "Phone".

See "Browser extension".

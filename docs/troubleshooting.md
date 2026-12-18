# When something is wrong

Start with `gw status`. It says whether golemd is running and how many golems need you.

## The app and golemd

| Problem | Try this |
|---|---|
| "golemd unreachable, retrying" | Wait a minute. Close the window and open Golemworks again. Then try `gw restart` |
| Golemworks seems stuck | Settings > golemd > "Restart golemd" |
| A button says "Still waiting on Golemworks" | It was pressed a minute ago and Golemworks has not answered yet; the buttons came back, but the request may still finish. Look whether it took effect (for example, the revoked computer is gone from the list) before pressing again |
| golemd does not answer at all, and `gw restart` says "golemd is not running" | Run `gw restart --force`. When golemd still holds its port but has not answered for 30 seconds, it ends that one process (your golems keep running) and starts a fresh golemd. With `gw watchdog install` and `"watchdog": { "endSilent": true }` in config.json, the watchdog does the same by itself after about 2 minutes of silence and tells the Overlord; that is off by default, and off the watchdog only alerts |
| Still failing | Settings > golemd shows where the log file is |
| Stray processes slow the computer | Run `gw doctor` |
| You turned on the walk helper, and now golemd's log keeps naming it, or a `gw` command is refused because golemd could not tell which program sent it | Run `gw settings --walk-helper off` in a terminal outside Golemworks: golemd stops its PowerShell helper and finds the program the slower way, as before. It is off until you turn it on with `gw settings --walk-helper on`. Only you can change it; a golem cannot |
| Since an update, golemd's checks of which program sent a request, or which processes to end, fail or run slowly | Run `gw settings --system-shell off` in a terminal outside Golemworks: golemd's process queries go back to the PowerShell they ran before (a `pwsh` on PATH first), and golemd's log records the change. `gw settings --system-shell on` puts System32's Windows PowerShell back; it is on by default. Only you or the Overlord can change it; a golem cannot |
| Since an update, a golem's launch or restart is refused for its title, model, effort, env or options, a workspace setting is refused or missing from its golems, or a golem restarted into a new, empty conversation | Run `gw settings --launch-checks off` in a terminal outside Golemworks: those checks then only write a warning to golemd's log and let the start through, a workspace's settings and env reach its golems as saved, and a restart reopens the last conversation, as before. To fix one setting instead, remove it with `gw workspace <name> --setting <key>=null`. `gw settings --launch-checks on` puts the checks back; they are on by default. Only you or the Overlord can change it; a golem cannot |
| An update failed | The app goes back to the previous version. Settings > golemd shows the reason |
| A command of yours, or a golem's, is refused with "pane token counts only from inside its own terminal" or "no operator proof" when it should work | The token guard is on (it is off by default). Run `gw settings --token-guard off` in a terminal outside Golemworks: a golem's token then counts from anywhere and your proof is refused only inside a golem's terminal, as before. `gw settings --token-guard on` puts the rule back. Only you can change it; a golem cannot |

## Setup and golems

| Problem | Try this |
|---|---|
| Claude Code "Not found" | Install it from code.claude.com, open a new terminal, run `claude` once, then press "Check again" |
| "Not signed in" | Run `claude` and sign in, then press "Check again" |
| The Board says the Overlord can't start because Golemworks can't find Claude Code | Install Claude Code from code.claude.com; the Overlord starts on its own within a few minutes. On a Mac or Linux, Golemworks looks on its own PATH, on the PATH your terminal gets, and in the folders Claude Code installs to (~/.local/bin, ~/.claude/local, /opt/homebrew/bin, /usr/local/bin and npm's global folder). If `claude` works in your terminal but the Board still says this, restart golemd (Settings > golemd > "Restart golemd", or `gw restart`) so it reads your terminal's PATH again. `gw doctor` shows the same reason |
| git "Not found" | Install it from git-scm.com |
| A setup check says "No answer in time" | The program is there but was slow to answer, as a first run often is while the computer checks a newly installed program. Setup already asked twice. Wait a minute, then press "Check again"; if it keeps happening, run it once in a terminal (`claude --version` or `git --version`) and accept anything the computer asks |
| `gw` is not recognized | Open a new terminal. Add it in setup's "gw on PATH" step |
| Golems fail to start on Windows | Smart App Control may be blocking this build, which is not code-signed |
| A launch says Claude Code is "probably mid-update" | Claude Code was replacing itself. Golemworks waits up to 30 seconds for the update to finish; if it takes longer, launch again in a minute |
| A golem says Needs you | Open it and answer. It may be asking you to trust a folder |
| A golem stopped working | Check the usage bars. At a plan limit, work pauses until the limit resets |
| A golem exited or is Parked | Press Resume, or run `gw resume <golem>` |
| Several exited without you closing them | Run `gw resume --all` |
| Golems did not come back after a restart | Resume each from its card |
| A "Golems paused" banner shows | Unpause |
| A test run says it ended processes it left running | A test left something running after it finished, such as a test server, so Golemworks ended it. Otherwise it would keep using memory and could lock the folder. If a run is meant to leave a program running, start it with `GOLEMWORKS_KEEP_LEFTOVERS=1` set. |
| Tests or a build wait in a queue | Only so many run at once. See the "Heavy-job slots" setting under Settings > General. Short runs (up to 8 test files) and installs whose packages are already downloaded use a separate quick line, so they rarely wait behind long ones. After a few stuck jobs Golemworks lowers how many run at once for a while; `gw slot` says so, and `gw settings --heavy-floor 2` keeps that limit from dropping below two (it never goes above Heavy-job slots, and a second job still waits while memory is short). `gw settings --heavy 4` sets Heavy-job slots from the command line. At most two full test runs (`pnpm test` or `npm test` with nothing after it) go at once, so a third waits even with a slot free; `gw slot` marks it "full-suite cap". `gw settings --full-suites 3`, the "Full test suites at once" setting under Settings > General, or `slots.fullSuites` in config.json changes that number at once, no restart: a raised number lets a waiting full test run start within seconds, and a lowered one stops no run already going. Golemworks logs each change it picks up from config.json, and ignores (and logs) a value that is not a whole number from 1 to 32. A second full test run from the same folder is refused at once with the run already going there, and a queued run whose golem's Claude session ended is dropped; both exit with 127 having run nothing, and the golem's resume message names a dropped run with its log. `gw settings --one-suite-per-folder off` or `--drop-gone-sessions off` turns either rule off at once. A golem's or watch's full test run or e2e run that already failed 3 times in a row on the same commit, with no changes since, is refused too (exit 127): the message names what failed last time, and the golem fixes it and commits before running it again. A refused watch stops and its golem hears why. `gw slot allow-repeat <golem>` (you or the Overlord) lets one more through; `gw settings --repeat-suites off` turns the rule off. The heavy-job limit also drops while your virus scanner falls behind, when a file just written takes a second or more to read back, and `gw slot` names that as the reason. |
| A test or build was ended as hung | Golemworks ends a run that prints nothing, uses no CPU and writes nothing to its log for 10 minutes. A run that is only reading or writing the disk is ended after 40 minutes at most. `gw testd start` waits longer to start when the computer is busy |
| A golem says Golemworks stopped some of its processes | Programs the golem started kept using the processor, or held 8 GB of memory or more together, for minutes after the command that started them ended (3 minutes; 15 for ones still running under the golem's own command, and for memory only while the computer is low on it), so Golemworks ended just those programs and told the golem and the Overlord which ones and why. It never ends your browser, your editor, Golemworks itself, a golem's Claude, or anything a golem didn't start. Long processor-heavy work run with `gw slot run -- <command>` is never ended this way. `gw analytics machine` lists what was ended |
| The Overlord says the computer is overloaded | The computer stayed overloaded for 10 minutes and Golemworks found no golem program to end for it. The message names the busiest golems and programs, so the Overlord or you can decide what to close |
| The Overlord says the computer is low on memory | Memory stayed low for 3 minutes, or nearly ran out for a moment. The message names the golems and programs holding the most memory, including test runs started with `gw slot run`, which are never ended for it |
| A golem's worktree lost its node_modules | Its branch was merged and the golem sat idle for 30 minutes, so Golemworks freed that disk space. The files you changed are still there. Run `gw worktree add <name>` again to reinstall. `gw worktree free-merged <golem>` frees them right away |
| A Claude pane opened by hand, by a script or a golem, is refused with "only the operator opens a Claude pane by hand" | Golems start with `gw launch`. It happens only with the pane guard on. If a tool of yours needs it, run `gw settings --pane-guard off` in a terminal outside Golemworks: any caller opens one again, as before, and each one is logged. `gw settings --pane-guard on` puts the rule back. Only you can change it; a golem cannot |
| A golem says it can't share how Golemworks is built | Golems help you use Golemworks and do your own work, but they don't explain, show or copy how Golemworks itself works inside. For how to use it, run `gw docs` or ask a golem to look it up there |

## Phone

| Message | Try this |
|---|---|
| Not paired | Pair in Settings > Mobile |
| Not connected, retrying | Check this computer's internet connection and that golemd is running |
| Revoked from Mobile | Pair again |
| This computer isn't approved yet | Approve it in Settings > Account |
| A pairing code is refused | A code works once, for 10 minutes. Get a new one |
| Could not reach the hub while pairing | Check this computer's connection, then click Pair with Mobile again with the same code: if the hub took it, pairing finishes |
| Mobile lists the computer as Not connected yet, but the computer still asks you to pair | Click Pair with Mobile again with the same code. If that is refused, revoke the computer in Mobile (Settings > Mobile), get a new code and pair again |

## More help

Write to support@golemworks.app for anything these pages don't answer: setup trouble, a lost sign-up link, billing or a refund. Say which computer you use (Windows or Mac) and what you see.

See "Asks and approvals".

See "Plans and Claude accounts".

See "Phone".

See "Browser extension".

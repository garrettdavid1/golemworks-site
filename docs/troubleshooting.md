# When something is wrong

Start with `gw status`. It says whether golemd is running and how many golems need you.

Golemworks also checks its own setup: when it starts, every 5 minutes, and whenever the Overlord fails to start. It checks that Claude Code is installed and signed in, that Git is installed, that it can write to its data folder, that the drive has at least 2 GB free, that the Overlord runs, and that setup was finished. An Overlord that stops is started again by itself, up to 3 times in 15 minutes; if it keeps stopping, its card has a Resume button and the last thing it said. What else it can fix by itself it does: it reads your PATH again, so a Claude Code or Git you just installed is found without a restart. Anything else shows on Waiting on you (on the phone too) as one card with the one thing to do, such as "Install Claude Code" or "Sign in to Claude Code". The card goes away by itself once it is fixed. Only the cause gets a card: with Claude Code missing you see "Install Claude Code", not also a sign-in card. When the Overlord can't run, the card also buzzes your phone, because nobody else could tell you.

`gw doctor` runs the same checks now and prints each one: ok, fixed (and what it did), or needs you (and the step). It exits 1 while something needs you (stopped updates count too), or when golemd could not run the checks. `gw doctor --fix` also runs the fixes, and `gw doctor --history` lists what was found, what was tried and when each problem cleared.

## The app and golemd

| Problem | Try this |
|---|---|
| "golemd unreachable, retrying" | Wait a minute. Close the window and open Golemworks again. Then try `gw restart` |
| Golemworks seems stuck | Settings > golemd > "Restart golemd" |
| A button says "Still waiting on Golemworks" | It was pressed a minute ago and Golemworks has not answered yet; the buttons came back, but the request may still finish. Look whether it took effect (for example, the revoked computer is gone from the list) before pressing again |
| golemd does not answer at all, and `gw restart` says "golemd is not running" | Run `gw restart --force`. When golemd still holds its port but has not answered for 30 seconds, it ends that one process (your golems keep running) and starts a fresh golemd. With `gw watchdog install` and `"watchdog": { "endSilent": true }` in config.json, the watchdog does the same by itself after about 2 minutes of silence and tells the Overlord; that is off by default, and off the watchdog only alerts |
| Still failing | Settings > golemd shows where the log file is |
| Stray processes slow the computer | Run `gw doctor` |
| A Waiting on you card says Install Claude Code, Claude Code gives an error, Sign in to Claude Code, Install Git, Git gives an error, Free up disk space or Golemworks can't save its data | Do the one step on the card, on this computer. Golemworks checks again every 5 minutes and removes the card by itself; `gw doctor --fix` checks at once |
| A card says Pair this computer again | This computer was removed from your Mobile account. Open Settings > Mobile here and enter a new code from Mobile. If you removed it on purpose, press Dismiss |
| A card says Can't reach Golemworks online | Check this computer's internet connection. Your golems keep working; Mobile is out of date until the link is back. Golemworks keeps trying and removes the card by itself |
| A card says This computer isn't approved yet | The request ran out twice, 10 minutes each. With Mobile at hand, open Settings > Mobile on this computer, press Try again, and check that both screens show the same code. If you don't want to approve it, press Dismiss |
| A card says Restart Golemworks | Golems keep working, but the next restart interrupts them. When they are between turns, open Settings > golemd and press Restart golemd. If the card says Golemworks can't reach its golems and comes back after that, restart the computer |
| A card says Reinstall plugins | The card names the plugin whose files are gone. Open Settings > Plugins and press Update next to it. For golemworks-core, install Golemworks again |
| You turned on the walk helper, and now golemd's log keeps naming it, or a `gw` command is refused because golemd could not tell which program sent it | Run `gw settings --walk-helper off` in a terminal outside Golemworks: golemd stops its PowerShell helper and finds the program the slower way, as before. It is off until you turn it on with `gw settings --walk-helper on`. Only you can change it; a golem cannot |
| Since an update, golemd's checks of which program sent a request, or which processes to end, fail or run slowly | Run `gw settings --system-shell off` in a terminal outside Golemworks: golemd's process queries go back to the PowerShell they ran before (a `pwsh` on PATH first), and golemd's log records the change. `gw settings --system-shell on` puts System32's Windows PowerShell back; it is on by default. Only you or the Overlord can change it; a golem cannot |
| Since an update, a golem's launch or restart is refused for its title, model, effort, env or options, a workspace setting is refused or missing from its golems, or a golem restarted into a new, empty conversation | Run `gw settings --launch-checks off` in a terminal outside Golemworks: those checks then only write a warning to golemd's log and let the start through, a workspace's settings and env reach its golems as saved, and a restart reopens the last conversation, as before. To fix one setting instead, remove it with `gw workspace <name> --setting <key>=null`. `gw settings --launch-checks on` puts the checks back; they are on by default. Only you or the Overlord can change it; a golem cannot |
| "config.json could not be read", and a setting will not save | The settings file is damaged, often by a hand edit such as a missing comma. Golemworks changes nothing in it, so your settings are still there. The message names the line when it can. Settings > golemd shows the data folder: open `config.json` there, fix that line, then save the setting again. If golemd started while the file was damaged, it runs on its defaults and saves nothing: fix the file, run `gw restart`, then save the setting |
| An update failed | The app goes back to the previous version. Settings > golemd shows the reason |
| Since an update, the usage bars, the phone's feed, Settings > Extension or the Artifacts page go stale, `gw restart` keeps an older broker, or golemd's log names a failing write ("usage: could not save", "hub: feed state:", "hub: feed rows:") | Add `"asyncFiles": false` to config.json, then `gw restart`: golemd then reads and writes those files on its own thread. Tell the Overlord what you saw |
| Every golem's terminal closed at once, and golemd's log says "broker: connection lost" | The program that holds the golems' terminals ended. golemd's next log line says how: its exit code and what that code means (for example "ended from outside"), how long it ran, and its last memory figures. `broker.log` in the data folder (Settings > golemd) keeps the same line and a memory line every 15 minutes. Give that line to the Overlord. If since an update golems' terminals will not start at all, add `"broker": { "exitWatch": false }` to config.json: the next start runs that program without its exit recorder, as before |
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
| A launch says Claude Code is "probably mid-update" | Claude Code was replacing itself. Golemworks waits up to 4 minutes for the update to finish; if it takes longer, a queued launch tries again by itself and any other you launch again |
| Claude Code does not update | Golemworks updates it once a day and starts golems with Claude's own updates off. Installed with Homebrew: `brew upgrade claude-code`. With WinGet: `winget upgrade Anthropic.ClaudeCode`. To stop the daily update, turn off Update Claude Code on the Automatic page in Settings |
| A golem says Needs you | Open it and answer. It may be asking you to trust a folder |
| A golem stopped working | Check the usage bars. At a plan limit, work pauses until the limit resets |
| A golem exited or is Parked | Press Resume, or run `gw resume <golem>` |
| The Overlord stopped | Wait a moment: it comes back by itself. If its card says it keeps stopping, read the last line on the card, then press Resume |
| A card says the Overlord didn't start | Its Claude opened but never took its first message, and one fresh start did not help. Open the Overlord, press Close and choose "Start a fresh Overlord" |
| A golem says it stopped several times, so Golemworks no longer starts it | Read the last line on its card, then press Resume. `gw settings exit-loops off` turns this off, along with the Overlord's own restarts |
| A card says Finish setting up Golemworks | Open the Golemworks app on this computer and carry on with setup |
| Several exited without you closing them | Run `gw resume --all` |
| Golems did not come back after a restart | Resume each from its card |
| A "Golems paused" banner shows | Unpause |
| A test run says it ended processes it left running | A test left something running after it finished, such as a test server, so Golemworks ended it. Otherwise it would keep using memory and could lock the folder. If a run is meant to leave a program running, start it with `GOLEMWORKS_KEEP_LEFTOVERS=1` set. |
| Tests or a build wait in a queue | Only so many run at once. See the "Heavy-job slots" setting under Settings > General. Short runs (up to 8 test files) and installs whose packages are already downloaded use a separate quick line, so they rarely wait behind long ones. After a few stuck jobs Golemworks lowers how many run at once for a while; `gw slot` says so, and `gw settings --heavy-floor 2` keeps that limit from dropping below two (it never goes above Heavy-job slots, and a second job still waits while memory is short). `gw settings --heavy 4` sets Heavy-job slots from the command line. At most two full test runs (`pnpm test` or `npm test` with nothing after it) go at once, so a third waits even with a slot free; `gw slot` marks it "full-suite cap". `gw settings --full-suites 3`, the "Full test suites at once" setting under Settings > General, or `slots.fullSuites` in config.json changes that number at once, no restart: a raised number lets a waiting full test run start within seconds, and a lowered one stops no run already going. Golemworks logs each change it picks up from config.json, and ignores (and logs) a value that is not a whole number from 1 to 32. A second full test run from the same folder is refused at once with the run already going there, and a queued run whose golem's Claude session ended is dropped; both exit with 127 having run nothing, and the golem's resume message names a dropped run with its log. `gw settings --one-suite-per-folder off` or `--drop-gone-sessions off` turns either rule off at once. A golem's or watch's full test run or e2e run that already failed 3 times in a row on the same commit, with no changes since, is refused too (exit 127): the message names what failed last time, and the golem fixes it and commits before running it again. A refused watch stops and its golem hears why. `gw slot allow-repeat <golem>` (you or the Overlord) lets one more through; `gw settings --repeat-suites off` turns the rule off. The heavy-job limit also drops while your virus scanner falls behind, when a file just written takes a second or more to read back, and `gw slot` names that as the reason. |
| A test or build was ended as hung | Golemworks ends a run that prints nothing, uses no CPU and writes nothing to its log for 10 minutes. A run that is only reading or writing the disk is ended after 40 minutes at most. `gw testd start` waits longer to start when the computer is busy |
| A golem says Golemworks stopped some of its processes | Programs the golem started kept using the processor, or held 8 GB of memory or more together, for minutes after the command that started them ended (3 minutes; 15 for ones still running under the golem's own command, and for memory only while the computer is low on it), so Golemworks ended just those programs and told the golem and the Overlord which ones and why. It never ends your browser, your editor, Golemworks itself, a golem's Claude, or anything a golem didn't start. Long processor-heavy work run with `gw slot run -- <command>` is never ended this way. `gw analytics machine` lists what was ended |
| The Overlord says the computer is overloaded | The computer stayed overloaded for 10 minutes and Golemworks found no golem program to end for it. The message names the busiest golems and programs, so the Overlord or you can decide what to close |
| The Overlord says the computer is low on memory | Memory stayed low for 3 minutes, or nearly ran out for a moment. The message names the golems and programs holding the most memory, including test runs started with `gw slot run`, which are never ended for it |
| A golem's worktree lost its node_modules | Its pull request was merged and the golem sat idle for 30 minutes or parked for 24 hours, so Golemworks freed that disk space. The files you changed are still there. Run `gw worktree add <name>` again to reinstall. `gw worktree free-merged <golem>` frees them right away |
| A Claude pane opened by hand, by a script or a golem, is refused with "only the operator opens a Claude pane by hand" | Golems start with `gw launch`. It happens only with the pane guard on. If a tool of yours needs it, run `gw settings --pane-guard off` in a terminal outside Golemworks: any caller opens one again, as before, and each one is logged. `gw settings --pane-guard on` puts the rule back. Only you can change it; a golem cannot |
| A message or `gw task --thread` is refused with "a message goes out only under its sender's own name" or "thread #N is the operator's or the Overlord's to give", or a message reads "From unknown caller" | A golem sends only under its own name and ties work only to its own Chat thread, and a message nobody proved shows as an unknown caller's. If a tool of yours needs the old way, run `gw settings --sender-guard off` in a terminal outside Golemworks: a message takes the name it gives and any caller links a thread, as before, and each one is logged. `gw settings --sender-guard on` puts the rule back. Only you can change it; a golem cannot |
| A golem says it can't share how Golemworks is built | Golems help you use Golemworks and do your own work, but they don't explain, show or copy how Golemworks itself works inside. For how to use it, run `gw docs` or ask a golem to look it up there |

## Phone

| Message | Try this |
|---|---|
| Not paired | Pair in Settings > Mobile |
| Not connected, retrying | Check this computer's internet connection and that golemd is running |
| Revoked from Mobile | Pair again |
| `gw hub status` says "tasks: N change(s) waiting for the hub" | Mobile hasn't taken your latest task changes yet. They stay on this computer and go when it does. Their numbers may change then. If this lasts more than a few minutes, Golemworks reconnects by itself |
| `gw hub status` says "connection: the connection closed N times" | Mobile keeps dropping this computer's connection, so the phone can lag. It is usually Mobile's side and passes by itself |
| This computer isn't approved yet | Approve it in Settings > Account |
| A pairing code is refused | A code works once, for 10 minutes. Get a new one |
| Could not reach the hub while pairing | Check this computer's connection, then click Pair with Mobile again with the same code: if the hub took it, pairing finishes |
| "The hub's answer did not say which workshop this computer is" | Nothing was paired. In Mobile, revoke the computer if it is listed (Settings > Mobile), get a new code and pair again |
| "is not private to this user" while pairing | Golemworks pairs only when no other account can open that file, and something on this computer keeps giving one access. Set your security, backup or device management software to leave the folder in the message alone, get a new code and pair again |
| Mobile lists the computer as Not connected yet, but the computer still asks you to pair | Click Pair with Mobile again with the same code. If that is refused, revoke the computer in Mobile (Settings > Mobile), get a new code and pair again |

## More help

Write to support@golemworks.app for anything these pages don't answer: setup trouble, a lost sign-up link, billing or a refund. Say which computer you use (Windows or Mac) and what you see.

See "Asks and approvals".

See "Plans and AI accounts".

See "Phone".

See "Browser extension".

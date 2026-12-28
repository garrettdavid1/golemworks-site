# golemd, the background service

golemd is the background program that keeps your golems running. Closing the Golemworks window does not stop it or your golems. Stop Golemworks does.

## Start

Open Golemworks. It starts golemd if it is not running. To have golemd start when you log in, so golems come back after a reboot, run `gw autostart on`. Turn that off with `gw autostart off`.

## Stop

In the app, open Settings > golemd and press "Stop Golemworks". It shows what each golem is doing, then offers:

| Button | What it does |
|---|---|
| Keep golems running | golemd stops and the app closes. Golems go on working, but you can't see or message them until you open Golemworks |
| Stop golems too | Everything stops now, also in the middle of a step. Golems resume when you open Golemworks |

Golemworks asks once more before it stops. Until you open it again, no routine runs and Mobile can't reach this computer. "Keep golems running" is there only when every golem can run without golemd. While a restart or an update runs, Golemworks refuses to stop: try again once it is done.

The button works in the Golemworks app only, on Windows. On a Mac, quit the app, then run one of these in Terminal. Settings shows both with a Copy button.

| Command | What it does |
|---|---|
| `gw stop` | Stops golemd. Golems the broker keeps go on running; the others end, and resume when golemd next starts |
| `gw stop --all` | Stops golemd and the golems |

Check with `gw status`.

To turn the button off, set `"stop": { "button": false }` in config.json and restart golemd.

Golemd stays stopped until you open Golemworks or run a `gw` command in your own terminal. A golem that is still running does not start it: its `gw` commands end with a message saying Golemworks was stopped on purpose.

When a golem resumes or moves to another account, it gets one message listing the `gw slot run` jobs its old session had: which are gone, with their commands, and which still run. It names up to 10 and counts the rest. Golemworks never restarts them; the golem queues again what it still needs. Values a command sets in its environment are hidden.

When a golem resumes and the `slots.endOnResume` setting is on (it ships off), golemd ends any test run its old session left going, so the run no longer holds a heavy slot or blocks a new one, and tells the golem which runs it ended so it reruns only those.

## Restart

In the app, open Settings > golemd and press "Restart golemd". It shows what each golem is doing first. Or run `gw restart` in a terminal.

If golemd has frozen and answers nothing, `gw restart --force` ends it and starts a fresh one (see Troubleshooting).

Restart it when it seems stuck, or when the app says an update is ready. Read the list in the restart window before you confirm. If it offers "Wait for quiet, then restart", choose that. "Restart now" cuts off work in progress.

### Restart with clean settings

golemd picks up settings such as PATH and saved keys from the program that started it, and keeps them through an ordinary restart. "Restart with clean settings", next to "Restart golemd", drops them: golemd starts again with the settings Windows keeps for you. Use it when golemd still has an old PATH, or a key you removed. A key you set only in a terminal is not there afterwards.

It works in the Golemworks app only. It shows what each golem is doing, then asks once more. golemd waits up to 5 minutes for turns the restart would cut, and golems keep running where they can. Afterwards the window says whether the settings are clean. If Windows does not start golemd within half a minute, Golemworks starts it the ordinary way and tells you.

On a Mac there is no button: open a new Terminal window and run `gw restart`. Settings shows the command with a Copy button. To turn the button off, set `"restart": { "clean": false }` in config.json and restart golemd.

## What the app tells you

| You see | What it means |
|---|---|
| golemd connected | All is well |
| golemd unreachable, retrying | The app cannot reach golemd. Wait a moment |
| Reconnecting to golemd | It may be restarting. The window comes back on its own |
| Starting golemd... | golemd has not answered since the app opened. On a Mac, answer any macOS prompt asking whether Golemworks may use a folder. The window keeps trying and opens Golemworks once golemd is up |
| Update ready: restart golemd | A new version is waiting. It applies itself at a quiet moment, or click to apply now |
| Applying the update | Wait until it finishes |
| Restarting golemd: input and messages to golems wait | A restart is waiting for golems to finish their turns |

If it stays unreachable:

See "When something is wrong".

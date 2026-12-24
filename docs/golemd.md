# golemd, the background service

golemd is the background program that keeps your golems running. Closing the Golemworks window does not stop it or your golems.

## Start

Open Golemworks. It starts golemd if it is not running. To have golemd start when you log in, so golems come back after a reboot, run `gw autostart on`. Turn that off with `gw autostart off`.

## Stop

| Command | What it does |
|---|---|
| `gw stop` | Stops golemd and ends your golems' sessions. They resume when golemd next starts |
| `gw stop --all` | Stops golemd and the golems |

Check with `gw status`.

When a golem resumes or moves to another account, it gets one message listing the `gw slot run` jobs its old session had: which are gone, with their commands, and which still run. It names up to 10 and counts the rest. Golemworks never restarts them; the golem queues again what it still needs. Values a command sets in its environment are hidden.

When a golem resumes and the `slots.endOnResume` setting is on (it ships off), golemd ends any test run its old session left going, so the run no longer holds a heavy slot or blocks a new one, and tells the golem which runs it ended so it reruns only those.

## Restart

In the app, open Settings > golemd and press "Restart golemd". It shows what each golem is doing first. Or run `gw restart` in a terminal.

If golemd has frozen and answers nothing, `gw restart --force` ends it and starts a fresh one (see Troubleshooting).

Restart it when it seems stuck, or when the app says an update is ready. Read the list in the restart window before you confirm. If it offers "Wait for quiet, then restart", choose that. "Restart now" cuts off work in progress.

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

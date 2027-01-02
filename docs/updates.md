# Updates, moving and uninstalling

## Updates

Your version is shown at the bottom of the Help menu, in the sidebar, as "Version 0.1.0-62ff772". "Update available" shows under it when Golemworks has found a newer one it can install. With "Update automatically" off, it only looks when you press "Check now". Click it to open Settings > golemd, which shows the same version with its date and the controls below. `gw update` in a terminal shows it too.

If Golemworks runs from a git checkout, it also checks that the packages it uses are the ones its version needs. When some are not, Settings > golemd shows a Packages line that names them, and so does `gw update`. Golemworks keeps working on the installed ones, but a security fix in a newer one is not in use yet. Press **Install and restart** there, or on Waiting on you, to install them: golemd restarts once they are ready, your golems keep going, and if it does not start on them the old ones come back. To have it done without asking, turn on "Install packages by itself" in the same row (or run `gw settings package-install on` in a terminal outside Golemworks); only you can. With it on, packages golemd did not start on in two updates are left out of later ones, and Waiting on you has **Try them again**. With it off, an update that changes packages still installs them, in place. Electron and node-pty, which the open app uses, are not part of this. An installed app always has the right packages, because they come with it.

After Golemworks updates itself, the What's new note at the top of the window says so, with the date and time, and either "Nothing to do" or the one thing left: installing packages, or restarting the app. The note shows when the new version has changes to list. An update you made yourself, such as running the install command again, gets no such line.

To tell whether two computers run the same build, compare the whole version: the letters and digits after the dash change with every build.

| Control | What it does |
|---|---|
| Update automatically | On by default for a Windows install made with the install command, off on a Mac and for a zip. Installs new versions at a quiet moment and keeps your golems. If a new version does not start, you go back to the old one |
| Check now | Looks for a new version |

A new Windows version reaches the hub once each change passes its tests, usually within a day of the change. New install commands get it too. Only a Windows install made with the install command updates itself, through your paired hub, so pair your phone to receive updates. Once paired, switch "Update automatically" in Settings > Account or on your phone. On a Mac, finish your golems' work, quit Golemworks, run `gw stop`, then run a new install command. For a zip, download the new one. If the app says "restart the app to load its new code", restart it. If it says the window "opened before the update that lets it act as you", Chat sends and the other things only you can do are refused until it restarts: it restarts by itself when you come back to the window, or press Restart.

After each update, Golemworks checks that the app window you have open can still act as you: send in Chat, answer questions, close tasks. If it can't, Waiting on you shows "Your Golemworks window cannot act as you", on your phone too. The window restarts by itself when you come back to it; if the item stays, close the app and open it again. To check by hand, run `gw operator-check`: it says pass, or what failed.

An installed copy also deletes the admin-only entries of What's new from the older versions it keeps for going back, ten minutes after it starts. It does nothing of the kind on a Mac yet. To turn it off, set `update.stripAdminEntries` to false in Golemworks' `config.json`; it applies at the next such check, with no restart.

On a Mac, Golemworks keeps the Claude Code version your running golems started with, so an update does not delete it under them. This is meant to keep their access to your Documents folder. An older version kept this way takes about 300 MB and goes within about an hour of its last golem ending. To turn it off, use "Keep the Claude Code your golems run (Mac)" in Settings > golemd, or run `gw settings keep-running-claude off`.

See "Phone".

## Instructions from your hub

Your Overlord's full instructions and some golem skills, such as PR walkthroughs, come from your hub rather than the app. Once this computer is paired, Golemworks downloads the newest ones and checks every few hours for newer ones, so they can improve between app updates. Your Overlord is told when its instructions change.

Before you pair, the app uses shorter starter instructions. Golemworks keeps the last instructions it downloaded and uses them when the hub can't be reached.

## The year of updates

A purchase includes 12 months of updates and hub service. Renewing after that is optional: $199 for another 12 months, plus sales tax where it applies. It is a one-time payment and is never charged automatically. Settings > golemd shows the date under License.

| When | What you see | What changes |
|---|---|---|
| 30 days before the end | A reminder in Waiting on you, a banner in Mobile and an email | Nothing yet |
| 7 days before | The same reminder and email again, the reminder under Now | Nothing yet |
| The end date | "Updates ended on (date)" in Settings | New versions and new instructions stop. The version you have, and the instructions it already downloaded, keep working |
| The next 14 days | A reminder and an email that say when hub service stops | Mobile, Chat on your phone, notifications and speech to text still work |
| After those 14 days | Mobile shows "Hub services ended" with Renew | Mobile, Chat on your phone, notifications and Chat's mic stop. The desktop app keeps working, golems included |

To renew, click Renew under License in Settings > golemd, or Renew on Mobile's reminder or its "Hub services ended" page. It opens the checkout in your browser; Mobile's checkout has your email filled in. The emails go to the address you bought with. A renewal adds 12 months from the end date, or from the day you renew if that is later, and turns everything back on within a minute of the payment.

Without renewing, you can still sign in to Mobile to renew, reinstall and delete your account. The download page offers the newest version your updates cover. A refund ends everything at once, with no 14 days.

## Move to another computer

Golems, their conversations and your history stay on the old computer.

1. Finish or close your golems. Copy your briefs, documents and repositories.
2. To keep your flows, run `gw flows export flows.json` and copy the file.
3. In Mobile, remove the old computer.
4. On the new computer, install Golemworks and sign in to Claude Code.
5. Run `gw flows import flows.json`.
6. Pair and approve the new computer.

## Uninstall

There is no uninstall button. First remove the computer in Mobile and remove the browser extension. Then:

1. Run `gw autostart off`.
2. Close the window, then run `gw stop --all`.
3. Remove the items below.

| Windows | Mac |
|---|---|
| `%LOCALAPPDATA%\Programs\Golemworks`, or the folder you unzipped into | `Golemworks.app` in `~/Applications` (install command) or `/Applications` (zip), and `~/Library/Application Support/Golemworks Builds` |
| The Golemworks Start menu shortcut | `~/.local/bin/gw` |
| The Golemworks `bin` folder in your user Path | `~/.local/bin/gw`. A Golemworks line in `~/.zprofile` can stay: remove it only if nothing else, such as `claude`, is in `~/.local/bin` |
| Your data: `%APPDATA%\Golemworks` | Your data: `~/Library/Application Support/Golemworks` |

Deleting your data removes your settings, flows, history, files sent from your phone and the sign-in folders of added Claude accounts. If you added the guide skill for your own Claude Code, delete `skills/golemworks-help` in your `.claude` folder.

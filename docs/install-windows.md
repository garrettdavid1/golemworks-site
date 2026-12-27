# Install on Windows

You need 64-bit Windows 10 or 11. First set up Claude Code and git. See "Before you install".

## Install with the command (recommended)

1. In Mobile on your phone, open "Set up your computer" and go to Install Golemworks. It opens after you create your account. Later, press "Add a computer" on Fleet or under Settings > Account.
2. On your phone, press "Get an install code". On the computer, open golemworks.app/start in a browser, type the code and press Continue. You don't sign in there. The code works once, for 10 minutes, and gets the install command and nothing else.
3. On the computer, choose Windows, press Next until you reach the install command, then "Copy".
4. Open PowerShell, paste the line and press Enter.

You can also press "Sign in with passkey" on the computer instead of typing a code. Choose to use a phone, scan the QR code with your phone and confirm on the phone. Bluetooth must be on, on both. If the browser offers your passkey without a QR code, choose it. Then press "Show install command".

Without a browser on the computer, press "Show the command here" on your phone and get the line to the computer yourself. Don't send the line or a code in a message or email.

No administrator prompt is needed. Golemworks starts when it finishes and appears in the Start menu, and `gw` works in new terminals. The command works for 24 hours and 3 downloads. Do not share it. If it has expired, show a new one. An install made this way also updates itself. Turn off "Update automatically" in Settings to stop that.

## Install from the zip

Golemworks also has a download page for signed-in accounts, with a zip for Windows. A zip you unpack by hand does not update itself.

1. Right-click the zip, choose Properties, check Unblock and click OK.
2. Unzip into a folder you will keep, then run Golemworks.exe.

## Warnings for an unsigned app

These builds are not code signed, so Windows cannot tell you who published them. Only continue with a file or command from your own account.

| You see | What to do |
|---|---|
| "Windows protected your PC" | Click "More info", then "Run anyway" |
| The install command says Smart App Control is on | Nothing was installed. Windows blocks unsigned apps and cannot allow just this one |
| A warning that Smart App Control is evaluating | It installs now, but Windows may block it later |

You can turn Smart App Control off under Windows Security > App & browser control. That lowers protection for the whole PC. If you are not comfortable with that, wait for a signed build.

## Uninstall

There is no uninstaller. Finish or close your golems first.

1. If the computer is paired, press "Revoke" for it in Mobile under Settings > Mobile.
2. In a terminal, run `gw autostart off`. If you ever ran `gw watchdog install`, also run `gw watchdog uninstall`.
3. Close the Golemworks window, then run `gw stop --all`.
4. Delete the folder %LOCALAPPDATA%\Programs\Golemworks (or the folder you unzipped into) and the Golemworks shortcut in the Start menu.
5. Search Windows for "environment variables for your account" and remove any Golemworks entry from Path.

Your settings, flows and history are in %APPDATA%\Golemworks. Deleting it removes your settings, flows, history, files sent from your phone and the sign-in folders of added Claude accounts. Delete it only if you want them gone, and first copy out any documents you keep there. If you let your own Claude Code sessions use this guide, also delete the golemworks-help folder in your Claude Code skills folder.

Done installing? See "First run".

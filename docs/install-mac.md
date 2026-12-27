# Install on a Mac

There are builds for Apple silicon (M1 or newer) and for Intel Macs. First set up Claude Code and git. See "Before you install".

## Install with the command (recommended)

1. In Mobile on your phone, open "Set up your computer" and go to Install Golemworks. It opens after you create your account. Later, press "Add a computer" on Fleet or under Settings > Account.
2. On your phone, press "Get an install code". On the Mac, open golemworks.app/start in a browser, type the code and press Continue. You don't sign in there. The code works once, for 10 minutes, and gets the install command and nothing else.
3. On the Mac, press Next until you reach the install command, then "Copy".
4. Open Terminal, paste the line and press Return.

You can also press "Sign in with passkey" on the Mac instead of typing a code. Choose to use a phone, scan the QR code with your phone and confirm on the phone. Bluetooth must be on, on both. If the browser offers your passkey without a QR code, choose it. Then press "Show install command".

Without a browser on the Mac, press "Show the command here" on your phone and get the line to the Mac yourself, for example with AirDrop. Don't send the line or a code in a message or email.

No administrator password is needed. The app goes into the Applications folder inside your home folder and opens, and `gw` works in new terminals. The command picks the right build for your Mac. It works for 24 hours and 3 downloads. Do not share it.

To run it again over an older version, finish your golems' work, quit Golemworks and run `gw stop` first.

## Install from the zip

Golemworks also has a download page for signed-in accounts. If Apple menu > About This Mac says Intel, take the Intel build.

1. Unzip and drag Golemworks.app to Applications.
2. Open it once. macOS says it cannot check the app. Click "Done", not "Move to Trash".
3. Open System Settings > Privacy & Security, scroll to Security, click "Open Anyway" and confirm.

## Warnings for an unsigned app

These builds are not signed with an Apple developer certificate or notarized, so macOS blocks the first launch of a downloaded zip. With the install command you should not see these warnings. macOS may word them differently between versions.

If macOS says the app is damaged, run this in Terminal, then open it again. Only do this for a file you downloaded from your own account.

    xattr -dr com.apple.quarantine /Applications/Golemworks.app

## Uninstall

There is no uninstaller. Finish or close your golems first.

1. If the Mac is paired, press "Revoke" for it in Mobile under Settings > Mobile.
2. In Terminal, run `gw autostart off`.
3. Quit Golemworks, then run `gw stop --all`.
4. Move Golemworks.app to the Trash, from the Applications folder it is in.
5. In your home folder, delete "Golemworks Builds" in Library/Application Support, if it is there.
6. In your home folder, delete the file .local/bin/gw. A Golemworks line in .zprofile can stay. Remove it only if nothing else, such as claude, is in .local/bin.

Your settings, flows and history are in Library/Application Support/Golemworks in your home folder. Deleting it removes your settings, flows, history, files sent from your phone and the sign-in folders of added Claude accounts. Delete it only if you want them gone, and first copy out any documents you keep there. If you let your own Claude Code sessions use this guide, also delete the golemworks-help folder in your Claude Code skills folder.

Done installing? See "First run".

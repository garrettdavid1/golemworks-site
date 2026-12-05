# First run

The first time Golemworks opens, it walks you through setup.

1. **License agreement.** The Golemworks End User License Agreement. Read it, then tick "I have read and agree". The box starts unticked, and setup goes no further until you tick it. Golemworks keeps which version you agreed to and the date.
2. **Claude Code and git.** Checks that Claude Code is installed and signed in and that git is there. Fix anything marked "Not found" or "Not signed in" for those two, then press Check again. Next stays off until they pass. The GitHub CLI line is optional and may stay "Not found".
3. **Plan limits.** A note about running many golems on one plan. Press "I understand".
4. **Smart App Control** (Windows only). If it is on, it blocks apps that are not code-signed, and golems may fail to start.
5. **You and your workspace.** What golems should call you (optional), the folder where your repositories live, and your first workspace with its folder.
6. **gw on PATH.** Lets you type `gw` in a terminal. Golems find it without this. You can skip it. On the same screen you can let your own Claude Code sessions, outside Golemworks, use this guide: it adds one small skill to your Claude Code skills folder.
7. **Mobile.** Pair your phone now, or press "Skip for now" and pair later in Settings > Mobile. After pairing, the same screen asks Mobile to approve this computer: tap Start in Mobile, check the 12-character code is the same on both screens, and choose "They match" on both. Next opens once the computer is approved. "Skip for now" leaves approving for later, in Settings > Account. See the "Phone" page.
8. **Starter flows.** Three starter flows are added. Press "Finish".

Finishing starts the Overlord and shows a short welcome over the Board, seven cards: what Golemworks is, the Overlord, the Board, Waiting on you, Tasks, Chat and threads, and Help. Next and Back move through it; Skip or Escape leaves it.

Done on the last card opens the Overlord's Chat with a first message already typed in the box: "I'm new to Golemworks. Have a golem take a read-only look at my workspace folder and tell me what's in it, then suggest three jobs you and the golems could do for me." Nothing is sent until you press Send, and you can change the words first.

Setup also leaves a sample brief, `first-golem-brief.md`, in your documents folder, for "Your first golem".

## Every time you open Golemworks

The Board starts with a "Start here" row: "Tell Overlord what you want done." and Open Chat. When something waits for your answer, the row also says how many, and clicking that opens Waiting on you. Nothing pops up.

## When the license changes

If you set Golemworks up before it had a license agreement, or an update brings a new version of it, Golemworks shows only the agreement when it next opens, over the Board. Tick the box and press "Agree and continue". The rest of setup is not repeated.

A short license notice ships with Golemworks as the LICENSE file in its install folder.

## Doing it again

Help, in the sidebar under Settings, has "Show the welcome again", "What's new", "User guide" and "Keyboard shortcuts". Settings > General has "Show the welcome" and "Open setup again". Reopened setup shows the checks, "gw on PATH" and Mobile; "Close setup" or Escape leaves it.

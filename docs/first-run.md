# First run

The first time Golemworks opens, it walks you through setup.

1. **License agreement.** The Golemworks End User License Agreement. Read it, then tick "I have read and agree". The box starts unticked, and setup goes no further until you tick it. Golemworks keeps which version you agreed to and the date.
2. **Claude Code and git.** Checks that Claude Code is installed and signed in and that git is there. Fix anything marked "Not found" or "Not signed in" for those two, then press Check again. Next stays off until they pass. The GitHub CLI line is optional and may stay "Not found". A check that does not answer in time is asked once more, given longer; if it still says "No answer in time", wait a minute and press Check again.
3. **Plan limits.** A note about running many golems on one plan. Press "I understand".
4. **Smart App Control** (Windows only). If it is on, it blocks apps that are not code-signed, and golems may fail to start.
5. **You and your workspace.** What golems should call you (optional; change it later in Settings > General, "What golems call you"), the folder where your repositories live, and your first workspace with its folder.
6. **gw on PATH.** gw is Golemworks' command line: golems use it to start and message each other, report to the Overlord and read this guide, and you can type `gw` in a terminal. "Put gw on my PATH" is ticked from the start; leave it ticked so golems find gw at once (without it each one has to look for it first). Untick it only if you manage your PATH yourself. On the same screen you can let your own Claude Code sessions, outside Golemworks, use this guide: it adds one small skill to your Claude Code skills folder.
7. **Mobile.** Pair your phone now, or press "Skip for now" and pair later in Settings > Mobile. After pairing, the same screen asks Mobile to approve this computer: tap Start in Mobile, check the 12-character code is the same on both screens, and choose "They match" on both. Next opens once the computer is approved. "Skip for now" leaves approving for later, in Settings > Account. See the "Phone" page.
8. **Starter flows.** Three starter flows are added, beside the ones every install has. Press "Finish".

After setup, the app asks you to sign in to your Golemworks account before it opens; if you skipped pairing in step 7, it asks you to pair this computer first. The "Buying and signing up" page says how, under Signing in on the computer.

Finishing starts the Overlord. Once you are signed in, Golemworks walks you through the window itself. It opens with one line on what golems are: AI agents that do work for you, handed the work by the Overlord. Then everything dims except one control at a time, with one line beside it: the Board, the Overlord, Waiting on you, Tasks, then the Overlord's Chat (it opens for real) with its message box, Send and the mic, and last Help. Before it moves to another screen, a dot marked "Click" glides to the control you would click to get there, ripples on it, and then the screen changes, so you see the way there. Next and Back move through it; Skip or Escape leaves it. The mic step shows only when Chat has a mic you can use (Settings > Voice).

The last step, "Try a job", lists starter jobs. Clicking one ends the walkthrough and opens the Overlord's Chat with that request typed in the box:

- **Get to know my workspace:** "I'm new to Golemworks. Have a golem take a read-only look at my workspace folder and tell me what's in it, then suggest three jobs you and the golems could do for me."
- **Research a question, get a page back:** "Research `<your question>` and send me the answer as a page I can read on my phone, with sources and your recommendation."
- **Fix a bug in a repo:** "In my `<repo>` repo, find and fix the bug where `<what goes wrong>`. Open a pull request with a test, and show me the change before it merges."
- **Triage my email:** "Go through my email inbox, tell me what needs me today, and draft replies to the routine ones. Don't send anything without asking me."
- **Plan my week:** "Look at my calendar and my tasks and plan my week: what to do each day, what can wait, and what a golem can take off my plate."
- **Write my own** opens Chat with the box empty.

Nothing is sent until you press Send. Replace the parts in angle brackets, and change any other words, first.

Setup also leaves a sample brief, `first-golem-brief.md`, in your documents folder, for "Your first golem".

## Start here

Until you use it, the Board starts with a "Start here" row: "Tell Overlord what you want done." and Open Chat. When something waits for your answer, the row also says how many, and clicking that opens Waiting on you. Nothing pops up.

The row goes once you click its Open Chat or send the Overlord your first Chat message, and it stays gone after Golemworks restarts.

## When the license changes

If you set Golemworks up before it had a license agreement, or an update brings a new version of it, Golemworks shows only the agreement when it next opens, over the Board. Tick the box and press "Agree and continue". The rest of setup is not repeated.

A short license notice ships with Golemworks as the LICENSE file in its install folder.

## Doing it again

Help, in the sidebar under Settings, has "Show the welcome again", "Feature guide", "Things to try" (the starter jobs on their own), "What's new", "User guide", "Keyboard shortcuts", "Send feedback" and, last, your version. Settings > General has "Show the welcome", "Feature guide" and "Open setup again".

"Feature guide" lists everything Golemworks does, one line each, under the guide page that explains it. "Show me" takes you there the way the welcome does: the "Click" dot lands on each control on the way, then the place is ringed with the feature's line. "Read more" opens its page in this guide. `gw docs features` prints the same list. Reopened setup shows the checks, "gw on PATH" and Mobile; "Close setup" or Escape leaves it.

## What's new

After an update, a "What's new" note at the top of the window lists what changed. New features come first, each with a short title in bold, and many have a "Show me" button: the "Click" dot shows the way, then it opens the place the feature lives and rings it with a short caption. Click anywhere or press Escape to close the ring. "Show me" and "Got it" both put the note away. Help > "What's new" opens Settings > Changelog, the whole list by day, with the same titles and "Show me" buttons. The desktop lists changes to the desktop app and to how golems work; Mobile lists its own changes and those. Changes to running the hub, such as its Admin page and bans, show only to the account that runs the hub.

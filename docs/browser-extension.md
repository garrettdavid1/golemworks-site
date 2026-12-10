# Browser extension

The "Golemworks tab cleanup" extension closes browser tabs you no longer need. Golemworks has it on by default; it starts working once you load the extension (Install, below):

| It closes | When |
|---|---|
| PR walkthrough pages | The pull request is merged or closed, or a newer walkthrough replaced it |
| Claude Artifact pages from golems | Every golem that used the page has closed |
| Any page in a golem's Claude in Chrome tab group, such as Slack | The golem that browsed in that group has closed, within the last week |
| A tab a golem opened, such as a shopping cart it handed you | The golem has closed, the tab is still on the same site, and you are not on it |
| Claude Artifact pages Golemworks knows: from golems, walkthroughs, or on the Artifacts page | You have not looked at the tab for a day, whatever the golem is doing |
| A Claude Artifact page named in a Waiting on you item | Every item that names it is done, such as its pull request merged |
| A second tab of the same Artifact page | Always: the tab you are on stays, otherwise the one you looked at last |

It does not close the tab you are on, a pinned tab, or a page you pinned on the Artifacts page (only its extra tabs go), and it does not bring the browser forward. A tab you are on may close after you switch away. Tabs outside a tab group, and your own tab groups, are never closed: only a group a golem's own browser tool reported as its own. Drag a tab out of a golem's group to keep it. It works in Chrome, Edge and Brave.

The extension reloads itself within 10 minutes when its files change, as long as Developer mode stays on. Versions before 1.0.4 can't: reload one of those once in `chrome://extensions` (the round arrow on its card). Settings > Browser says "Out of date" when Chrome still runs an older version than Golemworks has.

## One Golemworks window

With "Open links in one Golemworks window" on (Settings > Browser, off by default), web links you open from Golemworks land in one Chrome window instead of whichever window you used last. The first link makes that window; it keeps a pinned "Golemworks" tab, which is how the extension finds it again after Chrome restarts. The window comes to the front when a link lands. Close the pinned tab and the next link makes a new Golemworks window. To name the window in your taskbar, right-click its title bar and choose "Name window" (Chrome remembers the name).

It needs this extension loaded and "Close finished walkthrough and golem tabs" on, as that is what connects it. Until the extension connects, links open as before. A golem can open a page for you the same way with `gw tabs open <url>`.

Golems' own browsing through Claude in Chrome is not covered: that extension puts each golem's tab group in one of your open Chrome windows and offers no way to pick one.

## Install

1. In Golemworks, open Settings > Browser. "Close finished walkthrough and golem tabs" is on unless you turned it off.
2. Find the folder shown under "Load the extension in Chrome".
3. In your browser, open `chrome://extensions`.
4. Turn on Developer mode, top right.
5. Choose "Load unpacked" and pick that folder.

On Windows, after Golemworks updates, remove the extension and load it again from the folder Settings > Browser then shows.

## Connect

There is no code to type. The extension connects to Golemworks on the same computer by itself, within 5 minutes. To check sooner, open the extension's options and press "Check now". Settings > Browser then shows "Connected".

## What it may access

| Permission | Why |
|---|---|
| Tabs | To read the address and title of your open tabs and close the finished ones. It sends this list to Golemworks on your computer |
| Alarms | To check every 5 minutes |
| Storage | To remember its connection and its last check |
| Access to 127.0.0.1 | To talk to Golemworks. That address means your own computer |

## Undo a close

Settings > Browser lists closed tabs. "Reopen" opens one again. "Keep" also stops it being closed again. Pages on the keep list are never closed.

## Troubleshooting

| You see | Try this |
|---|---|
| Not connected yet | Check the extension is loaded and turned on, then press "Check now" |
| Off in Golemworks | Turn the setting on in Settings > Browser |
| Can't reach Golemworks on this port | Make sure golemd is running. Change the port in the options only if you changed it in Golemworks |
| A walkthrough tab stays open | It may be active, pinned or kept, or its pull request is still open. Checking pull requests needs the GitHub CLI (`gh`), signed in |
| A golem's tab stays open after it closed | Settings > Browser may say "Out of date": reload the extension once in `chrome://extensions`. A tab you are on closes after you switch away |

## Tabs a golem leaves for you

A golem closes the browser tabs it opened before it finishes. Golemworks will not let it finish while one is still open, unless it leaves that tab for you, such as a cart for you to check out. Its last message then names the tab. The golem closes it when you tell it you are done. If the golem has already closed, the tab closes when you switch away from it.

# Browser extension

The "Golemworks tab cleanup" extension is optional. It closes browser tabs you no longer need:

| It closes | When |
|---|---|
| PR walkthrough pages | The pull request is merged or closed, or a newer walkthrough replaced it |
| Claude Artifact pages from golems | Every golem that used the page has closed |
| Any page in a golem's Claude in Chrome tab group, such as Slack | The golem that browsed in that group has closed, within the last week |
| Claude Artifact pages from a golem that is Parked or Waiting | You have not looked at the tab for a day |

It does not close the tab you are on or a pinned tab, and it does not bring the browser forward. A tab you are on may close after you switch away. Tabs outside a tab group, and your own tab groups, are never closed: only a group a golem's own browser tool reported as its own. Drag a tab out of a golem's group to keep it. It works in Chrome, Edge and Brave.

The extension reloads itself within 10 minutes when its files change, as long as Developer mode stays on. Versions before 1.0.4 can't: reload one of those once in `chrome://extensions` (the round arrow on its card).

## Install

1. In Golemworks, open Settings > Browser and turn on "Close finished walkthrough tabs".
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

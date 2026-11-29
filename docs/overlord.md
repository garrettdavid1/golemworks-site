# The Overlord and Chat

The Overlord is one golem that stays on and manages the others. It starts when setup finishes. It runs on your Claude plan like any golem.

## What it does

It tells you which golems need you and what each one asks. It keeps the others moving. It answers a golem itself only when the answer is already settled. It does no task work of its own: research, releases, checks and tests go to golems, so it stays free to answer you. Golem reports that are not urgent reach it in batches, every 10 minutes by default.

## Chat

The Overlord's tab has two views.

| View | What it shows |
|---|---|
| Chat | Your messages, its replies, notes it raises for you and its question cards |
| Terminal | Its full Claude Code screen, including messages from golems |

To talk to it:

1. Open the Overlord from the Board.
2. Type in the message box and send.
3. Use "Attach files" to send files with your message.
4. Press Stop, or Esc, to stop its turn.

When it asks something, a card shows the options. Pick one or answer in your own words. "Not now" puts the question at the end of the queue. If Chat says a menu is open that it cannot show, open the Terminal view and answer there.

You can also chat from a terminal with `gw chat`. To chat from your phone:

See "Phone".

## Change or turn off

Settings > Overlord has these:

| Setting | What it does |
|---|---|
| Name | What you call it |
| Run the Overlord | Starts it and keeps it running. Untick it to stop it being started again |
| Starts in | The folder it works in |

Closing the Overlord ends its conversation. A fresh one starts the next time golemd starts.

## Pause all golems

Press "Pause all golems" to hold everything. Each golem is interrupted at a safe point. A merge, push or deploy already running finishes first. Messages, launches and scheduled runs are held. The Overlord keeps running and you can still talk to it. Only you can unpause.

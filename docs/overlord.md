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

If the Overlord is busy when you send, your message waits and shows Queued. It goes in as soon as the Overlord finishes, before any golem's message, and your messages go in the order you sent them.

Each message you send shows how it went:

| Label | Meaning |
|---|---|
| Queued | Waiting for the Overlord to finish its turn |
| ✓ Sent | The Overlord has it |
| Not sent | It could not go in, and the label says why: send it again |
| Not confirmed | It left the input box, but the Overlord's record never showed it: check Terminal |

A message reads Not sent when, for example, text you left in the Overlord's input box or an open menu kept it out for 5 minutes. Clear the box or answer the menu in the Terminal view, then send it again.

When it asks something, a card shows the options. Pick one or answer in your own words. A long question shows its first two lines: More opens the rest in place, and the card stays on that question while you read it. "Not now" puts the question at the end of the queue. If Chat says a menu is open that it cannot show, open the Terminal view and answer there.

When the Overlord's header reads "Needs you: ..." with its question, click it: Chat opens with that question on the card, with what it is about, what each option does and costs, and which one it recommends. Your answer goes to the Overlord as your message, and its Needs you clears.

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

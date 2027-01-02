# The Overlord and Chat

The Overlord is one golem that stays on and manages the others. It starts when setup finishes. It runs on your Claude plan like any golem.

## What it does

It tells you which golems need you and what each one asks. It keeps the others moving. It answers a golem itself only when the answer is already settled. It does no task work of its own: research, releases, checks and tests go to golems, so it stays free to answer you. Golem reports that are not urgent reach it in batches, every 10 minutes by default. A report that waits on you goes to it at once: a question, a page for you to check, work ready for your OK, or any report from a golem whose status says it waits on you.

## Pull requests waiting to be merged

When a golem's pull request has passed its checks and the golem is only waiting for the merge, Golemworks keeps track of it so it isn't forgotten. It reads GitHub every few minutes and sorts each one by who it is waiting for:

| Waiting on | When | What happens |
|---|---|---|
| The Overlord | Nothing else stands in the way | After 60 minutes the Overlord gets one message about it |
| You | It is on Waiting on you without your OK, or the golem says it is waiting for you | Nothing is sent |
| A teammate | GitHub is still waiting for their review, or the golem names them | Nothing is sent |
| Another pull request | Its **Merge after** line names one that is not merged yet (see PR quality) | Nothing is sent; the 60 minutes start once that one is merged |

When a golem reports a pull request ready with the commit it checked (`ready: gw:638 ... at 1a2b3c4d`), Golemworks remembers that commit. A merge of that pull request is then refused if new commits were pushed since, so a fix pushed a minute before the merge is never merged unchecked; the golem checks the new commit and reports ready again. To turn this check off, set `merge.headCheck` to false in Golemworks' `config.json`; it applies at once, with no restart.

Each batch of reports the Overlord gets also lists them. To see the list yourself, run `gw pr waiting` (add `--refresh` to read GitHub now). To change the 60 minutes, set `orchestrator.readyPrMinutes` in Golemworks' `config.json` and restart golemd; 0 sends no message.

## Chat

The Overlord's tab has two views.

| View | What it shows |
|---|---|
| Chat | Your messages, its replies, notes it raises for you and its question cards |
| Terminal | Its full Claude Code screen, including messages from golems |

A report from a golem, Golemworks or a routine can leave the Overlord with nothing to tell you. It marks that reply "(quiet)", at its start or on a last line of its own, and the reply stays in the Terminal view. A reply to a message of yours is not hidden by a last line, and a yes or no question always shows.

To talk to it:

1. Open the Overlord from the Board.
2. Type in the message box and send.
3. Use "Attach files" to send files with your message.
4. Press Stop, or Esc, to stop its turn.

### A longer message

Shift+Enter starts a new line. The message box wraps your words and grows with them up to five lines, then scrolls. To change how tall it may grow, drag the small bar on its top edge. The box stays at that height for the message you are writing. After you send it, the box is one line again and grows up to the height you picked, taller or shorter than five lines. Golemworks remembers your pick after a restart, for the main chat and for thread replies. Words you have typed but not sent stay put: in the main chat box and in each thread's reply box. Open another view, switch threads, close the window or reload, and they are back when you return. Each box keeps its own, so a thread's draft never turns up in another. Sending clears that box's draft, and so does deleting the words yourself. Drafts stay on this computer, and one you have not touched in 30 days is dropped; a photo or file you attached is not kept, only the words. Double-click the bar to go back to five lines. With the bar selected, Up and Down change the height and Enter goes back to five. On your phone the box always grows up to five lines and has no bar.

### Speak a message

Click the microphone beside Send, in the main chat or in a thread, or press Ctrl+Shift+M (⇧⌘M on a Mac) while Chat shows, and talk. The button shows "Starting…" with a spinning ring while the microphone comes on, then turns red and counts the time: start talking once it is red. Click it or press the same keys again to stop: the button shows "Transcribing…" until your words appear in the message box (you can keep typing meanwhile), where you can fix them before you press Send. Nothing is sent until you do. To send at once, click Send while recording: the recording stops, the button shows "Transcribing…", your words go after anything already in the box, and the message is sent. If the words can't be made, nothing is sent and a line under the box says why. Press Esc while recording to throw the recording away. A recording stops by itself at 3 minutes.

The microphone shows only when something can turn your words into text. Golemworks uses the first of these it has:

1. Whisper on your Mobile hub, for every account on the hub (up to 200 recordings a day each). The hub turns the recording into text and keeps neither the recording nor the words.
2. ElevenLabs, with the key you add in Settings > Voice, the same one that plays replies aloud. Each recording uses some of your ElevenLabs credits. ElevenLabs gets the recording and Golemworks does not keep it.

With neither, Chat shows no microphone and Ctrl+Shift+M does nothing. Settings > Voice shows which one is in use under "Chat's microphone". If something stops it, a line under the message box says what:

| Message | What to do |
|---|---|
| To record a message, add your ElevenLabs key | Nothing here can turn speech into text any more: add your ElevenLabs key in Settings > Voice |
| Golemworks may not use the microphone | On Windows, turn on microphone access for desktop apps in Settings > Privacy & security > Microphone. On a Mac, turn it on for Golemworks in System Settings > Privacy & Security > Microphone |
| No microphone found | Connect one and try again |
| The microphone could not start | Close other apps using it, or check the Windows setting above |
| No words were heard | Check the microphone is the one in use and speak a little louder |

The first time on a Mac, macOS asks whether Golemworks may use the microphone. On your phone, see "Chat with your Overlord" in "Golemworks Mobile".

Some images live where your computer keeps other apps out, such as one pasted from Apple Notes on a Mac. Golemworks sends a copy of such an image instead. When it cannot make a copy, a note under the message box says so and the image is left out. An image in an earlier message that Golemworks may not open shows its name and "this computer does not let Golemworks open it" in its place.

If the Overlord is busy when you send, your message waits and shows Queued. It goes in as soon as the Overlord finishes, before any golem's message, and your messages go in the order you sent them.

Each message you send shows how it went:

| Label | Meaning |
|---|---|
| Waiting for the Overlord to start | The Overlord is still starting: your message goes in once it is ready |
| Queued | Waiting for the Overlord to finish its turn |
| ✓ Sent | The Overlord has it |
| Not sent | It could not go in, and the label says why: send it again |
| Not confirmed | It left the input box, but the Overlord's record never showed it: check Terminal |

A message reads Not sent when, for example, text you left in the Overlord's input box or an open menu kept it out for 5 minutes. Clear the box or answer the menu in the Terminal view, then send it again.

If Golemworks restarts while a message is sending, for example to apply an update, the note under the box says it is waiting and the message goes once Golemworks is back. A message that already went in shows no error. If Golemworks does not come back within a minute, or restarts a second time, the note says the message was not sent and your words go back in the box. If Golemworks cannot tell whether it went, the note asks you to check Chat before you send it again, so nothing goes twice.

When it asks something, a card shows the options. Pick one or answer in your own words. The Overlord's own question shows everything it says, since Chat waits until you answer. A golem's question leaves Chat open, so long context shows its first two lines and a Show all button that says how many lines are left: it opens the rest in place, and the card stays on that question while you read it. Mobile does the same. "Not now" puts the question at the end of the queue. If Chat says a menu is open that it cannot show, open the Terminal view and answer there.

A question asked in a thread also shows in that thread while you have it open, above its reply box, with the same options, note and buttons. Answer it in either place: both cards close, and only one answer goes. What you picked and typed is on both, and it is still there if you close the thread and open it again. A question about another thread, or about none, stays on the main card. On your phone, answer in the main chat.

A golem's question goes to the Overlord first. The Overlord answers what is already settled and passes you the rest once, in the thread the golem works for. If it has not answered in 10 minutes, or it is stopped or paused, the question comes to you by itself; a late one starts "The Overlord has not answered yet." and stays silent on your phone in quiet hours. If you typed in that golem's terminal or messaged it in the last 15 minutes, it asks you there directly. Answer a question that came through the Overlord on its card: a message you type to the golem does not close it. Until then its card on the Board says it waits on the Overlord's answer.

Once you answer, the question stays in Chat as a yellow card with the option you picked ticked and your note under it, whether you answered in Chat, on your phone, on the Later list or on Waiting on you. When it asked several questions at once, each one shows its own pick and note. Answered in Chat, on your phone or on the Later list, the Overlord's reply follows the card, in the thread the question was asked in.

Some questions show a preview beside each option, such as a draft message. Chat shows these as a card too. Words you type with your pick go in as the pick's notes, as if you pressed n in Terminal. A menu with several such questions is answered in Terminal, or in your own words. If an answer cannot go in, Chat says so, and the question stays open: Chat never reports a question as answered while it is still open in Terminal.

### Run a command in the Overlord's terminal

Start a message with ! to run it as a command in the Overlord's own terminal, as you would in Claude Code: for example `! gh auth refresh -s project`. Send it any time. While the Overlord works, the note under the message box says the command is queued: it runs when the turn ends. The command and its output show in the Terminal view, not in Chat, so a sign-in code it prints stays on that computer.

### Answer later

Press **Later** on a question to set it aside. Use it when you need the Overlord for something else first, such as a quick question in a meeting: while its own question is open, it cannot take a new message.

- The question goes on the Later list, with what it is about, its options and the recommendation.
- The Overlord hears that it is not answered: it does not act on it or ask it again, and it takes your next message right away.
- Under the question card, "2 for later" shows how many wait. See all lists them, marked "for later" with a label such as L1.
- While they wait you can keep talking: send messages and reply in threads as usual.
- The Overlord's question card stays in Chat, on the computer and your phone, marked "Set aside as L1".
- Open any of them, in any order, whenever you want: pick an option or write an answer and press Send. The Overlord gets it as your message, with the question quoted. Its card then reads "Answered later (L1)" with your pick.
- Drop takes a question off the list, and the asker hears it will not be answered.

Later works on the Overlord's questions and on golems' questions, on the computer and on your phone. A question a golem asked with gw ask stays open for that golem too, so it has no Drop yet. A message to the golem about something else, or a new question from it, closes it there. It stays on your Later list, now with a Drop, until you answer or drop it. A golem can take its question back only while it is still open there. The list keeps the newest 100. If you answered it some other way, such as in the golem's terminal, press Drop.

When the Overlord's header reads "Needs you: ..." with its question, click it: Chat opens with that question on the card, with what it is about, what each option does and costs, and which one it recommends. Your answer goes to the Overlord as your message, and its Needs you clears.

### Threads

Point at any message and click **Reply in thread**, at its top or beside its time, to keep a conversation about it together. The thread opens beside the chat (over it in a narrow window); drag its left edge to make it wider for a long thread (see "Resize panels" under "The Board"). What you write there goes to the Overlord with the message you're answering, and its reply lands in the thread, not at the bottom of the chat.

The message that starts a thread shows a row under it: how many replies, when the last one came, and a dot when the Overlord has replied since you last looked. It also says "Question waiting" when the Overlord asked you something there. Click the row to open the thread, and answer the question right there. The thread shows that message at the top, full width, then a line with the number of replies, then the replies. Esc or ✕ closes it. To send a photo in the thread, click + beside its box, paste one, or drop it on the thread; it shows in the thread, and your Overlord gets the file to look at. Photos you send from your phone show there too.

While a thread or the Threads list is still loading, the panel shows the Golemworks crystal. If it can't load, or takes more than 15 seconds, it says so: click **Try again**.

**Threads**, beside Terminal and Waiting at the top of the Overlord's Chat, lists every thread with replies, newest reply first: its title, its newest reply, how many replies and when. A small, low-cost model (Claude Haiku, on your own Claude sign-in) writes each title once, a few seconds after the first reply; until then, or if it can't, the thread shows its first message instead. Hover a title to see the first message. Each row has one mark, and its words say the same: **red** with a question mark for a question waiting for you, **green** for new replies, and gray for a thread you've read. A question comes first when a thread has both. To turn titles off, set `"chat": { "threadTitles": false }` in config.json. Its count is how many threads have replies you haven't seen. Click a thread to open it; opening one marks it read at once, here and on your phone, even if you close it straight away. Above the list, pick **Latest message** to put the thread with the newest message on top, or **Newest thread** to put the most recently started one there, and click **Unread only** to see just the threads with replies you haven't read; click it again to see them all. Golemworks remembers your choice on this computer. To come back to a thread later, point at any message in it and click **Mark unread**: the thread closes and shows as unread, here and on your phone, until you open it again. If the thread is open on your phone at that moment, that counts as opening it. Mark unread shows only in a thread that has replies.

To clear a thread from the list, point at its row and click **Archive** (or press Tab to it and Enter). It leaves the list here and on your phone. Nothing is deleted: the thread comes back by itself when anything new is in it, search still finds it, and your Overlord can still read it. **Undo** shows under the list for a few seconds; Ctrl+Z (Cmd+Z on a Mac) in the list does the same. **Archive all read** clears every thread with no new replies, no question waiting and no work going on. It says how many that is and asks first, and one Undo brings them all back. A thread with a question waiting can't be archived until you answer it. **Archived**, above the list once you have some, shows them: click one to read it, or **Move back** to put it in the list again. Marking an archived thread unread brings it back too. Only you can archive; golems can't.

When you send a message in the main chat, the Overlord's answer goes in that message's thread, with its notes and any question it asks you: your message shows how many replies it has, so each conversation stays together. On a new install, your first three messages also show the newest answer right under them in the main chat; click the replies row for the whole thread. Reports from golems stay in the main chat. When the Overlord later answers something you asked, or asks you a question about it, the answer or question goes in that thread, even while it's working on a golem's report; what it says after you answer lands there too.

Each thread gets only its own news. When the Overlord has news for several of your threads at once, each piece goes in its own thread as a separate note, never bundled into one reply. Golemworks checks every reply, note and question before it reaches you: one that mentions another thread, or a golem working for another thread, is sent back to the Overlord to split up. It may still mention a thread you asked about in that conversation. To turn the check off, set `"orchestrator": { "replyCap": { "threads": false } }` in config.json.

### Golem progress in your thread

When the Overlord starts a golem for something you asked in a thread, that golem's progress shows in the same thread, so you don't have to ask how it's going. You get one short line when it starts, when it opens a pull request (with its link), when the pull request is merged, when it is waiting on you or the Overlord or is blocked (with the reason; a wait on CI or another golem stays out), and when it is done (with what it did). Each line shows once; test runs and smaller steps stay out of it. A golem started for no thread posts nothing there.

The Overlord fills this in for you. To pick the thread yourself, start the golem with `gw launch --thread <n>`, or file the task with `gw task add "<title>" --thread <n>`: a golem started on that task posts in that thread. The number is the one a thread's header shows. To turn the lines off, clear **Post a line in Chat at each milestone** in Settings > Overlord, or run `gw settings --golem-milestones off` (`on` turns them back on).

### Messages passed on from Slack and other places

A golem that watches another service for you, such as Slack, can put each message it finds for you in Chat as a message of its own, with who wrote it, where, the words and a link. Your phone gets a notification that says who and where, never the words. Your Overlord can do this too, for a message a golem reported to it; later messages of the same conversation then go in the same thread.

No other golem can do this until you allow it: in Settings > General, under "Golems that pass messages on to Chat", pick the golem and press Allow. Remove takes it back. Your Overlord can do the same with `gw chat-message allow <golem>`. To keep the messages without the notifications, turn off "Mobile: messages passed on to Chat" in Settings > General.

### Yes and Acknowledge

Each of the Overlord's messages has one button under it. **Acknowledge** tells it you saw the message, with no answer needed: "Acknowledged" goes in that message's thread and shows in place of the button, on your phone too. It approves nothing.

When the Overlord asks you one yes or no question, the button on that message reads **Yes** instead. Click it, or tap it on your phone, and "Yes" goes to the Overlord as your answer, for that question only. The button then becomes the words "You said yes". To say no, or anything else, reply to the message. The button goes back to **Acknowledge** once you have written in that thread, or the Overlord has asked something newer there or taken the question back. If you press just as that happens, only "Acknowledged" is sent.

### Search

Click **Search**, beside Threads at the top of the Overlord's Chat, or press Ctrl+F (Cmd+F on a Mac) while Chat shows, and type a few words. Chat lists every message that holds all of them, in the main chat and in threads, newest first: who wrote it, when, "In a thread" for a reply, and a line of it with your words marked. Case doesn't matter. Click a result, or press Enter for the newest, to go to that message: a reply opens its thread, and the message is marked for a moment. Up and Down move through the results; Esc or ✕ closes Search, and opening it again keeps your words. Search covers what Chat keeps, about the last 3,000 messages.

You can also chat from a terminal with `gw chat`. `gw chat --search "<words>"` prints the messages that hold them. `gw chat --thread <n>` shows one thread and replies in it: the Overlord's answer lands in that thread, not at the bottom of the chat. Golems can't read your Chat with `gw chat`; only you and the Overlord can. To chat from your phone:

See "Phone".

## Change it

The Overlord is always on: Golemworks keeps one running for you. Settings > Overlord has these:

| Setting | What it does |
|---|---|
| Name | What you call it |
| Starts in | The folder it works in. A new install uses your documents folder, which Golemworks trusts for Claude Code, so the Overlord starts without asking. An install from before keeps your home folder until you set `orchestrator.startInDocuments` to true, or name another folder, in the config file |
| Post a line in Chat at each milestone | Whether a golem started for one of your threads posts its progress there (on by default) |
| Top projects to keep moving | How many of your highest-priority projects it keeps moving (3 by default) |
| Ask me for decisions on the top projects | Whether it asks you again for a decision a top project waits on (on by default) and how often |
| Quiet hours | When it does not ask. The row shows them; **Change quiet hours** opens them in Settings > General |

### Keep the top projects moving

Golemworks watches your top projects by priority, 3 by default. Change the count in Settings > Overlord, from 1 to 10.

- **Nothing moving.** When a top project has had no golem working for 30 minutes and nothing waits on you, the Overlord is told to launch its next step or ask you what blocks it. A parked golem, or one waiting on you, does not count as working. One waiting on CI, a merge or another golem does. The same project comes up again at most every 2 hours. Paused projects are skipped.
- **Your decisions.** While "Ask me for decisions on the top projects" is on, the Overlord asks you again for one decision a top project waits on, each interval (every hour, 3 hours, 6 hours or once a day; 3 hours by default). It asks one question at a time, with the project, its priority and what the decision is about. The highest-priority project comes first, then the next one you have not answered. A decision you answer, or a project where a golem starts working, drops out at once.
- **Quiet hours.** No decision asks in your quiet hours, 21:00 to 08:00 by default. The nudges to launch the next step still come at night, since golems work overnight.

### Quiet hours

In your quiet hours the Overlord does not ask you for decisions again and the desktop app makes no sound. Set them in Settings > General, under **Quiet hours**.

- **The same every day** has one start and one end. Clear both times for none.
- **Each day its own** shows Monday to Sunday, each with its own start and end. Clear a day's times for none on that day. Going back to the same every day gives all seven days Monday's hours.

Hours may cross midnight. They belong to the day they start on: Friday 23:00 to 09:00 ends on Saturday morning, also when Saturday has none. Where two days overlap, it stays quiet until the later one ends. The times are your computer's clock.

Quiet hours do not hold back notifications on your phone or desktop alerts.

From a terminal:

```
gw settings project-asks-top 5
gw settings project-asks on
gw settings project-asks-every 6h
gw settings project-asks-quiet 22:00-07:00
gw settings project-asks-quiet fri 23:00-09:00
```

`project-asks off` turns the asks off, and `project-asks-quiet none` drops the quiet hours. With a day first, `project-asks-quiet` changes that day only (`sat none`). Only you or the Overlord can change quiet hours. Each change applies at once.

To start over, close the Overlord's tab and choose "Start a fresh Overlord": its conversation ends and a fresh one starts at once. Your golems and tasks stay.

### Short replies

The Overlord keeps its Chat replies short. When it finishes a reply, Golemworks checks it and sends it back for a rewrite when it is over 70 words, names a ticket as plain text (like golemworks#477) instead of a link, or has more than five list lines. Only the rewrite reaches Chat, on the desktop and in Mobile, and your phone gets one notification for it. The same goes for anything else that sends the Overlord's reply back before it finishes, and for a reply it writes again after Golemworks asks it to compact its context. Because of that check, the Overlord's last reply in a turn shows when the turn finishes, a few seconds after it writes it. Its questions to you have the same word limit, checked before they show. After two rewrites in one turn the reply goes through as it is.

Some replies are never sent back:

- When your message asks for more, with words like explain, details, why, full or more.
- A paste-ready draft in a code block: it doesn't count toward the 70 words.
- A link on a line of its own counts as no words.

To change the limit, run `gw settings --reply-cap 100` (any number from 10 to 1000). `gw settings --reply-cap off` turns the check off and `on` turns it back on. The change applies from the Overlord's next reply.

### Promises need a watch

When the Overlord ends a reply with a promise to follow up, such as "I'll tell you when it lands" or "I'll check again at 3", Golemworks checks that it set something up in the same turn to keep it: a watch, a task or note, a waiting post, a reminder or schedule, or a message to a golem that hands it the follow-up. If it set up nothing, the reply goes back and the Overlord sets one up or drops the promise. A reply that only says what a golem will do ("the golem reports when done") is not checked. To turn this off, set `orchestrator.promiseWatch.enabled` to false in `config.json`; it applies from the next reply.

## Pause all golems

Press "Pause all golems" to hold everything. Each golem is interrupted at a safe point. A merge, push or deploy already running finishes first. Messages, launches and scheduled runs are held. The Overlord keeps running and you can still talk to it. Only you can unpause.

# Phone

Mobile shows your golems away from your desk and lets you answer them. It is optional. Each golem in its list shows the model it runs and its effort level, as its card does on the computer. A golem working through a loop also shows where it is, under its step line: "↻ Slice 3 of 11 · Test".

## The tabs

The bar at the bottom has Fleet, Work, Artifacts and More (and Admin, if you run the hub). Fleet holds your golems and the Overlord's Chat. Work holds Waiting on you and Tasks: switch between them at the top of the screen. Work opens on whichever of the two you used last on that phone; a notification about something waiting on you opens Waiting on you. More holds Settings, so "Settings > Mobile" means More, then Mobile.

## The welcome

The first time you open Mobile on a phone or browser, a short walkthrough starts with one line on what golems are (AI agents that do work for you, handed the work by the Overlord), then lights up the real controls one at a time, with one line each: the Fleet tab, the Overlord, Waiting on you and Tasks under Work, the Overlord's Chat with its Send and mic, notifications, and Settings > General. The rest of the screen dims. Before it moves to another screen, a dot marked "Tap" lands on what you would tap to get there and ripples, then the screen changes. The mic step shows only where your phone has a mic you can use: Whisper on your hub, or your phone's own speech recognition once it has worked here. Next moves on; Skip leaves it; "Show the welcome" in Settings > General runs it again. "Feature guide", beside it, lists everything Mobile does, one line each, with "Show me". With no computer paired yet, it shows pairing, installing and approving in place of the Overlord and Chat.

It ends in a few jobs to try: get to know my workspace, research a question and get a page back, fix a bug in a repo, triage my email, plan my week, or write your own. A tap opens the Overlord's Chat with that request in the box; nothing is sent until you tap Send. "Things to try" in Settings > General shows the same list.

Fleet starts with a "Start here" row: "Tell Overlord what you want done." and Open Chat, plus how many things wait on you when any do. Once you tap Open Chat or send the Overlord a message from that phone, the row goes and stays gone. If the Overlord is not up yet, Fleet says it is starting.

## Get Golemworks onto a computer

"Set up your computer" walks you from a new account to a paired, approved computer: what the computer needs, the install command, pairing and a second way in. It opens after you create your account, and "Set up your computer" on Fleet brings it back until a computer is paired. To add another one later, press "Add a computer" on Fleet or under Settings > Account: each computer gets its own pairing code.

On the computer, open the address Mobile shows (golemworks.app/start) in a browser and type the install code from your phone, or sign in: the same steps show there, with each line ready to copy. An install code works once, for 10 minutes. It gives the install command and nothing else, and pairing still needs its own code. If your phone says a code was used and it wasn't you, revoke the command under Settings > Mobile > Install on a computer. If you are not sure which one it is, revoke them all. Settings > Mobile > Install on a computer also gives the install command, and links the download page with the builds.

## Pair

1. First time: open the sign-up link you were given and choose "Create my account". This saves a passkey, a sign-in kept on your device and unlocked the way your device asks: Face ID, a fingerprint, a password manager such as 1Password, Touch ID or Windows Hello. There is no password or email.
2. After that, open golemworks.app/app.html and sign in with your passkey.
3. Mobile shows a code that works once, for 10 minutes: on its "Set up your computer" steps, or later under Settings > Mobile > "Pair a workshop".
4. On the computer, setup's Mobile step or Settings > Mobile starts with the hub address filled in (https://hub.golemworks.app, or the hub the computer already knows). Enter the code and click "Pair with Mobile".

On a slow or interrupted connection the hub can take the code while its answer never reaches the computer. The computer asks again by itself a few times; if it still says it could not reach the hub, click "Pair with Mobile" again with the same code, and pairing finishes. The computer's screen notices a finished pairing on its own within a few seconds. If Mobile lists the computer as "Not connected yet" and the computer still asks you to pair after that, revoke it in Mobile (Settings > Mobile), tap "Pair a workshop" for a new code and enter it on the computer.

## Approve the computer

Pairing alone shows nothing until you approve the computer, so that nobody can add a device of their own. Pairing asks Mobile for approval itself, and the screen you paired from (setup's Mobile step or Settings > Mobile) goes straight on to approving.

1. In Mobile, tap Start on the request.
2. Check that both screens show the same 12-character code, then choose "They match" on both. The computer opens a small window: click "They match" there too.
3. If Mobile shows no request, or it was dropped (They don't match, Not mine, or nobody finished it within 10 minutes), click "Try again" or "Ask Mobile to approve it" on the computer. Settings > Account shows the same steps any time until the computer is approved.

## Home Screen and notifications (iPhone)

Notifications on iPhone need Mobile on the Home Screen: Share > Add to Home Screen, then open Golemworks from the new icon. The Home Screen app may ask you to approve it as a new device from a device that is already approved. Then, in Mobile, open Settings > General and turn on Notifications.

## Opening Mobile

While Mobile opens, it shows a glowing crystal until your golems are in. If your hub cannot be reached, it says "Could not reach your hub" with Try again, and keeps trying every 10 seconds by itself. If it is still downloading after 10 seconds (most likely the first open after a new version, on a slow connection), it says so and keeps loading; Try again starts over. Either message goes away by itself as soon as your golems arrive.

## When Mobile stops updating

If Mobile stops showing new activity from a computer, run `gw hub status` on that computer. While it is not connected, a "last closed" line says how the hub link last ended, for example "a message too big for the hub" or "replaced by a newer connection". The computer never sends the hub anything bigger than the hub takes: when something is too big, a "not sent" line names it and its size, and the rest keeps going to Mobile. Slash command lists for many golems are trimmed to fit: descriptions get shorter first, and if that is not enough, the golems last in the list show no commands on Mobile.

## New versions of Mobile

Mobile updates itself. The first time you open it after a new version comes out, also from the background, it reloads into the new version. It never reloads while you are typing, have words or photos not yet sent, or have a sheet or thread open: it waits until you send or clear them and close it, so nothing you wrote is lost. Each open also tells your computers which version it runs, so `gw hub devices` lists each phone's version, and `gw hub wait-build` says whether your phone runs an update yet, or a later version that includes it; when no phone has opened Mobile in 15 minutes it ends with "published, not yet seen on a phone" and why. When `gw hub devices` lists no device, it says why: no phone has opened Mobile since, your computer is not connected to the hub right now, or Golemworks on your computer is older than this list and needs a restart first. If a golem says your phone still has the old version, close Mobile fully (swipe it away) and open it again.

## Chat with your Overlord

Mobile's chat shows the same conversation as Chat on the computer. A question your Overlord asked stays in it as a yellow card, with its options, what you picked and your notes.

Reports, drafts and screenshots that golems and your Overlord make for you come as a link to a Claude Artifact page, so they open on your phone. A file a golem sends straight from its computer opens only at that computer, so Golemworks tells golems to publish a page instead.

Your Overlord answers each message you send in that message's thread: the message shows how many replies it has; tap that line to read them. Tap **Threads** at the top of your Overlord's chat to see every thread with replies, newest first, each under a short title (the same as on the computer), with how many have replies you haven't read; tap one to open it. Each row has one mark, and its words say the same: **red** with a question mark for a question waiting for you, **green** for new replies, and gray for a thread you've read. A question comes first when a thread has both. Above the list, pick **Latest message** (the thread with the newest message on top) or **Newest thread**, and tap **Unread only** to see just the threads with replies you haven't read; tap it again to see them all. Your phone remembers your choice. To come back to a thread later, tap **Mark unread** under any message in it: the thread closes and shows as unread, on the phone and the computer, until you open it again. If the thread is open on the computer at that moment, that counts as opening it. Mark unread shows only in a thread that has replies. Tap **Reply** at the top of any message, or under it, to answer it in a thread. The thread opens full screen: the message, its replies, and a box that replies there; tap + beside it to send photos from your camera roll. A photo you send shows in the thread on this phone; one sent from your computer shows by its name. **‹ Chat** goes back. Your phone holds the newest part of the chat, so an older thread loads from your computer when you open it; a long one shows its newest replies, with **Load earlier replies** above them. If your computer is offline the thread says so, and loads when it is back. Your Overlord's answer lands in the thread, not at the bottom of the chat. The message that starts a thread shows how many replies it has, when the last one came, and a dot when there are new ones; tap that line to open it. Tapping a notification about your Overlord's answer opens its chat on that answer, in its thread, and marks it a moment. Threads are the same on the phone and the computer, and opening one on either marks it read on both at once, even if you close it straight away. Tap **Acknowledge** under any of your Overlord's messages to say you saw it, with no answer needed: "Acknowledged" goes in its thread and shows in place of the button on both. It approves nothing. When your Overlord asks one yes or no question, the button says **Yes** instead, and tapping it sends Yes as your answer to that question.

To clear a thread from **Threads**, swipe its row to the left. A short swipe shows **Archive** to tap; a long one archives at once. With a screen reader or a keyboard, Archive is the button after each row. The thread leaves the list on the phone and the computer, **Undo** shows for a few seconds, and nothing is deleted: it comes back by itself when anything new is in it, and search still finds it. **Archive all read** clears every thread with no new replies, no question waiting and no work going on, after it says how many that is and asks. A thread with a question waiting stays until you answer it. **Archived** shows the newest ones you put away, each with **Move back**. If you don't see Archive, update Golemworks on your computer.

To speak a message, tap the microphone beside Send. It shows "Starting…" with a spinning ring while the microphone comes on, then turns red and counts the time: talk, and tap it again to stop. It shows "Transcribing…" until your words land in the message box for you to fix and send; nothing is sent on its own. To send straight away, tap Send while recording: it stops, shows "Transcribing…", adds your words after anything you typed, and sends; if the words can't be made, nothing is sent and it says why. A recording stops by itself at 3 minutes, and stops without sending when you leave the app. The microphone uses Whisper on your hub where the hub has it installed (every account on the hub, up to 200 recordings a day each; the person who runs the hub sees how many each account makes, never the words), else your phone's own speech recognition where Safari offers it. With neither, there is no microphone: use your keyboard's dictation button instead. The first time, your phone asks whether Golemworks may use the microphone; if you said no, allow it in Settings > Safari > Microphone (or Settings > Apps > Safari).

Words you have typed but not sent stay put. Leave the chat, open another golem or thread, or close the app, and they are in the box when you come back. The main chat and each thread's reply box keep their own, and a draft is dropped once you send it or empty the box. Drafts stay on your phone, a draft you have not touched in 30 days is dropped, and a photo you attached is not kept, only the words.

Tap the magnifier at the top of your Overlord's chat to search it: type a few words and the messages that hold all of them show, newest first, in the chat and in threads, with your words marked. Tap one to go to it; a reply opens its thread. A message in the chat that is older than what your phone holds opens on its own, to read. Your words and the results are encrypted end to end, as the chat is.

## What your phone receives

Your hub receives what Mobile shows: each golem's name, workspace, model, effort level, flow, steps, state and STATUS line; the text of questions, plans and permission requests, including the command Claude Code wants to run; your Overlord's chat, including its replies and updates, question cards with your answers, command output and the names of files you attached; your tasks; Markdown files golems publish as artifacts; the purpose and result of finished golems; and your usage and Claude account name. Approving a computer sets up the encryption for it.

See "Privacy and encryption". "Names and steps only", a per-workspace setting under Settings > Mobile, leaves out the STATUS line and the text of questions.

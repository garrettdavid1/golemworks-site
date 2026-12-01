# Notes

Notes is a page in the sidebar for anything you want to write down: meeting notes, a list of thoughts, a long instruction. When you are done, Finish sends the note to your Overlord, which reads it and answers in Chat.

## Write a note

Click "New note". Give it a title if you like; without one, the note is named after its first line. Then type.

The note saves as you type, and again when you leave it or close the app. A crash or a restart loses nothing.

If a save fails, for example while golemd restarts, the page says why and keeps trying. The note stays open until it saves.

## Send it

Click "Finish", or press Ctrl+Enter (⌘Enter on a Mac). The Overlord gets the note as your own message, the same way a message typed in Chat reaches it, and replies in Chat.

If the Overlord is busy, the note waits its turn, as a Chat message does. The list shows it as "Queued for the Overlord", then "Sent".

If the note cannot go, for example because no Overlord is running or its terminal has a question open, the note stays as it was and the page says why. Fix that, then click "Finish" again.

## Past notes

The list keeps every note, newest first, marked "Draft", "Queued for the Overlord", "Sent" or "Not sent". "Sent, not confirmed" means the Overlord's record never showed the note: check Chat, and use "Send again" if it is missing.

A sent note can be read and copied but not changed. "Send again" opens a copy you can edit and send as a new note. "Delete" removes a note from this computer. Click it twice to confirm.

In a terminal, `gw notes` lists your notes and `gw notes show N-3` prints one. Your Overlord can read them the same way. Other golems cannot.

## Where notes are kept

Notes stay on this computer. A sent note shows in Chat as your message: its title and its text, folded to two lines with "More". Like the rest of Chat, that message reaches your phone only end-to-end encrypted, once this computer is approved. See "Privacy and encryption".

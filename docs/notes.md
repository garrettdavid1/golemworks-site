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

## Tie a note to a meeting

Connect Google Calendar once (below), and each draft gets a "Meeting:" line under its title.

- When a meeting is in progress, or ended in the last 45 minutes, or starts in the next 15, the line suggests it. Click "Use it" to attach it. Nothing is attached until you choose.
- "Change…" lists today's meetings, the suggested one first. Type in its search box to find a meeting from the last 14 days or the next 7.
- The × takes the meeting off the note.

All-day events, meetings you declined, focus time and working-location entries are left out.

When you click "Finish", Golemworks reads the meeting once more, so a last-minute change goes in. Your Overlord gets the meeting's title, time, calendar, organizer, attendees, call link and description with the note. Chat and your phone show only the meeting's title and time.

If Google stops accepting the connection, for example after you remove Golemworks' access in your Google account, the line says "Reconnect Google Calendar". The note itself still saves and sends.

## Connect Google Calendar

Open Settings, then Connections.

1. Click "Connect Google Calendar". Your browser opens Google's sign-in. Pick the account and allow both calendar permissions. The browser then says "Connected", and you can close that tab.
2. The account shows in Connections with its calendars. Your main calendar is checked; check any others the picker should read.

Google may say "Google hasn't verified this app". Click "Advanced", then "Go to Golemworks". Until Google finishes reviewing Golemworks, it also limits how many people can connect it.

If "Connect Google Calendar" is grayed out and says it is not available yet, your copy of Golemworks has no Google sign-in built in. A later update adds it.

### Use your own Google client (optional)

Golemworks can sign in with a Google "Desktop app" OAuth client from your own Google Cloud project instead of its own. Most people never need it, so Settings shows no setting for it while Golemworks' own client is in use. Create one in Google Cloud Console (APIs & Services, Credentials, Create OAuth client ID, Desktop app), download its JSON, then in a terminal run `gw calendar client set <file>`. Settings > Connections then shows "Google client (advanced)" with your client and "Use Golemworks' client" (or `gw calendar client remove`) to go back. After switching, connect your accounts again.

A copy of Golemworks with no Google sign-in built in shows "Google client (advanced)" all the time, with "Choose client file…" to pick your JSON.

Golemworks can only read your calendars, never change them. To add another Google account, click "Connect another account". "Disconnect" removes Golemworks' access at Google and forgets the account here.

In a terminal: `gw calendar` shows the connection, `gw calendar connect` signs in, and `gw calendar disconnect <email>` removes an account.

## Past notes

The list keeps every note, newest first, marked "Draft", "Queued for the Overlord", "Sent" or "Not sent". "Sent, not confirmed" means the Overlord's record never showed the note: check Chat, and use "Send again" if it is missing.

A sent note can be read and copied but not changed. "Send again" opens a copy you can edit and send as a new note. "Delete" removes a note from this computer. Click it twice to confirm.

In a terminal, `gw notes` lists your notes and `gw notes show N-3` prints one. Your Overlord can read them the same way. Other golems cannot.

## Where notes are kept

Notes stay on this computer. Your Google sign-in is kept in this computer's credential store (Credential Manager on Windows, the Keychain on a Mac) and is never sent to your hub. A sent note shows in Chat as your message: its title and its text, folded to two lines with "More". Like the rest of Chat, that message reaches your phone only end-to-end encrypted, once this computer is approved. See "Privacy and encryption".

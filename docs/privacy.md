# Privacy and encryption

## What stays on your computer

Your repositories, golem terminals, notes, settings and history stay on your computer, except as listed below. Golemworks does not read your Claude credentials. For accounts you add, Claude Code keeps its sign-in in a folder Golemworks creates.

## What goes to other services

Claude Code sends your work to Anthropic under your own sign-in. With Remote Control on, golems are also reachable through it. Update checks, plugin sources and pull request checks contact their servers. Once paired, this computer downloads Golemworks' instructions for your Overlord and golems from your hub. The hub sees that you downloaded them, and nothing of yours goes with the request. Spoken replies send the reply text to ElevenLabs, and a message you speak in Chat sends the recording to ElevenLabs to turn it into text, only if you add your own key and your hub has no Whisper for you. Where your hub has Whisper, a message you speak goes to your hub instead, which turns it into text in memory and keeps neither the recording nor the words, only daily counts (how many, how long, how much memory), each account's own count of recordings and minutes included, which the person who runs the hub can see. Unlike the chat, the recording reaches the hub unencrypted, since the hub must hear it. On the phone without it, your phone's own speech recognition does it, as Safari's dictation would. Once paired, each computer also sends your hub an hourly summary of its memory, CPU and test and build jobs (numbers and kinds of job, no names, commands, paths or error text), which the hub keeps for 180 days so `gw analytics --from hub` can read it from any of your computers; it is not encrypted, and revoking the computer deletes it. If you connect Google Calendar for Notes, this computer reads your meetings from Google directly; your Google sign-in stays in this computer's credential store, and meetings reach the hub only as the title and time on a note you send.

## What your phone hub receives

Nothing goes to a hub until you pair. After that, it receives what your phone shows, including some code and file content.

| Kind | What is in it |
|---|---|
| Golems | Names, workspace, model, effort level, flow, steps, state, STATUS line and its history |
| Asks | Questions, options, plan text, and permission requests with the command, file path or web address |
| Overlord chat | Your messages, its replies, question cards, command output and attached file names. A note you send shows as your message: its title and text |
| Files | The list of published Artifacts. The text of a Markdown file when you open it on your phone |
| Other | Tasks, Waiting on you items, finished golems' purpose and results, command names, usage, disk and memory, Claude account names |

Commands, plan text, command output and published Markdown can contain code.

Files you attach on your phone pass through the hub to your computer, which keeps them for 30 days.

If someone else runs your hub and sent you a sign-up link, they see counts and times for your account, never what you do in it: when it was made and last active, how many days it was used, how often it signed in this week, how many computers, phones and passkeys it has, and how much it stores. If you bought Golemworks, they also see the name and email you bought it with, on their phone only; the hub keeps both encrypted. See "Buying and signing up".

## Encryption and approving devices

You approve each new computer or phone from a device that is already approved. Both screens show a 12-character code. Choose "They match" only if they are the same. If this computer says the approving device has an older key, nothing was taken from it: approve from a device that is up to date, or revoke this computer in Mobile under Settings > Mobile and pair it again.

An approval counts only in the account it was given in. A phone approved before this check was added learns its account the first time it shows a computer of that account. Until then, pressing "Start" on a request makes a new key first, and the new device gets that one. This may ask for Face ID, and it first names any device that must be approved again after. Safari can't pass its key to Golemworks on the same phone's Home Screen until then: open Golemworks on your computer, wait until your golems show in Safari, then press "Start" again. Approve only a device you have in front of you.

When you remove a device, your other devices get a new key, but only those that prove they hold the current one. A hub that never had your key can't make that proof, so it can't add a device of its own and get the new one. If a phone sends a message, an answer or another action before it has the new key, nothing is done and it says why: wait a moment, then send it again. If it says so again, approve that phone again. Changes to tasks are still taken, and so are small marks such as a pinned file or a snooze. Stopping a request that was already sent the key, with "Cancel" or "They don't match", makes a new key too, so it may ask for Face ID.

Every new account key sends a security notification to the phones that have notifications on. It says "A new account key was made", or names the devices you must approve again. Removing a device sends two: "A device was removed" and the one for the new key. A new key can also come by itself, after a request that was sent the key ran out. If nothing you did explains one, someone else may be signed in to your account: look at your devices under Settings > Account, and remove one you don't know.

A service that files encrypted tasks for you, such as a voicemail intake, has a secret of its own. Settings > Mobile lists these services on your computer. If one says it needs a new secret, press **New secret** there, then copy the value from the user variable it names to where the service runs. Do it on the computer that should open what the service sends, which has to be a Windows one. Until the date shown, the old secret still works; if you remove a device before then, it stops at once, and Golemworks files a task that says so.

If a service's secret leaked, press **New secret**, put the new value where the service runs, then press **End earlier secrets**. If the leaked one was made on another computer, press both buttons there too, and leave that new value unused. Without **End earlier secrets**, an earlier secret ends by itself 14 days after a new one was made on the same computer.

See "Phone".

Once this computer is approved, it encrypts what your phone reads, so the hub stores it without being able to read it. The hub can still tell that your computer is connected and when it sends. Tasks are encrypted when your account requires encryption.

On an approved computer, "Start golem" from your phone is encrypted too, with the task's words, so the hub cannot start a golem by itself. One gap is left until encryption is required on your account: tasks still reach the hub unencrypted, so it could add words to a task, before or after you start it, and the golem would follow them. Read a task's notes to the end before you start it from your phone, and require encryption so the hub can add no more. Words it added before that stay, so check older tasks too.

If your account requires encryption, the hub takes nothing from a computer that is not approved. If encryption is off, the information above goes unencrypted. Check Settings > Account.

## "Names and steps only"

Your Overlord's chat is still sent, and it can describe golems in a workspace set this way. To stop that, turn it on for the Overlord's workspace too.

Turn this on for a workspace under Settings > Mobile. Its golems still send names, workspace, repo, account name, model, effort level, flow, steps and state. They leave out the STATUS line, the text of questions and results, and file contents. You cannot approve their permissions or send them attachments from the phone.

Names and titles can still be seen, so keep private details out of them. Once paired, you turn this off under Settings > Account or in Mobile, with Windows Hello or Touch ID.

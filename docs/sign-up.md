# Buying and signing up

## The sign-up link

There is no checkout inside Golemworks. Whoever sells it to you sends you a sign-up link. The link works once. If it is refused as used, revoked or expired, ask for a new one.

If you bought Golemworks at golemworks.app, the page you land on after paying shows your sign-up link, and it is also emailed to the address you paid with. Lost it, or it expired? Open golemworks.app/welcome.html, enter the email you paid with under "Lost your sign-up link?" and a new one is emailed to you. If your account is already set up, you get a note to sign in instead. Nothing arrived after a few minutes: check spam, then write to support@golemworks.app.

## What the person who sent your link sees

The person who runs your hub sees when your account was made and last active, on how many of the last 7 and 30 days it was used, how many times it signed in this week, how many computers, phones and passkeys it has, how much it stores, and how many recordings it made today with the microphone. They also see the name they gave your link, and if you bought Golemworks, the name and email you bought it with. They never see what you do in Golemworks: no messages, chats, tasks, files, golem or computer names, and not your Claude account. The sign-up page and Settings > Account say this too.

## Create your account

1. Open the link on your phone. Your account's passkey lives there, and your computers sign in with it.
2. Press "Create my account".
3. Confirm with Face ID, your fingerprint or whatever your phone asks for.

Opened on a computer, the link shows a QR code instead: point your phone's camera at it, or copy the link to your phone. If you bought Golemworks on a computer, the thanks page shows the same QR code. A computer's browser cannot create your account, because an account made there could never approve your computers.

Mobile then opens "Set up your computer". It walks you through the rest, one step at a time:

1. What the computer needs first: Claude Code, signed in, and git.
2. Installing Golemworks. On your phone it shows an address to open on the computer and a short install code to type there. The computer then shows the install command to copy.
3. Pairing the computer with Mobile and approving it.
4. Adding a second way in.

To come back to it before a computer is paired, press "Set up your computer" on Fleet. To add another computer later, press "Add a computer" on Fleet or under Settings > Account.

The same steps in this guide: on Windows, see "Install on Windows"; on a Mac, see "Install on a Mac".

## Refunds

A refunded purchase ends its license. Your computers are removed from Mobile, install commands stop working, no new computer can pair and Golemworks gets no more updates. Mobile, notifications and speech to text stop at once. Mobile and the download page then say "This license was refunded". You can still sign in, for example to delete your account.

A refunded renewal takes back only the months it added. Your updates then end on the date they would have without it.

## Passkeys

A passkey is a sign-in saved on your device or in your password manager. You unlock it the way you unlock the device. There is no password or email. To come back, open golemworks.app/app.html and press "Sign in with passkey".

## Add a second way in

Do this on the first day, so a lost phone does not lock you out.

| To add | Do this |
|---|---|
| Another phone or tablet | In Mobile, under Settings > Account, press "Invite a device", choose "Phone or tablet" and open the link on the other device. The link works once, for a day. Anyone who has it can use it, so don't share it |
| A passkey on your computer | After pairing it, open Settings > Account on the computer. Press "Add this computer" if it is offered, then approve it in Mobile |

A new device may also need approval before it can show your golems. Approve it from a device you already use, and check that both show the same code. See "Phone". If Golemworks is already on that phone's Home Screen, open it there instead of in the browser. Otherwise Fleet says "This device is not approved yet": press "Ask for approval".

A browser works with one Golemworks account. If you open a second one in it, it says "This browser is set up for another Golemworks account. Open this account in a different browser." The link you opened is not used up, so it still works in the other browser.

## Signing in on the computer

The desktop app opens only once it is signed in to your account. Until then it shows "Sign in to Golemworks" and nothing else: no Board, Chat, golems or Settings.

1. Press "Sign in with passkey" and confirm with Windows Hello.
2. The first time on a Windows computer, press "Add this computer" instead. It shows a code. In Mobile, under Settings > Account, approve the passkey with the same code, then press "Sign in with passkey" on the computer.

On a Mac the app has no passkey of its own, so it does not offer "Add this computer": press "Sign in with your browser" and sign in there.

While you sign in, the box says each step: "Contacting Golemworks…", "Waiting for Windows Hello…" (or Touch ID), then "Signing in…". Its buttons take no presses while Golemworks is answering, but you can press again while the passkey prompt is open, and that press replaces the stuck one.

While the sign-in box loads it says "Loading the sign-in page". If it hasn't loaded after 15 seconds, it says so: check the computer's connection and press "Try again". If a passkey sign-in doesn't go through (the computer has no passkey yet, or you cancelled), a red box under the buttons says why and offers "Sign in with your browser".

If the computer is not paired with your account yet, the app shows "Pair this computer with your account" instead. Its hub address is filled in; Mobile shows the one-time code to type in, on its "Set up your computer" steps or under Settings > Mobile > Pair a workshop. No account yet? Open the sign-up link you were sent; see "Create your account" above.

That one sign-in is used by every account page in the app: Settings > Account and Send feedback. The app stays signed in when you close and reopen it, for 30 days from the sign-in, then asks once again. It also asks again if you are signed out from somewhere else, for example when the computer's passkey is removed. To sign out, press "Sign out" under Settings > Account: the app goes back to "Sign in to Golemworks".

Your golems keep running while the app is signed out, and `gw` keeps working in a terminal. The sign-in is for the app's window. If your hub can't be reached, an app that was signed in stays open. While golemd, Golemworks' background service, is starting or restarting, the app shows "Starting Golemworks" and opens by itself once it answers, usually within a few seconds.

On a Mac, or whenever Windows Hello isn't offered, sign in through your browser:

1. On "Sign in to Golemworks", press "Sign in with your browser". Your browser opens Golemworks.
2. If it asks, press "Sign in with passkey" there and confirm with Touch ID, Windows Hello or your phone.
3. Press "Sign in the app" and confirm again. The browser says "Golemworks is signed in" and the app opens.

Press "Sign in the app" only right after you pressed "Sign in with your browser" in the app. If the browser says the computer is paired with another account, press "Sign out" there and sign in to the account this computer is paired with. Your phones get a notice each time the app signs in this way.

Once the app is open on a Mac, Settings > Account may still not offer Touch ID when it asks for a passkey. Press "Open in browser" under Settings > Account and do it there instead.

## Lost phone

If you still have another approved device:

1. In Mobile, open Settings > Account > Your devices and press "Remove" beside the lost phone.
2. Leave "Also remove the passkey it signs in with" checked and press "Remove". The lost phone is signed out and can't sign in with that passkey again.

The "Remove" sheet names the devices that stay. If one of them is not yours, press "Cancel" and remove that one first.

If Mobile then says "The removal is not finished", the lost phone may still read what you send. Press "Try again" and confirm with Face ID. Until it is finished, a line above the message box says "A removed device may still read what you send"; press it to open the sheet again. If it is still not finished after a few tries, press "Start over" under Settings > Account.

After a removal, a device may say "Has not confirmed the new key yet: a removed device may still read what it sends" in Your devices. That ends once you open Mobile on it, or once that computer is on and connected. If it stays, update Golemworks on that computer.

If a phone says "This device can't send right now", your account has a newer key that this phone doesn't have. It can still show older items, but nothing is sent from it, and what you typed stays in its box. Do what it says: usually, press "Ask for approval" and approve it from another device you use. If this is your only phone or tablet, it says to press "Start over" under Settings > Account, unless it can still make a new key itself with "Try again".

If another of your devices uses the same passkey, for example through a password manager, it is signed out too. Sign in there with another passkey. If it has none, press "Invite a device" under Settings > Account, choose "Phone or tablet" and open the link on it.

"Remove" may first name a device that must be approved again after this. That is a computer on an older Golemworks, or a phone that has not opened Mobile since the update. To avoid it, press "Cancel", update the computer or open Mobile on that phone, then press "Remove" again. If the lost phone can still open your account, remove it at once instead: the computer asks for approval again by itself, and the phone shows "Ask for approval".

If your new phone uses the same passkey as the lost one, the lost phone has no line of its own. Sign in with another passkey and remove the shared one under "Passkeys". If you have no other phone or tablet that can approve this one, follow the steps for your only approved device below.

If you keep the passkey, the lost phone can still sign in, start your account over and remove your passkeys. The passkey you signed in with on this device, and the last one on your account, always stay. To remove the one you signed in with, sign in with another passkey and remove it there. If you have no other passkey, take the lost phone off your password manager, then contact Golemworks at support@golemworks.app.

Under "Passkeys", your list marks each passkey with "no approved device" when none of Your devices uses it. A computer's own passkey is always marked, so keep the ones for computers you use. Remove any other you don't know or no longer need. A phone you removed before Mobile asked about its passkey may still have one there.

Then look through Your devices and "Passkeys" for anything you don't know, and remove it. Look again a day later.

If the lost phone was your only approved device:

1. Sign in to Mobile on your new device with a passkey the lost phone doesn't have. If your only one came along through your password manager, stop here: take the lost phone off that password manager, then contact Golemworks at support@golemworks.app.
2. Under "Passkeys", remove the lost phone's passkey. The lost phone is signed out.
3. Under Settings > Account > Your devices, press "Start over" beside "Lost all your devices?". What the hub keeps is cleared, and a task made only on Mobile is lost. Your computers keep theirs, and those tasks come back once one is approved again.
4. Approve each computer again. Approve only a computer in front of you, and only when Mobile and that computer's own screen show the same code.
5. Look through Your devices and "Passkeys" for anything you don't know, and remove it. Look again a day later.

If your only other passkey is on your computer, open Settings > Account there and remove the lost phone's passkey under "Passkeys". The lost phone is signed out. A computer can't invite a new phone or start over, so then contact Golemworks at support@golemworks.app.

If you have no passkey left anywhere, there is no password or email reset. Contact Golemworks at support@golemworks.app.

## A suspended account

The Golemworks admins can suspend an account that violates the Golemworks Terms of Service. Section 7 of the terms lists what gets an account suspended; read them at golemworks.app/docs/terms.html, or with "Read the Terms of Service" on the notice.

While it is suspended, every device is signed out, your computers disconnect from Mobile, and signing in, pairing a computer and the microphone say "this account is suspended for violating the Golemworks Terms of Service". The desktop app shows a notice in place of everything else, with the reason if one was given, and golems stop: running ones are stopped and new ones cannot start. Nothing on your computer or in your account is deleted.

To appeal:

1. On the suspended notice in the desktop app, or in Mobile after you sign in with your passkey, find Appeal.
2. Write why the account should be restored (up to 1000 characters).
3. Press "Send appeal".

The admins see your appeal with the reason for the suspension. You can send three appeals a day. If they restore the account, the notice goes away and your golems start again by themselves; sign in on your phone again with your passkey.

## Running the hub: Admin

If you run the hub, Mobile has an Admin tab, and the desktop app an Admin page in the sidebar, that only your account sees. It lists every account: when it joined and was last active, its computers, phones and passkeys, its recordings today, the name you gave its link, and for a bought account, the name and email it was bought with. In Mobile a bought account you have not named shows its buyer's name (or email, if the purchase had no name) in place of "Account 5", and its Name it starts from that name: save it, and the desktop's Admin page shows the name too. The desktop app's Admin page has five sections on the left (Stats is a page of its own; see "Stats"):

- **Accounts**: a table with one row per account: its name (or "Account 2"), whether it is active or banned, when it joined and was last seen, its computers (and how many are online), phones and passkeys, how many of the last 30 days it was active, and the storage it uses. Press a column's heading to sort by it, pick Active or Banned to filter, and type in the search box to find an account by name, note or number.
- **Sign-up links**: every link with its name, state (open, used, revoked or expired), when it was made, when it was used or runs out, and the account it made.
- **Places on sale**: how many licenses your hub sells in all, how many are sold, how many are held by a buyer at the checkout, and how many are left, with each change of the number. It shows only on a hub that sells licenses.
- **Ban log**: each ban, unban and delete, when, which account, and which of your devices did it.
- **Site traffic**: visits to your public site (golemworks.app), counted by your own hub without cookies. Pick Today, 7 days or 30 days to see visitors and page views, a bar for each day, and the top pages, the sites that linked to you, `utm_source` and `utm_campaign` from your links, countries and devices. A visitor counts once a day, so someone who comes back another day counts again. Countries come from the browser's time zone, never its internet address. Nothing is counted from a browser that asks not to be tracked. Days run midnight to midnight UTC.

In Mobile, Admin has an Accounts | Stats switch at the top. Stats there shows the same cards as the desktop's Stats page, charts, popovers and summaries, read only: your computer sends them to the hub encrypted, every 15 minutes, and Summarize again is on the desktop. With names and steps only on for a workspace, a merge shows as its PR number and the summaries stay on the desktop.

The desktop page shows no ban reasons, buyers' names or emails, or appeal words (a bought account you have not named says so): a golem can read what is on the desktop, so those stay in Mobile. Press "Refresh" at the top to read the hub again.

The desktop's buttons send the action to your phone. Ban, Unban, Revoke, "New sign-up link" and "Change the number" each ask first on the page; press "Send to phone" and your phone gets a notification. Tap it: Mobile opens Admin on that account or link with its button ready, or on the box for the new number, and you confirm with your passkey there. Nothing changes until you do. The hub refuses these actions from a computer, so a golem on it can never ban an account or make a sign-up link. If no phone gets your notifications, the page says so: turn them on in Mobile under Settings > General.

To change how many places are on sale:

1. In Mobile, open the Admin tab. Places on sale is at the top.
2. Press "Change the number" and type how many places there are in all, counting those already sold.
3. Press "Save" and confirm with your passkey.

The site and the next checkout go by the new number at once, and it stays until you change it again. The lowest number you can set is the places sold and held right now, so a buyer who is paying keeps the place. When none is left, the site offers the waitlist in place of Buy. A held place opens again if the buyer has not paid after 30 minutes, and so does a refunded one: to keep the sale closed, lower the number again then. If someone paid after the last place was taken, Admin says so: refund the order in Polar, or raise the number by one for each such order and redeliver it there. Changes, under the counts, lists each change: when, from what to what, and which of your devices made it.

To ban an account:

1. In Mobile, open the Admin tab and find the account.
2. Press "Ban", type a reason if you want one (their computers show it on the suspended notice), and press "Ban" again.
3. Confirm with your passkey (Face ID, a fingerprint or your password manager, whatever your phone asks for).

The account is signed out everywhere at once and refused until you press "Unban" beside it. Unban gives everything back: its passkeys sign in again and its computers reconnect without pairing. You cannot ban your own account. The Ban log under the list shows each ban, unban and delete, when, which of your devices did it, and the reason.

A banned account can appeal. Each appeal pushes a notification to your phone, and Appeals, above the Ban log in Mobile's Admin tab, lists them: the account, when it appealed, the reason you gave for the ban, and what they wrote. Press "Unban" there to restore the account. The desktop app's Admin page counts appeals but shows their words only in Mobile, since a golem can read the desktop's page. Unbanning or deleting an account clears its appeals.

# Asks and approvals

"Waiting on you" in the sidebar lists what needs you. Golems' items come in the golems' order on the golem list, and each shows its golem's place, such as "#3 · Urgent" (see Golem priority). Each item has a label.

| Label | What it is | What you do on the computer |
|---|---|---|
| Question | A golem asked you something | Pick an option or type a reply. A question shown in Claude Code's own window has "Open its pane": answer it there |
| Needs you | A golem flagged that it is stuck without you | Type a reply |
| Approval | Claude Code wants permission to run something | Open its pane and answer there |
| Plan | A golem wants its plan approved before building | Open its pane and answer there |
| Dialog | Claude Code is showing another choice | Open its pane and answer there. A question Claude Code asks as it starts, such as whether you trust a folder, shows its choices here: pick one, or open its pane |
| Gate | A flow step waits for you. The card says what approving starts, its key points, and links the page to read, such as the plan | Approve lets it continue. To hold it, type the reason and press Send, and the golem reworks the step |
| Stopped | The Overlord is down and Golemworks does not start it by itself, most often because it keeps stopping. The card then shows the last thing it said | Resume starts it again |
| Paused | Golems are paused | Unpause lets them continue |
| Says done | A golem says a task of yours is finished | Confirm done closes the task |
| Task | A task of yours that is due or high priority | Done closes it |
| Follow-up | Something to check again | Done, or Snooze 3 days |
| PR | A golem or your Overlord asks you to OK a pull request for merging | Read its walkthrough, then press Approve, OK to merge. You can also pick an option, reply, or Dismiss |
| Draft, Ask | Posted by your Overlord or by Golemworks | Pick an option, reply, or Dismiss |

## Approve, OK to merge

A PR card shows the PR's latest commit on its button, for example "Approve, OK to merge (4f2a9c1b07e3)". Pressing it, on the computer or your phone, is your OK to merge that commit. The golem that posted the card gets your OK as an instruction and merges that exact commit, so GitHub refuses the merge if the PR moved after you pressed. Your Overlord sees a line saying you approved it. If that golem has stopped, the OK goes to your Overlord instead; if nothing is running, the window says the OK reached no one. The card then says "Approved by", who, when and at which commit, until GitHub says the PR is merged.

Your OK covers only the commit you saw. If the PR gets new commits while the card is open, the card says so and shows Look again in place of the button; press it once you have read the change. If commits land between the card and your press, the button does not approve: it says the PR has new commits, and the card shows the new commit so you can read the change again first. If commits arrive after you approved, the card shows your approval on the older commit and offers Approve again.

Only you can press it, from the Golemworks window or your phone. A golem cannot approve a PR, and neither can `gw` in a terminal. When the button is grayed out, GitHub has not yet said the PR's latest commit; hover over it to see why.

Claude Code sometimes shows a one-time announcement as a golem starts, such as "Autocompact now defaults to 400k tokens", with "Esc to close" at the bottom. Golemworks closes it with Esc, choosing none of its options, and the golem gets its task, so it does not show here as a Dialog. Approvals, folder trust and questions still come to you.

A web address in a question, in what an option does or in its background is a link. On the computer it opens in your browser; on your phone, in a new tab. Selecting the link does not pick the option around it.

Every question has Listen, in Chat and under Waiting on you, on the computer and on your phone: it reads the question, what it is about and each option, and says which one is recommended. Pause and Stop show while it reads.

## An OK for one count

A golem that needs a number from a production database asks for an OK for that one query. Golemworks keeps the whole query and the golem's reason, and your Overlord reads both and brings them to you. After your yes the golem can run exactly that query, once, within 7 days. A changed query needs a new OK. This works with a plugin whose count command asks Golemworks first.

In a terminal, `gw ok` lists what is waiting and what is given, `gw ok show 4` prints the whole query of number 4 and the command that gives the OK, with a short code in it, and `gw ok refuse 4 --why "<why>"` says no. Refuse also takes back an OK that is not used yet. No golem can give one, only you and your Overlord.

## More about answers

A golem never approves its own gate. A golem only proposes your tasks as done. The Overlord closes one when you tell it to.

A question can wait: press **Later** on its card in the Overlord's Chat, on the computer or your phone, to set it aside and answer it from the Later list when you choose. "The Overlord and Chat" explains it under Answer later.

On your phone the same items show under Waiting on you, and many approvals, plans and dialogs can be answered there.

An answer from your phone goes through your hub. If your computer does not confirm it, for example because Golemworks restarted, or the question changed before your answer arrived, the question opens again on your phone. It shows "Not answered", the reason, and your words, so you can send them again. An answer sent while your computer is offline waits in a queue. Answering the same question again in the meantime says your answer is already queued.

Words you type are never lost to a question that closed. If it was answered somewhere else, or went away, before your answer arrived, your words go to that golem as an ordinary message, and Chat or your phone says "That question was already closed, so this went as a message". If the question is still up but has changed, your words close it and go in as your own answer. Only a picked option needs the question you saw: if it closed or changed, nothing is sent, your words stay in the box, and Send sends them on their own.

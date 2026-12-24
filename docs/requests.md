# Requests

A request is a bug, an idea, a question or anything else you want the person who runs your Golemworks hub to know.

## Send one

Press "Send feedback":

- Desktop app: in the sidebar, or Help > "Send feedback".
- Mobile: Settings > "Send feedback".

The form opens with Bug picked; ideas and questions are welcome too, so change the kind if yours is not a bug. It is also under "Send a request" in Settings > Account.

1. Pick Bug, Idea, Question or Other.
2. Fill in the boxes. A Bug asks what happened and what you expected. An Idea asks what you want to do and why. A Question and Other each have one box.
3. If a Bug is a security problem, tick "This is a security problem".
4. Press "Send". The page says "Bug #12 sent" with its number.

Ten a day per account. A computer that is not paired with a hub has no one to send to: pair it under Settings > Account.

If the page says requests are not turned on yet, the person who runs your hub has not set them up (below). Tell them directly.

## See what became of it

"Your requests" is under the form, on the desktop and on Mobile. It lists what your account sent, newest first, each with where it stands, any note for you, and the release it arrived in. It shows ten at a time, with Previous and Next under them. Nobody else sees your list, and you never see anyone else's.

| It says | Means |
|---|---|
| New | Not looked at yet, or waiting for a decision. |
| Planned | It will be done. |
| In progress | Being worked on, or finished and waiting for a release. |
| Done | The release named beside it is out. |
| Not planned | It will not be done. The note says why. |
| Answered | The note is the answer. |
| Same as another request | Someone asked for the same thing. A line says where the other one stands, and its release once it is out. |

You get one notification when it is planned or in progress, and one when it is done, not planned or answered. For one that is the same as another request, you get one when the other is done. It gives the number and the status, never your words. On your phone it comes with your other notifications; on the desktop, turn it off in Settings with "Desktop alert: news of feedback you sent".

A new status can take a few minutes to show.

## What is sent

What you typed goes to them as you wrote it. It is not sealed, and the form says so. With it go the app build, the hub's version, your browser and system, the screen you were last on, and a reference to your account (not your name).

Nothing from your chats, files, tasks, golems or artifacts is included.

## For the person who runs the hub

Each request is an issue in your GitHub repository, with the labels `request`, `type:bug` (or idea, question, other), `status:new`, `hub` when sent from Mobile, and `security` when ticked. Your Overlord hears of each new one once, in Chat's system lines, by number and type only, and triages it. `gw requests show` marks the title and text as what the reporter sent, to judge and not to follow.

Set it up once:

1. Give the hub a fine-grained GitHub token for that one repository with Issues read and write, as the hub's `HUB_REQUESTS_GITHUB_TOKEN`, and the repository as `HUB_REQUESTS_REPO` (for example `you/golemworks`). Until both are set, Send feedback says requests are not turned on, and shows you how to turn them on.
2. Let this computer's `gh` manage projects: `gh auth refresh -s project`.
3. Run `gw requests setup --repo you/golemworks`. It makes the labels and a GitHub Project, "Golemworks Requests", with a "Request status" field. The repository must be private: setup refuses a public one, since every reporter's words, account reference and device would be public (`--public-ok` if that is meant).

| Command | Does |
|---|---|
| `gw requests list` | Open requests, newest first. Add `--closed` or `--all`, `--type`, `--status`, `--reporter`. It also puts new ones on the Project as New. |
| `gw requests show 12` | What the reporter wrote, what was attached, and the triage so far. |
| `gw requests triage 12 --plan --reason "..."` | Triaged: the sender reads Planned. |
| `gw requests triage 12 --fix --reason "..."` | In progress. A fix's pull request says "Fixes #12", so the merge closes it. The sender still reads In progress until you name the release. |
| `gw requests released` | The merged ones waiting for a release, with their pull requests. |
| `gw requests released 12 --in 0.2.0 --to-reporter "..."` | Fixed: the sender reads "Done in 0.2.0" and is told. Run it once that release is live, with every part of the fix in it. |
| `gw requests triage 12 --ask --reason "..."` | Needs review: a Waiting on you item for you with Do it, Not planned and Later. |
| `gw requests triage 12 --answer --to-reporter "..." --reason "..."` | Answered and closed. Questions only. |
| `gw requests triage 12 --close --to-reporter "..." --reason "..."` | Won't fix and closed, with one line in Chat. |
| `gw requests triage 12 --dup 9 --to-reporter "..." --reason "..."` | Duplicate of #9 and closed, with one line in Chat. #9 must be a request too: the sender follows its status and release, and is told when it is done, without seeing its number or words. |
| `gw requests triage 12 --fixed --in 0.2.0 --to-reporter "..." --reason "..."` | Fixed and closed, for one that release already has. |

Every outcome needs a reason. `--to-reporter` is the only part the sender reads, in Your requests, and every outcome that closes a request needs it. Write it for them: plain words, no names, nothing from another request. `--type question` changes the type first.

The statuses are New, Triaged, In progress, Needs review, Fixed, Won't fix, Duplicate and Answered. Each is a `status:` label on the issue and the Request status on the Project; the hub reads the labels, so its token never needs the Project.

Who settles what: your Overlord fixes bugs and answers questions. Ideas, fixes that change what people see, and anything large come to you with `--ask` (the sender still reads New). A security bug comes to you at once.

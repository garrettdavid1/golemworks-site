# Routing rules

A routing rule tells Golemworks what to do when something happens, so your Overlord does not have to decide it each time. Each rule has a trigger (what happened), a condition (which ones count) and one or more actions, done in order. Golemworks writes a line to the rules log every time a rule fires.

Rules belong to one computer. A rule acts on what happens on that computer: a routine golem that runs on your work laptop is matched by a rule on your work laptop.

## What a rule can do

| Action | What it does |
|---|---|
| `launch` | Starts a golem from a brief or a prompt, with a flow, model, effort and Board place if you give them |
| `say` | Sends a message to a golem by name, to your Overlord (`"to": "overlord"`), or to the golem the event is about (`"to": "{golem}"`, with `golem.done`, `pr.reviewed` and `pr.ready`). A parked or stopped golem is started again to read it |
| `proposeDone` | Proposes the done golem's task done, with its verify step as evidence. You confirm it on Waiting on you; a rule never closes a task. With `golem.done` only |
| `close` | Closes the done golem once it has been quiet `afterMinutes` (default: your auto-close setting), after the same checks auto-close makes: nothing uncommitted or unpushed, no message waiting. With `golem.done` only |
| `merge` | Merges the golem's pull request, only on a repo you gave a standing go (see below). It is a rule's first action. With `pr.ready` only |

A rule's trigger is a routine golem finishing a run (`routine.reported`), a golem's STATUS first saying done (`golem.done`), a reviewer's comments on a golem's open pull request (`pr.reviewed`), or that pull request having nothing left to wait for (`pr.ready`).

## The rules Golemworks ships

Three rules are on from the start; the third does nothing until you name a repo for it. You can turn any of them off (`gw rules off <id>`) or to dry-run, but not edit or remove it.

**`close-on-verified-done`**: when a golem says done and its flow moved past its verify step (the last step named Verify) with that step's check passing, it proposes the golem's task done and closes the golem. A golem with no flow, or one that never got past its verify step, is left to auto-close as before, and its task stays as it is.

To close verified golems sooner, add your own rule with `"close": { "afterMinutes": 2 }`.

**`answer-review-comments`**: when GitHub Copilot's review left comments on a golem's open pull request and nobody answered them, the golem gets a message listing each one, and a parked golem is started again to read it. A comment is answered when its thread is resolved, or when the pull request's author replied after Copilot's last word in it. Pushing a fix without a reply does not answer it. Golemworks sends the message once for each set of open comments on each commit, so a push that leaves them open brings another.

It reads GitHub through `gh`, signed in on this computer, every 3 minutes, and only for pull requests opened from that account. A golem's pull request is one from a branch of a worktree it made, the one it was launched for (`gw launch --pr`), or one it watches (`gw watch --reviews`). The message goes out once two reads in a row find the same comments, so expect it 3 to 6 minutes after the review. A golem you stopped yourself is left alone.

**`merge-reviewed-prs`**: merges a golem's pull request once GitHub Copilot has reviewed it and everything else holds, but only on a repo you gave a standing go. No repo has one until you say so, so out of the box this rule merges nothing.

## Let rules merge on a repo

Give the go in a terminal tab you opened in the Golemworks window. It is refused anywhere else, and from a golem or your Overlord:

```
gw repo merge-go owner/app on --method squash --gate "your-check {pr}"
gw repo merge-go
gw repo merge-go owner/app off
```

The first line gives it, the second lists the repos that have one, the third takes it back (from any terminal of yours). `--method` is `squash`, `merge` or `rebase`.

Only GitHub Copilot's review counts unless you name others with `--reviewer alice,sonar[bot]` (a bot's name ends in `[bot]`). A person's review counts once they approve; a comment from them does not. A rule your Overlord writes cannot add to that list.

`--gate` is a command that must exit 0 before every merge. Golemworks runs it in your home folder with `{pr}` (the pull request's link), `{repo}`, `{number}` and `{head}` (the commit) filled in. Keep it quick: it is stopped after 5 minutes, and other rules wait while it runs. **Merging by rule skips the checks that run when a golem types `gh pr merge` itself**, so if your repo relies on one of those, put it in the gate. Golems can read the gate with `gw repo merge-go`, so keep passwords out of it.

A pull request is merged when all of these hold, read from GitHub when the rule fires and again after the gate:

- It is open, not a draft, opened from this computer's GitHub account, and merges into the default branch from the branch the golem's `gw worktree add` started. A branch that existed before (here or on GitHub), one the golem switched to later, and a pull request it was only launched for or watches are never merged.
- Copilot has reviewed it. A review that says Copilot could not read the change does not count, nor does one that was dismissed. Later pushes do not need another review: the message about the merge then says which commit was reviewed. If that is not enough for a repo, have the gate check it.
- Every review thread is resolved, Copilot's too. What is written in a thread after it is resolved holds nothing, so reopen the thread or make the PR a draft. A reply is not enough: golems write as your GitHub account, so your "don't merge this" would look like a golem's answer. On these repos the golem is told to resolve each thread it has settled.
- Nobody's request for changes still stands. A later comment from them does not take it back; their approval does, or dismissing the review.
- Its GitHub checks passed. A pull request with no checks is merged only when the repo's go has a gate.
- GitHub calls it mergeable, with any approval your repo requires.
- Every pull request its **Merge after** line names is merged (see PR quality).
- No golem on a branch of that name in any repo, or working in its worktree, is in the middle of a turn, stopped at a gate of its flow, or waiting for an answer: a question it asked, or a STATUS that needs you, is blocked or waits on the operator. A gate that passes when the pull request merges does not count. A checkout in the middle of a rebase or bisect is on no branch: it counts only by the branch `gw worktree add` made it on. A checkout whose branch cannot be read counts as on it. Golemworks knows where a golem is from its worktrees, the folder it was launched in, the folder it is in now, the checkouts it was in or edited files in during this turn, and the folders its watches run in. Over 50 checkouts in one turn count as on it. A background agent started in an earlier turn counts only while its checkout was used in the 10 minutes before the current turn began, or since. Once its golem's turn has ended, an agent still running a command holds nothing. A golem that works on a checkout only by naming it in a command, as `git -C` does, holds nothing. One launched for a pull request by its number alone, from a clone whose GitHub repo git does not give, counts for that number in every repo.
- No golem's question is on your Later list in Chat. One question there holds every merge by rule, whatever it is about, until you answer or drop it, or the golem takes it back while it is still open there: Golemworks cannot always tell which pull request a question is about. The Overlord's questions hold only the pull request they name.
- If the pull request was ever put on Waiting on you, you approved this commit there and have not dismissed it since. Closing and reopening it on GitHub changes nothing. Only Dismiss takes an approval back: a reply to the golem does not. If you rename a repo on GitHub, point every clone of it on this computer at the new name, then give the go again under that name. A golem that watches the pull request or was launched for it by the old name, and is on another branch, holds nothing. Check its dismissed pull requests: one dismissed before this version, or while GitHub could not be reached, is known only by the old name, so a rule may merge it.
- Nothing else that waits for you on this computer links it or names it as `owner/repo#N`. That is any item on Waiting on you (a task, another pull request's item), and any golem's open question, its context and choices included, or an Overlord's question you set aside with Later. A task's notes are not read, so name the pull request in its title. A question holds the merge only until it is answered, whatever the answer: to keep the pull request back after that, make it a draft. Any message you or the Overlord send a golem counts as an answer to its `gw ask`, unless you set that question aside with Later. PR quality's **Needs a person's review** does not hold a merge: to wait for a person, name them with `--reviewer`. A permission prompt is not a question, so one that names the pull request may not hold it.
- GitHub answered in full. An answer with anything missing is asked again later.
- The rule is still on, and not in dry-run.

Only the commit that was checked is merged: a push in between stops it. The golem and your Overlord are told when it merges. While GitHub holds it back (an open thread, a running check), the rule has not fired and `gw rules log` has no line for it. Once the rule has fired, the log shows the merge as waiting, with the reason it waited when it last tried. A golem whose STATUS says it waits on you holds the merge until it writes a new one, even after you approve. Rules merge only while the pull request's golem is open: close the golem and its last line stays as it was. If the gate fails, your Overlord is told once and it is tried again every 10 minutes. To hold one pull request back, make it a draft.

This guards against mistakes, not against a golem set on getting round it: golems run as you, with your GitHub sign-in, and could merge a pull request themselves. Branch protection on GitHub is the stronger lock.

To see what it would merge first, run `gw rules dry-run merge-reviewed-prs on` before you give a go. A commit it logged as "would merge" is not merged when you turn dry-run off; the next push is.

## Write a rule

Rules are saved from a JSON file. Write the file, try it, then load it:

```
gw rules import my-rules.json
gw rules list
```

A file holds a list of rules, or `{ "rules": [ ... ] }`. Golemworks checks every rule before saving any, so one mistake changes nothing and the error names the rule and the field. Importing a rule with an id you already have replaces it. `--replace` also removes the rules the file does not name. `gw rules export my-rules.json` writes out what you have.

Only you and your Overlord can change rules. A golem can read them but not change them.

| Field | Meaning |
|---|---|
| `id` | A name of your choosing: lowercase letters, digits and hyphens |
| `on` | The trigger: `routine.reported`, `golem.done`, `pr.reviewed` or `pr.ready` |
| `when` | The condition: each field must match (see below). Leave it out to match every run |
| `do` | One action, or a list of them done in order. An action that did not happen (skipped, refused or failed) stops the rest |
| `enabled` | `false` saves it switched off. Default `true` |
| `dryRun` | `true` logs what it would do and does nothing. Default `false` |
| `golemRoutines` | `true` also fires on a routine a golem saved to message itself, which runs without your approval. Default `false`: rules see only routines you or the Overlord added, and command routines once approved |

For `routine.reported`, `when` can use:

| Field | Matches |
|---|---|
| `routine` | The routine golem's name |
| `state` | How the run ended: `ok`, `attention`, `failed`, `no-report`, `missed` |
| `event` | The event the run reported (see the next section) |
| `data.<name>` | One value the run reported with its event |
| `workspace`, `golem` | Where it ran, and the golem that ran it |
| `lineMatches` | A pattern searched for in the run's one-line result (its first 500 characters), ignoring case |

For `golem.done`, `when` can use `golem`, `workspace`, `flow` (the flow's name), `verified` (`yes` or `no`) and `task` (its task's key).

For `pr.reviewed`, `when` can use `reviewer` (a GitHub login, without `[bot]`), `bot` (`yes` or `no`), `unanswered` (`yes` while any of that reviewer's comments has no answer), `pr` (`owner/repo#12`), `repo`, `golem` and `workspace`. `reviewer` is required: anyone can comment on a public pull request, so a rule names whose comments reach a golem. This one does for a colleague what the shipped rule does for Copilot:

```json
{
  "id": "answer-alices-comments",
  "on": "pr.reviewed",
  "when": { "reviewer": "alice", "unanswered": "yes" },
  "do": { "say": { "to": "{golem}", "text": "{reviewer} left {count} comment(s) on {pr}:\n{comments}\nAnswer each on its thread." } }
}
```

For `pr.ready`, `when` can use `reviewer` (required here too), `bot`, `checks` (`passed`, or `none` when the repo has none), `mergeGo` (`yes` on a repo with your standing go), `pr`, `repo`, `golem` and `workspace`. It fires once per commit for each reviewer whose review is in. Keep `"mergeGo": "yes"` in a rule that merges: without it the rule also fires on repos with no go, is refused, and that commit is not tried again when you give the go later. This rule merges on a person's review instead of Copilot's, on repos whose go names them (`--reviewer alice`):

```json
{
  "id": "merge-after-alice",
  "on": "pr.ready",
  "when": { "reviewer": "alice", "mergeGo": "yes" },
  "do": { "merge": {} }
}
```

Values match ignoring case; a `data.<name>` must be spelled as the run reported it. A list, such as `"state": ["attention", "failed"]`, matches any of its values.

An action's text can use the run's values: `{line}` (its one-line result), `{routine}`, `{event}`, `{state}`, `{golem}` and `{data.<name>}`; for a pull request, `{pr}`, `{url}`, `{head}`, `{reviewer}`, `{count}` and `{comments}` (one line each: file, line, the comment's first line, link). Only a launch's `name`, `title` and `prompt`, and a message's `text`, take them: the run's words come from the routine golem or its command, so they never choose a folder, brief, flow, model or who gets a message. A golem name made this way is cleaned up into lowercase letters, digits and hyphens.

## Have a routine report an event

A rule can match a routine's one-line result with `lineMatches`, but words change. An event is steadier. A routine golem reports one with its result:

```
gw routine report ok "Weekly 1:1 queued for notes" --event meeting-queued --data meeting=weekly-1-1
```

Put that line in the routine's instructions, saying which event to report and when. A routine that runs a command, with no golem, reports an event as the first line its command prints:

```
event: changed cards=3 | Board changed: 3 cards
```

The event and its values come before the `|`, the one-line result after it. Any command whose first line starts with `event:` is read this way.

## Worked example: notes for a queued meeting

A routine golem called "comms-pull" checks for meetings that need notes. You want a notes golem started on the dispatch-task flow whenever a run queues one.

1. A run reports once, so one report names every meeting it queued. Add to comms-pull's instructions: "When you queue meetings for notes, report `gw routine report ok "<n> meeting(s) queued for notes" --event meeting-queued --data meetings=<short names joined by +>`."
2. Write the rule, in dry-run first. Naming the golem after the run (`{golem}` is the routine golem's own name, such as comms-pull-12) gives each run its own notes golem:

```json
{
  "rules": [
    {
      "id": "notes-for-queued-meeting",
      "on": "routine.reported",
      "when": { "routine": "comms-pull", "event": "meeting-queued" },
      "do": {
        "launch": {
          "name": "notes-{golem}",
          "title": "Notes: {data.meetings}",
          "workspace": "General",
          "flow": "dispatch-task",
          "prompt": "Take notes for the meetings comms-pull queued: {data.meetings}. Its report: {line}",
          "model": "sonnet",
          "effort": "medium"
        }
      },
      "dryRun": true
    }
  ]
}
```

3. Try it without waiting for a run: `gw rules test notes-for-queued-meeting --event '{"routine":"comms-pull","event":"meeting-queued","golem":"comms-pull-12","data":{"meetings":"weekly-1-1"},"line":"1 meeting queued"}'` prints the launch it would make.
4. `gw rules import notes.json`, let comms-pull run, and read `gw rules log`. A firing says "would launch notes-comms-pull-12 on dispatch-task".
5. When the log looks right: `gw rules dry-run notes-for-queued-meeting off`.

Use `"brief": "<path to a brief file>"` in place of `prompt` to start the golem from a brief.

## Worked example: republish the board when it changed

A routine called "board refresh" rebuilds a board and says "changed" when anything moved. You want the board-republish golem started each time.

If the routine is a command, make its first line `event: changed | <what changed>`. If it is a golem, add to its instructions: "When the board changed, report with `--event changed`."

```json
{
  "rules": [
    {
      "id": "republish-board-on-change",
      "on": "routine.reported",
      "when": { "routine": "board refresh", "event": "changed" },
      "do": {
        "launch": {
          "name": "board-republish",
          "brief": "/Users/you/briefs/board-republish.md",
          "model": "sonnet",
          "effort": "low"
        }
      },
      "dryRun": true
    }
  ]
}
```

While a golem named board-republish is still open, the next firing is skipped and logged as "skipped: golem board-republish is already open", so two never run at once, and the message after it is not sent. Until the routine reports the event, `"when": { "routine": "board refresh", "lineMatches": "\\bchanged\\b" }` matches its line instead.

## Turn rules off, and keep them in check

| Command | Does |
|---|---|
| `gw rules off <id>` / `gw rules on <id>` | Switches one rule |
| `gw rules off` / `gw rules on` | Switches every rule at once |
| `gw rules dry-run <id> on` / `off` | One rule logs what it would do and does nothing |
| `gw rules dry-run on` / `off` | Every rule does that |
| `gw rules log [--rule <id>]` | Every firing, newest first: when, the rule, the run, and done, would, waiting, skipped, refused or failed with the reason |
| `gw rules cap <n>` | The most golems one rule launches in an hour (default 6) |
| `gw rules rm <id>` | Deletes a rule |
| `gw repo merge-go <owner/repo> off` | Stops rules merging on that repo |

A rule fires once for each result of a run, even if Golemworks restarts. A run that counted as no report and reported late is a second result. When a rule reaches its launch cap, its next launches are refused and your Overlord is told once. The log keeps the newest 500 firings.

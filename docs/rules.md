# Routing rules

A routing rule tells Golemworks what to do when something happens, so your Overlord does not have to decide it each time. Each rule has a trigger (what happened), a condition (which ones count) and one or more actions, done in order. Golemworks writes a line to the rules log every time a rule fires.

Rules belong to one computer. A rule acts on what happens on that computer: a routine golem that runs on your work laptop is matched by a rule on your work laptop.

## What a rule can do

| Action | What it does |
|---|---|
| `launch` | Starts a golem from a brief or a prompt, with a flow, model, effort and Board place if you give them |
| `say` | Sends a message to a golem by name, to your Overlord (`"to": "overlord"`), or to the golem the event is about (`"to": "{golem}"`, with `golem.done` and `pr.reviewed`). A parked or stopped golem is started again to read it |
| `proposeDone` | Proposes the done golem's task done, with its verify step as evidence. You confirm it on Waiting on you; a rule never closes a task. With `golem.done` only |
| `close` | Closes the done golem once it has been quiet `afterMinutes` (default: your auto-close setting), after the same checks auto-close makes: nothing uncommitted or unpushed, no message waiting. With `golem.done` only |

A rule's trigger is a routine golem finishing a run (`routine.reported`), a golem's STATUS first saying done (`golem.done`), or a reviewer's comments on a golem's open pull request (`pr.reviewed`).

## The rules Golemworks ships

Two rules are on from the start. You can turn either off (`gw rules off <id>`) or to dry-run, but not edit or remove it.

**`close-on-verified-done`**: when a golem says done and its flow moved past its verify step (the last step named Verify) with that step's check passing, it proposes the golem's task done and closes the golem. A golem with no flow, or one that never got past its verify step, is left to auto-close as before, and its task stays as it is.

To close verified golems sooner, add your own rule with `"close": { "afterMinutes": 2 }`.

**`answer-review-comments`**: when GitHub Copilot's review left comments on a golem's open pull request and nobody answered them, the golem gets a message listing each one, and a parked golem is started again to read it. A comment is answered when its thread is resolved, or when the pull request's author replied after Copilot's last word in it. Pushing a fix without a reply does not answer it. Golemworks sends the message once for each set of open comments on each commit, so a push that leaves them open brings another.

It reads GitHub through `gh`, signed in on this computer, every 3 minutes, and only for pull requests opened from that account. A golem's pull request is one from a branch of a worktree it made, the one it was launched for (`gw launch --pr`), or one it watches (`gw watch --reviews`). The message goes out once two reads in a row find the same comments, so expect it 3 to 6 minutes after the review. A golem you stopped yourself is left alone.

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
| `on` | The trigger: `routine.reported`, `golem.done` or `pr.reviewed` |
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
| `gw rules log [--rule <id>]` | Every firing, newest first: when, the rule, the run, and done, would, skipped, refused or failed with the reason |
| `gw rules cap <n>` | The most golems one rule launches in an hour (default 6) |
| `gw rules rm <id>` | Deletes a rule |

A rule fires once for each result of a run, even if Golemworks restarts. A run that counted as no report and reported late is a second result. When a rule reaches its launch cap, its next launches are refused and your Overlord is told once. The log keeps the newest 500 firings.

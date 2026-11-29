# Routine Golems

A routine golem does a job over and over: checks a channel every half hour, or watches your computer's health. The Board lists these on their own strip, named Routine Golems, above your other golems.

## Save a routine golem

Golemworks can run the job for you: it keeps the timetable, starts a golem each time and records how it went. Ask your Overlord to set one up ("check my disk every 30 minutes"), or type it yourself:

```
gw routine add "Disk check" --every 30 --instructions "Check free disk space. Ask for help under 20 GB."
```

| When | How to say it |
|---|---|
| Every so often, 5 minutes or more | `--every 30`, with `--from 08:00 --to 23:00` and `--days mon,tue` if you like |
| Daily | `--daily 07:00` |
| Weekly | `--weekly mon,fri --at 19:00` |

Times are your computer's local time. `--brief <file>` hands the golem a file instead of typed instructions. `gw routine` also lists, shows, edits, pauses, resumes, runs now and deletes them.

## How a run ends

| Result | Meaning |
|---|---|
| ok | Nothing to do |
| attention | It needs you or the Overlord |
| failed | It could not do the job |
| no report | The golem said nothing within an hour (`--limit` changes this) or closed first |
| skipped | The previous run's golem was still open |
| missed | The run did not start in time, for example while the computer was off or asleep |

The golem closes after it reports. The Overlord is told about every result except ok and skipped. After time off, Golemworks runs at most once to catch up. It cannot run or wake a computer that is off. `gw routine runs "Disk check"` shows the history.

These are separate from Claude's own routines, which run in Anthropic's cloud.

## What a row shows

| Part | Meaning |
|---|---|
| Dot | Green: checks are on time. Amber: a check is late. Red: it needs you. Grey: no timed check reported yet |
| Name and workspace | Which golem it is |
| Status | What it last said about its job |
| Memory | Memory the golem and its processes use now. Blank until the first reading, about a minute |
| Time | The last check and the next one, or the command Golemworks keeps running for it |

Click a row to open the golem.

## Put a golem on the strip

Tell the golem it is a routine golem, or run `gw watcher <golem> on`. A golem whose status line starts with "watching" is listed too. `gw watcher <golem> off` takes a golem off, unless its status line still starts with "watching".

A golem reports each check with `gw tick self "<what it found>" --every <minutes>`. If it takes planned breaks, tell it to add `--next <HH:MM>` before each one, so the row does not turn amber overnight.

## What this does not do yet

The Board has no form or history for saved routine golems yet: use `gw routine` or ask the Overlord. A golem you put on the strip by hand still keeps its own timer.

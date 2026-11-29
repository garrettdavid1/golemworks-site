# Routine Golems

A routine golem does a job over and over: checks a channel every half hour, or watches your computer's health. The Board lists these on their own strip, named Routine Golems, above your other golems.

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

The golem keeps its own timer. Golemworks does not start the checks for it.

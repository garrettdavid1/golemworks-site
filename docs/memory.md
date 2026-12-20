# Memory and lessons

Golems start fresh. Two things carry knowledge from one to the next: files Claude Code reads at every start, and the lessons golems save along the way.

## What golems read at every start

| Where | Good for |
|---|---|
| A repo's `CLAUDE.md` | Facts about that repo: how to build it, what not to touch |
| Claude Code's memory | Facts that are wider than one repo |

Claude Code keeps a separate memory for each repository. To have every golem share one, set **Memory folder** in Settings > General to a folder of your choice. New golems then read and write memory there, wherever they start. Leave it empty to keep Claude Code's own.

## Lessons

When a golem finishes its work it can save up to three lessons: facts the next golem would otherwise have to find out again. They go to an inbox on this computer and change nothing by themselves.

- See them: `gw lesson list`.
- Save one yourself: `gw lesson add "The test database must be running before npm test." --domain web-app`.
- Drop one: `gw lesson mark 3 dropped`.

Golemworks refuses a lesson that holds something it recognizes as a password, key, token or email address. It cannot recognize every secret, so the skill golems use also tells them to leave those out.

## The weekly digest

The digest turns lessons into edits you approve. It is off until you turn it on, because it uses Claude. Turn on **Weekly lesson digest** in Settings > General, or run `gw settings lesson-digest on`.

1. Mondays at 9:00 a routine golem reads the new lessons, drops what is already written down, and writes a proposal in your documents folder: each edit with its file, the exact text and why.
2. The run shows as needing attention on the Board, with the proposal's path.
3. Read it, then tell your Overlord or any golem which edits you approve: "run /golemworks-core:weekly-digest apply" and the file's path. Nothing is changed before that.

To run it at another time, edit **Weekly lesson digest** under Routine Golems on the Board. To run it once without the timetable, ask a golem to run `/golemworks-core:weekly-digest`.

## Turning these off and back on

| To stop | Settings > General | Terminal |
|---|---|---|
| Golems saving lessons | Save golems' lessons | `gw settings lesson-capture off`, and `on` to start again |
| The weekly digest | Weekly lesson digest | `gw settings lesson-digest off`, and `on` to start again |

Lessons already saved stay in the inbox either way.

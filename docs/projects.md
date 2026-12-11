# Projects

A project is one piece of work that takes more than a task or two. It says what the work is, how you will know it is finished, and where it stands today. A project gets a number such as P-1 and belongs to one workspace. A single reply or a quick check does not need one: it stays a task.

## Make one

Tell your Overlord "make a project for this". It drafts the description and the criteria, and makes the project once you agree. You can also make one yourself in a terminal:

```
gw project add "Token cost" --workspace Golemworks --description "Cut what a pull request costs without lowering quality." --done-when "Two weeks in a row at 5.0M tokens per pull request or less" --done-when "The weekly report is published"
```

The description is at most 240 characters. A project needs at least one criterion.

## What finishes it

A criterion must be something that can be checked:

| Kind | Example |
|---|---|
| A number with a limit | Two weeks in a row at 5.0M tokens per pull request or less |
| A thing that exists | The weekly report is published |
| Your yes | The operator approves the new page |

"Improve quality" is refused, because nobody could say when it is done.

Each criterion reads Not started, In progress or Met. Met needs evidence: what shows it, with a link to the page, pull request or task if there is one, and the date it was checked. A golem can report evidence. You or your Overlord mark the criterion.

Your Overlord changes the criteria only when you say so, and notes your words in the project's history. Rewording one keeps the old wording there and starts that criterion again.

## See and change a project

| Command | What it does |
|---|---|
| `gw project list` | Open projects with how many criteria are met. Add `--state all` for every one |
| `gw project show P-1` | The description, criteria with their evidence, deadlines and history |
| `gw project describe P-1 "<text>"` | Changes the description |
| `gw project status P-1 "<one line>"` | Says where it stands now |
| `gw project check P-1 2 met --evidence "<what shows it>" --link <address>` | Marks criterion 2 |
| `gw project criteria P-1 --add "<text>"` | Adds a criterion. `--edit 2 "<text>"` rewords one, `--drop 2 --reason "<why>"` removes one |
| `gw project deadline P-1 "<what>" --due 2026-12-18` | Sets or moves a date. `--due none` removes it |
| `gw project pause P-1` | Marks it paused. `gw project resume P-1` makes it active again |
| `gw project link P-1 P-2` | Ties two projects together, for work across two workspaces |

Golems can read every project. Only you and your Overlord change one.

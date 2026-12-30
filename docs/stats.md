# Stats

## The Stats page

**Stats** in the sidebar shows how well your golems work tasks and PRs, read from this computer's own records, on every install. It needs no hub. Eleven cards in three groups (Speed and finish, Quality, Size and cost) each show this week against the three weeks before and say better or worse by the measure's direction, with its target where it has one. Click a card for a chart of its last 4, 12 or 26 weeks: a line for the 7-day rolling average, a dot in another color for the daily average on each day with records (PRs merged counts merges, so its line is the 7-day total and its dots the day's total), and a mark on each day a change could have moved it (dashed where the change alters how it is counted). Click a day's button under the chart to list those changes and why each is tied. Bugs per 1,000 lines is counted a little differently; see below. Under the chart is an AI summary, made each day, with its model, time and tokens; "Summarize again" makes it now. A summary naming a number the data does not have is asked for once more; refused twice, the card keeps the last good one and shows what the refused one said. "Compare measures", or "Compare with…" on a card, lays up to three measures on one chart, indexed to 100 or each on its own scale; on the index, a measure with a best it cannot beat (a grade of 5, or 100% for Golems that finished and First-pass ready) has 100 at that best, so its line never rises above 100, and the others have 100 at their first value in the window; the legend says what 100 is for each; move the slider to read each measure's value and index on a day, and "Summarize these" asks for one summary of them together. Refresh at the top builds the numbers again. The same numbers come from `gw stats` in a terminal. Point at a chart, tap it, or focus it and use the arrow keys, and a popover reads that day: its date, then the **7-day Rolling Average** and the **Daily Average** in bold, each in its line's or dots' color (on Compare, each measure's value and index). The day's button under the chart lists its changes. "Hide change lines" under a chart takes the markers off both charts; the choice is kept on that computer or phone.

## Bugs per 1,000 lines

This card counts the bugs your golems' pull requests caused, for every 1,000 lines of product code those pull requests added. Blank lines, comments, tests and docs are not counted as lines. When a pull request fixes a bug, Golemworks looks up which pull request last wrote the lines it changed, and Haiku decides which one was at fault. The bug counts against that pull request, in the week it merged.

- **Still counting.** A bug can turn up weeks later, so each pull request is counted for 30 days. The card compares the newest week that has had its 30 days with the three weeks before it, and names the week. The weeks since then are a dashed line on the chart. Bugs can still be added to them, so a low number there is not an improvement yet.
- **It reads low.** Some fixes cannot be traced to a pull request. The card says how many, so the true count is higher than the one shown.
- **PRs that are fixes** sits beside it: the share of golem pull requests merged each week that fix a bug in the product, whoever caused it.

Golemworks traces new fixes once a day. The first time, it reads every merged pull request in the repos your golems work in, a few minutes each hour until it is done; until then the card says so and does not call the week better or worse. It does the same when a repo could not be read for two days, for example because GitHub or Claude is signed out.

## Cards with no data

Some cards fill only as your golems work: PRs merged needs golems that name their pull requests, and First-pass ready needs a merge steward golem whose verdicts say ready or fix; until then a card says "no data". Change markers include each Golemworks update only where Golemworks runs from a git checkout.

## Filters

The menus at the top of Stats narrow every number on the page: Repo, Model and Effort, and Workspace, Flow, Account, Project or Variant once at least a quarter of your golems' runs record one. Tick one or more values in a menu (the number beside each is its PRs and golem runs over all work); a PR or golem has to match every menu you use. A golem keeps the repo it worked in after its folder is deleted. The same picks stay on the cards, a card's chart and Compare, and after a reload, until you untick them or press **Clear filters**. The line under the menus says how many PRs and golem runs are left.

- A PR counts once, under the golem that made it, so Model is the model that did the work, not one that reviewed or merged it.
- **Not recorded** holds the PRs and runs with no value for that menu, such as PRs no golem's record names.
- With fewer than 5 records this week or in the three weeks before, a card says "too few to compare" instead of better or worse. PRs merged needs 5 only in the three weeks before, since a week with few merges is a real count.
- Targets, change marks and AI summaries are for all work. Summaries are hidden while a filter is on.

In a terminal, `gw stats --model "opus 5.5" --effort high,medium` gives the same numbers; `none` means Not recorded. Stats on Mobile has the same menus; what you pick on the phone stays on the phone.

## Turning collection off

Stats collection is one switch, `stats`, in Settings > Stats, and `gw settings stats off` (or `on`) in a terminal. On, golemd reads your golems' merged PRs from GitHub once an hour, traces each fix to the pull request that caused the bug once a day, and has Claude write each card's summary once a day; where this computer runs your hub, it also sends Stats to Mobile. Off, none of that runs, and the Stats page keeps what it already has and says collection is off. Turn it back on the same way. See "What runs by itself, and its off switches" for every switch.

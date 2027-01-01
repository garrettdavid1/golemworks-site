# Repos

Open **Repos** in the sidebar, beside PR quality and Products. It lists every repo Golemworks has read, whether you scanned it here or PR quality read it for a pull request.

## The list

The list is a table: the repo, its map's state, how many parts the map has, how many products the repo is part of, how many questions about it are still open, how many of its pull requests are scored, and when it was last scanned. Click a column's header to sort by it, and click again to reverse. Click a row, or press Enter on it, to open the repo; the up and down arrows move between rows. On a narrow window each repo shows as a short block of lines.

## Scanning a repo

Type a repo (owner/repo or its GitHub link) above the list and press **Scan**. Golemworks reads it from GitHub and draws its map; the first scan also has Claude name the parts, which takes about a minute and uses some Claude usage. **Scan again** on a row rebuilds a map you already have, keeping the names you gave. After that, Golemworks keeps scanned repos up to date in the background, unless that is turned off in its config. If a scan fails (a mistyped name, or a repo your GitHub sign-in cannot read), the repo stays in the list and says why; fix it and press **Scan** again. Products suggests products from these maps, and PR quality checks pull requests against them.

## A repo's page

The top left shows **Repos › owner/repo**, with a title naming the repo and the tab you are on, such as "acme/shop: data flow". Click **Repos** to go back to the list; the back arrow, or Alt+Left, goes back one step, including between tabs. The tabs:

- **Map**: the repo drawn as one picture, in **Data flow** (where data moves between its parts, databases, queues and outside systems) or **Code imports** (which part uses which), then the list of parts with their folders and what each does. Products explains both views.
- **Products**: the products this repo is part of. Click one to open its map on Products.
- **PR quality**: this repo's scored pull requests, with how many measures are a problem, worth a look, or fine, and a link to each on GitHub.
- **Profile**: where its tickets live, how its tests are named and run, its linter, scanner, CI, generated files and hotfix and bug-fix marking. Each line says whether Golemworks found it, guessed it, or you said it. **Run this repo's tests every night** at the top turns its nightly test run on, and clearing it turns that off; `gw nightly repo <owner/repo> on` and `off` do the same.
- **Architecture rules**: the repo's parts (its main folders, each package or Nx project, and what each does), how they connect (imports through TypeScript path aliases such as @acme/ui count too), and the connections that run backwards, such as shared code importing an app. **Rename** or **Set job** on a part fixes what the map calls it. On a backwards connection, **Allowed** says it is fine; **Flagged** keeps the ones there now and flags any new one a pull request adds. **Reviewer against judge** lists, by month, the pull requests where the plan reviewer and the AI judge disagreed, with both reasons: the plan passed and the code made exactly the map changes it named, but the judge scored Fits the architecture 2 or lower; or the reviewer sent the plan back, and the judge later scored it 5. Each is a case for tuning one of the two rubrics. A pull request with no plan review is not listed.
- **Questions**: what Golemworks still wants to know about the repo, and what you answered. **Ask again on Waiting on you** puts the open questions back on Waiting on you, for when you dismissed the card and want to answer after all.
- **History**: the map's last 10 versions, each with when, why it changed (a scan, a merged pull request), the commit and how many changes it made.

## Git settings in a repo

A golem can change its repo's git settings and hooks, and git runs the programs they name. When Golemworks runs git or gh there for itself, it turns those off, or uses your own setting instead. Your own hooks in the repo do not run for those calls either. A filter set only in one repo is off too, so files it handles look changed to Golemworks. A repo that names its own upload, receive, merge driver or hook command program gets no git from Golemworks until you set the same setting for yourself.

The limit: this stops a setting left in place, not one rewritten in a race. A golem that rewrites the settings over and over can slip a program in between Golemworks' check and git's read: in testing, a filter still ran in 21 to 30 of 100 tries.

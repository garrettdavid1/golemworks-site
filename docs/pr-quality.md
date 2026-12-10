# PR quality

Open **PR quality** in the sidebar. Paste a pull request link and press **Score it**: in a few seconds the pull request gets a card from what GitHub and Golemworks already know. Nothing is set up in the repo, no Claude usage is spent, and nothing is posted to GitHub. `gw pr score <link>` does the same from a terminal. A golem's own pull request is scored on its own: when its open-PR step's map check passes, and again when it merges. Each scored pull request also shows its summary on its PR Walkthroughs card. Other people's pull requests are scored only when you paste them.

## The card

Each line is one measure: its size against the repo's usual pull requests, whether tests changed with the code, whether CI went green without struggle, added lines that switch a check off or skip a test, review rounds, whether it was reverted or needed follow-up fixes in the 30 days after merging, and whether the golem that made it followed every step of its flow. Each says **fine**, **look**, **problem**, or **not measured** with the reason, such as "it is not merged yet" or "the repo runs no CI on pull requests". Click a pull request to open its card.

Under the measures, **Map changes** lists what the pull request changes in the repo's architecture map: a new connection between parts, a new part, or a connection that breaks a rule.

## Repos

Every repo Golemworks has read is listed with its map's state and how many questions are still on Waiting on you. Open one for three tabs:

- **Profile**: where its tickets live, how its tests are named and run, its linter, scanner, CI, generated files and hotfix and bug-fix marking. Each line says whether Golemworks found it, guessed it, or you said it.
- **Architecture**: the repo's parts (its main folders and what each does), how they connect, and the connections that run backwards, such as shared code importing an app. **Rename** or **Set job** on a part fixes what the map calls it. On a backwards connection, **Allowed** says it is fine; **Flag new ones** keeps the ones there now and flags any new one a pull request adds.
- **Answers**: what you answered on the repo's question card.

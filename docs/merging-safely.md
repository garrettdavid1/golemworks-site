# Merging safely

Golemworks can run a repo's whole test suite every night and tell your Overlord the result. Nothing runs until you choose a repo.

## Turn it on for a repo

Open **Repos**, click the repo, open its **Profile** tab and tick **Run this repo's tests every night**. Or, from your own terminal:

    gw nightly repo acme/shop on
    gw nightly repo acme/shop on --branch develop -- npm run test:all

With no command given, it runs the test command the repo's own files name, the one the Profile tab lists. With no `--branch`, it follows the repo's default branch. Only you can choose a repo or its command: a golem or the Overlord that tries is refused, because the command runs by itself.

## What happens at night

Between 2:00 and 6:00, Golemworks takes the repos you chose one at a time. For each it:

1. Brings a clone of its own up to the branch's newest commit. Your own checkout is never touched. It uses this computer's git sign-in, so a private repo works if `git clone` does.
2. Installs the repo's packages when it has a `package.json`. For anything else, put the setup in the command, such as `pip install -r requirements.txt && pytest`.
3. Runs the tests in a heavy-job slot, so they wait their turn with other heavy work.
4. Tells the Overlord. A pass goes in its digest. A failure, or a run that could not start, reaches it at once and names the repo.

A run passes when its command exits with 0 and its output says how many tests ran. Golemworks reads the summary of node's test runner, jest, vitest, mocha, pytest, go test, dotnet test and cargo test. If the output says 0 tests ran, the run counts as a failure. If it exits with 0 but prints no summary Golemworks can read, the Overlord is told it could not tell how many tests ran, and the run does not count as a pass.

`gw nightly` shows each repo with its newest run. `gw nightly run --repo acme/shop` runs one now. `gw nightly on --hour 23` and `gw nightly off` are for Golemworks' own tests, but the hour is shared: your repos start in the 4 hours after it too.

## Turn it off

- One repo: clear the box on its Profile tab, or `gw nightly repo acme/shop off`. Its command and branch are kept for the next time you turn it on. `remove` forgets them.
- Every repo at once: **Settings > General > Run your repos' tests at night**, or `gw settings repo-nightly off`. Turn it back on the same way, with `on`.
- If Golemworks could not read its saved state at a start, no repo's tests run until you answer **Settings > General > Confirm your settings**.

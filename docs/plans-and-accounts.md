# Plans and AI accounts

Golems use your own Claude plan or API key. Many golems working at once reach plan limits sooner, and work then pauses until the limit resets.

## When a golem reaches a limit

A golem at a usage limit shows **Usage limit** on the Board. Its card, Waiting on you and Mobile say, for example, "Usage limit reached on Main: resets 11:10am, continues on its own". When it is your Overlord, Chat shows the same line above the message box. There is nothing to answer: the golem goes on by itself when the limit resets. Messages you or golems send it meanwhile, in Chat too, wait until then.

If usage comes back sooner (say you moved to another account), press **Resume now** in Chat or on Mobile, or run `gw resume <golem> --limit`. That ends Claude's wait and sends the golem the messages queued for it, or a line telling it to carry on. Resume now never buys usage credits or picks an upgrade.

A `gw say` to a golem at its limit waits in its queue, and `gw say` tells you so. It goes in when the golem continues at the reset, or when you press Resume now.

You can also move the golem to an account that has usage left, without waiting for the reset: click the account on its card, or `gw account move <golem> <account>`. It moves within a minute or so, unless a draft or a question is open in its terminal, and is told to carry on there.

## Usage meters

The bottom of the sidebar shows bars for your plan and your computer.

| Bar | What it shows |
|---|---|
| Weekly | How much of your weekly plan limit is used |
| 5-hour window | The 5-hour limit, when your plan has one. Off by default: turn on "Show the 5-hour usage window" in Settings > General |
| Disk and Memory | Space and memory on this computer |

The mark on a plan bar is the even pace: where you would be if you spread use evenly. A bar turns amber when you are ahead of it and red at 95%. The numbers come from your golems, so a bar can be empty until a golem has replied. `gw usage` prints plan usage.

With more than one Claude account, the bars sit under "Accounts". Click it to show one line per account: its name, a small bar with the same even pace mark, and the percent. Click it again for every bar. Golemworks remembers your choice. A line shows the week. With the 5-hour window turned on in Settings, it shows that one instead, marked "5h", when it needs your attention more. Amber and red show there too. Point at a line for the full name and the exact numbers.

An account no golem has used for 15 minutes is one gray line, also with "Accounts" open. It stays red when the account is at its limit. A "–" means nothing has been read since its week reset.

At 90% usage, launches nobody asked for, such as scheduled ones, are refused. A launch you make yourself only warns.

## More than one Claude account

Settings > AI accounts has a tab for each kind of account: Claude, Codex and Other models. Open the Claude tab. The first account listed is the one you signed in to with plain `claude`, and it stays that one whichever golem restarts Golemworks.

1. Choose "Add a Claude account" and give it a name.
2. A tab opens. Sign in there.
3. Check that the account says "signed in", and that the plan next to it is the one you meant.

Each account shows whose plan it is on, such as "Personal plan, Max 20x" or "Acme, Team plan". You see it in Settings, in `gw account list`, where you pick an account for a launch, and when you point at an account's name. "Same plan as" means two accounts are signed in to one plan, so they share its limit.

If an account is signed in to a different plan later, Golemworks tells you and its usage bars start over. It checks once an hour, or when you choose "Check sign-in".

Each account has its own usage. Its weekly and 5-hour numbers are on its row in Settings, and `gw usage` prints a block per account headed by its plan, with "off" where it is. The sidebar shows the accounts that are on; one you turn off leaves it once its last golem ends. Mobile shows each account's bars and whether it is a personal or a company plan, never the organization's name.

| To do this | Use |
|---|---|
| Run one workspace on its own account | `gw workspace <workspace> --account <name>` |
| Send new launches elsewhere | "Use for new launches" |
| Start each new golem on the account with the most room | "Start new golems on the account with the most to use before its reset", see below |
| Move every golem and the Overlord to another account | "Move everything to", then click again |
| Move one golem, or only the Overlord | Click the account on its card, then "Move to" another; or "Move one golem" in Settings; or `gw account move <golem> <account>` |
| Keep an employer's account apart | Tick "Employer account" and list its workspaces |
| Remove an added account | Remove. It signs out and moves that account's folder aside |
| Add an account for one plan of your login | Add a Claude account, pick Personal plan or Company plan, then pick that plan on Claude's sign-in page; or `gw account add <name> --plan personal` |
| Stop new golems on an account | "Turn off", then click again; or `gw account off <name>`, or ask the Overlord. "Turn on" or `gw account on <name>` turns it back on |

An account that is off keeps its sign-in and usage. Launches, workspaces and routines set to it are refused with the reason, and nothing moves to it. Golems already on it finish their work there, and "Move them to" moves them to the default account now. The default account stays on until you make another the default. An account you add that turns out to be a company plan starts off, so you turn it on when you want it.

If a sign-in lands on another plan than the one you picked, or on another organization than an added account was on, Settings says so: "This signed in to Acme (Team plan), not your personal plan". Nothing new starts on that account until you choose "Sign in again" or "Keep Acme" (`gw account keep <name>`). Golems already on it keep working.

Golemworks does not switch accounts on its own unless you ask it to. You can set "At N% weekly, move everything to" an account. At that point token saving turns on and Waiting on you offers the move. Nothing moves until you tap it. With the `usage.attribution` setting on (it ships off), a golem showing Claude's "You've hit your weekly limit" message counts as 100% for its account, so the offer comes even if the bars lag, and each account's usage counts only readings from golems whose Claude runs in that account's folder.

An idle golem moves right away, a few at a time. While a move waits, the account on the golem's card reads "Old → New"; click it and pick "Stay on" to call the move off. A move an automatic failover asked for has no "Stay on": the golem would be moved again within a minute. Turn that failover off instead. A golem in a turn moves once the turn ends, and one showing a question menu moves once you answer it. Each golem reads its conversation again on the new account and is told that anything it ran in the background ended, which uses some of that account's limit.

While golems move, the Board shows "Moving to <account>: N of M". Hover it for how many moved, how many wait for their turn to end, and how many need you. `gw account list` shows the same on that account's line. On its first start on the new account, Claude asks "This session belongs to another account" and then whether to share the conversation's history with that account. Golemworks answers both for you: it picks "Copy to <that account's login> and continue", then Continue. It answers only when the login Claude shows is the one that account signed in as. Otherwise the golem waits with Needs you for you to answer it.

Right after Golemworks starts, "Move everything to" may say it is still starting. Nothing has moved then: press it again once your golems are back. The same goes for the move offered on Waiting on you, which stays open.

A golem that uses Claude in Chrome stays on the account its Chrome works with when you move everything, since Chrome is signed in to one account. If you picked a browser and pages account, only golems on that account stay for Chrome, and those the pick leaves alone (company accounts, accounts whose plan is not known yet, and the workspaces you keep apart) stay where their own Chrome works. The Overlord always moves with everything. On an account Chrome is not signed in to, its Chrome does not work until you sign Chrome in there.

The golems that stayed are listed on that account's row in Settings, each with why: Chrome, a workspace's own account, an employer account, an account it cannot run on, or a restart at that moment. Click "Move anyway" to move one. A golem that can never move there, such as one on an employer account, has no button. The Board and `gw account list` name them too.

Tick "Automatic" on that rule (or add `--auto` to `gw account failover`) to skip the tap. Past the percent, each golem on the account moves, including golems in workspaces set to it. Each moves to the other account when it next gets work. A golem never moves in the middle of a turn or while a deploy runs in the background. New launches that would start on the account start on the other one. The Overlord moves the same way, at its next message.

Golems that moved stay on the other account, the Overlord too. After the first account's week resets, only new launches start on it again, and a move still waiting is called off. A golem moves again only when the account it is on passes its own rule, or when you move it. If two accounts name each other and both are past their rules, golems stay where they are until one of them has room. The Overlord is told when an account passes its rule and when it is under it again.

Golemworks' own Claude calls (Chat thread titles, pull request scores, the after-merge follow-up checks and the Stats fix search) run on the account new launches start on, so they follow the override and an automatic rule too. While new golems start on the account with the most to use before its reset, these calls stay on the account they used before. When no account can take work, they stop with that reason in the log instead of guessing. To put them back on the Overlord's account or your default account, with no failover, clear **Background work uses the account new golems use** in Settings > AI accounts > Claude (shown when you have more than one Claude account), or run `gw settings --background-calls-follow-launch off`.

A Claude Artifact page opens only for the account that published it. Chrome's Claude extension, too, works only for golems on the account it is signed in to. So pick that one account under "Browser and pages account" (`gw account browser <name>`). Until you pick one, each golem uses its own account; `gw account browser none` goes back to that. List the workspaces to keep apart first.

- **Browser work.** A golem launched with `gw launch --browser`, by a routine golem with "Uses the browser" ticked, or on a flow with such a step, starts on that account. A golem that calls Chrome from another account is told the call did not run, moves there when its turn ends, and goes on. Work it has running in the background is never cut off: it is not moved until that is done.
- **Changing the pick.** Settings first shows which golems would move; a second press changes it. Sign Chrome's Claude extension in to that account yourself: Golemworks never signs in or out.
- **When Chrome does not answer.** One item on Waiting on you names the account to sign in to, and closes once Chrome works. Chrome answers the same when it is closed, has no extension or is signed in to another account, so Golemworks cannot say which. A routine golem's run whose browser work did not run counts as "needs you", never as OK.
- **Usage.** Golems using the browser never move to another account at a limit, since Chrome would not work there. You are warned at 85% and again at 95% of that account's week.

Golems on your other accounts hand their pages to it, so every link opens in the same browser.

A claude.ai account holds 1,000 pages, so golems' new pages share one private page per repository and month: each has its own link (`…#entry`), and the Artifacts page lists the shared page, which opens its newest entry, and, under its own title, each page in it. A shared page that holds one page is a single row with that page's title, and opens straight on it. A page keeps a page of its own when it keeps data (a database or your selections), or when the golem uses `--own` (one you will share, or one you asked to have apart). Sharing a shared page shares everything on it. Pages that already exist do not move. Each page handed over uses a little of that account's usage. An update keeps the page's link. A golem you move to another account can still change the pages it made with `gw artifacts publish`: Golemworks keeps the newest files of each on this computer for 30 days after its last change (1 GB in all), and `gw artifacts source <link> <new folder>` gives a golem a copy.

| Pages that stay on the account that made them | Why |
|---|---|
| Pages made on an employer account or a company plan, or in a workspace that belongs to one | They never mix with your other accounts |
| Pages made in a workspace you tick under "Keep apart" (`gw account browser --stay <workspace>`), browser work included | You said so. Untick it and it stays in the list, ready to tick again |
| Pages made while the picked account is off, signed out or out of usage | The golem publishes from its own account and says so, so the page can be copied later |

A page that shows a password, a key or someone's private records is refused, and the golem is told why. To let golems publish from their own accounts again, turn off `pages-account`; to let them use Chrome from any account, turn off `browser-account` (see "What runs by itself").

The Artifacts page counts an account's pages toward that limit once you ask a golem to count your pages on claude.ai, press **Set page count** and enter that number (or the golem runs `gw artifacts count <number>`): it adds each new page it sees from then, and your Overlord hears at 900 and every 25 after. Pages deleted on claude.ai are not taken off, so enter the number again after deleting.

A page's link carries that account's name in a small chip, in Artifacts, Chat and Waiting on you, on the desktop and in Mobile, so you know which account to switch claude.ai to. A golem moved to another account keeps the chip it had on pages it published before the move.

Check two settings on each account:

| Setting | What it means |
|---|---|
| Permission mode | How much golems may do without asking. Until you pick one, golems use Claude Code's normal mode, shown as "Ask before tools". "Bypass permissions" lets them act without asking |
| Remote Control for its golems | Turns on Claude Code's Remote Control for those golems. It is on for the built-in account and off for added ones |

### Let Golemworks choose the account

With more than one Claude account, Golemworks can start each new golem on the one with the most unused weekly limit per day left before its reset, since what is left at a reset is lost. An account that resets tomorrow with a lot unused goes before one with a week to go. Under 12 hours from a reset counts as 12 hours.

1. Open Settings > AI accounts > Claude and find "Choose accounts automatically".
2. Tick "Start new golems on the account with the most to use before its reset".
3. Under it, tick each account golems may start on. Until one is ticked, new golems start where they did before. An account you can't tick is greyed out, with the reason under it.

That is all: it is on. The account in "Use for new launches" stays saved, greyed out, and is used again when you untick the box.

A workspace or a routine golem with an account of its own keeps it. To let one pick too, set its account to "Automatic: the most room this week". Launch Golem lists the same choice for a single golem, and shows "Account chosen automatically" next to the folder when it applies.

- Only you can tick these or set a workspace or a routine golem to Automatic. Golems and the Overlord are refused.
- An account near its weekly or 5-hour limit is passed over while another has room. When no ticked account can take a golem, the launch is refused and says why. A launch that was already waiting keeps waiting: Golem Priority shows why under "Waiting to launch". Settings names a ticked account no golem can start on.
- An account's usage is known only once a golem has replied on it. So a ticked account with no usage reading this week goes first: one new golem starts there and brings the reading. Until it does, the next golems go as usual. If no reading comes within an hour, one more golem may start there. Settings says so under the account.
- An account that is off, signed out or not ticked is never chosen. An employer or company account is only chosen in the workspaces it lists.
- Running golems stay where they are, and so do the Overlord and Golemworks' own Claude calls: Settings names their accounts. "Move everything to" an account moves them there too. Golems that use the browser go to your browser and pages account.
- Point at the account's name on a golem to see why it was chosen.

## Using up a week before it resets

What you do not use of a weekly limit is lost at its reset. When a ticked account resets within 36 hours and would leave at least 10% of its week unused, Golemworks tells the Overlord: which account, how much, when it resets, how many more golems fit and which tasks can start. The Overlord writes the briefs and launches them. Golemworks itself starts nothing.

- The expected use is the higher of this week's average rate and the last 24 hours'.
- The tasks are the Overlord's open tasks in the workspace named Golemworks: not waiting on anyone, no golem on them, and no note saying they wait for a PR or a later date. With no such workspace, nothing is sent.
- It is said once before each reset, again when more room opens up, and at most every 2 hours. It goes with the Overlord's routine reports, not to Chat.
- Nothing is said while golems are paused, while token-saving mode is on, during a restart or a hub release, or while this computer or the workspace has no room.
- A company or employer account is never named.
- To turn it off: Settings > Overlord, "Tell the Overlord when part of a week would go unused". Only you can.

## Endpoint accounts: other models

An endpoint account runs golems on another company's models, through a server that speaks Anthropic's message format. Claude Code works as usual; only the model behind it changes. Golems, their files, tools and worktrees stay on your computer: only the model calls go to the server. You pay that host, not your Claude plan.

The server can also be your own: a model server such as Ollama or llama.cpp on this computer or another one at home (`http://localhost:11434`, `http://192.168.1.20:8080`, `http://gpu-box.local:1234`). There the address may be http and the key is optional. If you do set a key on an http address, use the server's IP address or `localhost`, not a name like `gpu-box.local`: golems refuse to send a key in plain text to a name the network looks up.

1. Get an API key from the host, and put prepaid credit on it with automatic top-up off.
2. In Settings > AI accounts > Other models, choose "Add an endpoint account". Give it a name, the server address, the host's model names (the first is the default), the price of each, a spending limit and the workspaces it may run in. Paste the key.
3. Or in a terminal: `gw account add-endpoint <name> --url <address> --models a,b --price a=0.5/2.5 --workspaces <workspace>`, then `gw account key <name>` and type the key when asked.
4. Start a golem there by naming it: `gw launch --account <name> --model <model> ...`.

| Rule | What it means |
|---|---|
| Your key | Only you type it. It goes to your computer's credential store and is never shown again: Settings and `gw account list` say only "key set". Golems on this account get it; no other golem does. A server on this computer or your home network needs none |
| No Claude login | Golems on it can't reach your Claude sign-in through their settings or environment, and Remote Control stays off |
| Named only | Nothing sends a golem there on its own: not the default, a failover rule, the queue or a routine |
| Workspaces | It runs in no workspace until you list some. List only workspaces whose data you are willing to send to that host |
| Prices | Dollars per million tokens: input/output, and optionally cache read and cache write. Find them on the host's pricing page |
| Spending | The sidebar shows "Spending (estimate)" for it in place of plan bars: tokens times your prices. The host's own bill is the real number |
| Limit | $50 unless you set another. At the limit nothing new starts there and running golems pause with a message. Raise it with `gw account endpoint <name> --limit 100`, or count from zero with `--reset-spend`, then resume them |

A golem keeps its account and model when it resumes. It can't move to or from an endpoint account, or into a workspace the account doesn't list. Only you start golems on it: a golem asking to launch one is refused, as that golem would hold the key.

Pick **Accept edits** or **Bypass permissions** as the account's permission mode (`gw account mode <name> bypassPermissions`). Claude Code's auto mode asks the model to judge each tool call, and an open model may fail to ("Auto mode could not evaluate this action").

The limit counts golemd's own estimate. A golem could still read the key from your computer's credential store, as it runs as your user, so set a spending cap at the host as well.

## A Codex account

A golem can also run on OpenAI's Codex, signed in with a ChatGPT plan.

1. Open Settings > AI accounts > Codex. If Codex is not installed on this computer, press "Install Codex". Golemworks runs OpenAI's own installer, shows how far it is, and finds Codex when it ends. The button works whoever restarted Golemworks last, you or a golem. On a Mac that reaches the internet only through a proxy set in your shell, start Golemworks yourself first. If it cannot, the page says why, with "Try again" and the command to run yourself. For a Codex too old for Golemworks, the button says "Update Codex". On Linux there is no button: copy the command and run it in a terminal, then press "Check again".
2. Under "Add a Codex account", type a name, tick the workspaces it may run in and press "Add a Codex account".
3. A tab opens for the sign-in. Finish it in your browser. The page then says "signed in". Codex does not tell Golemworks which ChatGPT account it is, so pick a name that says so.
4. Start a golem on it by picking the account in Launch Golem, or by naming it in `gw launch`.

| To do this | On its row |
|---|---|
| Sign in again, or after a sign-in that did not finish | "Sign in again" or "Try again" |
| Change the workspaces it may run in | Tick or untick them |
| Stop new golems on it | "Turn off", then click again. "Turn on" turns it back on |
| Remove it | Remove, then click again. It signs out and moves that account's folder aside |

The same from a terminal:

```
gw account add Plus --codex --workspaces Codex
gw account sign-in Plus
gw launch --account Plus --workspace Codex --title "<App>: <What>" --brief <file>
```

A Codex account starts golems only when a launch names it, and only in the workspaces you list (`gw account codex Plus --workspaces <w,w>` changes them). It is never the default, a workspace's account or a failover target.

A Codex golem gets its brief, takes messages and closes out like any golem, and the same guards run on its commands. Guards that check a file edit do not run on it yet. If its guards are not reporting once it starts work, Golemworks stops it and flags it on the Board. `--mode sandbox` also keeps Codex's own sandbox on. Usage meters, Chat history and skills come later.

## Token saving

Turn it on in Settings > General, or run `gw tokens save on`. It is off by default. While it is on:

| What | Change |
|---|---|
| New golems | Use Sonnet, one effort level lower. Work such as review, diagnosis or planning keeps its model |
| Automatic launches | Wait |
| Idle golems | Are asked to close out after 15 minutes |
| Routine Golems (golems that keep checking on something) | Check half as often |

Running golems keep their model. Turn it off with `gw tokens save off`. `gw tokens` says whether it is on, since when, and who turned it on.

The "At N% weekly, move everything to" rule also turns token saving on. Token saving the rule turned on goes off by itself once that account's weekly limit resets, once its usage is back under the rule (say you raised the percent), or once new launches start on another account that has room (after Move everything, say). The Overlord gets one Chat message saying so. Token saving you turned on yourself stays on until you turn it off. If the rule turned it on and you then run `gw tokens save on`, it counts as yours.

## Token breaker

The token breaker stops a golem that is burning tokens without getting anywhere. It is set very high, so it never stops a golem that is doing real work.

It is off until you or the Overlord run `gw settings --token-breaker on`. Off, it still watches: `gw breaker` shows each golem's spend, and a golem past its ceiling gets the warning in golemd's log, but nothing is paused.

Each flow step gets a ceiling: ten times what that step usually takes at most, and never less than 500 million tokens. A golem past its ceiling that is still making progress (changing files, committing, running tests or moving to the next step) only gets a warning in golemd's log and keeps going. It is paused only when it is past the ceiling and has also gone 30 minutes of work without any progress, or has made the same failing call five times.

A paused golem stops its turn and gets no messages. Its card says "Paused: used too much". The Overlord gets one message saying how much it spent, what it was doing, and how to resume it. You are not asked. To see what the breaker sees, run `gw breaker`; `gw breaker ceilings` lists each step's ceiling.

- **Let it go on**, on the golem's card, puts it back to work with another ceiling's worth for that step. You can set a new limit instead, in millions of tokens, and add a note the golem gets. The Overlord or you can resume a golem; the golem cannot resume itself.
- Pressing Enter in a paused golem's terminal also puts it back to work. The golem stays paused until you or the Overlord do one of these, or close it, even if it ends its flow or its Claude. Other golems can't close it, and while it's paused a golem is started on an existing conversation only by its session id, not by its title.
- `gw settings --token-breaker off` turns the breaker off and lets go of any golem it paused. You or the Overlord can turn it on. Anyone can turn it off, the Overlord and other golems included, except a golem it paused.
- `gw breaker backtest` replays the last 30 days of golems and says how many it would have paused, and how many of those went on to merge.

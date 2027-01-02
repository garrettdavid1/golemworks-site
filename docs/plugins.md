# Plugins and skills

A skill is a set of instructions Claude Code can follow for one kind of job. Skills come in plugins. A plugin that is on is available to every golem in every workspace, unless a workspace limit leaves it out. Open Plugins in the sidebar.

## What ships with Golemworks

One plugin is built in and stays on. Its skills:

| Skill | What it does |
|---|---|
| fleet | Lets a golem launch, message and close other golems |
| close-session | Checks the work, then closes the golem when you ask |
| golemworks-help | Answers questions about Golemworks from this guide |
| review | Has fresh reviewers check a change, then fixes what they find |
| walkthrough-pr | Walks you through a pull request's changes |

### Have a change reviewed

Ask a golem to "review my changes", or type `/golemworks-core:review` in its pane. It starts one to four reviewers that did not write the code. Each reads the change for one thing: mistakes, tests, security, or design and your repo's own rules, read from its `CLAUDE.md`, `AGENTS.md` or `CONTRIBUTING.md`.

The golem checks what they found, fixes the clear problems and asks you about the choices. Reviewers have no editing tools and are told to change nothing.

- To get the list with nothing changed, add `report`.
- To review a pull request, add its number: `/golemworks-core:review 12`. You get the list only when someone else wrote it, or when its branch is not checked out in the golem's folder. Your own files are never switched to it.

It runs only when you, a brief or a flow step asks for it, and each reviewer uses tokens.

## Add a plugin

Only add plugins from people you trust. Their instructions guide your golems, and their hooks run in them.

Only you and the Overlord can add a source, load, update or unload a plugin, turn one on or off, or limit a workspace. A golem that tries is told to ask the Overlord. When a golem has edited a plugin, it asks the Overlord to run `gw plugins update`.

1. On the Plugins page, under "Plugin sources", enter a name and a git URL (https or ssh) or a folder. A branch or tag is optional.
2. Press "Add source". Private repositories use your own git sign-in.
3. Press Browse on the source, then Load on the plugin you want.

## Versions

Each plugin is pinned to one version. Golems already running keep the version they started with.

| Button | What it does |
|---|---|
| On or Off | Makes the plugin available or not |
| Update | Takes the source's current version for new golems |
| Unload | Removes the plugin |

When `gw plugins update` cannot write one plugin's files, it updates the others, says which one stayed at its old version and why, and exits 1.

A plugin can only be replaced from its own source: loading or updating one whose `plugin.json` gives the name of a plugin you have from another source is refused.

When a plugin's files are gone from your computer, a launch puts them back first. If it can't, the launch is refused, because the golem would run without the plugin's checks: run `gw plugins update <name>`, or `gw plugins off <name>` to go on without it, then launch again. The Overlord and golems that are being restarted start anyway, and a card under Waiting on you names them. When the files are back, park each one and resume it.

When a source is a local checkout on its branch, with nothing uncommitted and no commits of its own, `gw plugins update` first fetches its origin and brings it up to date itself (a fast-forward), so the new pins are origin's. A checkout with changes, commits of its own or no branch is left as it is: the command says how far behind it is and exits 1, and you pull it yourself.

`gw plugins update` in a terminal also updates plugins you installed with Claude Code itself (`claude plugin install`) from the same repository as one of your sources, whether for you, a project or one folder only (local). Each is updated where it was installed. It lists them with their old and new version, and names any it could not update. The Update button on the Plugins page does not touch them. Golems already running keep their version until they restart.

## Limit a workspace

Under "Workspace limits", untick plugins a workspace should not get. You can also list `plugin:skill` names to keep only those skills there. Limits only take away.

## "shadowed by ~/.claude"

You also have this plugin turned on in your own Claude Code settings, so golems run that copy. Turn it off there to use the version pinned here.

## From a terminal

`gw plugins` lists loaded plugins, sources and limits, and each plugin's pinned folder with the variable a golem finds it in (`GOLEMWORKS_PLUGIN_<NAME>`). A golem whose workspace leaves a plugin out does not get that variable; read the folder from `gw plugins` instead. A workspace that limits a plugin's skills gives its golems a copy with only those skills, so their variable can name a different folder.

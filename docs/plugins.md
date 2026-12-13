# Plugins and skills

A skill is a set of instructions Claude Code can follow for one kind of job. Skills come in plugins. A plugin that is on is available to every golem in every workspace, unless a workspace limit leaves it out. Open Plugins in the sidebar.

## What ships with Golemworks

One plugin is built in and stays on. Its skills:

| Skill | What it does |
|---|---|
| fleet | Lets a golem launch, message and close other golems |
| close-session | Checks the work, then closes the golem when you ask |
| golemworks-help | Answers questions about Golemworks from this guide |
| walkthrough-pr | Walks you through a pull request's changes |

## Add a plugin

Only add plugins from people you trust. Their instructions guide your golems.

1. On the Plugins page, under "Plugin sources", enter a name and a git URL or a folder. A branch or tag is optional.
2. Press "Add source". Private repositories use your own git sign-in.
3. Press Browse on the source, then Load on the plugin you want.

## Versions

Each plugin is pinned to one version. Golems already running keep the version they started with.

| Button | What it does |
|---|---|
| On or Off | Makes the plugin available or not |
| Update | Takes the source's current version for new golems |
| Unload | Removes the plugin |

When a source is a local checkout on its branch, with nothing uncommitted and no commits of its own, `gw plugins update` first fetches its origin and brings it up to date itself (a fast-forward), so the new pins are origin's. A checkout with changes, commits of its own or no branch is left as it is: the command says how far behind it is and exits 1, and you pull it yourself.

`gw plugins update` in a terminal also updates plugins you installed with Claude Code itself (`claude plugin install`) from the same repository as one of your sources, whether for you, a project or one folder only (local). Each is updated where it was installed. It lists them with their old and new version, and names any it could not update. The Update button on the Plugins page does not touch them. Golems already running keep their version until they restart.

## Limit a workspace

Under "Workspace limits", untick plugins a workspace should not get. You can also list `plugin:skill` names to keep only those skills there. Limits only take away.

## "shadowed by ~/.claude"

You also have this plugin turned on in your own Claude Code settings, so golems run that copy. Turn it off there to use the version pinned here.

## From a terminal

`gw plugins` lists loaded plugins, sources and limits, and each plugin's pinned folder with the variable a golem finds it in (`GOLEMWORKS_PLUGIN_<NAME>`). A golem whose workspace leaves a plugin out does not get that variable; read the folder from `gw plugins` instead. A workspace that limits a plugin's skills gives its golems a copy with only those skills, so their variable can name a different folder.

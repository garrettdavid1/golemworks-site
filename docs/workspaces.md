# Workspaces

A workspace is a named group of golems with the folder they start in. One per project or repository works well. "General" is used when you pick nothing.

## Add one

| Where | How |
|---|---|
| Settings > Workspaces | Under "Add new workspace", give it a name and the folder it starts in |
| "Launch Golem" | In the Workspace list, choose "+ Add new workspace" and type a name |

Add it in Settings if you want to keep it. That saves its folder and keeps it in the list.

## Settings for each workspace

Open Settings > Workspaces.

| Setting | What it does |
|---|---|
| Starts in | The folder its golems start in. Empty means the working directory for new golems |
| Default flow | The flow chosen for a golem launched here with a task. With none set, "Standard task" is used |
| Most golems working at once | The most golems that may work here at the same time. Empty means no limit |
| Claude account | Shown when you have more than one. Its golems run on that account. "Automatic" picks the one with the most to use before its reset for each new golem (see "Plans and AI accounts") |
| Launch defaults | Shown for reading only. They are set with `gw workspace` in your own terminal, or by the Overlord when you ask it |

A golem cannot change the start folder, the account or the launch defaults, or the working, repos, documents and memory folders and the two names (yours and the Overlord's) in Settings. It is told to ask the Overlord.

The Launch Golem window shows "Starts in", so you can check the folder before you launch.

Other pages hold more choices for a workspace:

| What | Where |
|---|---|
| Which plugins and skills its golems get | Plugins page, "Workspace limits" |
| Send only names and steps to your phone | Settings > Mobile. See "Phone" |
| Whether its tasks show on this computer | Settings > General, "Task workspaces shown" |

## Limit how many golems are active

In Settings > Workspaces, type a number in the workspace's **Most golems working at once**. Empty the box to remove the limit. From a terminal it is `gw workspace <name> --max 3`, with `none` instead of the number to remove it. A golem counts while it is working, holds a heavy job slot or is still starting. Waiting golems do not count. A launch over the cap is refused. The Board shows each capped workspace under "Caps". See "The Board".

## Set the workspace order

Open Golem Priority and use **Workspace order**: drag a workspace up or down, or use its arrows, then click **Apply**. Settings > Workspaces shows the order with a link there. Every list of workspaces follows this order: the sidebar, Tasks, Projects sorted by workspace, Flows, the Artifacts filter, workspace pickers and Mobile. Workspaces you have not placed come after the ones you have.

On Mobile, open Settings and use the arrows under a workshop's "Workspace order". Each move asks for Face ID.

From a terminal, give the whole order at once, first first:

    gw workspace --order Clients,General,Home

A workspace you leave out keeps its place after the ones you name.

The order also places golems that have no project on the golem list. To set one workspace's place by number (1 is the top):

    gw workspace <name> --priority 1

Golems with a project go by the project's priority instead. See "Golem priority".

## Move a golem

Run `gw move <golem> --workspace <name>`. The golem keeps running.

Only you or the Overlord can move a golem into or out of a workspace whose pages stay apart.

The same goes for starting one there. Golems already in that workspace can start helpers, and those start beside them. So do the commands and watches they open with `gw open` and `gw watch`. A closed golem's conversation resumes in that workspace. Only you or the Overlord can resume it in another.

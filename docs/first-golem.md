# Your first golem

## Launch

Press "Launch Golem" in the sidebar (Ctrl+Shift+G). Or ask the Overlord in Chat, and it launches one for you. Setup leaves a sample brief, `first-golem-brief.md`, in your documents folder: put its path in Brief for a first, read-only job.

| Field | What to put |
|---|---|
| Prompt | What you want done. If you fill it in, the golem gets it instead of the brief |
| Workspace | Where it starts and where its card sits |
| Model | Which Claude model it uses |
| Flow | The steps it follows. "Quick task" suits a small, clear job |
| Brief | The path of a text file with the task, for anything longer than a few lines. Leave Prompt empty to use it |

Press "Launch" once. The button reads "Starting golem" until Golemworks answers, then the window names the golem, closes by itself and opens the golem's tab. Closing the window while it starts does not stop the golem. If no answer comes within a minute, look for the golem on the Board first; pressing "Launch" again in the same window never starts a second one.

Claude Code may ask whether you trust the folder the first time. Answer in the golem's terminal.

## Reading its card

| State | Meaning |
|---|---|
| Working | It is busy |
| Idle | It is waiting for input |
| Needs you | It needs an answer or an approval: a question, a permission, a gate, folder trust or a blocked brief. See "Asks and approvals" |
| Waiting | It is waiting on something it named, such as a review or a time |
| Queued for a heavy slot, or a light slot | It is waiting its turn to run tests or a build |
| Done | Its task is finished |
| Parked | It was stopped to free the computer. Resume continues the conversation |
| Exited | Its session ended |

The card also has two small tags: the model the golem runs (such as "Opus 5.6") and its effort level (such as "effort high"). See "The Board".

Click a card to see the golem's terminal and type to it.

Parked and waiting golems move from the Board to the Standby page. A done golem with nothing left over is closed after 10 quiet minutes and listed under Completed.

## The STATUS line

Make the first line of a brief `STATUS: <state>: <one line>`, and ask the golem to keep it up to date. The card shows it. States are `working`, `waiting: <what>`, `needs you: <ask>`, `blocked: <why>` and `done: <result>`.

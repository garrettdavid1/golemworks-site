# Before you install

You need three things on the computer that will run golems.

1. **Claude Code**, installed with Anthropic's installer from code.claude.com. Open a new terminal, run `claude` once and sign in with your Claude account or an API key.
2. **git**, from git-scm.com. On Windows its installer also brings Git Bash, which golems use. On a Mac you can instead run `git --version` in Terminal: if git is missing, macOS offers to install the command line developer tools, which include it.
3. **A Claude plan or API key of your own.**

The GitHub command line tool (`gh`, from cli.github.com) is optional. Only flows that open pull requests use it.

## Plan limits

Golemworks runs several sessions at once on your own plan. Plan limits assume ordinary individual use, so many golems working in parallel on one subscription can reach them, and work then pauses until the limit resets. For a large fleet, sign Claude Code in with an API key, billed by use.

## Opening a terminal

- Windows: press the Windows key, type PowerShell, press Enter.
- Mac: press Command and Space, type Terminal, press Enter.

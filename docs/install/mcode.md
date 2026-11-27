# Install context-mode v2 on MiniMax Code

## Install

```sh
npm i -g context-mode
context-mode setup --agents mcode
```

Update:

```sh
context-mode upgrade
```

Check: `context-mode doctor`

MiniMax Code (`mcode`, npm `@minimax-ai/code`) has no install command of its own that takes the package (`mcode plugin marketplace add` is not available in 0.7.10), so setup is the install path here.

With no terminal (a script or CI), add `--yes`: `context-mode setup --yes --agents mcode`. Without it, setup stops with exit 2.

Start a new MiniMax Code session after setup.

To do the setup step by hand, run `context-mode setup --print mcode` and follow what it prints.

## What setup changes

- Adds the `context-mode` entry to `~/.minimax/mcp.json` under `mcpServers`. Other servers stay.
- Merges the hooks into `~/.minimax/hooks.json` (SessionStart, UserPromptSubmit, PreToolUse, PostToolUse) and sets the top-level `"enabled": true`, without which MiniMax Code runs no user hook. Your own hooks stay.
- Writes the skills `/ctx-doctor`, `/ctx-stats` and `/ctx-upgrade` to `~/.minimax/skills/<name>/SKILL.md`.
- Effect: a large shell or read call is denied, and the reason names `ctx_execute` (deny + redirect).
- Backs up each file first. A failed step is rolled back byte for byte.
- Never edits `CLAUDE.md`, `AGENTS.md` or other instruction files.

## Verify

```sh
context-mode doctor --agents mcode
```

Then run `/ctx-doctor` in MiniMax Code.

## Remove

```sh
context-mode setup --remove --agents mcode
```

It puts each touched file back. To remove the package too, see [Uninstall](./README.md#uninstall).

## Known limits

- MiniMax Code starts a server from `~/.minimax/mcp.json` in the home folder, and its `roots/list` answer names only the home folder. The hooks get the project folder as `cwd`, but the server does not, so the server's project is the home folder. A `ctx_execute` call with `file=` works for a project inside the home folder; for a project outside it, the server answers that the path is outside the project.
- Setup writes under `~/.minimax`. It does not read `MINIMAX_DATA_DIR`.

## Report a problem

Run `context-mode doctor --agents mcode`. A failed check prints a `gh issue create` command and a report file under `~/.context-mode/reports/`. Open the [v2 bug form](https://github.com/mksglu/context-mode/issues/new?template=bug.yml) and paste the report.

## Verified

Tested on Linux (x64), Node 24.22.1, a clean temporary HOME, MiniMax Code 0.7.10 with a MiniMax API key.

| Command | MiniMax Code version | Date | Result |
|---|---|---|---|
| `context-mode setup --yes --agents mcode` | 0.7.10 | 2026-11-27 | Pass: `~/.minimax/mcp.json`, `~/.minimax/hooks.json` and the skills written |
| `context-mode setup --yes --agents mcode` (second run) | 0.7.10 | 2026-11-27 | Pass |
| `context-mode doctor --agents mcode` | 0.7.10 | 2026-11-27 | Pass |
| `mcode exec "Run 'cat server.log' ..."` (988 KB file) | 0.7.10 | 2026-11-27 | Pass: the shell call is denied, the model reads the file through `ctx_execute` |
| `ctx_doctor` called from MiniMax Code | 0.7.10 | 2026-11-27 | Pass: D2 to D11 |
| `context-mode setup --remove --yes --agents mcode` | 0.7.10 | 2026-11-27 | Pass: files restored (`Restored 5 file(s).`) |

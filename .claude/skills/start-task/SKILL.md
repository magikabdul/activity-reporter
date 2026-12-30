---
name: start-task
description: Pick the next Reporter issue, choose the model for it and start it in its own session. Use when the user wants to begin or continue the backlog ("co dalej", "zacznij zadanie", "następne zadanie", "start 12").
---
# Start a task

This session manages; it does not implement.

1. Read the state: `gh issue list --state open --json number,title,labels,body` and `gh pr list --state open`.
2. Choose: the issue the user named, otherwise `priority:high` first, then the lowest number. Skip issues that are
   `in-progress` or whose "Blocked by" issue is still open.
3. Check the `model:*` label against [models.md](models.md). If the issue changed since it was labelled, correct the label
   and tell the user why.
4. Tell the user the issue, role and model. Start it when they asked for it; otherwise ask.
5. Start one session with `mcp__ccd_session__start_session`: `initiation: "user_asked"`, `context: "fresh"`,
   `use_worktree: true`, `source_branch: "main"` (pull `main` first), `model` and `effort` from the table,
   `prompt`: "Use the `work-task` skill for issue #N."
   A started session cannot get a stronger model than this one; if the issue needs that, tell the user instead of starting.
   Without that tool (terminal), give the user: `claude --model <id> "/work-task N"`.
6. `gh issue edit N --add-label in-progress`.

One task at a time, unless the user asks for more and the issues touch different files.

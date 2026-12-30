---
name: start-task
description: Pick the next Reporter issue, choose the model for it and start it in its own session. Use when the user wants to begin or continue the backlog ("co dalej", "zacznij zadanie", "następne zadanie", "start 12").
---
# Start a task

This session manages; it does not implement.

1. **Clean up after merged PRs**, so that nothing looks unpushed: `git fetch --prune`, `git pull --ff-only` on `main`.
   For each local branch whose PR is `MERGED` and whose tip equals the PR's `headRefOid`: remove its worktree if
   `git status --short` there is empty and its session has finished, then `git branch -D` (merges are squashed, so `-d`
   refuses). GitHub deletes the remote branch itself. Remove `in-progress` from closed issues.
   Uncommitted files or unpushed commits: delete nothing, show them to the user.
2. Read the state: `gh issue list --state open --json number,title,labels,body` and `gh pr list --state open`.
3. Choose: the issue the user named, otherwise `priority:high` first, then the lowest number. Skip issues that are
   `in-progress` or whose "Blocked by" issue is still open.
4. Check the `model:*` label against [models.md](models.md). If the issue changed since it was labelled, correct the label
   and tell the user why.
5. Tell the user the issue, role and model. Start it when they asked for it; otherwise ask.
6. Start one session with `mcp__ccd_session__start_session`: `initiation: "user_asked"`, `context: "fresh"`,
   `use_worktree: true`, `source_branch: "main"` (pull `main` first), `model` and `effort` from the table,
   `prompt`: "Use the `work-task` skill for issue #N."
   A started session cannot get a stronger model than this one; if the issue needs that, tell the user instead of starting.
   Without that tool (terminal), give the user: `claude --model <id> "/work-task N"`.
7. `gh issue edit N --add-label in-progress`.

One task at a time, unless the user asks for more and the issues touch different files.

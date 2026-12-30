---
name: start-task
description: Pick the next Reporter issue, choose the model for it and start it in its own session. Use when the user wants to begin or continue the backlog ("co dalej", "zacznij zadanie", "następne zadanie", "start 12").
---
# Start a task

This session manages; it does not implement. It is the coordinator: task sessions send it findings outside their issue,
and only this session turns them into suggestions or issues. A task session never suggests further tasks, starts them in
itself, or creates or proposes sessions.

The user follows the work here. Put the reporting rules of `work-task` in every brief. On each report, check the facts,
tell the user the status and ask what is needed; pass the answer back with `SendMessage`, in the user's words.

Task sessions work in the main checkout. While one works, nobody else (this session included) edits files or switches
branches in that folder.

0. **First check**: the main checkout is on `main`, `git status --short` is empty, and no other task session is running.
   If any of these fails, change nothing, tell the user and stop.
1. **Clean up after merged PRs**, so that nothing looks unpushed: `git fetch --prune`, `git pull --ff-only`.
   For each local branch whose PR is `MERGED` and whose tip equals the PR's `headRefOid`: `git branch -D` (merges are
   squashed, so `-d` refuses). GitHub deletes the remote branch itself. Remove `in-progress` from closed issues.
   Unpushed commits: delete nothing, show them to the user.
2. Read the state: `gh issue list --state open --json number,title,labels,body` and `gh pr list --state open`.
3. Choose: the issue the user named, otherwise `priority:high` first, then the lowest number. Skip issues that are
   `in-progress` or whose "Blocked by" issue is still open.
4. Check the `model:*` label against [models.md](models.md). If the issue changed since it was labelled, correct the label
   and tell the user why.
5. Tell the user the issue, role and model. Start it when they asked for it; otherwise ask.
6. **Close the previous task session first** (skip if there is none): its PR is merged, nothing is uncommitted or
   unpushed, and the session is idle. Then tell the user it has finished and ask whether to archive it; archive only after
   their yes, and go on only after that. Not finished: say what is missing and start nothing.
7. Start one session with `mcp__ccd_session__start_session`: `initiation: "user_asked"`, `context: "fresh"`,
   `use_worktree: false`, `model` and `effort` from the table,
   `prompt`: "Use the `work-task` skill for issue #N."
   A started session cannot get a stronger model than this one; if the issue needs that, tell the user instead of starting.
   Without that tool (terminal), give the user: `claude --model <id> "/work-task N"`.
8. `gh issue edit N --add-label in-progress`.

One task at a time.

---
name: work-task
description: Carry out one Reporter GitHub issue from reading it to an open pull request. Use when a session is started for an issue ("work-task 12", "zrób zadanie 12").
argument-hint: <issue number>
---
# Work on an issue

Work in the main checkout: there is one task at a time, and while its session works, nobody else edits files or switches
branches in that folder.

A session started by the coordinator (the session that runs `start-task`) sends findings outside the issue to the
coordinator only, with `SendMessage`. It does not suggest further tasks, start them in itself, or create or propose sessions.
It also messages the coordinator when it needs the user (quote the questions with their options), when the PR is open and
green, when the user has something to try, when the PR is merged and the checkout is back on `main`, and when it is
blocked. Never tell the user that the coordinator will ask something before that message is sent.

If something planned cannot go into the PR (a blocked action, a failed step), make it the question right away, before the
commit. For a blocked action, show exactly what was blocked and ask the user to approve or reject it. Until the user
answers, repeat it with every further question, and do not move on to testing or merging.

1. `gh issue view N`, then `gh issue view N --comments` (which leaves out the body).
   Read `.claude/agents/<role>.md` for its `agent:*` label and follow it.
   For `agent:releaser` continue with the `release-reporter` skill instead of the steps below.
2. If "Blocked by" is still open, stop and tell the user.
3. Raise the "Ask the user" items and anything unclear **before** coding. Write decisions as an issue comment.
4. Work on a branch `feature/N-short-name` or `fix/N-short-name` from an up-to-date `main`.
5. Implement only what the issue covers. Something else worth doing → report it (to the coordinator, else the user), do
   not do it.
   A backend change that will be released also pins its image in `k8s/backend/deployment.yaml`, in the same PR: agree
   patch / minor / major with the user first. Never a separate PR just for the pin.
6. Run the role's "Done means" checks.
7. Run the `reviewer` agent on the branch, giving it the issue number and not your own opinion. Fix the real problems.
8. If you learned something the next session needs, add it to the matching file in `.claude/rules/`.
9. Ask the user for the commit and push. After the yes: commit, push, open a PR with `Closes #N`, what changed and how it
   was checked.
10. **Leave nothing behind**: `git status --short` and `git log --branches --not --remotes --oneline` must both be empty for
    your work. If something is left, name it and ask for the commit and push; never end the session without mentioning it.

Stop there. The user merges; release and deployment are separate issues. Once the PR is merged, leave the checkout on an
up-to-date `main`: `git switch main`, then `git pull --ff-only`.

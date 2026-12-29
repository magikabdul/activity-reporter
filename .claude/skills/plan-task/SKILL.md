---
name: plan-task
description: Turn an idea, bug or request for the Reporter app into GitHub issues ready to be done in separate sessions. Use when the user describes work to plan ("zaplanuj", "rozpisz", "dodaj zadanie").
---
# Plan a task

1. Follow `.claude/agents/planner.md`. Look for an existing issue first: `gh issue list --state all --search "<words>"`.
2. Ask the user about every open decision (`AskUserQuestion`). Do not create an issue that depends on an unanswered one,
   unless the answer can only come from the work itself; then list it under "Ask the user".
3. Show the proposed list: title, role, model, order. Create the issues after the user agrees.
4. Create each with `gh issue create`, body from [issue-template.md](issue-template.md), and the labels:
   - one `agent:*` (`backend`, `frontend`, `ai-integration`, `releaser`)
   - one `model:*`, chosen from `../start-task/models.md`
   - `priority:high` only when a deadline or an outage is behind it

The repo is public: no secrets, client names from real tasks, or internal addresses in issues.

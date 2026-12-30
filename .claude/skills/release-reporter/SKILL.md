---
name: release-reporter
description: Publish a new backend or frontend version of Reporter and deploy it to the home cluster. Use for release and deployment issues ("wydaj wersję", "wdróż reporter").
---
# Release and deploy

Backend and frontend are versioned separately. When both change, finish the backend first.

1. **Check**: `main` is up to date, CI on it is green, nothing unmerged belongs to this version. List the changes since
   the last tag (`vX.Y.Z` or `frontend-vX.Y.Z`).
2. **Version**: the change PR has normally pinned it in `k8s/backend/deployment.yaml`; use the release type that
   produces that number. Not pinned → propose patch / minor / major with a reason. Either way wait for a yes.
   Backend `patch` publishes the current SNAPSHOT number; `minor` and `major` raise it.
3. **Release**: `gh workflow run release.yaml -f release_type=<type>` or `frontend-release.yaml`. Wait for the result with
   `gh run watch`. On failure read `.claude/rules/ci-release.md` and stop.
4. **Check the pin**: the backend image on `main` must be the released version. If it is not, ask the user how to fix
   it. The frontend workflow pins its own.
5. **Deploy** after the pin is on `main`: `kubectl --context home diff -f k8s/<part>/`, show it, wait for a yes, then
   `kubectl --context home apply -f k8s/<part>/`. Never `-R` on `k8s/`.
6. **Verify**: `kubectl --context home -n krisoo rollout status deploy/<name>`, the running image, HTTP 200 from the app,
   no new errors in the log. The log does not name the AI model: after the user's first real registration read
   `gen_ai_response_model` in the pod's metrics (command in `.claude/rules/monitoring.md`).
   Do not save test tasks: the database is production.
7. Report the versions, comment on the issue, close it and remove `in-progress`. Finish with the "Leave nothing
   behind" step of `work-task`.

Rollback: re-apply the previous image tag, with the user's yes.

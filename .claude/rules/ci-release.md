---
paths:
  - ".github/workflows/**"
---
# CI and release workflows

- `ci.yaml` (backend, every push), `frontend-ci.yaml` (on `frontend/**`), `sonar.yaml` (PRs and `main`).
- `sonar.yaml` fails on a broken analysis and on a failed quality gate (`sonar.qualitygate.wait` in `build.gradle`,
  decided in #33): no `continue-on-error`. HTTP 403 on `analysis/jres` points at `SONAR_TOKEN`; the user replaces it.
  Fork PRs get no secrets, so their analysis fails.
- `release.yaml` (manual): sed-bumps `version` in `build.gradle`, tags `vX.Y.Z`, pushes `magikabdul/reporter:X.Y.Z` + `latest`.
- `frontend-release.yaml` (manual): bumps `package.json`, pins the tag in `k8s/frontend/deployment.yaml`, pushes
  `magikabdul/reporter-frontend`, tags `frontend-vX.Y.Z`.
- Nothing in CI deploys to Kubernetes.
- Both releases `git push origin main` as `github-actions[bot]`, so they are **incompatible with a PR-only ruleset**. The
  ruleset `main` exists but is disabled on purpose (it broke the 1.1.1 release with GH013 on 2026-09-18). The bot cannot
  be a bypass actor in a user-owned repo; a bypass would need a deploy key or an admin PAT.
- A release that fails on the push step is half-published. Backend: image and tag are already out, so finish with a
  version-bump PR and `gh release create vX.Y.Z --generate-notes --verify-tag`. Frontend: it pushes `main` *before*
  tagging, so it leaves an image without version bump, pinned manifest or tag.
- `ci.yaml` caches Gradle through `setup-gradle` only, with `cache-provider: basic`: the v6 default provider is
  proprietary (decided in #31). No `cache: gradle` on `setup-java` there, or Gradle User Home is cached twice.

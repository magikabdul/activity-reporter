# Reporter

Work-log reporter for a contractor with two clients, **Lufthansa** and **Trecom**. The user describes a task in Polish,
OpenAI cleans it up (and categorises it for Lufthansa), the user confirms, the record is stored, monthly reports follow.

- Backend: repo root (Java 21, Spring Boot WebFlux, R2DBC + PostgreSQL, Flyway, Spring AI + OpenAI)
- Frontend: `frontend/` (React + Vite + TypeScript), see `frontend/CLAUDE.md`
- API reference (DTOs, validation, errors, schema): `docs/backend-api.md`

## Hard rules

- **Never guess.** If a requirement, a decision or a fact is unclear and the repo or official docs do not settle it, ask the user.
- **Never read `k8s/secrets/`, a leftover `k8s-secrets.yaml` in the repo root, or `env`** (production credentials): no
  open, grep, cat or `@`-mention. Key *names* are visible in `k8s/backend/deployment.yaml`.
- The database is **production**. `tasks:complete`, `PUT` and `DELETE /tasks/{id}` change real rows: never call them with
  test data without the user's consent. `tasks:register` is in-memory only but costs OpenAI tokens.
- `GET /lufthansa/report` calls OpenAI once per category on **every** request: do not poll it.
- The GitHub repo is **public**: no secrets, client data or internal details in issues, PRs or commits.

## How we work

Tasks are GitHub Issues. One issue = one session = one branch = one PR; the user merges.

| Step | Skill |
|---|---|
| Turn an idea into issues | `plan-task` |
| Pick the next issue, choose the model, start its session | `start-task` |
| Carry out an issue, up to the PR | `work-task` |
| Publish and deploy a version | `release-reporter` |

Roles live in `.claude/agents/`; details for each area in `.claude/rules/` load by themselves when matching files are touched.

**Keep instruction files small**: one topic per file, about 60 lines at most. Put new knowledge in the matching rule (or a
new one with `paths`), not here. State each fact once. Rules and knowledge worth keeping belong in the repository: Claude's
local memory stays on one machine.

When code changes, bring the dependencies up to date too (backend with Spring Boot and the Gradle wrapper, frontend
including majors), and name what was held back and why. Spring AI silently ignores misplaced properties: check them after
a bump.

## Commands

```bash
./gradlew clean build     # backend build + tests (JDK 21)
cd frontend && npm run lint && npm run typecheck && npm test && npm run build
```

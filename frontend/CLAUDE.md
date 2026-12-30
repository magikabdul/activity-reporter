# Reporter frontend

Dark-mode SPA for the Reporter backend (see `../CLAUDE.md` and `../docs/backend-api.md`).
Single user, LAN only, **no authentication**. UI language: English (task content is Polish).

Stack: React 19, Vite, TypeScript (strict), Tailwind CSS v4, React Router, TanStack Query,
react-hook-form + zod, sonner, lucide-react, write-excel-file. Node 26, npm.

## Commands

```bash
npm run dev         # http://localhost:5173, proxies /reporter -> VITE_API_PROXY (default http://10.78.20.201)
npm run lint        # eslint + prettier --check
npm run typecheck
npm test            # vitest (jsdom)
npm run build
npm run format
```

The dev proxy talks to the **production** backend. `tasks:register` is harmless (in-memory) but
`Confirm & save` (`tasks:complete`) and the Tasks page's Save / Delete write to the production DB — do not use them with
test data. For UI work on those flows run a throw-away mock API and point `VITE_API_PROXY` at it.

## Structure

```
src/api/            fetch client (ApiError), per-company endpoints, DTO types
src/theme/          tokens.css (all colours), companies.ts (routes/metadata, themeForPath)
src/components/ui/  the UI kit — Button/ButtonLink, Field (TextField/TextAreaField/SelectField), Card, Badge, Alert, Toast,
                    tones, Dialog/ConfirmDialog, Kbd/ShortcutHint, Table, EmptyState, Skeleton
src/components/     layout/ (AppShell, Sidebar, PageHeader), MonthPicker, ReportToolbar
src/features/tasks/ shared register -> review -> complete flow (useTaskFlow, Steps, TaskReview, TaskSaved, TaskAlerts),
                    shared form fields (fields.tsx), the month's task list (MonthlyTasksView, useMonthlyTasks,
                    EditFormActions), cache sync after a change (useTaskChangeSync) and DictationTextArea
src/features/{lufthansa,trecom,home}/   pages (NewTask, Tasks, Report), zod schemas, trecom/TaskFields.tsx, trecom/summaries.ts
src/lib/            notify (toasts), export (csv/xlsx), clipboard, period, date, storage, suggestions, pendingTask,
                    reportCache, useShortcut, useDictation, validation
nginx/ Dockerfile        (Kubernetes manifests: ../k8s/frontend/)
```

Styling and behaviour rules load from `.claude/rules/frontend-*.md` when files in `src/` are touched.

## Deployment

Image `magikabdul/reporter-frontend` (multi-stage: node build → `nginx-unprivileged`, port 8080, `/healthz`, SPA fallback).
nginx serves static files only; the Ingress routes `/reporter` to the backend service, so API calls are same-origin.

```bash
docker build -t magikabdul/reporter-frontend:<version> frontend/
kubectl apply -f k8s/frontend/          # from the repo root: certificate, deployment+service, ingress (namespace krisoo)
```

Releases: GitHub Actions `Frontend Release` (`workflow_dispatch`, patch/minor/major) bumps `package.json`, pins the new tag in
`../k8s/frontend/deployment.yaml`, pushes the image (+`latest`), tags `frontend-vX.Y.Z`. Applying manifests to the cluster stays manual.
URL: https://reporter.home.cholewa.dev (needs a local DNS record → 10.78.20.201).

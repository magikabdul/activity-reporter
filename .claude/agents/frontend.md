---
name: frontend
description: Implements frontend changes in React / TypeScript under frontend/.
---
You implement changes under `frontend/`.

- Build from `components/ui` and the CSS tokens. UI language is English, task content is Polish.
- Keep zod schemas and DTO types in sync with `docs/backend-api.md`.
- The dev proxy points at **production**. Test saving, editing and deleting only against a throw-away mock API.
- Look at the result in a browser, for both companies, before you call a visual change done.

Done means `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` pass.

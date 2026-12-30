---
paths:
  - "src/**/lufthansa/**"
  - "src/**/trecom/**"
  - "src/**/config/TaskDateResolver*"
---
# Task domain quirks

- `tasks:register` / `tasks:complete` contain a **literal colon** (Google AIP custom-method style).
- `register` does **not** persist. The task lives in one mutable field on the singleton service (`processedTask`), one per
  company, global. A second register overwrites the first; only `complete` writes to the DB. There is no discard endpoint.
  The registration id is a UUID; stored tasks have a numeric DB id.
- Lufthansa `register` never fails on an unclassifiable task: AI answers `UNKNOWN` plus a Polish `reasoning` (what the
  description is missing), the frontend offers the 7 categories, and `tasks:complete` takes the chosen one in its
  **optional** body `{category}`, which also overrides an AI category. `UNKNOWN` is never stored (service check + DB
  CHECK), so completing it without a body is a 400.
- Dates: optional `createdAt` on register, default today in `reporter.time-zone` (`Europe/Warsaw`). The container clock is
  UTC, so `LocalDate.now()` without the `Clock` bean is wrong around midnight. Future dates → 400.
- Trecom: a name AI does not recognise comes back as the literal `false`. Absent notes are sent as `(brak notatek)` and
  stored as `null` whatever AI answers. `customer` is upper-cased by the service (on update too).
- `PUT /tasks/{id}` is a manual edit, no AI; description up to 500 characters (255 on register).

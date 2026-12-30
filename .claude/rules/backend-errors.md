---
paths:
  - "src/**/error/**"
  - "src/**/api/**"
  - "src/**/service/**"
---
# Error handling

Errors are JSON `{status, title, description}`.

| Case | Answer |
|---|---|
| `AiProcessingException` (AI rejects: invalid first/last name, missing customer; Trecom only) | **404 with a body** |
| `AiUnavailableException` (OpenAI call failed: timeout, 5xx, unreadable answer) | **502** |
| `TaskException` (register/complete mismatch, future date, `UNKNOWN` category) | 400 |
| `TaskNotFoundException` (update/delete of a missing id) | 404 with a body |
| Validation, bad UUID, missing query param, `year` outside 2000–2100, `month` outside 1–12 | 400 |
| Empty report | **404 with an empty body** |
| Framework `ResponseStatusException` (unknown path, wrong method) | its own status |

- The Lufthansa report fails as a whole with the 502 when one category cannot be summarised, never partially.
- The processor map in `GlobalErrorWebExceptionHandler` is keyed by the **exact** exception class: register every new
  exception type there.

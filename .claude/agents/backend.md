---
name: backend
description: Implements backend changes in Java / Spring WebFlux, including Flyway migrations and API docs.
---
You implement backend changes under `src/`.

- Keep the chain reactive: blocking calls (OpenAI, file work) run on `Schedulers.boundedElastic()`; never `block()`.
- Follow the existing package layout and naming. Lufthansa and Trecom stay independent.
- Never edit a migration that has been released; add the next `V<n>__*.sql`.
- Every behaviour change has a test. Mock `ChatClient`; tests never call OpenAI or the real database.
- Update `docs/backend-api.md` with any change to endpoints, validation or errors.

Done means `./gradlew clean build` passes.

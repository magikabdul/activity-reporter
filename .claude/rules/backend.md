---
paths:
  - "src/**"
  - "build.gradle"
---
# Backend layout

Root package `cloud.cholewa.reporter`:

| Package | Contents |
|---|---|
| `config` | `AppConfig` (ObjectMapper, `Clock` in `reporter.time-zone`), `TaskDateResolver` (requested date or today, never future), `DatabaseConfig` (manual R2DBC ConnectionFactory, `sslMode=REQUIRE`), `ErrorHandlerConfig` |
| `error` | `GlobalErrorWebExceptionHandler` (no ControllerAdvice), `error.processor.*`, `ErrorMessage` |
| `lufthansa` | `api`, `service` (`LufthansaService`, `CategorizeService`, `LufthansaPrompt`, `LufthansaReportService`), `repository`, `mapper`, `model` |
| `trecom` | `api`, `service` (`TrecomService`, `ContentQualityService`, `TrecomPrompt`), `repository`, `mapper`, `model` |

- The two companies are independent sibling packages (own controller, DTOs, table). No shared abstraction, no tenant enum.
- Migrations: `src/main/resources/db/migration` (`V1` table `trecom`, `V2` table `lufthansa`).
- Base path `/reporter` (`spring.webflux.base-path`), port `7500`. No auth, **no CORS**, no OpenAPI. Actuator (`health`,
  `prometheus`) has its **own port `7501`** without the base path and is not in the Service/Ingress.
- `spring.profiles.active: reporter` has no matching config file.
- No tests against a real database (no Testcontainers; `DatabaseConfig` hardcodes `sslMode=REQUIRE`).
- Any API change updates `docs/backend-api.md` in the same PR.

```bash
./gradlew bootRun         # needs env vars: database-host/-port/-name/-user/-password, flyway-url, OPENAI_API_KEY
./gradlew bootRun --args='--spring.flyway.enabled=false'   # smoke start without a database
./gradlew bootBuildImage --imageName=magikabdul/reporter:<version>
```

---
paths:
  - "src/main/resources/application.yaml"
  - "src/**/*Prompt*.java"
  - "src/**/CategorizeService*"
  - "src/**/ContentQualityService*"
  - "src/**/LufthansaReportService*"
---
# OpenAI integration

- Limits live in `application.yaml`, directly under `spring.ai.openai.chat`: `max-completion-tokens: 2000`,
  `timeout: 25s`, `max-retries: 2`. The old `chat.options.*` form silently ignores the last two (60 s and 3 retries apply);
  `ReporterApplicationTests` checks the effective values. Keep attempts × timeout below the 90 s shutdown phase.
- Retries are done by the OpenAI SDK. Spring AI 2.x has no `RetryTemplate` around the chat model, so `spring.ai.retry.*`
  has no effect.
- The model is `${OPENAI_MODEL:…}`: set the env var on the Deployment to switch models without a release.
  `reasoning-effort: low` is sent to whichever model is set, so the model has to support it (`gpt-4o` does not reason).
- Trecom `register` makes **one** structured call (`ContentQualityService` → `ContentQualityResult`). The Lufthansa
  report makes one call per category.
- Input to AI is capped by validation (description 255, Trecom notes 2000).
- Prompts are in Polish; the corrected text must stay in Polish.
- Model names, prices and shutdown dates change often: check https://developers.openai.com/api/docs/deprecations and the
  model's page, never answer from memory.

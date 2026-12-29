# Which model for which task

Pick the cheapest one that will do the job well. When torn between two, take the stronger.

| Label | Model ID | Effort | Use for |
|---|---|---|---|
| `model:haiku` | `claude-haiku-5-5` | medium | Mechanical edits with a known result: wording in docs, version pins |
| `model:sonnet` | `claude-sonnet-5-6` | medium | Implementation where the issue settles the design; releases and deployments |
| `model:opus` | `claude-opus-5-6` | high | Open design, several layers at once, reactive or concurrency problems, judging AI output, hard bugs |

Stronger models (Fable) only when the user asks. IDs last checked 2026-12-29; update them here and nowhere else.

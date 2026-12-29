---
paths:
  - "k8s/**/deployment.yaml"
  - "src/main/resources/application.yaml"
---
# Zero-downtime rollouts (one replica)

- `preStop: sleep 10s` keeps the old pod serving while ingress-nginx drops it from its upstreams. Without it the graceful
  shutdown closes the listener within milliseconds of SIGTERM and clients see a few seconds of 502.
- Then in-flight requests get up to 90 s (`spring.lifecycle.timeout-per-shutdown-phase`).
  `terminationGracePeriodSeconds: 120` must stay above the sum.
- The image has no shell: hooks must be native actions (`sleep`, `httpGet`), never `exec`.
- The frontend pod has the same `preStop` sleep; its image stops with SIGQUIT, so nginx drains by itself afterwards.
- Any new workload behind this ingress needs the sleep too: a readiness probe does not cover termination.

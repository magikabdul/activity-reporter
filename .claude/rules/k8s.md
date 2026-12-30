---
paths:
  - "k8s/**"
---
# Kubernetes (local cluster, kubectl context `home`)

- 3 nodes, ingress-nginx (`ingressClassName: nginx`, LoadBalancer IP `10.78.20.201`), cert-manager with `ClusterIssuer
  letsencrypt-dns` (DNS-01). One `Certificate` resource per namespace.
- Namespace `krisoo`: Deployment `reporter` (image `magikabdul/reporter:<version>`, probes on port 7501,
  `TZ=Europe/Warsaw`), Service `reporter-service:7500`, Ingress `reporter-ingress` (host-less, no TLS, path `/reporter`).
- Frontend host `https://reporter.home.cholewa.dev`: `/` → `reporter-frontend`, `/reporter` → `reporter-service:7500`
  (same origin, so no CORS). Own certificate `reporter-home-cholewa-dev-tls` (single host, not the wildcard: avoids
  Let's Encrypt duplicate-certificate limits).
- Local DNS has explicit records per host: a new host needs a record → `10.78.20.201`.
- Layout: `namespace.yaml`, `backend/`, `frontend/`, and the gitignored `secrets/`. Apply per directory
  (`kubectl apply -f k8s/backend/`), **never `-R` on `k8s/`**: a stale local Secret would overwrite the live one.
- Before `kubectl apply` read the whole `kubectl diff`: live objects have carried hand-made fixes missing from the repo
  (that is how `reporter-ingress` once lost its `ingressClassName`).
- The user expects Claude to run the cluster commands itself, not to hand them over. If one is denied, say once what was
  denied and why, and ask; never work around a denial.

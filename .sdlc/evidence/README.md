# .sdlc/evidence

Store local verification evidence per task under `.sdlc/evidence/<task-id>/`:
- Playwright screenshots (portrait, landscape, desktop)
- Slot RTP simulation logs (`scripts/simulate_slots.mjs`)
- Bundle SHA-256 parity manifests
- Flutter analyze/test outputs

Keep evidence local; do not publish raw logs or screenshots containing secrets.

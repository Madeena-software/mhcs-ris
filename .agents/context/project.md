---
title: OpenDICOM Sirius RIS Repository Context
document_id: AGENT-CONTEXT-OPENDICOM-SIRIUS-RIS-001
version: 1.0
status: approved-template
language: en-US
scope:
  - repository-level AI orientation
  - opendicom-sirius-ris architecture and operations
authority_note: This context is supporting repository knowledge. Approved repository authority and observed implementation evidence remain controlling.
---

# Repository Context

## Repository identity

**Name:** `opendicom-sirius-ris`
**Repository type:** Radiology Information System (RIS) application and operations
**Primary responsibility:** Radiology information system backend, frontend, database, and operational automation workflows.

## Architecture

- `backend/`: Sirius backend service (Node.js/Express)
- `frontend/`: Sirius frontend UI
- `database/`: Database configuration, dumps, backup cron jobs
- `docker-compose.yml`: Multi-container runtime (database, backend, frontend) on `opendicom_net` network
- `.github/workflows/`: CI/CD and server administration workflows running via self-hosted runner

## Deployment model (No direct SSH)

- Runner already active on production server under `madeena-devops` org runner group.
- Runner labels: `[self-hosted, linux, production]`.
- All deployments, server debugging, and container operations execute locally via GitHub Actions workflows.
- No inbound SSH required.
- Secrets (`SUDO_PASSWORD`, `DOCKER_COMPOSE_ENV`) managed in GitHub Repo / Org secrets.

## Active tasks

- `.agents/tasks/ponytail-audit-cleanup.md` at
  `ec3714cf9d1d0f3a26f0dbb0bc070381ff48664b` — operational bloat and audit
  hazard cleanup (local commits only; no push or dispatch).
- `.agents/tasks/deploy-indonesian-source.md` at
  `cf03dbbe7802e27746320e50f48b6b152c9c39ab` — Indonesian source deployment and
  build diagnostics on the production runner.
- Superseded historical tasks: `.agents/tasks/update-existing-deployment-with-rollback.md`
  and `.agents/tasks/deploy-sirius-ris-via-runner.md`.

Canonical production deployment builds repository frontend/backend images with
Indonesian settings and preserves the existing project's host mounts via
`.github/workflows/deploy-docker-compose.yml` (see
`documentation/10_runner_updates_and_rollback.md`). The database keeps its
configured image, and `.github/workflows/database-backup.yml` runs its built-in
`/opt/scripts/backup.sh`. Recovery files live outside the Actions checkout. The
separate local-only ARM64 Coolify test deployment (`docker-compose.coolify.yml`,
`documentation/09_coolify_deployment.md`) is outside the production runner
workflow's scope.

## Intended authority map

- Repository AI delivery contract: `.agents/AGENTS.md`
- Delivery protocol: `.agents/software-workflow.md`
- Planning and review procedure: `.agents/prompts/plan-create-task.md`
- Validated tasks: `.agents/tasks/`
- Operational workflows: `.github/workflows/`

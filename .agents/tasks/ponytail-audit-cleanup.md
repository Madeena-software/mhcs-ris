---
title: Clean up operational bloat and audit hazards
document_id: AGENT-TASK-RIS-004
version: 1.0
status: validated-published
language: en-US
last_updated: 2026-12-02
---

# Executable Task

Owner/designated authority: requesting repository owner.
Task path: `.agents/tasks/ponytail-audit-cleanup.md`.
Implementation baseline: `40ef9ec593492b2283523241e0eb404729b0c1f8`.
Governing revision: the immutable local publication commit containing this
content, resolved by Git before implementation.

## Delivery state and authority

Following the Ponytail audit, the repository owner explicitly authorized:

1. Deleting the four generic org/host-admin workflows (`server-debug.yml`,
   `provision-self-hosted-runner.yml`, `server-firewall-ufw-manage.yml`,
   `server-setup-domain-nginx.yml`) from this application repository.
2. Keeping `docker-compose.coolify.yml` and `documentation/09_coolify_deployment.md`,
   clearly marking Coolify as local-only and the runner workflow as production
   canonical.
3. Fixing the remaining audit findings under `.agents/` governance with local
   task-publication and implementation commits only (no push, no live dispatch).

Prior task `.agents/tasks/deploy-indonesian-source.md` remains separate for its
live rollout verification; this task addresses repository hygiene, safety
hazards, and reuse defects without altering application or database behavior.

## Scope and constraints

- Delete `.github/workflows/server-debug.yml`,
  `.github/workflows/provision-self-hosted-runner.yml`,
  `.github/workflows/server-firewall-ufw-manage.yml`, and
  `.github/workflows/server-setup-domain-nginx.yml`.
- Replace `.github/workflows/database-backup.yml`'s broken unauthenticated
  `mongodump`/host-`tar` logic with the container's existing
  `/opt/scripts/backup.sh` (`database/docker/backup.sh`), supporting optional
  `SUDO_PASSWORD`, input validation, and no repository checkout.
- Simplify `.github/workflows/deploy-docker-compose.yml` and
  `scripts/deploy_compose.py`:
  - Remove the duplicate `up -d --build` choice (keep `up -d`, `rollback`,
    `restart`, `down`, `ps`, `pull`).
  - Fix the stale `build:` error message in `scripts/deploy_compose.py`.
  - Stop leaking unreferenced secret-bearing candidate directories on `up -d` /
    `pull` by using a cleaned-up temporary candidate compose file.
  - Prune superseded snapshot directories and unreferenced
    `mhcs-ris-recovery:*` / `mhcs-ris-source:*` image tags after successful
    state updates while always retaining `current`, `previous`, and `pending`.
  - Add focused unit tests in `tests/test_deploy_compose.py` covering candidate
    cleanup and safe pruning.
- Delete stale `documentation/SERVER-SETUP-NO-SSH.md`.
- Clarify canonical production vs local-only Coolify roles in
  `documentation/09_coolify_deployment.md` and
  `documentation/10_runner_updates_and_rollback.md`.
- Tighten `documentation/STATE.md` to current truth on `main` and record the
  audit cleanup in `documentation/WORKLOG.md`.
- Fix `.agents/manifest.json` (remove nonexistent `.agents/runtime-adapters/*`
  entries), mark superseded historical tasks (`deploy-sirius-ris-via-runner.md`
  and `update-existing-deployment-with-rollback.md`) as `superseded`, and
  update `.agents/context/project.md`.
- Preserve all existing deployment safety boundaries (mount/volume checks,
  non-cleaning checkout, `.gitkeep`-aware upload guard, lock, secret redaction,
  automatic/manual rollback) and leave `frontend/`, `backend/`, `database/`,
  and `docker-compose*.yml` application behavior untouched.

## Acceptance and verification

- All four host-admin workflows and `documentation/SERVER-SETUP-NO-SSH.md` are
  removed.
- Remaining workflows parse cleanly as valid YAML and obey `[self-hosted, linux, production]`
  without cleaning the production checkout root.
- `python3 -B -m unittest discover -s tests -p 'test_deploy_compose.py' -v`
  passes all existing and new tests.
- `python3 -m py_compile scripts/deploy_compose.py tests/test_deploy_compose.py`,
  both `i18n-validate.js` checks, and `git diff --check` pass.

## Side effects

Authorized: bounded repository edits and local Git commits (task publication
commit and implementation commit). Not authorized: `git push`, pull requests,
workflow dispatch, or live server/Docker mutations.

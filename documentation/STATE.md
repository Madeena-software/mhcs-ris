# Project state

Updated: 2026-12-16 UTC

## Service and equipment ownership

- Both master forms require a hospital. A hospital with branches also requires
  a branch, while a hospital without branches owns the records directly.
  Existing records derive their hospital from the branch.
- Slot forms, the calendar, procedure setup, and appointment booking support
  hospital-owned services directly. Local Chromium fixtures verified the
  hospital-owned booking flow into a draft and final appointment. Live
  deployment and downstream reporting workflows remain unverified.

## Person names

- The first name is the only required name field for patients, staff users,
  and anesthesiologists. Surname can be left blank or cleared. The forms
  preserve historical second surnames. Local implementation awaits review
  under [the governing task](../.agents/tasks/optional-person-surname.md) at
  `e294307cc04b25797fd5edbe2189d83cdd5bb2c6`.

## Appointment requests

- The request form requires a performing organization and accepts an optional
  branch from that organization. Users can clear a branch when editing an
  existing request. Local implementation is ready for review under
  [the governing task](../.agents/tasks/optional-appointment-request-branch.md)
  at `4af88f2be26cf6253ee39afb595d695514dbc432`.

## Appointment addresses

- Booking starts with an empty address. Operators can save a partial address
  and clear saved values from appointment and performing details. The
  implementation awaits review under [the governing task](../.agents/tasks/optional-appointment-address.md)
  at `46a9a99e33fbdaeba90fec5e489ea8215208a385`.

## DICOM viewer availability check

- Local implementation awaits review under `.agents/tasks/wezen-viewer-timeout.md`
  at `f9d3d54c202f0f0ee1aa939e33a1b7d90e8896e1`. The Wezen check has a
  10-second deadline and returns HTTP 504 on timeout or HTTP 502 on upstream
  failure. Loopback verification used synthetic study, parser and JWT fixtures.
  Live integration timing is pending.

## Canonical production deployment (self-hosted runner)

- Workflow: `.github/workflows/deploy-docker-compose.yml` (`[self-hosted, linux, production]`).
- Database backup: `.github/workflows/database-backup.yml` (runs `/opt/scripts/backup.sh` inside `opendicom_sirius_database`).
- Operations guide: [Production runner updates and rollback](10_runner_updates_and_rollback.md).
- Latest live baseline: upload-guard remediation `44dfaf2b` passed production run `41205935652`.
- Indonesian source rollout (`.agents/tasks/deploy-indonesian-source.md`): source build diagnostics (`1474b9b5`) were dispatched in run `41223157473`; final frontend build cause and completed Indonesian production rollout remain unverified.
- Operational cleanup (`.agents/tasks/ponytail-audit-cleanup.md` at `ec3714cf`): removed the four generic host-admin workflows and stale `SERVER-SETUP-NO-SSH.md`, fixed `database-backup.yml`, removed duplicate `up -d --build` action, stopped candidate secret-file leaks, added automatic pruning of superseded snapshots/tags, and reconciled `.agents/` metadata. All 35 `test_deploy_compose.py` unit tests pass locally; changes are committed locally only (not pushed/dispatched).

## Indonesian localization

- The working tree implements the Indonesian scheduling and form localization task at `4b5e71a7568322c07f671e078e65dc1645284e85`. It covers FullCalendar and Material date pickers, Indonesian defaults, KTP labels, chart legends, and patient notifications.
- See [Indonesian language setup](08_indonesian_language.md) for address and display timezone overrides. The implementation still requires review. Production has not been verified for these changes.

## Local-only Coolify test deployment

- Separate local ARM64 test stack (`docker-compose.coolify.yml`, [Local Coolify deployment](09_coolify_deployment.md)) verified at `d8611f01` on `http://localhost:4000` (loopback only). Not part of the production runner workflow.

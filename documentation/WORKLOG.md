# Worklog

## 2026-12-16 UTC — Optional appointment address

- Model — Not available.
- Governing task `46a9a99e33fbdaeba90fec5e489ea8215208a385` in
  `.agents/tasks/optional-appointment-address.md`.
- Booking saves blank or partial addresses, and appointment and performing
  details can clear previously saved address values.
- The Angular development build, focused backend fixture checks, Node
  regressions, and Git whitespace checks passed. Chromium with a fixture API
  verified blank and partial booking, partial and full address removal in
  appointment edits, and saving performing details for a branch-backed
  appointment without an address. Live MongoDB remains unverified.
  Performing still has a pre-existing dependency on branch data.

## 2026-12-16 UTC — Optional surname for all people

- Model — Not available.
- Governing task `e294307cc04b25797fd5edbe2189d83cdd5bb2c6` in
  `.agents/tasks/optional-person-surname.md`.
- The user and anesthesiologist forms accept a first name alone. Staff
  selectors, reports, statistics, and the worklist handle a missing surname.
- The Angular development build, six focused Node checks, locale parity for
  all nine frontend translations, and Git whitespace checks passed.
  Chromium with a fixture API created a user with one name and sent a surname
  removal without touching a historical second surname. Focused local
  checks covered anesthesia validation and generated worklist messages for
  physicians with one name and with historical surnames. Live MongoDB and
  PACS delivery remain unverified.

## 2026-12-16 UTC — Optional patient surname

- Model — Not available.
- Governing task `d28a268c4c660e0857162ca4bb895c7d6dda924a` in
  `.agents/tasks/optional-patient-surname.md`.
- Registration and appointment-request forms accept patients with one name.
  They keep one optional surname field and preserve stored second surnames.
  Patient search, PDF, email, and DICOM formatting handle an absent surname.
- The Angular development build, five focused Node checks, locale parity for
  all nine frontend translations, and Git whitespace checks passed.
  Chromium with a local fixture API saved a first-name-only registration
  and request, then cleared an existing request surname while retaining
  its second surname. Live MongoDB and DICOM delivery remain unverified.
- The Wezen fixture returned HTTP 504 in success scenarios. A baseline
  run at `9acc0b3c` reproduced a timeout in a success scenario.

## 2026-12-15 UTC — Indonesian scheduling and form localization

- Governing task revision `4b5e71a7568322c07f671e078e65dc1645284e85` in
  `.agents/tasks/indonesian-localization.md`.
- Indonesian mode selects the bundled FullCalendar locale and the Material
  date picker labels and locale. New Indonesian forms use country Indonesia and
  show KTP (NIK) for Indonesian national IDs. Province and city stay blank until
  selected or configured, and the display offset defaults to WIB.
- Statistics, examination request confirmations, authenticated report emails,
  and reported signature errors now use localized text.
- Verified dictionary parity in every bundled frontend and backend locale,
  generated settings with Indonesian, Spanish and Indonesian site overrides,
  Angular formatting for WIB/WITA/WIT, chart legends, KTP and foreign document
  labels, and patient notifications and signature errors with synthetic data.
- The development build and local Chromium checks passed for the main calendar,
  new appointment slots, rescheduling, date picker labels and month navigation,
  and slot times. Chromium also exercised sign-in document selection, patient
  registration, appointment requests, Indonesian province and city selection,
  and the English FullCalendar configuration.
- The production build passed with hash `c296e5fdd1f36aff`. The existing report
  form stylesheet still exceeds its warning budget by 413 bytes. Local
  implementation awaits review and production verification.

## 2026-12-15 UTC — DICOM viewer availability check

- Model — Not available.
- Implemented under `.agents/tasks/wezen-viewer-timeout.md` at
  `f9d3d54c202f0f0ee1aa939e33a1b7d90e8896e1`.
- Bound the Wezen HTTP request and response body to 10 seconds so the
  interactive viewer can surface a timeout. Upstream errors now finish with
  HTTP 502. Empty study lookups and valid empty manifests keep their
  no-image responses.
- `node --test tests/wezen-study-token.test.js` passed all five scenarios
  against a loopback Wezen server with synthetic study, parser and JWT
  fixtures. The timeout test shortens the timer and asserts the configured
  10-second value. The 35 deployment helper tests passed. Live verification
  remains pending.

## 2026-12-02 UTC — Ponytail audit operational cleanup

- Governing task: `.agents/tasks/ponytail-audit-cleanup.md` at
  `ec3714cf9d1d0f3a26f0dbb0bc070381ff48664b`; baseline `40ef9ec593492b2283523241e0eb404729b0c1f8`.
- Authority: Repository owner authorized deleting the four generic host-admin
  workflows, keeping Coolify marked local-only, and committing the validated
  task and implementation locally (no push or dispatch).
- Changes: Deleted `server-debug.yml`, `provision-self-hosted-runner.yml`,
  `server-firewall-ufw-manage.yml`, `server-setup-domain-nginx.yml`, and stale
  `documentation/SERVER-SETUP-NO-SSH.md`. Rewrote `database-backup.yml` to run
  the container's built-in `/opt/scripts/backup.sh` with optional `SUDO_PASSWORD`
  and no repo checkout. Removed duplicate `up -d --build` choice, fixed stale
  `build:` error message, replaced orphaned candidate snapshot dirs with a
  cleaned-up temp file, and added safe post-update pruning of superseded
  snapshots and `mhcs-ris-recovery:*` / `mhcs-ris-source:*` tags. Clarified
  canonical production vs local-only Coolify docs, tightened `STATE.md`, and
  reconciled `.agents/manifest.json`, task statuses, and `project.md`.
- Verification: 35/35 tests in `tests/test_deploy_compose.py`, `py_compile`,
  YAML workflow parsing, both `i18n-validate.js` checks, and `git diff --check`
  pass locally. No push or live runner dispatch performed.

## 2026-10-31 UTC — Source build diagnostic remediation

- Model: Not available.
- Review: run `41220372005` built backend but failed building frontend, before
  any running-container mutation. CI helper tests passed with five host-Node
  fixtures skipped. The build cause was hidden by generic Docker errors.
- Governing task: `.agents/tasks/deploy-indonesian-source.md` at
  `cf03dbbe7802e27746320e50f48b6b152c9c39ab`; remediation baseline `60dffec1`.
- Change: show only the last 60 lines of failed source-build diagnostics. Builds
  receive no runtime env files or credential build arguments. Other Docker
  diagnostics remain suppressed, covered by a dedicated separation test.
- Verification: all 33 local tests and diff checks pass. The live cause remains
  unknown until the authorized retry; running application remains unchanged.
- Review/delivery: diagnostics implementation `1474b9b5c826e4c55a0adcd0d21e8a9afbe1abb9`
  is accepted for bounded diagnostics under task revision `cf03dbbe`; no completed
  source rollout is accepted. Pushed it to main and dispatched retry `41223157473`.
  Latest observed state: checkout in progress. Canceled run `41223121827`, which
  selected the task-only publication before the diagnostic fix was committed.

## 2026-10-31 UTC — Indonesian source deployment workflow

- Model: Not available.
- Authority: User requested language configuration in the workflow and another
  production run after the source-image requirement was explained. Necessary
  task/implementation commits, push and dispatch are authorized for this outcome.
- Prior review: accepted upload guard correction `44dfaf2b` under task revision
  `4adcbe6a25e1abbe3362dc68c8b6b8808fda1371`; all 25 local tests pass, source
  review preserves real uploads, and run `41205935652` succeeded at that revision.
- Governing successor: `.agents/tasks/deploy-indonesian-source.md` at
  `dd26a76cd97e110ad256c10c1307be260ebcd139`, baseline `44dfaf2b`.
- Change: workflow enables source builds and `SIRIUS_LANGUAJE=id`. Helper builds
  selected app images under the existing lock after mount/network/upload guards,
  before container recreation; pins image IDs, skips registry pulls for local
  apps, and retains database pulls. Runtime language/dictionary checks participate
  in automatic rollback. Partial updates and other operations remain bounded.
- Verification: all 32 tests pass, including source build failure, language override,
  language mismatch recovery, selected-service builds, mount refusal before build,
  pull compatibility, existing recovery and real Compose parsing. actionlint
  passes with the existing production runner label configured. Both dictionary
  validators, Python syntax and diff checks pass.
- Review: source diff and observed checks satisfy the local implementation
  criteria. Reviewed immutable implementation `0dfdf9faa57f78204504f7a329c87a05222fcd93`
  is accepted against governing task `dd26a76c`; this is the new accepted
  implementation baseline. User release authorization is separately recorded above.
- Delivery: pushed to `origin/main` and dispatched production run `41220372005`
  at that implementation revision. Runner accepted the job; checkout is in progress.
  Live source-build/deployment completion and rollback drill remain unverified.

## 2026-10-31 UTC — Empty upload placeholder guard correction

- Model: Not available.
- Review: [Failed production workflow](https://github.com/Madeena-software/mhcs-ris/actions/runs/41194024495)
  at `23714867` passed all 20 helper tests, then stopped with the unmounted-upload
  guard before any pull/update. The guard also reports the source-controlled,
  empty `backend/src/uploads/.gitkeep` as an upload; reproduced locally using the
  exact original Node expression. Live upload contents were not inspected.
- Verdict: Remediation required within the existing delivery objective. Revised
  governing task: `.agents/tasks/update-existing-deployment-with-rollback.md` at
  `4adcbe6a25e1abbe3362dc68c8b6b8808fda1371`; implementation baseline `23714867`.
- Change: Share the actual Node upload probe with fixture tests. Ignore only empty
  regular `.gitkeep` placeholders. Nonempty placeholders, ordinary/hidden/nested
  files, and symlinks still block unsafe backend recreation. Clarify the guard
  error and suppress fake update-success output from unit tests in CI logs.
- Verification: All 25 tests pass, including actual Node fixtures, a full mocked
  update with a placeholder, preserved refusal for real uploads, and the existing
  rollback/Compose parser checks. Python syntax and diff checks pass.
- Limits: No production rerun or upload migration. New workflow runs must select
  the corrected `main` commit; retrying the old run executes its original code.

## 2026-10-31 UTC — Existing production Compose updates and rollback

- Model: Not available.
- Request: Update GitHub deployment automation on the other production server to
  reuse its existing deployment and recover from unsuccessful updates. Coolify is
  excluded. The human authorized implementation and local commits.
- Governing task: `.agents/tasks/update-existing-deployment-with-rollback.md` at
  `27132c55822842c71da9da304d4a5353403c709a`, based on
  `24ff711b145228492bffddaab37ca1081640978b` plus the task publication commit.
- Change: Separate non-cleaning checkout; discover existing Compose identity and
  verify host mounts; preserve implicit volumes and protect unmounted uploads;
  retain exact local images, effective environment, and configuration outside the
  checkout. Add health probes, automatic recovery with failed job status, manual
  rollback, pending recovery records, GitHub concurrency, and a host file lock.
  Remove host Docker daemon reconfiguration from application deployment.
- Compatibility: Keep manual dispatch and the existing runner labels/service
  names. `up -d --build` updates published images because this Compose file has no
  builds. `down` now stops without removing the containers/network/storage.
- Verification: `python3 -B -m unittest discover -s tests -p test_deploy_compose.py`
  passes 20 tests, including real Compose config parsing with literal-dollar
  credentials and mount-path round trips. Failure/recovery, missing snapshots,
  interrupted jobs, service-specific updates, stopped-stack resume, and unsafe
  storage changes use isolated fixtures/fake Docker; no live Docker mutation.
  actionlint 1.7.12 passes with the existing `production` runner label supplied
  through a temporary configuration. Python syntax compilation and diff checks
  pass. Real parser checks found and corrected Compose's escaped-dollar output.
- Intelligence: Fast graph indexing completed, but the new helper was excluded
  and new tests were untracked; coverage checks and direct source review were
  used. No claim of complete graph coverage.
- Limits: No push, deployment, production dispatch, or live rollback drill. Image
  and state retention require disk housekeeping; database restoration/migrations
  are separate operations. Operator instructions are in
  `10_runner_updates_and_rollback.md`.

## 2026-10-31 UTC — Indonesian language support

- Model: Not available.
- Request: Clone `Madeena-software/mhcs-ris` into `repos` and add Indonesian support on a new branch.
- Change: Created `feature/indonesian-language` from `origin/develop`; added both `id.json` dictionaries using existing loaders. Included the existing CKEditor Indonesian asset in build/test scripts so `ui: "id"` can translate its toolbar.
- Verification: Existing i18n validator passes for both dictionaries. Additional checks passed for all 2,144 strings: nonempty values, matching placeholders, HTML tags, and boundary whitespace.
- Runtime evidence: Frontend initializer normalizes `id-ID` and loads Indonesian labels. Backend resolves `id`/`ID`, preserves English fallback, and interpolates report signature placeholders. The CKEditor asset registers its Indonesian dictionary. Duplicate-key and documentation-link checks pass.
- Build setup: `npm ci --legacy-peer-deps --no-audit --no-fund` installed 1,055 frontend packages. The initial build could not start without dependencies. After installation, `npm run build` reached bundle generation but made no further progress for several minutes and was interrupted (exit 130); production build remains unverified.
- Type checking: `./node_modules/.bin/tsc --noEmit -p tsconfig.app.json` inside `frontend` passed (exit 0). `git diff --check` passed.
- Documentation: Added configuration/verification instructions, supported-language README entry, backend example comment, and current state.
- Limits: No browser verification. Native clinical terminology review remains pending. No configured Git author identity; no commit or push.

## 2026-10-31 UTC — Contextual translation review

- Model: Not available.
- Request: Ensure translations reflect application context rather than literal word substitution.
- Evidence: Inspected sign-in and identity fields, equipment slot forms, doctor/report workload lists, report overview/conclusion sections, report email construction, mail resend actions, patient-call displays, procedure reporting deadlines, and PET-CT MBq/mCi fields/calculation. Compared clinical wording with SATUSEHAT and BAPETEN sources linked in the setup guide.
- Changes: Corrected 120 frontend and five backend entries. Kept overview `Ringkasan` distinct from clinical conclusion `Kesimpulan`, identity numbers distinct from attachments, urgent scheduling distinct from emergency inpatient care, and radiological activity distinct from absorbed dose. Corrected the report email subject and replaced two hard-coded Spanish unit labels with existing i18n keys.
- Verification: Both existing dictionary validators pass. All 2,144 entries retain key structure/order, string types, placeholders, HTML tags, and boundary whitespace. Focused assertions pass for the context distinctions above.
- Template verification: `./node_modules/.bin/ngc -p tsconfig.app.json --noEmit` inside `frontend` passed (exit 0). Height/weight translation keys exist in all ten locale dictionaries. `git diff --check` passes.
- Documentation: Added a terminology table with implementation evidence and reasons to the Indonesian setup guide; updated current state.
- Limits: Native clinical-user and rendered browser reviews remain pending. Production build previously timed out; no new successful production build is claimed. Changes remain uncommitted because Git author identity is absent.

## 2026-10-31 UTC — Coolify deployment preparation

- Model: Not available.
- Request: Deploy the Indonesian-language branch to the Madeena project in Coolify.
- Preparation: Verified the configured Git identity and GitHub account. Inspected Docker entrypoints and templates: `SIRIUS_LANGUAJE=id` enables Indonesian for the frontend, calendar, editor, and backend. Added Docker/Coolify instructions and the language code to the environment example's supported-language comment.
- Verification: Both dictionary validators and `git diff --check` pass. Angular template compilation passed earlier. A production build retry outside the sandbox is in progress; its outcome is not yet known.
- Deployment status: No Coolify changes made. A saved token exists, but the dashboard URL is not configured; requested it from the user to identify the Madeena project and preserve its existing resources.
- Final local verification: The production build passed outside the sandbox using `NG_BUILD_MAX_WORKERS=2 timeout 240 npm run build -- --progress=false` (exit 0, build hash `c75a252ed5dbb4f7`, about 170 seconds). Existing report form CSS produced a 413-byte warning-budget overrun; no build errors occurred.
- Git delivery: Source commit `4f709855` authored by Ariftia was pushed to `origin/feature/indonesian-language`. Coolify rollout remains pending the dashboard URL; no deployment success is claimed.

## 2026-10-31 UTC — Local Coolify rollout

- Model: Not available.
- Target: Discovered local Coolify 4.5.3 on port 8000. The token exposes only Root Team, with no Madeena project. Created Madeena and selected its production environment on the existing localhost ARM64 server. Other applications remain untouched.
- Configuration: Added `docker-compose.coolify.yml` to build the branch's frontend, backend, and database with persistent volumes, health checks, internal-only database/backend ports, and a loopback-only frontend on port 4000. Required secrets are supplied through Coolify. Added Docker context exclusions, included the seed archive in the database image, and made the static-only OHIF copy stage explicitly amd64 for ARM64 builds.
- Checks: Compose configuration validation passes with placeholder secrets; `git diff --check` passes. Existing production frontend build passed earlier. Full container build and live verification remain pending.
- Operations and rollback: See `09_coolify_deployment.md`. Retain data volumes for rollback/redeploy. PACS/Wezen are external integrations and are not created by this deployment.
- First attempt `qpismqh3ciqhyzrva2xcqyjq` stopped at Compose interpolation before starting containers. The initial source import created empty variable placeholders. Reapplied/verified the generated values with runtime and build-time availability, and explicitly disabled Dockerfile build-argument injection.
- Deployment `07jnpbsod2hylaeneoh5gf8y` finished successfully from `d8611f017141b64fcaa3474cf16154eb977084b5`. All three ARM64 containers report healthy. Only the frontend is published, on `127.0.0.1:4000`; database/backend have no host port bindings. Persistent database/backups/uploads mounts are present.
- Live checks: `/`, `/assets/main-settings.json`, `/assets/i18n/id.json`, and `/sirius-api/` return HTTP 200. App/calendar/editor language is `id`; contextual labels match the reviewed dictionary. An empty sign-in request returns Indonesian validation text. Seed superuser password initialization, successful Indonesian sign-in, and an authenticated `/users/find` database read passed. Login details were saved in `/home/ubuntu/.config/coolify/mhcs-ris-access.json` with mode 0600; no credential values are recorded here.
- Final checks: Generated secrets are absent from all three image metadata/history records. All previously existing applications still report healthy. Cleaned up only verified orphan processes from the earlier canceled local build.
- Limits: No rendered browser checks, native clinical review, PACS/Wezen provisioning, public domain, or scheduled backup job. Automatic Git-push deployments are disabled. Recovery instructions and resource identifiers are in the deployment guide.

## 2026-12-15 UTC — Optional performing branch on appointment requests

- Model: Not available.
- Request: Allow creating and editing an appointment request without a performing branch. Task published at `4af88f2be26cf6253ee39afb595d695514dbc432`.
- Change: The form requires a performing organization, offers its branches plus a no-branch option, and clears the branch when the organization changes. A blank branch is omitted from the imaging payload. The existing update path replaces the imaging object, so the saved branch can be removed through the same form.
- Verification: Angular template compilation and locale structure checks passed. Focused checks using Angular forms passed for required organization, create without a branch, existing branch selection, branch removal, and switching organizations. The existing update middleware and handler produced the expected whole-object update with a database stub. No live database was used.
- Browser verification: The development build passed (`e1e7ef09e0deb10f`). Chromium with a local API fixture verified opening an existing branch, clearing and reopening the request, organization-specific filtering, switching organizations, submitting with a branch, requiring the organization, and creating without a branch.
- Limit: The production build was interrupted before completion. `git diff --check` passed.

## 2026-12-15 UTC — Hospital ownership in service and equipment master data

- Model: Not available.
- Change: Required hospital ownership on both forms, required a matching branch when the hospital has any branches, and supported direct hospital ownership without a branch record. Existing records still resolve their hospital through their branch. Indonesian settings and related labels use “Organisasi/Rumah Sakit”.
- Verification: Angular template compilation, locale validation, JavaScript syntax, form assertions, ownership checks with model stubs, and `git diff --check` passed. Live integration and the dependent organization-only scheduling changes are separate.

## 2026-12-15 UTC — Hospital-owned slots and calendar

- Model: Not available.
- Change: Individual slots, batch slot creation, and the calendar use the service's hospital and optional branch. Slot writes check the selected service and equipment against that domain.
- Verification: Angular template compilation and the development build (`b709a8c05910e7e3`) passed. Chromium with a local API fixture sent both hospital-owned and branch-owned slot payloads and the expected hospital calendar query. Backend assertions with model stubs covered both ownership paths, mismatches, and partial updates. JavaScript syntax and Git whitespace checks passed. No live database or CI was used.

## 2026-12-15 UTC — Hospital-owned appointment booking

- Model: Not available.
- Change: Procedure configuration, draft selection, and final booking now support a hospital-owned service without a branch. Scope validation checks the hospital and branch against referenced services, procedures, and slots. Study identifiers use the hospital configuration when there is no branch. The booking form, attachment metadata, and confirmation PDF accept the absent branch.
- Verification: Angular template compilation and development build (`ed17349af62357d1`) passed. Chromium and an isolated API fixture verified selecting the hospital service, procedure category and procedure, saving a draft, and sending the final booking with branchless imaging and reporting domains. Backend model stubs verified both ownership paths, cross-scope rejection, and Study IUID generation. JavaScript syntax and Git whitespace checks passed. Live data, attachment transfer, PDF output, and downstream clinical/reporting workflows were not exercised.

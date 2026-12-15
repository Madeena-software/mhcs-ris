---
title: Make email and requesting physician fields optional
status: validated-published
---

# Executable task

**Task path** `.agents/tasks/optional-email-and-requesting-physician.md`

**Implementation baseline** `fed8247dfcdde02edb13131422a575ba217aeb01`

**Governing task revision** Immutable local publication commit containing this file. The requesting owner explicitly authorized this task-only local publication commit and subsequent working-tree implementation and local verification (without push) on 2026-12-15.

## Objective and authority

The requesting owner asked to make the email address optional (nullable/omitted, with no automatic synthetic email population) across the forms where it is entered (`appointments/form-request`, `appointments/set-patient`, and `users/form`), and to make the requesting physician fields (`ID dokter pemohon`, `Nama lengkap`, `Kontak`) optional in the appointment request form (`appointments/form-request`).

Governing authority: the owner's direct product decision on 2026-12-15, the existing optional backend schemas (`backend/src/modules/users/schemas.js`, `backend/src/modules/appointment_requests/schemas.js`), and `.agents/AGENTS.md`.

## Observed findings

- **Appointment request form (`appointments/form-request`)**: `patient.email` and `extra.{physician_id, physician_name, physician_contact}` all carry `Validators.required` in `form-request.component.ts`, displaying `*` and blocking submission when blank, even though `backend/src/modules/appointment_requests/schemas.js` already treats `patient.email` and all `extra.physician_*` fields as optional. Empty `extra` updates also cannot `$unset` `extra` cleanly because `AllowedUnsetValues` currently lists only `['annotations']`.
- **Patient registration (`appointments/set-patient`) and user management (`users/form`)**: `user.email` carries `Validators.required` in both reactive forms. Both forms also expose a mail-icon click handler (`setDefaultEmail`) and call `setDefaultEmail(false)` inside `anonymizeUser()`, generating synthetic placeholder addresses. `clearFormFields()` does not reset `user.email`, and `set-patient.component.ts` calls `onSetEmail()` unconditionally when loading an appointment request even if `patient.email` is missing.
- **Backend users schema**: `email` is already optional in Mongoose and `express-validator` and included in `AllowedUnsetValues`, and sign-in uses document identity or machine username rather than email. However, `express-validator`'s `.optional()` without `{ nullable: true, checkFalsy: true }` rejects explicit `null` or empty-string values if sent via API.
- **Downstream automatic mail delivery**:
  - `backend/src/modules/appointment_requests/handlers/save.js` already skips email sending when `patient.email` is empty.
  - `backend/src/modules/reports/handlers/authenticate.js` unconditionally invokes `mailServices.sendEmail` with `patient.email`, which fails when `patient.email` is missing.
  - `frontend/src/app/shared/services/pdf.service.ts` unconditionally posts to `mail/send` when `send_mail` is true, even if the resolved recipient email is empty (such as after creating an appointment for a new patient without an email).

## Scope and constraints

- **Frontend forms**:
  - Remove `Validators.required` from `patient.email` and `extra.{physician_id, physician_name, physician_contact}` in `appointments/form-request`, and from `user.email` in `appointments/set-patient` and `users/form`.
  - Keep email format validation (`Validators.email`) active whenever a non-empty email is provided.
  - Do not auto-populate synthetic/default emails: remove the automatic `setDefaultEmail()` call from `anonymizeUser()` and remove the auto-fill click action/tooltip from the mail suffix icon in `appointments/set-patient` and `users/form`.
  - Reset `user.email` in `clearFormFields()` and guard `onSetEmail()` and `checkAppointmentRequest()` against `null`/`undefined`/blank emails so empty emails do not leak across records or trigger lookup queries.
  - Strip empty optional `patient.email` and `extra.physician_*` values cleanly on insert and update (including clearing previously stored values on update).
  - Keep `mail-delivery` resend dialog email required (initialized safely with `this.data.patient?.email || ''` and `Validators.email`) and keep organization SMTP configuration validation unchanged.
  - Ensure patient detail display handles missing email cleanly without broken layout or errors.
- **Backend schemas and automatic mail guards**:
  - Allow `null` / empty optional values cleanly on `users` (`email`, `email_alt`) and `appointment_requests` (`patient.email`, `extra.physician_id`, `extra.physician_name`, `extra.physician_contact`) and allow unsetting `extra` on `appointment_requests` updates.
  - Guard `backend/src/modules/reports/handlers/authenticate.js` and `frontend/src/app/shared/services/pdf.service.ts` so automatic email delivery is skipped cleanly when no recipient email is present (preserving delivery when a recipient email is present, including `email_alt` CC when primary email is set).
- **Out of scope**: authentication flow changes, database migrations of existing stored synthetic emails, deployment, release, or pushing commits.

## Acceptance and verification

1. Submitting `appointments/form-request` with blank `patient.email` and blank `extra.{physician_id, physician_name, physician_contact}` succeeds on insert and update; providing a malformed email is still rejected; clearing previously saved email or physician fields on update succeeds.
2. Submitting `appointments/set-patient` and `users/form` with blank `user.email` succeeds on insert and update (unsetting a previously saved email on update); `anonymizeUser()` leaves `user.email` empty instead of synthesizing an address; the email input displays no required `*` and no auto-fill default email action.
3. Creating an appointment or authenticating a report for a patient without an email completes without attempting to send an invalid email or producing a 422/500 mail error; patients with an email keep existing email delivery behavior.
4. Run focused automated tests covering the backend validators and report authentication mail guard, run the frontend build (`npm run build`), run existing checks (`i18n-validate.js` if touched, `tests/wezen-study-token.test.js`), and run `git diff --check`. Report observed results and any unverified live flows separately.

## Publication and stop conditions

Commit this task file locally as its own immutable publication commit before editing implementation files. Subsequent execution is limited to working-tree edits and local verification. Implementation commits, pushes, releases, and deployments require separate authorization. Return to planning if an undocumented unique email index or external integration requires non-empty email or physician fields.

**Expected terminal state** Review Required with observed verification evidence, or Planning Required with the specific blocker.

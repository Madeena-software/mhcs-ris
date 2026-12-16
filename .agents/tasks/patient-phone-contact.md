---
title: Offer patients a phone contact option without email
status: validated-published
---

# Executable task

**Task path** `.agents/tasks/patient-phone-contact.md`
**Implementation baseline** `d28a268c4c660e0857162ca4bb895c7d6dda924a`
**Governing task revision** Resolve from this file's dedicated local publication commit.
**Authority** The owner's 2026-12-16 request for a “Gunakan nomor HP” checkbox for patients without email and authorization to commit the task and implementation locally. Preserve the optional email behavior specified in `optional-email-and-requesting-physician.md`.

## Scope and acceptance

- Add the checkbox in the Pengguna tab in the patient registration step. When selected, show the primary phone number from the Orang tab and indicate where to enter or edit it. Registration with this option uses the already-required patient phone and saves without a primary email.
- Preserve the normal optional email input and lookup when the checkbox is off. Switching modes before submitting preserves draft input. Loading a different patient resets the checkbox. If an existing account has a primary email and the operator explicitly selects phone mode and saves, clear that email through the existing update mechanism. Preserve any alternate email.
- Preserve document-and-password sign-in, data formats, permissions, and backend interfaces. The phone number is existing contact data. No SMS, migration, or changes to sign-in are authorized.
- Keep the parallel surname, appointment table, and localization edits intact. Apply this independent contact change against the stated committed baseline and stage only the feature's hunks. No new accepted baseline is asserted for pending work.

## Verification and boundaries

Exercise checkbox state, phone display/validation, form reset, stale email lookup handling, and no-email payload behavior for insert and update with synthetic data. Run the frontend build, locale validation, applicable existing checks, and whitespace checks. Report any unavailable browser or live datastore verification. Stop for an incompatible overlapping change or a required backend contract change. The owner authorizes only local task and implementation commits. Expected execution outcome is Review Required with observed evidence.

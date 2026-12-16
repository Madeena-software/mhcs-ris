---
title: Make the appointment address optional
status: validated-published
---

# Executable task

**Task path** `.agents/tasks/optional-appointment-address.md`
**Implementation baseline** `2b10da0092eef0ea6c0b0ade29f64dc8e5933981`
**Governing task revision** Resolve from the dedicated local commit publishing this file.
**Authority** The repository owner requested faster appointment entry by making already-optional data skippable, then approved creating the task and implementing the proposed optional address change.

## Scope and acceptance

- Allow the current address to be blank or partial when creating and editing an appointment. Address inputs have no required markers. Keep the configured location defaults as suggestions and let operators clear them.
- Save only the address values supplied. Preserve format validation for populated values and support clearing both individual saved address fields and the full address. Existing populated addresses remain available on reopening.
- Allow records with missing or partial addresses to open and save in downstream appointment and performing details. Keep the existing appointment API, ownership, required contact and clinical fields, and unrelated workflow behavior.
- Preserve the pending appointment-request list and locale changes. This task is independent of those working-tree edits. The stated commit is the implementation basis for this task without asserting an accepted baseline for parallel work.

## Verification and execution boundaries

Run the frontend build or Angular template compilation if the build is blocked, focused local form and payload checks for blank, partial, and previously recorded addresses, backend validation checks if touched, and Git whitespace checks. Exercise browser or live datastore flows only in an available local environment with synthetic data. Report unverified paths.

The owner authorized a local task-publication commit, working-tree implementation, and local verification. Source commits, pushes, release, and deployment require separate authorization. Stop for a material requirement change or overlapping edits that cannot be safely reconciled. Return with Review Required and observed evidence, or Planning Required with the specific blocker.

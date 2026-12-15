---
title: Clarify Indonesian name labels by form context
status: validated-published
---

# Executable task

**Task path** `.agents/tasks/contextual-indonesian-name-labels.md`
**Implementation baseline** `8981edde8b6971be3bb13bcc8c93fdfca0417503`
**Governing task revision** The immutable local commit publishing this file
**Authority** The requesting user approved applying the form audit and its contextual wording. This is follow-up maintenance to the Indonesian localization work. The start-page cleanup operates on separate files and is not a prerequisite.

## Scope and acceptance

- In the Indonesian frontend dictionary, use entity-specific wording for organization, branch, service, equipment, pathology, procedure, and procedure-category name fields. Match their headings, labels, and input prompts where present. The organization label is shared with the organization list.
- Use “Nama depan” and “Nama tambahan (opsional)” in the shared personal-details fields used by user setup, patient registration, and appointment requests. Align the input prompts and retain the separate surname fields.
- Use “Nama dokter pemohon” for the advanced-search physician filter. Retain “Nama Depan” for the anesthesiologist field and the person lists, dialogs and appointment PDF where the surname has a separate field.
- Limit implementation to existing translation values in `frontend/src/assets/i18n/id.json`. Preserve locale keys, other languages, data binding, persistence, field requirements, and search behavior.

## Evidence and execution boundaries

Verify the affected keys against their consumers, check the intended values and remaining “Nama Depan” contexts, run the frontend locale validator against the English dictionary and run `git diff --check`. Build the frontend locally if available and report the scope of runtime verification. Return to planning if the locale baseline changes incompatibly or the objective requires a change to data or validation semantics.

The owner's approval in response to the audit and its publication requirement authorizes the local task-publication commit. Source edits and local verification are authorized after publication. Push, release, and deployment are excluded. The expected outcome is Review Required with observed evidence.

---
title: Generate DICOM Study Instance UIDs without a Structure ID
status: validated-published
---

# Executable task

**Task path** `.agents/tasks/dicom-study-uid-without-structure-id.md`
**Implementation baseline** `46a9a99e33fbdaeba90fec5e489ea8215208a385`
**Governing task revision** Resolve from the dedicated local commit publishing this file.
**Authority** The repository owner approved creating and implementing the proposed UUID-based Study Instance UID for new examinations that currently fail when the organization or branch lacks a Structure ID. The UID format follows [DICOM PS3.5 Annex B.2](https://dicom.nema.org/medical/dicom/current/output/chtml/part05/sect_B.2.html).

## Scope and acceptance

- Generate and save a new, unique DICOM Study Instance UID for each newly created appointment using the decimal UUID format under `2.25.`. Generation succeeds without an organization or branch Structure ID, OID, or suffix. Preserve the existing appointment ownership checks and Accession Number behavior.
- Accept valid decimal UUID UIDs and valid existing DICOM UIDs in appointment persistence. Keep saved UIDs intact when reading or editing existing appointments. MWL and viewer consumers continue to receive the stored UID through their existing interfaces.
- Restrict code changes to UID generation, validation, and any necessary focused regression coverage. This work is independent of the pending optional-address implementation. The tasks share `appointments/schemas.js` at distinct fields. Preserve its pending address hunks and the existing appointment handlers. This baseline constrains the UID work without asserting acceptance of parallel working-tree changes.

## Verification and execution boundaries

Run syntax and whitespace checks. Exercise the actual appointment insert handler and persistence validation locally with synthetic inputs for missing UID configuration, distinct new UIDs, legacy UIDs, and invalid UID input. Use available installed dependencies or controlled test substitutes and report what ran. Report live PACS or MWL verification as pending if an isolated endpoint is unavailable.

The task authorizes the dedicated local task-publication commit, working-tree implementation, and local verification. Production data changes, source commits, pushes, deployment, and release require separate authorization. Stop if the pending optional-address changes conflict with this scope or the UID change requires a new external integration contract. Return Review Required with observed evidence, or Planning Required with the specific blocker.

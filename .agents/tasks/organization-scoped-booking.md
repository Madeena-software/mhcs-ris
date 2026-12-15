---
title: Book appointments under hospitals without branches
status: validated-published
---

# Executable task

**Task path** `.agents/tasks/organization-scoped-booking.md`
**Implementation baseline** `9fe40a45030163ae1bd3ccc066a23994e462773b`
**Governing task revision** Immutable local commit publishing this file.
**Authority** The owner approved using the parent hospital directly in scheduling when it has no branches and requiring a branch otherwise. Local task and implementation commits are authorized. The master and slot implementations are the prerequisites.

## Scope and acceptance

- Configure a procedure and its category for a hospital without branches. Preserve branch-backed configurations and validate ownership and references server-side.
- Select a hospital-owned service and compatible procedure and slot, create the draft, and save its appointment without branch references. Use the hospital's existing Study IUID settings when no branch is present. Scope selections and writes to the applicable hospital, service, and branch. Preserve existing branch-backed appointments and access controls.
- Support opening and editing the resulting appointment, printing its booking confirmation, and attaching a file using the same ownership. Reporting and other clinical workflows beyond the appointment booking surface are outside this task. No branch records are synthesized.

## Verification and boundaries

Run Angular template compilation, focused booking-domain checks with synthetic fixtures and existing scripts as applicable, JavaScript syntax, and Git diff checks. Exercise the browser path when available and state any limits. Stop on a material clinical identity, security, or data integrity issue requiring authority beyond the approved scheduling change. Preserve unrelated localization edits. Push, release, and deployment are excluded.

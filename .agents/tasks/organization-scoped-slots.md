---
title: Schedule services and equipment directly under hospitals without branches
status: validated-published
---

# Executable task

**Task path** `.agents/tasks/organization-scoped-slots.md`
**Implementation baseline** `f0a0556bf7a745d0ceda27eed9e2ba976c4d429a`
**Governing task revision** Immutable local commit publishing this file.
**Authority** The requesting owner approved direct scheduling under a hospital with no branches and a required branch when the hospital has branches. They authorized publication and implementation commits. This task depends on the implemented master-data task at `e351a3dc`.

## Scope and acceptance

- Create and edit individual slots and create batches of slots using a service and equipment belonging to the selected hospital, with a branch only when the hospital has branches.
- The calendar exposes both a hospital-owned service with no branch and an existing branch-owned service. Calendar queries stay scoped to the hospital and service, and include the branch when present.
- Persist no branch reference for a hospital-owned slot. Reject inconsistent hospital, service, equipment, and branch combinations. Preserve the organization and branch boundaries in access checks and keep existing branch-backed scheduling working.
- Direct appointment bookings beyond slot management and calendar display still require a downstream task to reconcile procedure, draft, and appointment domains. Do not store synthetic branches.

## Verification and stop conditions

Run Angular template compilation, focused scheduling and access checks with synthetic local data, JavaScript syntax checks, and Git diff checks. Verify an organization-owned slot path and an existing branch-owned path. Record any browser or MongoDB coverage limits. Stop for incompatible changes to clinical or access domains. Preserve unrelated translation work. Local task publication and implementation commits are authorized. Push, release, and deployment are excluded.

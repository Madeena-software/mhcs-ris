---
title: Scope services and equipment by hospital and conditional branch
status: validated-published
---

# Executable task

**Task path** `.agents/tasks/organization-scoped-service-equipment.md`
**Implementation baseline** `790646c204b7d74a0dcede56ee146be6e2be8020`
**Governing task revision** Immutable local commit that publishes this file.
**Authority** The requesting owner requires direct parent-organization ownership for hospitals without branches, a required branch selection for hospitals with branches, and the Indonesian label “Organisasi/Rumah Sakit”. The owner authorized local task publication and implementation commits.

## Objective and scope

Implement the master-data prerequisite for using organizations without branches in scheduling. Services and equipment must be saved with a real organization. They must have a branch belonging to that organization whenever it has branches and must work without a branch when none exist. Service equipment choices follow the master record's organization and, where applicable, branch. Update the requested Indonesian labels in settings and the related forms and lists. Keep legacy branch-backed records readable and editable without a database backfill. Preserve access and reference checks. Unrelated locale hunks are outside scope.

The dependent scheduling work package covers slot creation, calendar selection and appointment scheduling in the organization scope. It requires independent verification of scheduling domain and membership checks against the master-data implementation. This task does not declare that scheduling is available to a branchless record.

## Acceptance and verification

- Organization is mandatory in both forms and is the source of branch choices; the server rejects missing ownership, branch omissions for organizations with branches, and mismatched organization and branch references.
- An organization without branches can create and edit equipment and services directly. Service equipment remains scoped to the selected owner. Listings and access checks use the effective owner for both old and new records.
- Existing records with a branch still load with their derived organization and preserve working references. No branch records are fabricated.
- Run Angular template compilation, locale validation, focused synthetic backend scope and frontend form checks, and Git diff checks. Validate any runtime gaps explicitly.

## Execution boundaries

Maintain existing behavior for branch-scoped callers and isolate the unrelated Indonesian names in the working tree. Stop if this delivery slice requires a branch migration, incompatible authorization change, or changing scheduling behavior before its dependent task. Local publication and implementation commits are authorized; push, release, and deployment require separate authorization. Expected outcome is Review Required with observed evidence.

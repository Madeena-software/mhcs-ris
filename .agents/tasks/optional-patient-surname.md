---
title: Allow patients to register with one name
status: validated-published
---

# Executable task

**Task path** `.agents/tasks/optional-patient-surname.md`
**Implementation baseline** `9acc0b3cb8d410b18819c3aac2acf2138d87b11a`
**Governing task revision** Resolve from the dedicated local publication commit.
**Authority and traceability** The repository owner's request on 2026-12-16 makes first name the sole required part of a patient's name, makes surname nullable, and removes the second-surname field. The owner approved implementation and local commits after the proposed scope preserved existing second surnames.

## Scope and acceptance

- Update patient registration and appointment-request forms. First name stays required, the additional given name stays optional, surname is visibly optional, and the second-surname input is removed. Preserve other required patient details.
- The create and edit flows accept a first name alone and validate a supplied surname under the existing rules. Both APIs accept omitted and null surnames. Users can clear a saved surname.
- The patient forms stop collecting new second surnames and preserve historical values when editing existing records. Shared person storage retains compatibility for staff and historical records. Scope covers patient names in downstream output where a missing surname could cause errors or render null or undefined. No migration or deletion of stored names.

## Baseline, verification, and authority

The appointment-request table and contextual Indonesian labels have independent working-tree changes. Use the stated immutable HEAD as the implementation baseline for this task and exclude those unrelated edits from the task commits. No global accepted baseline is asserted for those parallel changes.

Run focused regression checks for nullable surnames, required first names, updates, and historical second surnames. Run the existing Node regression suite, frontend build, locale validation, and Git whitespace checks. Verify the patient forms with synthetic data where local preview is available. Report browser or live datastore gaps.

Stop if an external contract or a datastore operation requires a migration or broader changes to staff workflows. The owner authorizes local task publication, task source edits and verification, and a separate local implementation commit. The expected terminal outcome is Review Required with verification evidence.

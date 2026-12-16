---
title: Allow all people to use one name
status: validated-published
---

# Executable task

**Task path** `.agents/tasks/optional-person-surname.md`
**Implementation baseline** `2f951459c40111350f0ea1dadf8005c42c91d820`
**Governing task revision** The dedicated local publication commit containing this file.
**Authority** The repository owner's follow-up on the patient-name change extends the same rule to all people, including user accounts. The preceding request to implement and commit locally continues to apply.

## Scope and acceptance

- In the user person form and in the anesthesiologist section, require the first name among the name fields and allow the surname to be empty or cleared. Keep the optional additional given name where it exists. Remove remaining second-surname inputs.
- Reuse nullable shared person storage and apply the same optional surname contract to the anesthesiologist record. Preserve existing second surnames and keep supplied surnames subject to existing validation rules. Preserve other required fields and existing patient behavior.
- A person without a surname can be displayed and selected in staff and physician workflows without placeholder null text. Preserve historically recorded names. Rendering the reporting physician in the local worklist continues to use the existing DICOM person-name format.
- Preserve independent appointment-table and Indonesian locale work. Use the stated immutable implementation baseline without asserting a global accepted baseline for parallel work.

## Verification and boundaries

Run focused checks for user and anesthesiologist forms, reporting-physician formatting, and nullable or historical values. Run a frontend build, applicable locale checks, and Git whitespace checks. Use fixtures for browser or worklist verification where feasible and report unverified live workflows. Stop if validation needs a migration or an external contract change. Local publication, scoped edits and checks, and a separate local implementation commit are authorized. Expected outcome is Review Required.

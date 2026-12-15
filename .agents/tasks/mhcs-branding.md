---
title: Update default RIS branding to MHCS
version: 1.1
status: validated-published
---

# Executable task

**Intended path** `.agents/tasks/mhcs-branding.md`
**Implementation baseline** `ab3d4490fb0d578ef51070058e405df3c296cdaa`
**Governing task revision** Immutable local publication commit containing this file
**Designated authority** Requesting repository owner

## Objective and authority

Apply the requested MHCS identity to the default RIS experience. The user's
request establishes the product name MHCS. The supplied Figma file establishes
the palette and source icon. The owner approved the primary Madeena icon
paired with the product name MHCS rendered as text.

- [Madeena palette and typography](https://www.figma.com/design/Fffk6WNYRVAaczvuITYPFW/madeena?node-id=78-1158)
- [Madeena primary icon](https://www.figma.com/design/Fffk6WNYRVAaczvuITYPFW/madeena?node-id=78-240)

The Figma guideline specifies blue `#1375C0`, cyan `#00D7F8`, black
`#101010`, white, Sora ExtraBold for headings, IBM Plex Sans Medium for
subheadings and Inter for body copy. The owner requested these colors and
fonts throughout both existing application themes. The in-app MHCS lockup
uses the approved Figma icon.

## Scope

- Apply the approved mark and product name to the default sign-in and
  authorization screens, toolbar, welcome page, footer and browser tab.
- Update translated product labels and appointment and report email subjects
  that still show the old default brand.
- Apply Madeena colors to light and dark surfaces, navigation and Angular
  Material primary and accent controls. Preserve clinical status colors and
  their distinctions, existing theme selection and radiology dark-mode behavior.
- Use Sora ExtraBold for main headings, IBM Plex Sans Medium for subheadings,
  and Inter for body and controls. Bundle licensed font assets locally, with
  glyph fallback for supported languages the fonts do not cover.
- Preserve organization-specific names and logos through the existing
  white-label settings. Preserve upstream attribution and technical contracts
  for APIs, stored data, package and container identifiers, and operations.

## Acceptance and verification

- Default screens show MHCS with approved locally bundled Figma assets and
  readable branding in supported themes. Light and dark themes use the Madeena
  palette and typography, including Material controls and dialogs.
- Organization-specific branding still takes precedence wherever it does today.
- Browser title and icon show the approved branding. Localized labels and email
  subjects use MHCS across supported locale dictionaries.
- Run the frontend build, locale dictionary validation and `git diff --check`.
  Inspect the rendered sign-in, toolbar and welcome page in both themes. Check
  effective Material colors, local font loading and organization overrides using
  suitable local data. Report any unverified cases.

## Publication and stop conditions

The owner confirmed the mark and explicitly authorized the local
task-publication commit on 2026-12-15. The same delivery objective now includes
application colors and fonts at the owner’s request. The earlier revision
`cb74a823f9a1bffbf13bef6b8fd4a3b60541f162` governed existing branding edits.
The same implementation baseline applies. Resolve this revision before
continuing the expanded implementation.
Return to planning if the approved asset is unavailable or the branding requires
changes to organization behavior. Implementation is scoped to working-tree edits
and local verification. Commit of implementation, push and deployment require
separate authorization.

**Expected terminal state** Review Required with observed evidence or Planning
Required with the specific blocker.

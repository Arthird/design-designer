# Search Field

## Overview

Purpose: provide a persistent, labelled way to search notes. The prototype demonstrates the input and its focus/disabled presentations; it does not filter or load notes.

## Design specification

- Use a native `<input type="search">` with an explicit `<label for>` and persistent helper text.
- Display the field as a rectangular terminal command line with one-pixel border and a small phosphor cursor marker.
- Use a 44-pixel minimum interactive height and full available inline size.
- Keep placeholder text as an example only; the visible label is the accessible name.
- Use the regular body face at 16 CSS pixels or larger.

## Variants

- Default search field.
- Focused field with an amber outline.
- Disabled field with an explicit "Search unavailable" label in addition to visual treatment.

## State coverage

| State | Classification | CSS handling | Static example | Unimplemented behavior |
|---|---|---|---|---|
| Default | CSS-reproducible | `.search-field` base rule | `search-field.html` | None |
| Focus | CSS-reproducible | `:focus-visible` | `search-field.html` | Real focus traversal is browser behavior |
| Disabled | CSS-reproducible | `:disabled` | `search-field.html` | Application owns availability |
| Query submission | Functional behavior | Not implemented | `search-field.html` | App must debounce/filter data and announce results |

## Interactions and expected behavior

Typing is native browser behavior inside the prototype, but no result filtering, submission, persistence, or announcements occur. Production behavior needs labelled instructions, an appropriate search semantics, a result count, empty/no-result feedback, and a clear way to cancel a query.

## Responsive behavior

The field occupies available width and never relies on a fixed physical width. The label, input value, and helper text wrap or grow with enlarged text. At very narrow widths, the border may remain but interactive height cannot shrink below the touch target.

## Accessibility requirements

- Associate label and helper text programmatically.
- Keep focus visible and do not use the placeholder as the only name.
- Do not hide a disabled explanation in color or opacity alone.
- Search results and no-results status require a validated runtime announcement pattern.
- Static source cannot verify IME, autocomplete, keyboard, VoiceOver, or native search integration.

## Dependencies

Generated roles from `../../style.css` and native browser search controls. No external library.

## Visual rendering

- **Visual language:** CRT command line with arcade-era reserved display space
- **UI kit / library:** Custom semantic HTML/CSS
- **Renderer:** Native input with component CSS
- **Assets and dependencies:** Original CSS and inline SVG only
- **Static limitations:** No filtering, loading, or result announcements

## Exceptions

None.

## References

- `search-field.html`
- `component.css`
- `../../style.css`
- `../../base-rules.md`

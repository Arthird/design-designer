# Note Card

## Overview

Purpose: present one note as a scannable, resizable content tile with title, body, optional checklist presentation, labels, timestamp, and an explicit pin action. It is a static visual prototype, not a storage-backed note component.

## Design specification

- Use `<article>` for the note and an `<ol>` for the note collection.
- Use a two-pixel top rail and one-pixel border to create the retro display-panel shape.
- Reserve amber for pinned status and lime for ordinary structure.
- Keep a visible title, body text, and metadata. Do not put note content into SVG.
- Use a native button for the pin action; use text such as "Pin" or "Unpin", not an icon alone.
- Use CSS Grid/Flex for wrap and reflow. Do not fix card height around expected text.
- Set a 44-pixel minimum target for the pin control.

## Variants

- Standard note with title and body.
- Pinned note with a visible "Pinned" tag and an "Unpin note" action.
- Selected note with an explicit selected modifier and a textual "Selected" label.
- Long-content note that expands vertically and wraps.
- Checklist note represented as static list content; real checking remains unimplemented.

## State coverage

| State | Classification | CSS handling | Static example | Unimplemented behavior |
|---|---|---|---|---|
| Standard | CSS-reproducible | `.note-card` base rule | `note-card.html` | None |
| Pinned | Static visual | `.note-card--pinned`, text tag | `note-card.html` | App owns pin persistence and ordering |
| Selected | Static visual | `.note-card--selected`, text tag | `note-card.html` | App owns selection and multi-select state |
| Long content | CSS-reproducible | natural block growth and wrapping | `note-card.html` | None |
| Focus | CSS-reproducible | `:focus-visible` on pin action | `note-card.html` | Browser focus traversal remains runtime behavior |
| Editing/opening note | Functional behavior | Not implemented | `note-card.html` | App must own note editor, saving, and routing |

## Interactions and expected behavior

The card itself is content, not a fake button. Production may make a note title or an explicit action open the editor, but the prototype does not simulate that navigation or mutation. Pin controls must update actual data only in the production implementation, preserving stable ordering and announcing the result.

## Responsive behavior

Cards use a flexible two-column board at phone width when space allows and collapse to one column in constrained containers. Long notes expand rather than clip. Metadata may wrap. Text enlargement must not collapse the touch target or hide essential content.

## Accessibility requirements

- Keep note content as real text and preserve reading order.
- Give each pin button a unique accessible name including the note title when several cards are visible.
- Do not use a card click target as a substitute for a labelled action.
- Use text for Pinned and Selected states in addition to color.
- Maintain contrast for focus, metadata, and borders.
- Runtime editing, selection, and pin announcements require later manual testing.

## Dependencies

`retro-control` for the pin action and generated roles from `../../style.css`. No external renderer.

## Visual rendering

- **Visual language:** Pong-era phosphor note terminal
- **UI kit / library:** Custom semantic HTML/CSS
- **Renderer:** Semantic article, list, controls, and original inline SVG icon
- **Assets and dependencies:** Project-authored only
- **Static limitations:** No editing, persistence, selection, or pin mutation

## Exceptions

None.

## References

- `note-card.html`
- `component.css`
- `../../style.css`
- `../retro-control/component.css`
- `../../base-rules.md`

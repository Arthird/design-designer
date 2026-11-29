# Retro Control

## Overview

Purpose: provide clear actions and destinations in the simulated iOS interface without turning the terminal/arcade visual language into an SVG-only control. The control is a reusable static web block, not a native iOS control.

## Design specification

- Render actions with native `<button type="button">` and navigation destinations with `<a href>`.
- Keep a minimum interactive box of `--size-touch-target` (44 CSS pixels).
- Use square `--radius-control` corners, a visible `--border-soft` or `--border-strong`, and compact uppercase labels.
- Primary controls use the phosphor accent with dark text. Secondary controls use a raised panel. Quiet controls use a transparent background and visible border on interaction.
- Place original inline SVG icons on a pixel grid. The icon is decorative because the control always carries a visible name.
- Hover is optional and must not be the only feedback. Focus must be visible in every variant.

## Variants

- Primary: the main screen action, such as creating a note.
- Secondary: ordinary actions such as pinning.
- Quiet: icon-plus-label navigation with a restrained default treatment.
- Selected: fixed navigation presentation for the active screen; document that real routing is unimplemented.
- Danger: reserved for destructive actions; the demo screen does not currently use it.

## State coverage

| State | Classification | CSS handling | Static example | Unimplemented behavior |
|---|---|---|---|---|
| Default | CSS-reproducible | `.retro-control` base rule | `retro-control.html` | None |
| Hover | CSS-reproducible | `:hover` under hover-capable media | `retro-control.html` | None |
| Focus | CSS-reproducible | `:focus-visible` | `retro-control.html` | Browser focus traversal remains runtime behavior |
| Active | CSS-reproducible | `:active` | `retro-control.html` | None |
| Selected navigation | Static visual | `.retro-control--selected` with `aria-current="page"` | `retro-control.html` | App navigation owns real destination changes |
| Danger | CSS-reproducible | `.retro-control--danger` | `retro-control.html` | Application must confirm destructive actions |

## Interactions and expected behavior

Production must wire action buttons to application commands and links to real destinations. The demo intentionally has no event behavior, fake screen switch, note mutation, or menu opening. Keyboard activation, VoiceOver grouping, and native gesture behavior require separate implementation and manual verification.

## Responsive behavior

Labels wrap instead of disappearing. Controls maintain the 44-pixel minimum touch target at narrow widths. In a constrained preview, groups stack or scroll rather than clipping their only label.

## Accessibility requirements

- Preserve native button/link semantics and visible labels.
- Do not replace an action with SVG or a `div` styled as a button.
- Keep focus visible; never rely on hover.
- Selected navigation uses text and shape in addition to color.
- Destructive actions need explicit text and runtime confirmation.
- Static artifacts cannot prove keyboard order, VoiceOver output, or native accessibility support.

## Dependencies

Generated roles from `../../style.css`: color, typography, spacing, borders, radii, touch size, and transition. No third-party component library.

## Visual rendering

- **Visual language:** Early arcade/CRT phosphor interface
- **UI kit / library:** Custom semantic HTML/CSS with inline SVG
- **Renderer:** HTML/CSS controls with original decorative SVG icons
- **Assets and dependencies:** Project-authored only; no external runtime or copied characters
- **Static limitations:** Navigation and actions are not wired

## Exceptions

None.

## References

- `retro-control.html`
- `component.css`
- `../../style.css`
- `../../base-rules.md`
- `../../rendering/rendering-plan.md`

# Keep Screen

## Overview

Purpose: demonstrate the complete Pocket Notes home screen with a Google Keep-inspired board structure and a native-iOS-level information hierarchy, rendered as a static web visual prototype with an original Pong-era arcade/CRT aesthetic.

## Design specification

- Present a simulated iPhone surface with a 390-pixel maximum width and honest "static iOS preview" labeling outside the screen.
- Use a title bar, search field, board, compose action, and labelled bottom navigation.
- Keep the board above the navigation and preserve bottom safe-area-like spacing.
- Use `keep-screen__viewport` as a full-height scroll region; do not clip essential content.
- Compose existing `search-field`, `note-card`, and `retro-control` blocks. Do not duplicate their internal visual rules.
- Add short, restrained decorative scan lines to the screen surface; they must not lower content contrast.
- Show a static compose panel as a visual composition, not a functioning modal, form submission, editor, or navigation destination.

## Variants

- Populated home board with pinned and standard notes.
- Empty board represented by a clearly labelled empty-state panel in the static examples.
- Constrained container with one visible note column.
- Long-content screen that scrolls inside the simulated device viewport.

## State coverage

| State | Classification | CSS handling | Static example | Unimplemented behavior |
|---|---|---|---|---|
| Populated | Static visual | `.keep-screen` composition | `keep-screen.html` | App owns loaded notes and data |
| Empty | Static visual | `.keep-screen__empty` | `keep-screen-empty.html` | App owns empty-state conditions |
| Constrained container | CSS-reproducible | `@container preview` | `keep-screen.html` | None |
| Static compose panel | Static visual | `.keep-screen__compose` | `keep-screen.html` | App must implement editor focus, save, and dismissal |
| Bottom navigation | Static visual | `.keep-screen__tab--selected` and `aria-current="page"` | `keep-screen.html` | Real iOS navigation and routing are unimplemented |

## Interactions and expected behavior

The prototype must not fake note opening, navigation, filtering, pinning, editing, saving, modal focus management, or note persistence. Production implementation needs real data, loading/error/empty states, a native editor, selection behavior, and stable note ordering.

In production, the compose action should clearly open the editor; the selected tab should reflect actual navigation; note cards should expose an accessible title/action; pin controls should announce their resulting state; and focus should be managed within modal/editor surfaces.

## Responsive behavior

The board uses two compact note columns inside a sufficiently wide simulated phone and one column in a narrow preview container. The 44-pixel minimum controls and readable text remain intact. The bottom navigation is a labelled landmark; it must not disappear merely because the preview is narrow. The screen content can scroll independently of the surrounding preview.

## Accessibility requirements

- Preserve a page-level heading and an ordered note collection.
- Search, compose, pin, and navigation remain native or labelled controls.
- Selected navigation uses text plus `aria-current="page"` and a visual shape.
- Empty state has an explicit heading and explanatory text.
- Ensure DOM order matches reading order despite the visual grid.
- Scan-line decoration is non-essential and hidden from assistive technology.
- Do not claim VoiceOver support, native focus behavior, Dynamic Type, or modal keyboard behavior from the static demo.

## Dependencies

Generated global roles from `../../style.css`; `search-field`, `note-card`, and `retro-control`. No external UI library or runtime.

## Visual rendering

- **Visual language:** Pong-era phosphor cabinet and early lab display
- **UI kit / library:** Custom HTML/CSS/inline SVG
- **Renderer:** Semantic HTML composition with original CSS decoration
- **Assets and dependencies:** Project-authored only
- **Static limitations:** The screen is a visual prototype, not a native iOS application or a functioning note app

## Exceptions

None.

## References

- `keep-screen.html`
- `keep-screen-empty.html`
- `component.css`
- `../../style.css`
- `../retro-control/component.css`
- `../search-field/component.css`
- `../note-card/component.css`
- `../../base-rules.md`
- `../../rendering/rendering-plan.md`

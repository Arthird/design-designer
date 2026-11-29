# Pocket Notes Design Rules

## Project context

| Decision | Status | Value |
|---|---|---|
| Product | Confirmed by request | Google Keep-inspired personal note board |
| Target platform | Confirmed by request | Native iOS application |
| Artifact | Confirmed by repository policy | Static HTML/CSS/SVG visual prototype |
| Visual language | Confirmed by request | Early-1970s arcade and laboratory-computer display; Pong era |
| Audience | Assumed | General note takers who value fast capture and clear scanning |
| Accessibility target | Project decision | WCAG 2.2 AA as the web baseline, plus separate native iOS verification |
| Framework | Open | The static prototype intentionally does not choose SwiftUI or UIKit |

The target platform and visual language are separate. This prototype demonstrates an iOS information architecture and touch behavior using web technology. It does not prove native iOS navigation, gestures, APIs, VoiceOver behavior, or production readiness.

## Design principles

- Capture first: the compose action and search are always easy to find.
- Make the screen feel like an old monochrome workstation without shrinking touch targets.
- Use one coherent era-inspired grammar: square geometry, limited phosphor colors, monospace type, and pixel-grid icons.
- Preserve note hierarchy through position, labels, and borders rather than relying on color alone.
- Express decorative nostalgia in static CSS and inline SVG only. It must never replace a semantic control.

## Visual language

The interface resembles a CRT terminal cabinet crossed with an early arcade display. Deep black-green surfaces carry luminous lime text, amber metadata, and restrained scan-line texture. Borders are visible and pixel-square. The mood is playful and archival, not glossy, skeuomorphic desktop chrome, or generic dark mode.

Avoid neon gradients, glass blur, large rounded cards, photographic textures, game logos, Pong paddles as controls, copyrighted arcade artwork, and fake app behavior.

## Typography

Use the system monospace stack for the complete interface. Headings are compact uppercase labels with generous tracking; note titles use the body face at semibold weight. Body copy stays at or above 16 CSS pixels, with line heights that preserve scanning and enlarged-text behavior. Metadata may use 12-13 pixel uppercase text only when contrast remains AA and it is not essential at that size without alternative context.

No external font files are used. Letter spacing must not separate words so much that reading becomes difficult.

## Color usage

Color is organized by semantic role:

- near-black base and raised phosphor-green panels;
- primary text in pale phosphor lime;
- secondary and muted text in dimmer green with AA contrast;
- lime accent for selected, primary, and focus-adjacent emphasis;
- amber for pinned metadata and warning-like status;
- coral red for destructive or error presentation only.

Decorative scan lines and glows must not lower text contrast. Meaning must survive grayscale and forced-color modes.

Contrast pair: #e4ffd9 on #08100b
Contrast pair: #b8e6aa on #101b12
Contrast pair: #11180f on #a8ff7a
Contrast pair: #ffd166 on #101b12

## Spacing and layout

Use the four-pixel token grid, with 8, 12, 16, and 24 pixel gaps for note hierarchy. Keep all actionable iOS-style controls at least 44 by 44 CSS pixels. The simulated phone frame may narrow to the available container, but critical labels and controls should reflow or scroll rather than clip. The bottom navigation must respect simulated safe-area space.

The note board uses two compact columns on the simulated iPhone width and one column in a constrained container. Search remains above the board. Pinned notes appear before other notes.

## Borders, corners, and surfaces

Use two-pixel strong borders for the device edge and focused regions, one-pixel dividers for internal structure, and square or nearly square corners. Raised surfaces are represented with brighter borders and inset tick marks, not soft shadows. Pixel step markers may decorate section headings and status rails.

## Iconography

Use original inline SVG icons drawn on a 16- or 20-pixel grid. Set `shape-rendering="crispEdges"` where appropriate. Icons are decorative when placed inside a labeled native control or informative when they carry status that also has text. Never use an icon as the only explanation of a destructive or unfamiliar action. Do not copy Apple, Google, Pong, or arcade assets.

## Motion

Motion should feel like a terminal state change: short, functional, and linear or stepped. Hover and active feedback may use border or fill changes. Respect `prefers-reduced-motion` and never make essential content appear only through animation. Real scrolling, text entry, navigation, pinning, filtering, and note persistence remain production behavior.

## Responsive behavior

- Simulated screen: maximum width 390 CSS pixels within the preview container.
- Note grid: two columns when the device width has enough room; one column below a 320-pixel container threshold.
- Long notes: wrap, expand vertically, and remain readable; never truncate the only copy of essential content without a documented purpose.
- Enlarged text: controls and cards grow rather than clipping fixed-height text.
- Preview frame: resizable in both axes, with overflow accessible through scrolling.

## iOS conventions

- Present a clear top-level title, search, and bottom-level view navigation.
- Keep primary and destructive actions semantically separate.
- Simulate safe-area spacing at top and bottom without claiming real `safe-area-inset-*` behavior in the demo.
- Use visible labels alongside navigation icons.
- Preserve 44-pixel touch targets and touch-first feedback. Hover remains optional.
- Mark navigation, search filtering, note creation, pinning, menus, and note persistence as unimplemented production behavior.

## Accessibility requirements

- Use native buttons, labels, inputs, lists, articles, and headings.
- Every control has a programmatic name and visible `:focus-visible` treatment.
- Text and meaningful graphical boundaries meet applicable WCAG contrast thresholds.
- Color is not the only signal for pinned, selected, error, or active state.
- Search instructions are persistent text, not placeholder-only guidance.
- Note content remains in document order and reading order when the visual grid changes.
- Decorative SVG is hidden from assistive technology; informative SVG has a title or adjacent equivalent text.
- Avoid motion-sensitive scan-line animation. Text stays selectable and zoomable.
- Static HTML cannot verify keyboard traversal, VoiceOver, Dynamic Type, native gestures, or native accessibility APIs. Those require separate manual and device testing.

## Component principles

Each component owns a BEM block and scoped CSS. Durable variants use modifiers; CSS-native interaction states use pseudo-classes; application-controlled states use explicit static context only when needed. Shared preview, page, and demonstration styles live in the deterministic generator template. Tokens are the only shared source for visual roles.

## Boundaries

This demo does not implement application JavaScript, real data, storage, note editing, search results, pin mutations, menus, navigation, form submission, or native iOS integration. A visual interaction is not evidence that production behavior exists.

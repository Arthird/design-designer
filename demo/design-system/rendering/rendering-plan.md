# Rendering Plan

## Status

`Approved`

## Visual language

Early-1970s monochrome arcade and laboratory-computer interface: deep-black cabinet surfaces, luminous lime phosphor, amber status labels, square borders, restrained scan-line texture, monospace type, and original pixel-grid SVG marks.

## Target platform

Native iOS application. The requested deliverable is a static HTML/CSS/SVG visual prototype, so platform behavior and native APIs are not implemented or proven by the artifact.

## Primary renderer

Custom semantic HTML/CSS with original inline SVG.

## Rendering priorities

1. Approved HTML/CSS UI-library component when one matches the visual language and runtime policy.
2. Inline SVG for deterministic static visual gaps.
3. Custom semantic HTML/CSS when it provides the clearest semantics, responsive behavior, and visual coherence.

No suitable external kit matched the requested era and iOS structure, so the project uses priority 2 and 3.

## JavaScript policy

No custom JavaScript or application behavior. Native typing into the search input and browser focus behavior are incidental browser behavior; filtering, navigation, data creation, editing, pinning, menus, and persistence are documented as unimplemented.

## Dependencies

| Dependency | Exact version | Official source | License | Runtime / assets | Approval |
|---|---|---|---|---|---|
| Custom HTML/CSS/SVG | Project revision | Project-authored | Repository MIT license | None | Approved by implementation request |
| System monospace stack | Browser-dependent | CSS generic family | No external asset | Built into browser | Approved |

## Component mapping

| Component | Preferred renderer | Library or source | Fallback | Notes |
|---|---|---|---|---|
| Retro control | Custom semantic HTML/CSS | Project-authored | Native button | Original icon SVG decorates a real button |
| Search field | Custom semantic HTML/CSS | Project-authored | Native labeled search input | Filtering is functional production behavior |
| Note card | Custom semantic HTML/CSS | Project-authored | Semantic article/list | Pin action is visually represented; mutation is unimplemented |
| Keep screen | Custom composition | Project-authored | Static HTML/CSS | Simulates an iOS hierarchy without native APIs or fake routing |

## Token and CSS isolation

Shared semantic roles are authored in DTCG JSON and emitted into generated `style.css`. Shared preview and documentation structure comes from the generator's CSS template. Each component consumes generated custom properties from its own scoped `component.css`.

## Accessibility and assets

- Use WCAG 2.2 AA as the static web baseline and separately test native iOS accessibility.
- Preserve native controls, labels, document order, visible focus, touch sizing, text reflow, and forced-color behavior.
- Original SVG assets are embedded in HTML. No platform logo, screenshot, game sprite, copyrighted font, sound, or copied artwork is used.
- Decorative scan lines stay non-essential and low contrast; meaning is duplicated in text and shape.

## Known limitations

- Static HTML cannot prove keyboard traversal, VoiceOver behavior, Dynamic Type, gestures, safe-area handling, or platform APIs.
- Search, navigation, pinning, note creation, editing, menus, filtering, and persistence are not implemented.
- The device silhouette is a web visualization, not a native container or screenshot.

## Approval

- Approved by: user request
- Approval evidence: On 2026-11-29 the user requested creation without further questions, specifying iOS and a Pong-era aesthetic.

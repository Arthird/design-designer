# Rendering Library Registry

## Scope

- Target platform: Native iOS application.
- Prototype medium: Static HTML/CSS/SVG.
- Visual language: Early-1970s monochrome arcade and laboratory computer display.
- Required scope: Keep-style board, search, note cards, pinned hierarchy, labeled bottom navigation, and capture control.
- No custom JavaScript, runtime, build framework, external font, or copied arcade asset is approved.

## Candidate assessment

| Library / source | Direction | Official source | Version / activity checked | License | Implementation type | Runtime | Coverage | Last checked | Limitations | Decision | Score rationale |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Custom semantic HTML/CSS/inline SVG | Original CRT/Pong-era interface | Project-authored | Not applicable | Repository MIT license applies to project-authored files | HTML/CSS/SVG | None | Complete for the requested static components | 2026-11-29 | No native iOS behavior; browser and assistive-technology behavior require manual verification | Recommended | Visual fit 2, framework independence 2, no JS 2, coverage 2, fidelity 2, tokens 2, customization 2, accessibility evidence 1 until manual testing, responsiveness 2, maintenance 2, documentation 2, license clarity 2 |
| 98.css | Windows 95/98 desktop controls | <https://jdan.github.io/98.css/>; <https://github.com/jdan/98.css> | 0.1.18; significant activity 2025-09-07 | MIT | CSS-only semantic HTML styles | None | General desktop controls | 2026-11-29 | Wrong era and desktop grammar; would pull the visual language toward Windows chrome | Reference only | Visual fit 0, no-JS 2, framework independence 2, maintenance 1 |
| System.css | Classic Mac OS monochrome interface | <https://sakofchit.github.io/system.css/>; <https://github.com/sakofchit/system.css> | No release located; activity 2023-11-26 | MIT | CSS-only | None | Classic desktop controls | 2026-11-29 | Beta desktop imitation, not Pong-era arcade typography or iOS structure | Reference only | Visual fit 1, no-JS 2, framework independence 2, maintenance 0 |
| NES.css | NES-inspired 8-bit interface | <https://nostalgic-css.github.io/NES.css/>; <https://github.com/nostalgic-css/NES.css> | v2.3.0; activity 2024-01-17 | MIT | CSS-only components | None | Retro game components | 2026-11-29 | Later 8-bit console language rather than early Pong-era monochrome terminals; separate font/assets | Reference only | Visual fit 1, no-JS 2, framework independence 2, maintenance 1 |
| PSone.css | PlayStation 1-inspired UI | <https://github.com/micah5/PSone.css> | No release located; activity 2026-10-19 | MIT | Single-file CSS | None | Console-like controls | 2026-11-29 | Later console aesthetic and unverified asset provenance; no mature release process evidenced | Rejected | Visual fit 0, visual fidelity 1, maintenance 1 |
| Bulma | General CSS framework | <https://bulma.io/>; <https://github.com/jgthms/bulma> | 1.0.4; activity 2026-11-24 | MIT | CSS-only | None | General web components | 2026-11-29 | Generic modern styling would need broad replacement and does not carry the requested character | Rejected | Visual fit 0, customization 1, maintenance 2 |

## Selection

Use custom semantic HTML/CSS with inline SVG. No external library is justified: the available retro kits represent different desktop or console eras, while the requested language combines a native iOS structure with a project-specific early arcade/CRT reconstruction. The custom strategy provides the smallest coherent surface, avoids unapproved dependencies, and keeps the no-JavaScript prototype boundary intact.

## Evidence limits

The catalog metadata was last checked on 2026-11-28. This demo rechecked the direction decision against the local catalog on 2026-11-29 but did not install or browser-test candidate libraries. Accessibility suitability for rejected/reference candidates was not evaluated because they do not enter implementation.

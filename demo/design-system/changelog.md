# Design-System Changelog

## 2026-11-29 — resizable preview frames

- **Changed:** `scripts/style-template.css`, generated `style.css`, `components/button/*.html`
- **Summary:** Added the shared `preview__canvas` and `preview__content` shell with two-axis pointer resize, scrolling overflow, responsive padding, zero minimum dimensions, and a `preview` container context.
- **Reason:** Let developers inspect component and screen examples at arbitrary available sizes without transforms, JavaScript, or application state.
- **Limitation:** Native resize is a developer-only pointer affordance. `@media` rules still follow the browser window, and keyboard access to resizing is not provided.

## 2026-11-25 — 0.1.0

- **Changed:** `base-rules.md`, `design-tokens.json`, generated `style.css`, `components/button/`
- **Summary:** Added a compact web example with semantic color, spacing, motion, typography, and button tokens; generated CSS; documented the button visual prototype.
- **Reason:** Provide a runnable reference for the design-system workflow, state classification, and deterministic token generation.
- **Reviewed:** Mechanical structural, token, BEM, generated-output, and no-prototype-JavaScript audit checks passed. Manual functional verification and runtime keyboard/assistive-technology testing remain outside the static prototype scope.
- **Architecture:** Added the reusable token utility, deterministic generator, and contrast helper under `scripts/`; generated `style.css` from the token source and generator template.
- **Prototype:** Reduced the loading spinner to a static ring under `prefers-reduced-motion` and documented native disabled-focus behavior.

# Implementation Plan

## Order

1. **Retro control** — establishes semantic controls, interaction states, touch size, and original SVG treatment.
2. **Search field** — applies input semantics, labels, focus, and terminal-style field chrome.
3. **Note card** — applies content hierarchy, pinned/static state, metadata, and responsive wrapping.
4. **Keep screen** — composes controls, search, cards, and iOS-level navigation into the full board.

## Dependencies

- Approve the Pong-era visual direction and iOS boundary.
- Author DTCG tokens and generate CSS deterministically.
- Approve component specifications before visual implementation.
- Use the approved custom HTML/CSS/SVG rendering plan.
- Audit before claiming `Reviewed`.

## Verification gates

- Run token validation and deterministic CSS generation after token changes.
- Inspect each component example at desktop width, simulated iPhone width, narrow container width, and enlarged text.
- Confirm no script, fake navigation, data loading, note mutation, or form submission appears.
- Keep unverifiable native iOS behavior explicit.

# Design System Project Starter

This directory is a neutral starting point for the `design-designer` workflow. It contains an example web design system, deterministic token tooling, a resizable static preview surface, and an operational audit helper.

The sample rules, tokens, and Button component are placeholders. Replace them only after project discovery establishes the actual platform, product constraints, visual direction, and accessibility target. Do not treat the sample web platform, visual language, or `Reviewed` status as approved decisions for another project.

## Validate the starter

Run from this directory:

```bash
node design-system/scripts/validate-tokens.js
node design-system/scripts/generate-css.js
node design-system/scripts/audit-design-system.js
```

`design-system/style.css` is generated output. Edit `design-system/design-tokens.json` or `design-system/scripts/style-template.css`, then regenerate CSS; never hand-edit generated output.

The audit helper checks static structure, generated-output consistency, component contracts, and documentation. It is not an accessibility certification, does not test browser interaction, and does not replace the expert `design-auditor` workflow.

## Next steps

1. Invoke `$design-designer` in the actual project root.
2. Confirm target platforms, framework constraints, product goals, audience, and accessibility requirements.
3. Replace the sample rules and example component after the relevant review gates.
4. Add a rendering plan only when a specialized visual language or external renderer requires one.

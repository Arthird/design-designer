#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const TYPE_VALUES = new Set(['CSS-reproducible', 'Static visual', 'Functional behavior']);
const STATUSES = {
  design: new Set(['Not started', 'In progress', 'Approved']),
  prototype: new Set(['Not started', 'In progress', 'Completed', 'Reviewed'])
};

function walk(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(file) : [file];
  });
}

function read(file) {
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
}

function relative(root, file) {
  return path.relative(root, file).split(path.sep).join('/');
}

function htmlAttributes(text) {
  const map = new Map();
  for (const match of text.matchAll(/\b([\w-]+)=["']([^"']*)["']/g)) {
    if (!map.has(match[1])) map.set(match[1], new Set());
    map.get(match[1]).add(match[2]);
  }
  return map;
}

function audit(root) {
  const findings = [];
  const add = (severity, file, message) => findings.push({ severity, file, message });
  const required = ['base-rules.md', 'design-tokens.json', 'style.css', 'components.md', 'exceptions.md', 'implementation-plan.md', 'scripts/validate-tokens.js', 'scripts/generate-css.js', 'scripts/style-template.css'];
  for (const name of required) if (!fs.existsSync(path.join(root, name))) add('High', name, 'Required design-system artifact is missing.');

  const base = read(path.join(root, 'base-rules.md'));
  if (!/Pong era/i.test(base) || !/Native iOS/i.test(base)) add('High', 'base-rules.md', 'Target platform or Pong-era visual language is not documented.');

  const plan = read(path.join(root, 'rendering/rendering-plan.md'));
  if (!/`Approved`/.test(plan) || !/Custom semantic HTML\/CSS/.test(plan)) add('High', 'rendering/rendering-plan.md', 'Approved custom rendering decision is missing.');
  const registry = read(path.join(root, 'rendering/library-registry.md'));
  if (!/Recommended/.test(registry) || !/Rejected/.test(registry) || !/Reference only/.test(registry)) add('Medium', 'rendering/library-registry.md', 'Registry does not record selected and rejected candidates.');
  const report = read(path.join(root, 'rendering/rendering-report.md'));
  if (!/Static limitations/.test(report) || !/SVG use/.test(report)) add('Medium', 'rendering/rendering-report.md', 'Rendering report lacks limitations or SVG evidence.');

  const registryText = read(path.join(root, 'components.md'));
  const registryLines = registryText.split(/\r?\n/);
  const registryStart = registryLines.findIndex((line) => /^\|.*Component.*Design status.*Prototype status/.test(line));
  const registryRows = registryStart < 0 ? [] : registryLines.slice(registryStart + 2).filter((line) => line.startsWith('|') && !/^\|\s*:?-+/.test(line));
  if (registryRows.length === 0) add('High', 'components.md', 'Component registry has no component rows.');
  const componentNames = registryRows.map((line) => line.split('|')[1]?.trim()).filter(Boolean);
  for (const line of registryRows) {
    const cells = line.split('|').slice(1, -1).map((cell) => cell.trim());
    if (cells.length < 6) continue;
    if (!STATUSES.design.has(cells[2])) add('Medium', 'components.md', `Invalid design status for ${cells[0]}.`);
    if (!STATUSES.prototype.has(cells[3])) add('Medium', 'components.md', `Invalid prototype status for ${cells[0]}.`);
  }
  if (componentNames.length !== 4) add('Medium', 'components.md', `Expected four requested components, found ${componentNames.length}.`);

  const htmlFiles = walk(path.join(root, 'components')).filter((file) => file.endsWith('.html'));
  if (htmlFiles.length < 5) add('Medium', 'components', 'Expected component and screen HTML examples.');
  for (const file of htmlFiles) {
    const text = read(file);
    const classes = htmlAttributes(text).get('class') || new Set();
    if (![...classes].some((value) => value.split(/\s+/).includes('preview__canvas')) || ![...classes].some((value) => value.split(/\s+/).includes('preview__content'))) add('High', relative(root, file), 'Shared preview canvas/content shell is missing.');
    if (/<script\b|\son[a-z]+\s*=/i.test(text)) add('High', relative(root, file), 'Prototype contains script or event-handler markup.');
    if (/\b(?:fetch|XMLHttpRequest|localStorage|sessionStorage)\b/.test(text)) add('High', relative(root, file), 'Prototype mentions runtime state or data APIs.');
    const ids = [...text.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
    if (new Set(ids).size !== ids.length) add('Medium', relative(root, file), 'Prototype contains duplicate IDs.');
    const labels = [...text.matchAll(/<label\b[^>]*\bfor=["']([^"']+)["']/g)].map((match) => match[1]);
    for (const id of labels) if (!ids.includes(id)) add('High', relative(root, file), `Label targets missing ID ${id}.`);
    for (const svg of text.matchAll(/<svg\b[^>]*>[\s\S]*?<\/svg>/g)) {
      if (!/\baria-hidden=["']true["']/.test(svg[0]) && !/<title\b/i.test(svg[0])) add('Medium', relative(root, file), 'SVG lacks explicit accessibility treatment.');
    }
    if (!/<html\b/i.test(text) || !/<body\b/i.test(text)) add('Medium', relative(root, file), 'HTML example is not a complete document.');
    if (!/href=["']\.\.\/\.\.\/style\.css["']/.test(text)) add('High', relative(root, file), 'Generated global stylesheet is not linked.');
  }

  const declarationNames = new Set([...read(path.join(root, 'style.css')).matchAll(/(--[a-z0-9-]+)\s*:/g)].map((match) => match[1]));
  for (const file of walk(root).filter((item) => /\.(css|html)$/.test(item) && !item.endsWith('style.css'))) {
    const text = read(file);
    for (const match of text.matchAll(/var\((--[a-z0-9-]+)/g)) if (!declarationNames.has(match[1])) add('High', relative(root, file), `Unknown custom property ${match[1]}.`);
  }

  const componentCss = walk(path.join(root, 'components')).filter((file) => file.endsWith('component.css'));
  for (const file of componentCss) {
    const text = read(file);
    const component = path.basename(path.dirname(file));
    const declarations = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes\s+[^{}]+\{[\s\S]*?\n\}/g, '');
    for (const block of declarations.matchAll(/(?:^|})\s*([^{}]+)\{/g)) {
      if (block[1].trim().startsWith('@')) continue;
      const localSelector = block[1].trim().startsWith(`.${component}` ) || block[1].trim().startsWith(`.${component}:`);
      if (!localSelector) add('High', relative(root, file), `Selector ${block[1].trim()} is outside block ${component}.`);
      for (const match of block[1].matchAll(/\.([a-z0-9-]+)/g)) {
        const base = match[1].split('__')[0].split('--')[0];
        if (base !== component && !block[1].trim().startsWith(`.${component}`)) add('High', relative(root, file), `Selector .${match[1]} is outside block ${component}.`);
      }
    }
    if (/!important/.test(text)) add('Medium', relative(root, file), 'Component CSS uses !important.');
    if (/transform\s*:\s*(?:scale|matrix)/.test(text)) add('High', relative(root, file), 'Prototype uses transform scaling instead of layout resizing.');
  }

  for (const name of componentNames) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const dir = path.join(root, 'components', slug);
    const spec = read(path.join(dir, 'component.md'));
    if (!spec) { add('High', relative(root, dir), 'Component specification is missing.'); continue; }
    for (const section of ['Overview', 'Design specification', 'Variants', 'State coverage', 'Interactions and expected behavior', 'Responsive behavior', 'Accessibility requirements', 'Dependencies', 'Exceptions', 'References']) {
      if (!new RegExp(`^##\\s+${section}\\s*$`, 'im').test(spec)) add('Medium', relative(root, path.join(dir, 'component.md')), `Missing section ${section}.`);
    }
    const rows = spec.split(/\r?\n/).filter((line) => /^\|/.test(line) && /CSS-reproducible|Static visual|Functional behavior/.test(line));
    if (rows.length === 0) add('High', relative(root, path.join(dir, 'component.md')), 'State coverage is absent.');
    for (const row of rows) {
      const classification = row.split('|')[2]?.trim();
      if (!TYPE_VALUES.has(classification)) add('Medium', relative(root, path.join(dir, 'component.md')), `Invalid state classification ${classification}.`);
    }
  }

  const forced = (file) => /@media \(forced-colors: active\)/.test(read(file));
  for (const file of [path.join(root, 'components/retro-control/component.css'), path.join(root, 'components/search-field/component.css'), path.join(root, 'components/note-card/component.css'), path.join(root, 'components/keep-screen/component.css')]) {
    if (!forced(file)) add('Medium', relative(root, file), 'Component lacks a forced-colors treatment.');
  }
  if (/transition\s*:/.test(read(path.join(root, 'components/retro-control/component.css'))) && !/@media \(prefers-reduced-motion: reduce\)/.test(read(path.join(root, 'components/retro-control/component.css')))) add('Medium', 'components/retro-control/component.css', 'Interaction transition lacks reduced-motion handling.');
  if (/@media \(min-width/.test(read(path.join(root, 'components/note-card/component.css')))) add('Medium', 'components/note-card/component.css', 'Use the preview container, not viewport media width, for component reflow.');

  const selectors = [...read(path.join(root, 'components/keep-screen/component.css')).matchAll(/\.keep-screen[^,{]*/g)].map((match) => match[0]);
  if (!/@container preview \(min-width: 28rem\)/.test(read(path.join(root, 'components/keep-screen/component.css')))) add('Medium', 'components/keep-screen/component.css', 'Note grid does not respond to the preview container.');

  if (!/No custom JavaScript/.test(plan)) add('High', 'rendering/rendering-plan.md', 'No-JavaScript policy is not explicit.');

  return findings;
}

function main() {
  const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
  try {
    const findings = audit(root);
    const order = ['Critical', 'High', 'Medium', 'Low', 'Info'];
    findings.sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity) || a.file.localeCompare(b.file));
    console.log(`# Pocket Notes static audit: ${root}`);
    console.log('');
    console.log(`Findings: ${order.map((severity) => `${severity} ${findings.filter((item) => item.severity === severity).length}`).join(', ')}.`);
    console.log('This helper checks static structure and documentation only; it does not certify browser, native iOS, or assistive-technology behavior.');
    for (const item of findings) console.log(`- **${item.severity}** ${item.file}: ${item.message}`);
    if (findings.length === 0) console.log('No static findings.');
    process.exitCode = findings.some((item) => ['Critical', 'High', 'Medium'].includes(item.severity)) ? 1 : 0;
  } catch (error) {
    console.error(`FAIL: ${error.message}`);
    process.exitCode = 2;
  }
}

if (require.main === module) main();
module.exports = { audit };

#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const DESIGN_STATUSES = new Set(['Not started', 'In progress', 'Approved']);
const PROTOTYPE_STATUSES = new Set(['Not started', 'In progress', 'Completed', 'Reviewed']);
const STATE_TYPES = new Set(['CSS-reproducible', 'Static visual', 'Functional behavior']);
const REQUIRED = ['base-rules.md', 'design-tokens.json', 'style.css', 'components.md', 'exceptions.md', 'implementation-plan.md', 'scripts/validate-tokens.js', 'scripts/generate-css.js', 'scripts/style-template.css'];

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

function fail(message) {
  throw new Error(message);
}

function validateTokens(file) {
  const validator = require(path.join(path.dirname(file), 'scripts/validate-tokens.js'));
  if (typeof validator.validate !== 'function' && typeof validator.inspectFile !== 'function') fail('Token validator does not export validate() or inspectFile().');
  const document = JSON.parse(fs.readFileSync(file, 'utf8'));
  return validator.inspectFile(document).tokens.length;
}

function generateCss(root) {
  const generator = require(path.join(root, 'scripts/generate-css.js'));
  if (typeof generator.generateCss !== 'function' || typeof generator.renderFile !== 'function') fail('CSS generator does not export generateCss() and renderFile().');
  const tokenDocument = JSON.parse(fs.readFileSync(path.join(root, 'design-tokens.json'), 'utf8'));
  const templateFile = path.join(root, 'scripts/style-template.css');
  const template = fs.existsSync(templateFile) ? fs.readFileSync(templateFile, 'utf8') : '';
  return generator.renderFile(generator.generateCss(tokenDocument, { templateFile }), template);
}

function audit(root) {
  const findings = [];
  const add = (severity, file, message) => findings.push({ severity, file, message });
  for (const name of REQUIRED) if (!fs.existsSync(path.join(root, name))) add('High', name, 'Required design-system artifact is missing.');
  if (findings.some((item) => item.file === 'design-tokens.json' || item.file === 'style.css')) return findings;

  try {
    const count = validateTokens(path.join(root, 'design-tokens.json'));
    if (count === 0) add('High', 'design-tokens.json', 'Token validator reported no tokens.');
  } catch (error) {
    add('High', 'design-tokens.json', `Token validation failed: ${error.message}`);
  }
  try {
    const expected = generateCss(root);
    const current = read(path.join(root, 'style.css'));
    if (expected !== current) add('High', 'style.css', 'Generated stylesheet differs from fresh deterministic output.');
  } catch (error) {
    add('High', 'scripts/generate-css.js', `CSS generation check failed: ${error.message}`);
  }

  const registryLines = read(path.join(root, 'components.md')).split(/\r?\n/);
  const header = registryLines.findIndex((line) => /^\|.*Component.*Design status.*Prototype status/.test(line));
  const rows = header < 0 ? [] : registryLines.slice(header + 2).filter((line) => line.startsWith('|') && !/^\|\s*:?-+/.test(line));
  if (header < 0) add('High', 'components.md', 'Component registry header is incomplete.');
  if (header >= 0 && rows.length === 0) add('High', 'components.md', 'Component registry has no component rows.');

  for (const row of rows) {
    const cells = row.split('|').slice(1, -1).map((cell) => cell.trim());
    if (cells.length < 6) { add('Medium', 'components.md', 'Component registry row is incomplete.'); continue; }
    if (!DESIGN_STATUSES.has(cells[2])) add('Medium', 'components.md', `Invalid design status for ${cells[0]}.`);
    if (!PROTOTYPE_STATUSES.has(cells[3])) add('Medium', 'components.md', `Invalid prototype status for ${cells[0]}.`);
    const slug = cells[0].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const directory = path.join(root, 'components', slug);
    const spec = path.join(directory, 'component.md');
    const css = path.join(directory, 'component.css');
    const examples = walk(directory).filter((file) => file.endsWith('.html'));
    if (!fs.existsSync(spec)) add('High', `components/${slug}/component.md`, 'Component specification is missing.');
    if (!fs.existsSync(css)) add('High', `components/${slug}/component.css`, 'Scoped component stylesheet is missing.');
    if (examples.length === 0) add('High', `components/${slug}`, 'Component has no HTML visual examples.');
    const specification = read(spec);
    for (const section of ['Overview', 'Design specification', 'Variants', 'State coverage', 'Interactions and expected behavior', 'Responsive behavior', 'Accessibility requirements', 'Dependencies', 'Exceptions', 'References']) {
      if (specification && !new RegExp(`^##\\s+${section}\\s*$`, 'im').test(specification)) add('Medium', `components/${slug}/component.md`, `Missing section ${section}.`);
    }
    const stateRows = specification.split(/\r?\n/).filter((line) => /^\|/.test(line) && /CSS-reproducible|Static visual|Functional behavior/.test(line));
    if (specification && stateRows.length === 0) add('High', `components/${slug}/component.md`, 'State coverage table is missing.');
    for (const state of stateRows) {
      const type = state.split('|')[2]?.trim();
      if (!STATE_TYPES.has(type)) add('Medium', `components/${slug}/component.md`, `Invalid state classification ${type}.`);
    }
  }

  const customProperties = new Set([...read(path.join(root, 'style.css')).matchAll(/(--[a-z0-9-]+)\s*:/g)].map((match) => match[1]));
  const files = walk(path.join(root, 'components'));
  for (const file of files.filter((item) => item.endsWith('.html'))) {
    const text = read(file);
    const location = path.relative(root, file).split(path.sep).join('/');
    if (!/class=["'][^"']*\bpreview__canvas\b/.test(text) || !/class=["'][^"']*\bpreview__content\b/.test(text)) add('High', location, 'Shared preview shell is missing.');
    if (/<script\b|\son[a-z]+\s*=/i.test(text)) add('High', location, 'Visual prototype contains JavaScript or event-handler markup.');
    if (/\b(?:fetch|XMLHttpRequest|localStorage|sessionStorage)\b/.test(text)) add('High', location, 'Visual prototype contains runtime state or data API references.');
    if (!/<html\b/i.test(text) || !/<body\b/i.test(text)) add('Medium', location, 'HTML example is not a complete document.');
    if (!/href=["']\.\.\/\.\.\/style\.css["']/.test(text)) add('High', location, 'Global generated stylesheet is not linked.');
    if (!/href=["']\.\/component\.css["']/.test(text)) add('High', location, 'Component stylesheet is not linked.');
    const ids = [...text.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
    if (new Set(ids).size !== ids.length) add('Medium', location, 'Example contains duplicate IDs.');
    for (const label of text.matchAll(/<label\b[^>]*\bfor=["']([^"']+)["']/g)) if (!ids.includes(label[1])) add('High', location, `Label targets missing ID ${label[1]}.`);
    for (const variable of text.matchAll(/var\((--[a-z0-9-]+)/g)) if (!customProperties.has(variable[1])) add('High', location, `Unknown custom property ${variable[1]}.`);
  }

  for (const file of files.filter((item) => item.endsWith('component.css'))) {
    const location = path.relative(root, file).split(path.sep).join('/');
    if (/!important/.test(read(file))) add('Medium', location, 'Component CSS uses !important.');
    for (const variable of read(file).matchAll(/var\((--[a-z0-9-]+)/g)) if (!customProperties.has(variable[1])) add('High', location, `Unknown custom property ${variable[1]}.`);
  }

  return findings;
}

function main() {
  const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
  try {
    const findings = audit(root);
    const order = ['Critical', 'High', 'Medium', 'Low', 'Info'];
    findings.sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity) || a.file.localeCompare(b.file));
    console.log(`# Static design-system audit: ${root}`);
    console.log('');
    console.log(`Findings: ${order.map((severity) => `${severity} ${findings.filter((item) => item.severity === severity).length}`).join(', ')}.`);
    console.log('Static checks only: runtime interaction, browser behavior, and assistive-technology certification require manual review.');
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

#!/usr/bin/env node
'use strict';

function fail(message, path = '') {
  throw new Error(path ? `${path}: ${message}` : message);
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isToken(node) {
  return isObject(node) && Object.prototype.hasOwnProperty.call(node, '$value');
}

function tokenPath(parts) {
  return parts.join('.');
}

function tokenAt(root, path) {
  return path.split('.').reduce((node, part) => (isObject(node) ? node[part] : undefined), root);
}

function referencePath(value) {
  if (typeof value !== 'string') return null;
  const match = value.match(/^\{([^{}]+)\}$/);
  return match ? match[1] : null;
}

function resolveReference(root, reference, resolving = []) {
  if (resolving.includes(reference)) fail(`circular token reference ${[...resolving, reference].join(' -> ')}`);
  const node = tokenAt(root, reference);
  if (!isToken(node)) fail(`reference {${reference}} does not target a token`);
  return resolveValue(root, node.$value, [...resolving, reference]);
}

function resolveValue(root, value, resolving = []) {
  const reference = referencePath(value);
  if (reference) return resolveReference(root, reference, resolving);
  if (Array.isArray(value)) return value.map((item) => resolveValue(root, item, resolving));
  if (isObject(value)) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, resolveValue(root, item, resolving)]));
  }
  return value;
}

function collectTokens(root) {
  const tokens = [];
  function visit(node, parts, inheritedType) {
    if (!isObject(node)) return;
    if (isToken(node)) {
      tokens.push({ path: tokenPath(parts), parts, node, type: node.$type || inheritedType });
      return;
    }
    const type = node.$type || inheritedType;
    for (const [key, value] of Object.entries(node)) {
      if (key.startsWith('$')) continue;
      visit(value, [...parts, key], type);
    }
  }
  visit(root, [], undefined);
  return tokens;
}

function requireObject(value, path, keys = []) {
  if (!isObject(value)) fail('expected an object', path);
  for (const key of keys) if (!Object.prototype.hasOwnProperty.call(value, key)) fail(`missing ${key}`, path);
}

function validateDimension(value, path) {
  requireObject(value, path, ['value', 'unit']);
  if (typeof value.value !== 'number' || !Number.isFinite(value.value) || value.value < 0) fail('dimension value must be a non-negative finite number', path);
  if (!['px', 'rem'].includes(value.unit)) fail('dimension unit must be px or rem', path);
}

function validateColor(value, path) {
  requireObject(value, path, ['colorSpace', 'components']);
  if (value.colorSpace !== 'srgb') fail('only srgb colors are supported by this demo generator', path);
  if (!Array.isArray(value.components) || value.components.length !== 3) fail('srgb color requires three components', path);
  for (const component of value.components) {
    if (typeof component !== 'number' || component < 0 || component > 1) fail('color components must be numbers from 0 to 1', path);
  }
  if (value.alpha !== undefined && (typeof value.alpha !== 'number' || value.alpha < 0 || value.alpha > 1)) fail('color alpha must be from 0 to 1', path);
  if (value.hex !== undefined && !/^#[0-9a-f]{6}$/i.test(value.hex)) fail('color hex fallback must contain six hex digits', path);
}

function validateDuration(value, path) {
  requireObject(value, path, ['value', 'unit']);
  if (typeof value.value !== 'number' || !Number.isFinite(value.value) || value.value < 0) fail('duration value must be a non-negative finite number', path);
  if (!['ms', 's'].includes(value.unit)) fail('duration unit must be ms or s', path);
}

function validateFontWeight(value, path) {
  if (typeof value !== 'number' && (typeof value !== 'string' || value.trim() === '')) fail('font weight must be a number or non-empty string', path);
}

function validateFontFamily(value, path) {
  if (typeof value === 'string' && value.trim()) return;
  if (Array.isArray(value) && value.length > 0 && value.every((item) => typeof item === 'string' && item.trim())) return;
  fail('font family must be a non-empty string or string array', path);
}

function validateCubicBezier(value, path) {
  if (!Array.isArray(value) || value.length !== 4 || value.some((item) => typeof item !== 'number' || !Number.isFinite(item))) fail('cubic bezier requires four finite numbers', path);
}

function validateBorder(value, path) {
  requireObject(value, path, ['width', 'style', 'color']);
  validateByType('dimension', value.width, `${path}.width`);
  if (typeof value.style !== 'string' || !value.style.trim()) fail('border style must be a non-empty string', path);
  validateByType('color', value.color, `${path}.color`);
}

function validateShadow(value, path) {
  const shadows = Array.isArray(value) ? value : [value];
  shadows.forEach((shadow, index) => {
    const shadowPath = Array.isArray(value) ? `${path}[${index}]` : path;
    requireObject(shadow, shadowPath, ['color', 'offsetX', 'offsetY', 'blur', 'spread']);
    validateByType('color', shadow.color, `${shadowPath}.color`);
    for (const key of ['offsetX', 'offsetY', 'blur', 'spread']) validateByType('dimension', shadow[key], `${shadowPath}.${key}`);
    if (shadow.inset !== undefined && typeof shadow.inset !== 'boolean') fail('shadow inset must be boolean', shadowPath);
  });
}

function validateTransition(value, path) {
  requireObject(value, path, ['duration', 'delay', 'timingFunction']);
  validateByType('duration', value.duration, `${path}.duration`);
  validateByType('duration', value.delay, `${path}.delay`);
  validateByType('cubicBezier', value.timingFunction, `${path}.timingFunction`);
}

function validateTypography(value, path) {
  requireObject(value, path, ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'lineHeight']);
  validateByType('fontFamily', value.fontFamily, `${path}.fontFamily`);
  validateByType('dimension', value.fontSize, `${path}.fontSize`);
  validateByType('fontWeight', value.fontWeight, `${path}.fontWeight`);
  validateByType('dimension', value.letterSpacing, `${path}.letterSpacing`);
  validateByType('number', value.lineHeight, `${path}.lineHeight`);
}

function validateByType(type, value, path) {
  switch (type) {
    case 'color': return validateColor(value, path);
    case 'dimension': return validateDimension(value, path);
    case 'duration': return validateDuration(value, path);
    case 'fontWeight': return validateFontWeight(value, path);
    case 'fontFamily': return validateFontFamily(value, path);
    case 'cubicBezier': return validateCubicBezier(value, path);
    case 'number':
      if (typeof value !== 'number' || !Number.isFinite(value)) fail('number value must be finite', path);
      return;
    case 'border': return validateBorder(value, path);
    case 'shadow': return validateShadow(value, path);
    case 'transition': return validateTransition(value, path);
    case 'typography': return validateTypography(value, path);
    default: fail(`unsupported token type ${type || '(missing)'}`, path);
  }
}

function validateTokens(root) {
  if (!isObject(root)) fail('token document must be an object');
  const tokens = collectTokens(root);
  if (tokens.length === 0) fail('token document contains no tokens');
  const names = new Set();
  for (const token of tokens) {
    if (!token.type) fail('token has no determinable type', token.path);
    if (!/^[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*$/.test(token.path)) fail('token path contains unsupported characters', token.path);
    const folded = token.path.toLowerCase();
    if (names.has(folded)) fail('duplicate token path after case folding', token.path);
    names.add(folded);
    const value = resolveValue(root, token.node.$value, [token.path]);
    validateByType(token.type, value, token.path);
  }
  return tokens;
}

function formatNumber(value) {
  return String(Number(value.toFixed(8)));
}

function quoteFont(name) {
  const generic = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded']);
  return generic.has(name.toLowerCase()) ? name : `"${name.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

function formatColor(value) {
  if (!value.alpha || value.alpha === 1) {
    return value.hex || `rgb(${value.components.map((part) => Math.round(part * 255)).join(' ')})`;
  }
  return `rgb(${value.components.map((part) => Math.round(part * 255)).join(' ')} / ${formatNumber(value.alpha)})`;
}

function formatValue(type, value) {
  switch (type) {
    case 'color': return formatColor(value);
    case 'dimension': return `${formatNumber(value.value)}${value.unit}`;
    case 'duration': return `${formatNumber(value.value)}${value.unit}`;
    case 'fontWeight': return String(value);
    case 'fontFamily': return (Array.isArray(value) ? value : [value]).map(quoteFont).join(', ');
    case 'cubicBezier': return `cubic-bezier(${value.map(formatNumber).join(', ')})`;
    case 'number': return formatNumber(value);
    case 'border': return `${formatValue('dimension', value.width)} ${value.style} ${formatValue('color', value.color)}`;
    case 'shadow': {
      const shadows = Array.isArray(value) ? value : [value];
      return shadows.map((shadow) => `${shadow.inset ? 'inset ' : ''}${formatValue('dimension', shadow.offsetX)} ${formatValue('dimension', shadow.offsetY)} ${formatValue('dimension', shadow.blur)} ${formatValue('dimension', shadow.spread)} ${formatValue('color', shadow.color)}`).join(', ');
    }
    case 'transition': return `${formatValue('duration', value.duration)} ${formatValue('cubicBezier', value.timingFunction)} ${formatValue('duration', value.delay)}`;
    default: fail(`no CSS formatter for token type ${type}`);
  }
}

function cssName(parts) {
  return `--${parts.map((part) => part.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase()).join('-')}`;
}

function declarationsForToken(root, token) {
  const value = resolveValue(root, token.node.$value, [token.path]);
  const base = cssName(token.parts);
  if (token.type !== 'typography') return [[base, formatValue(token.type, value)]];
  return [
    [`${base}-font-family`, formatValue('fontFamily', value.fontFamily)],
    [`${base}-font-size`, formatValue('dimension', value.fontSize)],
    [`${base}-font-weight`, formatValue('fontWeight', value.fontWeight)],
    [`${base}-letter-spacing`, formatValue('dimension', value.letterSpacing)],
    [`${base}-line-height`, formatValue('number', value.lineHeight)]
  ];
}

function generateDeclarations(root) {
  const tokens = validateTokens(root);
  const declarations = tokens.flatMap((token) => declarationsForToken(root, token));
  const seen = new Set();
  for (const [property] of declarations) {
    if (seen.has(property)) fail(`generated custom property collision ${property}`);
    seen.add(property);
  }
  return declarations;
}

function renderCss(declarations, template) {
  const lines = ['/* Generated by scripts/generate-css.js. Do not edit manually. */', '', ':root {'];
  let group = '';
  for (const [property, value] of declarations) {
    if (/[;{}]/.test(value)) fail(`generated value for ${property} contains a forbidden delimiter`);
    const nextGroup = property.split('-').slice(2, 4).join('-');
    if (group && nextGroup !== group) lines.push('');
    group = nextGroup;
    lines.push(`  ${property}: ${value};`);
  }
  lines.push('}', '');
  if (template) lines.push('/* Shared structural styles from scripts/style-template.css. */', template.trim(), '');
  return `${lines.join('\n').replace(/\n{3,}/g, '\n\n')}`;
}

module.exports = {
  fail,
  isObject,
  isToken,
  collectTokens,
  resolveValue,
  validateTokens,
  generateDeclarations,
  renderCss,
  formatColor,
  formatNumber
};

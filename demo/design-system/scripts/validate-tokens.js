#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { validateTokens } = require('./token-tools');

const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'design-tokens.json'));

try {
  const tokens = validateTokens(JSON.parse(fs.readFileSync(file, 'utf8')));
  const types = [...new Set(tokens.map((token) => token.type))].sort();
  console.log(`PASS: ${path.relative(process.cwd(), file)} is structurally valid for Design Tokens 2025.10 subset.`);
  console.log(`Tokens: ${tokens.length}; types: ${types.join(', ')}.`);
  console.log('NOT CHECKED: visual quality, platform suitability, contrast, or complete accessibility.');
} catch (error) {
  console.error(`FAIL: ${error.message}`);
  process.exitCode = 1;
}

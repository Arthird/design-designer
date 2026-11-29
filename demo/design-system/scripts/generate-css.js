#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { generateDeclarations, renderCss } = require('./token-tools');

function generateFiles({ tokenFile, templateFile, outputFile }) {
  const tokens = JSON.parse(fs.readFileSync(tokenFile, 'utf8'));
  const template = fs.existsSync(templateFile) ? fs.readFileSync(templateFile, 'utf8') : '';
  const declarations = generateDeclarations(tokens);
  const css = renderCss(declarations, template);
  fs.mkdirSync(path.dirname(outputFile), { recursive: true });
  fs.writeFileSync(outputFile, css, 'utf8');
  return { declarations: declarations.length, css };
}

function main() {
  const root = path.resolve(__dirname, '..');
  const options = {
    tokenFile: path.resolve(process.argv[2] || path.join(root, 'design-tokens.json')),
    outputFile: path.resolve(process.argv[3] || path.join(root, 'style.css')),
    templateFile: path.join(__dirname, 'style-template.css')
  };
  try {
    const result = generateFiles(options);
    console.log(`Generated ${path.relative(process.cwd(), options.outputFile)} with ${result.declarations} custom properties.`);
  } catch (error) {
    console.error(`FAIL: ${error.message}`);
    process.exitCode = 1;
  }
}

if (require.main === module) main();

module.exports = { generateFiles };

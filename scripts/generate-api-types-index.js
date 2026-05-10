#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const schemaPath = path.join(__dirname, '..', 'core', 'api-types', 'openapi.json');
const indexPath = path.join(__dirname, '..', 'core', 'api-types', 'index.ts');
const apiTypesDir = path.dirname(indexPath);

const isValidTypeName = name => /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name);
function main() {
  if (!fs.existsSync(schemaPath)) {
    throw new Error(`Missing ${schemaPath}. Run \"npm run api:schema:pull\" first.`);
  }

  const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
  const schemaNames = Object.keys(schema?.components?.schemas ?? {}).sort((a, b) => a.localeCompare(b));
  const validNames = schemaNames.filter(isValidTypeName);
  const lines = [
    "import type { components } from './generated';",
    '',
    "type ApiSchemas = components['schemas'];",
  ];

  if (validNames.length > 0) {
    lines.push('');
    lines.push('// Schema aliases derived from OpenAPI component names');
    for (const schemaName of validNames) {
      lines.push(`export type ${schemaName} = ApiSchemas['${schemaName}'];`);
    }
  }

  if (validNames.length === 0) {
    lines.push('');
    lines.push('// No valid schema aliases were found in OpenAPI components.');
  }

  lines.push('');

  fs.mkdirSync(apiTypesDir, { recursive: true });
  fs.writeFileSync(indexPath, lines.join('\n'), 'utf8');
  console.log(`Generated ${validNames.length} schema aliases.`);
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

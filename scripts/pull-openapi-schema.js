#!/usr/bin/env node

/**
 * Downloads the backend OpenAPI schema.
 *
 * Usage: node scripts/pull-openapi-schema.js [outputPath]
 * The optional output path is relative to the project root and defaults to
 * core/api-types/openapi.json. The source URL comes from OPENAPI_SCHEMA_URL.
 */

const fs = require('fs');
const path = require('path');

const projectRoot = path.join(__dirname, '..');
const defaultUrl = 'http://localhost:3005/api/docs-json';
const defaultOutputPath = path.join('core', 'api-types', 'openapi.json');
const schemaUrl = process.env.OPENAPI_SCHEMA_URL || defaultUrl;
const outputPath = path.resolve(
  projectRoot,
  process.argv[2] || defaultOutputPath
);

async function main() {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  const res = await fetch(schemaUrl);
  if (!res.ok) {
    throw new Error(
      `Failed to fetch schema from ${schemaUrl}. Status: ${res.status} ${res.statusText}`
    );
  }

  const text = await res.text();
  if (!text || !text.trim()) {
    throw new Error(`Schema response from ${schemaUrl} is empty.`);
  }

  fs.writeFileSync(outputPath, text, 'utf8');
  console.log(`Saved OpenAPI schema to ${outputPath}`);
  console.log(`Source URL: ${schemaUrl}`);
}

main().catch(error => {
  console.error(error.message);
  process.exit(1);
});

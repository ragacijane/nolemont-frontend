#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const defaultUrl = 'http://localhost:3003/api-json';
const schemaUrl = process.env.OPENAPI_SCHEMA_URL || defaultUrl;
const outputPath = path.join(__dirname, '..', 'core', 'api-types', 'openapi.json');

async function main() {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  const res = await fetch(schemaUrl);
  if (!res.ok) {
    throw new Error(`Failed to fetch schema from ${schemaUrl}. Status: ${res.status} ${res.statusText}`);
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

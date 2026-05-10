#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('📚 Next.js Starter Documentation Updater\n');

// Check if docs directory exists
const docsDir = path.join(__dirname, '..', 'docs');
if (!fs.existsSync(docsDir)) {
  fs.mkdirSync(docsDir, { recursive: true });
}

try {
  console.log('🔄 Generating API documentation...');
  execSync('npm run docs:generate', { stdio: 'inherit' });

  console.log('\n✅ Documentation generated successfully!');
  console.log('\n📖 Available documentation:');
  console.log('   • API Reference: ./docs/api/index.html');
  console.log('   • Project Docs: ./docs/README.md');

  console.log('\n🚀 To view documentation:');
  console.log('   • npm run docs:serve    # Serve docs locally');
  console.log('   • npm run docs:watch    # Watch mode for development');

  console.log('\n💡 Tips:');
  console.log('   • Add JSDoc comments to your functions for better docs');
  console.log('   • Use @category tags to organize documentation');
  console.log('   • Include @example tags for usage examples');
} catch (error) {
  console.error('❌ Error generating documentation:', error.message);
  process.exit(1);
}

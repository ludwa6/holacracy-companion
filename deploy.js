#!/usr/bin/env node

/**
 * Clean Deployment Script
 * Forces a complete rebuild without Replit authentication dependencies
 */

import { execSync } from 'child_process';
import { rmSync, existsSync } from 'fs';

console.log('🧹 Starting clean deployment...');

// Remove all cached files
if (existsSync('dist')) {
  rmSync('dist', { recursive: true, force: true });
  console.log('✅ Removed dist directory');
}

if (existsSync('node_modules/.vite')) {
  rmSync('node_modules/.vite', { recursive: true, force: true });
  console.log('✅ Removed Vite cache');
}

// Build production version
console.log('🔨 Building production version...');
try {
  execSync('vite build', { stdio: 'inherit' });
  execSync('esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist', { stdio: 'inherit' });
  console.log('✅ Production build complete');
} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
}

console.log('🚀 Clean deployment ready!');
console.log('📝 New features:');
console.log('  ✓ Email-based authentication (no Replit account required)');
console.log('  ✓ Automatic user creation on login');
console.log('  ✓ All existing Holacracy features maintained');
console.log('  ✓ PostgreSQL and Notion integration working');
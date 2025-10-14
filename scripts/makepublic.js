import { cp, rm, writeFile } from 'fs/promises';
import { existsSync } from 'fs';

const publicDistPath = './public/dist';
const distPath = './dist';
const noJekyllPath = './public/.nojekyll';
const publicGitignorePath = './public/.gitignore';

async function copyDist() {
  try {
    // Remove old public/dist if it exists
    if (existsSync(publicDistPath)) {
      console.log('🗑️  Removing old public/dist...');
      await rm(publicDistPath, { recursive: true, force: true });
    }

    // Copy dist to public/dist
    console.log('📦 Copying dist to public/dist...');
    await cp(distPath, publicDistPath, { recursive: true });
    
    // Create .nojekyll file to prevent GitHub Pages from ignoring files
    console.log('📝 Creating .nojekyll file...');
    await writeFile(noJekyllPath, '');
    
    // Create empty .gitignore in public so gh-pages doesn't use root .gitignore
    console.log('📝 Creating public/.gitignore...');
    await writeFile(publicGitignorePath, '# This file intentionally left empty for gh-pages deployment\n');
    
    console.log('✅ Build copied to public/dist successfully!');
  } catch (error) {
    console.error('❌ Error copying dist:', error);
    process.exit(1);
  }
}

copyDist();

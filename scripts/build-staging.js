const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const stagingDir = path.join(root, 'packages/electron/dist/_staging');
const tempDir = path.join(root, '.temp-pack');

console.log('Cleaning up...');
fs.rmSync(stagingDir, { recursive: true, force: true });
fs.rmSync(tempDir, { recursive: true, force: true });
fs.mkdirSync(stagingDir, { recursive: true });
fs.mkdirSync(tempDir, { recursive: true });

console.log('Packing shared workspace...');
execSync('npm pack', { cwd: path.join(root, 'packages/shared'), stdio: 'inherit' });
const sharedTgz = fs.readdirSync(path.join(root, 'packages/shared')).find(f => f.endsWith('.tgz'));
fs.renameSync(path.join(root, 'packages/shared', sharedTgz), path.join(tempDir, 'shared.tgz'));

console.log('Copying backend to staging...');
fs.copyFileSync(path.join(root, 'packages/backend/package.json'), path.join(stagingDir, 'package.json'));
fs.cpSync(path.join(root, 'packages/backend/dist'), path.join(stagingDir, 'dist'), { recursive: true });
if (fs.existsSync(path.join(root, 'packages/backend/dev.db'))) {
  fs.copyFileSync(path.join(root, 'packages/backend/dev.db'), path.join(stagingDir, 'dev.db'));
}

console.log('Configuring staging package.json...');
const pkgPath = path.join(stagingDir, 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
pkg.dependencies['shared'] = `file:${path.resolve(tempDir, 'shared.tgz').replace(/\\/g, '/')}`;
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2));

console.log('Installing production dependencies in staging...');
execSync('npm install --omit=dev --no-audit --no-fund', { cwd: stagingDir, stdio: 'inherit' });

console.log('Staging complete!');

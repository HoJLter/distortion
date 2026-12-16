import { execSync, execFileSync } from 'node:child_process';

let version = '0.0.0-dev';

try {
    version = execSync(
        'git describe --tags --exact-match --match "v[0-9]*"',
        {
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'ignore']
        }
    ).trim().replace(/^v/, '');
} catch {
    // Development build
}

console.log(`Building Ordox ${version}...`);

execSync('npm run build -- --base-href ./', {
    cwd: '../frontend',
    stdio: 'inherit'
});

execSync('npm run build', {
    stdio: 'inherit'
});

execFileSync(process.execPath, [
    'node_modules/electron-builder/cli.js',
    '--publish',
    'never',
    `--config.extraMetadata.version=${version}`
], {
    stdio: 'inherit'
});

console.log(`Ordox ${version} successfully built!`);

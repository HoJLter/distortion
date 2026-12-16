import { execSync } from 'node:child_process';

let version = '0.0.0-dev';

try {
    version = execSync(
        'git describe --tags --exact-match --match "v[0-9]*"',
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    ).trim().replace(/^v/, '');
} catch {
    // Development build
}


execSync('npm run build -- --base-href ./', {
    cwd: '../frontend',
    stdio: 'inherit'
});

execSync('npm run build', {
    stdio: 'inherit'
});

execSync(`npx electron-builder --config.extraMetadata.version=${version}`, {
    stdio: 'inherit'
});


import { execSync } from 'node:child_process';

execSync('npm run build -- --base-href ./', {
    cwd: '../frontend',
    stdio: 'inherit'
});

execSync('npm run build', {
    stdio: 'inherit'
});

execSync('npx electron-builder --win', {
    stdio: 'inherit'
});

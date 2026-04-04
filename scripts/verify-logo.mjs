import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const phaseArg = args.find((arg) => arg.startsWith('--phase='));
const phase = phaseArg ? phaseArg.split('=')[1] : 'general';

const root = process.cwd();
const logoPath = path.join(root, 'public', 'Image', 'logo.png');
const manifestPath = path.join(root, 'public', 'build', 'manifest.json');
const buildAssetsPath = path.join(root, 'public', 'build', 'assets');

function fail(message) {
    console.error(`[verify-logo:${phase}] ${message}`);
    process.exit(1);
}

if (!fs.existsSync(logoPath)) {
    fail('File public/Image/logo.png tidak ditemukan.');
}

const stat = fs.statSync(logoPath);
if (!stat.isFile() || stat.size <= 0) {
    fail('File public/Image/logo.png tidak valid atau kosong.');
}

if (phase === 'postbuild' || phase === 'general') {
    if (!fs.existsSync(logoPath)) {
        fail('File public/Image/logo.png hilang setelah build.');
    }

    if (fs.existsSync(manifestPath)) {
        let hasStaticLogoReference = false;

        if (fs.existsSync(buildAssetsPath)) {
            const assetFiles = fs.readdirSync(buildAssetsPath).filter((name) => name.endsWith('.js') || name.endsWith('.css'));
            for (const fileName of assetFiles) {
                const filePath = path.join(buildAssetsPath, fileName);
                const content = fs.readFileSync(filePath, 'utf8');
                if (content.includes('/Image/logo.png')) {
                    hasStaticLogoReference = true;
                    break;
                }
            }
        }

        if (!hasStaticLogoReference) {
            fail('Referensi statis /Image/logo.png tidak ditemukan pada hasil build assets.');
        }
    }
}

console.log(`[verify-logo:${phase}] OK - public/Image/logo.png tersedia dan tidak diproses ulang.`);

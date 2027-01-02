#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEST="${1:-$ROOT/dist/Writheon-PWA}"
STAGE="$DEST"

rm -rf "$STAGE"
mkdir -p "$STAGE/cloudflare-groq-gateway" "$STAGE/assets/fonts" "$STAGE/icons" "$STAGE/vendor"

# The release package must contain all local PDF libraries and static font faces.
if [[ ! -s "$ROOT/vendor/pdf-lib-1.17.1.min.js" || ! -s "$ROOT/vendor/pdf-lib-fontkit-1.1.1.umd.min.js" || ! -s "$ROOT/assets/fonts/NotoSerif-Regular.ttf" || ! -s "$ROOT/assets/fonts/NotoSerif-Bold.ttf" || ! -s "$ROOT/assets/fonts/NotoSerif-Italic.ttf" || ! -s "$ROOT/assets/fonts/NotoSerif-BoldItalic.ttf" ]]; then
  bash "$ROOT/scripts/build-print-assets.sh"
fi

# Runtime files loaded by index.html, manifest.webmanifest and service-worker.js.
RUNTIME_FILES=(
  index.html
  writheon-premium-layout-1.0.0.css
  manifest.webmanifest
  service-worker.js
  writheon-core-1.5.0.js
  writheon-export-1.6.0.js
  writheon-manuscript-normalizer-1.0.0.js
  writheon-print-pdf-1.0.0.js
  writheon-print-pdf-2.0.0.js
  writheon-backup-1.0.0.js
  writheon-navigation-1.0.0.js
  writheon-storage-1.0.0.js
  writheon-notifications-1.0.0.js
  writheon-progress-1.0.0.js
  writheon-recovery-1.0.0.js
)

for file in "${RUNTIME_FILES[@]}"; do
  test -s "$ROOT/$file" || { echo "Missing required PWA file: $file" >&2; exit 1; }
  cp "$ROOT/$file" "$STAGE/$file"
done

# Ship the pinned PDF libraries and all four static, licensed font faces.
for file in vendor/pdf-lib-1.17.1.min.js vendor/pdf-lib-fontkit-1.1.1.umd.min.js vendor/LICENSE-pdf-lib.txt vendor/LICENSE-fontkit.txt; do
  test -s "$ROOT/$file" || { echo "Missing local PDF renderer dependency: $file" >&2; exit 1; }
  cp "$ROOT/$file" "$STAGE/$file"
done
for file in assets/fonts/NotoSerif-Regular.ttf assets/fonts/NotoSerif-Bold.ttf assets/fonts/NotoSerif-Italic.ttf assets/fonts/NotoSerif-BoldItalic.ttf assets/fonts/OFL.txt assets/fonts/BUILD-MANIFEST.json; do
  test -s "$ROOT/$file" || { echo "Missing licensed PDF font asset: $file" >&2; exit 1; }
  cp "$ROOT/$file" "$STAGE/$file"
done

# Ship the exact owner-approved master artwork and proportional install icons.
BRAND_FILES=(
  assets/writheon-logo-master.png
  icons/writheon-icon-192.png
  icons/writheon-icon-512.png
  icons/writheon-icon-maskable-512.png
)
for file in "${BRAND_FILES[@]}"; do
  test -s "$ROOT/$file" || { echo "Missing required approved brand asset: $file" >&2; exit 1; }
  cp "$ROOT/$file" "$STAGE/$file"
done

# Include only deployable gateway source/configuration, never Wrangler's local state.
cp "$ROOT/cloudflare-groq-gateway/worker.js" "$STAGE/cloudflare-groq-gateway/worker.js"
cp "$ROOT/cloudflare-groq-gateway/wrangler.toml" "$STAGE/cloudflare-groq-gateway/wrangler.toml"

for file in README.md USER_GUIDE.md FAQ_1.5.0.md THIRD_PARTY_SETUP.md THIRD_PARTY_NOTICES.md DEPLOYMENT.md; do
  test -s "$ROOT/$file" && cp "$ROOT/$file" "$STAGE/$file"
done

cat > "$STAGE/INSTALL-ON-ANDROID.txt" <<'EOF'
WRITHEON — ANDROID PWA INSTALLATION

Writheon is an installable Progressive Web App (PWA), not an APK.
Use the hosted HTTPS website; opening index.html directly from Downloads
does not support service workers or installation.

INSTALL ON ANDROID
1. Open the Writheon HTTPS address in Chrome while online.
2. Wait for the app to finish loading and its service worker to become ready.
   The first successful online visit caches the app shell and approved artwork.
3. Use the Install Writheon banner when Chrome offers the install prompt.
   If no banner prompt appears, open Chrome's ⋮ menu and choose
   Install app or Add to Home screen.
4. Confirm the installation and launch Writheon from the home screen/app list.
5. Test opening the app offline after the first online visit.

AI manuscript generation and Prompt-to-Publishing require an internet
connection and a separately configured AI provider/gateway. Project data
is stored locally in the browser; export backups regularly.

This is an installable preview build. Physical Samsung-device acceptance,
live AI-provider validation, production print preflight and publisher
acceptance are still separate release checks. Installation does not mean
the product has production or publisher approval.

This package does not include a deployed AI backend or provider API key.
See THIRD_PARTY_SETUP.md before configuring an AI connection.
EOF

# Fail the build if a required manifest/service-worker asset is missing.
node - "$STAGE" <<'NODE'
const fs = require('node:fs');
const path = require('node:path');
const root = process.argv[2];
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'service-worker.js'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
const crypto = require('node:crypto');
const logo = fs.readFileSync(path.join(root, 'assets/writheon-logo-master.png'));
const logoSha256 = crypto.createHash('sha256').update(logo).digest('hex');
if (logoSha256 !== '89d08ac0c33398609a3d81d16d7f13e73326870660d07c20fe36fb92fc170b0c') throw new Error('Approved Writheon logo checksum mismatch: ' + logoSha256);
if (!html.includes('assets/writheon-logo-master.png') || !html.includes('FINAL_HOME_ICON_APPROVED=true')) throw new Error('App does not reference the verified approved logo or install gate.');
if (!Array.isArray(manifest.icons) || manifest.icons.length !== 3) throw new Error('Manifest must contain all three approved PWA icons.');
const refs = [
  ...[...html.matchAll(/<script[^>]+src=["']([^"']+)["']/g)].map(x => x[1]),
  ...[...sw.matchAll(/['"]\.\/(.*?)['"]/g)].map(x => x[1]).filter(Boolean),
  ...manifest.icons.map(x => x.src.replace(/^\.\//, ''))
];
const missing = [...new Set(refs)].filter(ref => {
  const target = path.join(root, ref);
  return !fs.existsSync(target) || !fs.statSync(target).isFile();
});
if (missing.length) {
  console.error('PWA package is missing referenced assets:', missing.join(', '));
  process.exit(1);
}
if (manifest.display !== 'standalone') throw new Error('PWA manifest is not standalone.');
for (const file of ['writheon-print-pdf-2.0.0.js','vendor/pdf-lib-1.17.1.min.js','vendor/pdf-lib-fontkit-1.1.1.umd.min.js','assets/fonts/NotoSerif-Regular.ttf','assets/fonts/NotoSerif-Bold.ttf','assets/fonts/NotoSerif-Italic.ttf','assets/fonts/NotoSerif-BoldItalic.ttf','assets/fonts/OFL.txt','assets/fonts/BUILD-MANIFEST.json']) {
  if (!fs.existsSync(path.join(root,file))) throw new Error('Missing embedded-font PDF runtime asset: '+file);
}
console.log('PWA package assets verified:', [...new Set(refs)].length, 'references.');
NODE

test -s "$STAGE/index.html"
test -s "$STAGE/manifest.webmanifest"
test -s "$STAGE/service-worker.js"
echo "Writheon PWA release folder created: $STAGE"

#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEST="${1:-$ROOT/dist/Writheon-PWA}"
STAGE="$DEST"

rm -rf "$STAGE"
mkdir -p "$STAGE/cloudflare-groq-gateway"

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

# Include only deployable gateway source/configuration, never Wrangler's local state.
cp "$ROOT/cloudflare-groq-gateway/worker.js" "$STAGE/cloudflare-groq-gateway/worker.js"
cp "$ROOT/cloudflare-groq-gateway/wrangler.toml" "$STAGE/cloudflare-groq-gateway/wrangler.toml"

for file in README.md USER_GUIDE.md FAQ_1.5.0.md THIRD_PARTY_SETUP.md DEPLOYMENT.md; do
  test -s "$ROOT/$file" && cp "$ROOT/$file" "$STAGE/$file"
done

cat > "$STAGE/INSTALL-ON-ANDROID.txt" <<'EOF'
WRITHEON — ANDROID PREVIEW / INSTALLATION STATUS

IMPORTANT: Writheon is a Progressive Web App (PWA), not an APK.

THIS BUILD IS NOT YET READY FOR HOME-SCREEN INSTALLATION.
The approved Writheon app emblem has not yet been embedded and verified.
The manifest intentionally ships with no app icons, and Writheon keeps
its installation prompt disabled. Do not treat Chrome's Install app or
Add to Home screen menu as a supported installation path for this build.

You may host the package on an HTTPS static website for preview and
testing. Keep every package file together in the same folder. Do not
open index.html directly from your phone's Downloads folder.

The service worker requires HTTPS (localhost is permitted only for
development). After the first successful online visit, the app shell
can be cached for offline reopening. AI features require internet and
a separately configured AI provider/gateway.

INSTALLATION INSTRUCTIONS WILL BE UPDATED AFTER THE APPROVED EMBLEM
IS INTEGRATED, THE MANIFEST ICONS ARE VERIFIED, AND THE FINAL PWA
INSTALLATION TEST PASSES.

PROJECT DATA IS LOCAL TO THE BROWSER/DEVICE. Export backups regularly.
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
console.log('PWA package assets verified:', [...new Set(refs)].length, 'references.');
NODE

test -s "$STAGE/index.html"
test -s "$STAGE/manifest.webmanifest"
test -s "$STAGE/service-worker.js"
echo "Writheon PWA release folder created: $STAGE"

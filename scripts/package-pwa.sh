#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEST="${1:-$ROOT/dist/Writheon-PWA}"

rm -rf "$DEST"
mkdir -p "$DEST/cloudflare-groq-gateway" "$DEST/scripts"

# Only files required to run the PWA are copied into the deployable folder.
RUNTIME_FILES=(
  index.html
  manifest.webmanifest
  service-worker.js
  writheon-core-1.5.0.js
  writheon-export-1.6.0.js
  writheon-preflight-1.0.0.js
  writheon-storage-1.0.0.js
  writheon-notifications-1.0.0.js
  writheon-logo.svg
  writheon-symbol.svg
  writheon-app-icon.svg
  writheon-icon-192.png
  writheon-icon-512.png
  writheon-icon-maskable-512.png
)

for file in "${RUNTIME_FILES[@]}"; do
  test -s "$ROOT/$file" || { echo "Missing required PWA file: $file" >&2; exit 1; }
  cp "$ROOT/$file" "$DEST/$file"
done

DOC_FILES=(
  README.md
  USER_GUIDE.md
  FAQ_1.5.0.md
  THIRD_PARTY_SETUP.md
  DEPLOYMENT.md
)

for file in "${DOC_FILES[@]}"; do
  test -s "$ROOT/$file" && cp "$ROOT/$file" "$DEST/$file"
done

# Deployable backend source and Durable Object configuration (no secrets).
for file in worker.js web-push.js wrangler.toml; do
  test -s "$ROOT/cloudflare-groq-gateway/$file" || { echo "Missing gateway file: $file" >&2; exit 1; }
  cp "$ROOT/cloudflare-groq-gateway/$file" "$DEST/cloudflare-groq-gateway/$file"
done

# Safe local VAPID key generation utility; emits secrets to stdout and writes no files.
test -s "$ROOT/scripts/generate-vapid-keys.mjs" || { echo "Missing VAPID key generator." >&2; exit 1; }
cp "$ROOT/scripts/generate-vapid-keys.mjs" "$DEST/scripts/generate-vapid-keys.mjs"

cat > "$DEST/INSTALL-ON-ANDROID.txt" <<'EOF'
WRITHEON — ANDROID INSTALLATION

IMPORTANT: Writheon is a Progressive Web App (PWA), not an APK.

1. Extract this package once. Keep all files together in the same folder.
2. Upload the CONTENTS of this folder to an HTTPS static website.
   Do not open index.html directly from your phone's Downloads folder.
3. On Android, open the website address in Chrome while online.
4. Wait for Writheon to load and the service worker to install.
5. Use Chrome's menu > Install app (or Add to Home screen, depending on version).
6. Launch Writheon from its new home-screen icon.

The service worker and PWA installation require HTTPS (localhost is
permitted only for development). The app shell can work offline after
the first successful online load. AI features require internet and a
separately configured AI provider/gateway.

PROJECT DATA IS LOCAL TO THE BROWSER/DEVICE. Export backups regularly.
This package does not include a deployed AI backend or provider API key.
See THIRD_PARTY_SETUP.md before configuring an AI connection.

OPTIONAL NOTIFICATIONS

After the personal Worker is deployed with all three VAPID secrets, open Writheon > Settings > Progress notifications. Allow browser notifications, then select Enable this device for background push. Check the displayed status. Push delivery has not yet been physically verified on Android and depends on browser/Android notification settings, battery restrictions and network availability. If it is not configured, reopen Writheon and check background tasks manually.
EOF

# Fail the build if any runtime asset referenced by the app, service worker
# or manifest is missing from the clean deployment folder.
node - "$DEST" <<'NODE'
const fs = require('node:fs');
const path = require('node:path');
const root = process.argv[2];
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'service-worker.js'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
const references = [
  ...[...html.matchAll(/<script[^>]+src=["']([^"']+)["']/g)].map(match => match[1]),
  ...[...sw.matchAll(/["']\.\/(.*?)["']/g)].map(match => match[1]).filter(Boolean),
  ...manifest.icons.map(icon => icon.src.replace(/^\.\//, ''))
];
const missing = [...new Set(references)].filter(reference => {
  const target = path.join(root, reference);
  return !fs.existsSync(target) || !fs.statSync(target).isFile();
});
if (missing.length) {
  console.error('PWA package is missing referenced assets:', missing.join(', '));
  process.exit(1);
}
if (manifest.display !== 'standalone') throw new Error('PWA manifest is not standalone.');
console.log('PWA package assets verified:', [...new Set(references)].length, 'references.');
NODE

test -s "$DEST/index.html"
test -s "$DEST/manifest.webmanifest"
test -s "$DEST/service-worker.js"
echo "Writheon PWA release folder created: $DEST"

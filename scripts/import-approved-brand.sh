#!/usr/bin/env bash
set -euo pipefail
LOGO_URL="https://github.com/user-attachments/assets/4d59dd5c-2f6b-48ea-8e77-7400c45ee90c"
EXPECTED="89d08ac0c33398609a3d81d16d7f13e73326870660d07c20fe36fb92fc170b0c"
curl --fail --location --retry 3 --retry-delay 2 "$LOGO_URL" -o "$RUNNER_TEMP/writheon-logo.png"
printf '%s  %s\n' "$EXPECTED" "$RUNNER_TEMP/writheon-logo.png" | sha256sum --check -
python -m pip install --disable-pip-version-check Pillow
python - <<'PY'
from pathlib import Path
from PIL import Image
import hashlib,json,os,re
root=Path.cwd()
src=Path(os.environ["RUNNER_TEMP"])/"writheon-logo.png"
data=src.read_bytes()
expected="89d08ac0c33398609a3d81d16d7f13e73326870660d07c20fe36fb92fc170b0c"
if hashlib.sha256(data).hexdigest()!=expected: raise SystemExit("Logo checksum mismatch")
im=Image.open(src)
if im.size!=(500,500) or im.mode!="RGBA": raise SystemExit("Unexpected logo format")
im.load()
assets=root/"assets"; icons=assets/"icons"; icons.mkdir(parents=True,exist_ok=True)
(assets/"writheon-logo-master.png").write_bytes(data)
for n in (192,512): im.resize((n,n),Image.Resampling.LANCZOS).save(icons/f"icon-{n}.png",optimize=True,compress_level=9)
mask=Image.new("RGBA",(512,512),(0,0,0,255))
mask.alpha_composite(im.resize((410,410),Image.Resampling.LANCZOS),(51,51))
mask.save(icons/"icon-maskable-512.png",optimize=True,compress_level=9)

mp=root/"manifest.webmanifest"; m=json.loads(mp.read_text())
m["icons"]=[
{"src":"./assets/icons/icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},
{"src":"./assets/icons/icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},
{"src":"./assets/icons/icon-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]
mp.write_text(json.dumps(m,ensure_ascii=False,indent=2)+"\n")

ip=root/"index.html"; h=ip.read_text()
old='<link rel="manifest" href="manifest.webmanifest">'; assert old in h
h=h.replace(old,old+'<link rel="icon" type="image/png" sizes="192x192" href="assets/icons/icon-192.png"><link rel="apple-touch-icon" href="assets/icons/icon-192.png">',1)
old='<header class="app-header"><div class="brand-emblem-slot brand-wordmark" aria-label="Writheon">Writheon</div><div class="header-actions">'
new='<header class="app-header"><div class="brand-emblem-slot" aria-label="Writheon"><img class="header-emblem brand-full-lockup" src="assets/writheon-logo-master.png" alt="Writheon — Create, Write, Publish" width="500" height="500"></div><div class="header-actions">'
assert old in h; h=h.replace(old,new,1)
h=h.replace("grid-template-columns:1fr auto 1fr;align-items:center;min-height:88px;","grid-template-columns:minmax(0,1fr) auto;align-items:center;min-height:88px;",1)
h=h.replace(".brand-emblem-slot{justify-self:start;display:flex;align-items:center}.brand-wordmark{",".brand-emblem-slot{justify-self:start;display:flex;align-items:center;min-width:0}.brand-full-lockup{display:block;width:clamp(150px,22vw,230px);height:auto;max-height:108px;object-fit:contain}.brand-wordmark{",1)
h=h.replace("grid-template-columns:54px 1fr auto;padding:10px 12px;min-height:72px;gap:8px}.header-emblem{width:48px;height:48px}","grid-template-columns:minmax(0,1fr) auto;padding:10px 12px;min-height:72px;gap:8px}.header-emblem{width:48px;height:48px}.brand-full-lockup{width:clamp(132px,40vw,180px);max-height:76px}",1)
h=h.replace("@media(max-width:420px){.header-emblem{width:42px;height:42px}","@media(max-width:420px){.header-emblem{width:42px;height:42px}.brand-full-lockup{width:132px;max-height:68px}",1)
h=h.replace("const FINAL_HOME_ICON_APPROVED=false; // Approved artwork is not embedded until the original, intact source image is available.","const FINAL_HOME_ICON_APPROVED=true; // Owner-approved original artwork is embedded and SHA-256 verified.")
h=h.replace("The header currently displays the Writheon wordmark only. Karl has supplied the exact approved Writheon logo source and its checksum has been verified, but the original image is still awaiting binary integration into the app; no substitute emblem is used.","The header displays the exact owner-approved Writheon artwork, unchanged as the source master. The same verified identity supplies the Android PWA icons.")
ip.write_text(h)

swp=root/"service-worker.js"; sw=swp.read_text().replace("const CACHE_NAME = 'writheon-shell-1.6.63';","const CACHE_NAME = 'writheon-shell-1.6.64';",1)
anchor="  './manifest.webmanifest',"; assert anchor in sw
sw=sw.replace(anchor,anchor+"\n  './assets/writheon-logo-master.png',\n  './assets/icons/icon-192.png',\n  './assets/icons/icon-512.png',\n  './assets/icons/icon-maskable-512.png',",1); swp.write_text(sw)

pp=root/"scripts/package-pwa.sh"; p=pp.read_text()
p=p.replace('mkdir -p "$STAGE/cloudflare-groq-gateway"','mkdir -p "$STAGE/cloudflare-groq-gateway" "$STAGE/assets"',1)
needle='cp "$ROOT/$file" "$STAGE/$file"\ndone'; assert needle in p
p=p.replace(needle,needle+'\n\ntest -s "$ROOT/assets/writheon-logo-master.png"\ntest -s "$ROOT/assets/icons/icon-192.png"\ntest -s "$ROOT/assets/icons/icon-512.png"\ntest -s "$ROOT/assets/icons/icon-maskable-512.png"\ncp -R "$ROOT/assets/." "$STAGE/assets/"',1)
a=p.index('cat > "$STAGE/INSTALL-ON-ANDROID.txt" <<\'EOF\''); b=p.index("\nEOF",a)+4
guide="""cat > "$STAGE/INSTALL-ON-ANDROID.txt" <<'EOF'
WRITHEON — ANDROID INSTALLATION

Writheon is a Progressive Web App (PWA), not an APK.

1. Host the complete Writheon-PWA folder on an HTTPS static website.
2. Open the hosted address in Android Google Chrome while online.
3. Wait for Writheon to load and its service worker to finish installing.
4. Tap the in-app Install Writheon control if Chrome provides the install prompt.
5. Otherwise open Chrome's ⋮ menu and choose Install app or Add to Home screen (wording varies).
6. Open Writheon from the home-screen icon. Revisit the hosted site online for updates.

If installation is not offered, confirm HTTPS, that the manifest and all three PNG icons load, and that Chrome has finished registering the service worker. Device support can vary.

The first online visit is required to cache the app shell for offline reopening. AI and online services require internet and a separately configured provider. Project data is stored locally; export backups regularly.
This package does not include a deployed AI backend or provider API key. See THIRD_PARTY_SETUP.md.
EOF"""
p=p[:a]+guide+p[b:]
old="if (manifest.display !== 'standalone') throw new Error('PWA manifest is not standalone.');\nconsole.log('PWA package assets verified:', [...new Set(refs)].length, 'references.');"
new="""if (manifest.display !== 'standalone') throw new Error('PWA manifest is not standalone.');
if (manifest.icons.length < 3) throw new Error('Verified install icons are missing.');
const crypto = require('node:crypto');
const logo = fs.readFileSync(path.join(root, 'assets/writheon-logo-master.png'));
if (crypto.createHash('sha256').update(logo).digest('hex') !== '89d08ac0c33398609a3d81d16d7f13e73326870660d07c20fe36fb92fc170b0c') throw new Error('Approved logo checksum mismatch.');
for (const icon of manifest.icons) {
 const file=path.join(root,icon.src.replace(/^\\.\\//,''));
 const png=fs.readFileSync(file);
 if(png.toString('hex',0,8)!=='89504e470d0a1a0a') throw new Error('Invalid PNG: '+icon.src);
 const size=icon.sizes.split('x').map(Number);
 if(png.readUInt32BE(16)!==size[0]||png.readUInt32BE(20)!==size[1]) throw new Error('Icon dimensions mismatch: '+icon.src);
}
if (!/FINAL_HOME_ICON_APPROVED=true/.test(html)) throw new Error('PWA install approval remains disabled.');
console.log('PWA package assets and approved icon checksums verified:', [...new Set(refs)].length, 'references.');"""
assert old in p; pp.write_text(p.replace(old,new,1))

tp=root/"tests/pwa-package.test.mjs"; t=tp.read_text()
t=t.replace("assert.ok(!names.includes('.wrangler'));","assert.ok(names.includes('assets'));\n    assert.ok(!names.includes('.wrangler'));",1)
t=t.replace("assert.deepEqual(manifest.icons,[],'no unapproved or damaged app icon is shipped');","assert.equal(manifest.icons.length,3,'verified install icons are present');\n    for (const icon of manifest.icons) assert.ok((await stat(join(output,icon.src.replace(/^\\.\\//,'')))).isFile());",1)
t=t.replace('assert.match(indexHtml,/class="brand-emblem-slot brand-wordmark"/);\n    assert.match(indexHtml,/Installation is paused until the approved Writheon app artwork is embedded/);\n    assert.doesNotMatch(indexHtml,/writheon-emblem\\.png/);','assert.match(indexHtml,/class="brand-emblem-slot"/);\n    assert.match(indexHtml,/src="assets\\/writheon-logo-master\\.png"/);\n    assert.match(indexHtml,/FINAL_HOME_ICON_APPROVED=true/);',1)
t=t.replace('assert.match(installGuide,/THIS BUILD IS NOT YET READY FOR HOME-SCREEN INSTALLATION/);\n    assert.match(installGuide,/manifest intentionally ships with no app icons/);\n    assert.match(installGuide,/INSTALLATION INSTRUCTIONS WILL BE UPDATED AFTER THE APPROVED EMBLEM/);\n    assert.doesNotMatch(installGuide,/choose Chrome menu > Install app/i);','assert.match(installGuide,/Open the hosted address in Android Google Chrome/i);\n    assert.match(installGuide,/Install app/i);\n    assert.doesNotMatch(installGuide,/THIS BUILD IS NOT YET READY FOR HOME-SCREEN INSTALLATION/);',1)
t=t.replace('assert.match(deploymentGuide,/Do not expect or test home-screen installation in this build/);\n    assert.doesNotMatch(deploymentGuide,/Chrome offers Install app\\/Add to Home screen/);','assert.match(deploymentGuide,/test home-screen installation/i);\n    assert.match(deploymentGuide,/manifest.*icons/i);',1)
tp.write_text(t)

(root/"tests/png-integrity.test.mjs").write_text("""import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
test('approved Writheon artwork and PWA icons remain intact', async () => {
 const index=await readFile('index.html','utf8');
 const manifest=JSON.parse(await readFile('manifest.webmanifest','utf8'));
 const sw=await readFile('service-worker.js','utf8');
 const master=await readFile('assets/writheon-logo-master.png');
 assert.equal(createHash('sha256').update(master).digest('hex'),'89d08ac0c33398609a3d81d16d7f13e73326870660d07c20fe36fb92fc170b0c');
 assert.equal(master.readUInt32BE(16),500); assert.equal(master.readUInt32BE(20),500);
 assert.match(index,/src="assets\\\\/writheon-logo-master\\\\.png"/);
 assert.match(index,/FINAL_HOME_ICON_APPROVED=true/);
 assert.equal(manifest.icons.length,3);
 for(const icon of manifest.icons){
  const file=icon.src.replace(/^\\\\.\\\\//,''); const png=await readFile(file);
  assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16),Number(icon.sizes.split('x')[0]));
  assert.equal(png.readUInt32BE(20),Number(icon.sizes.split('x')[1]));
  assert.ok(sw.includes('./'+file));
 }
});
""")
rp=root/"README.md"; r=rp.read_text()
r=r.replace("The current completion candidate is a hosted preview, not a final release. Its header uses the Writheon text wordmark only. The PWA manifest has no custom icons, and the direct install prompt is deliberately disabled until the exact owner-approved emblem is integrated and verified.","The completion candidate includes the exact owner-approved Writheon artwork in the application header and three verified Android PWA icons (192px, 512px and maskable 512px). The install control is enabled when the browser provides a valid install prompt.")
r=re.sub(r"The exact approved logo source has been recovered.*?Do not redraw, recolour, crop, distort or substitute the emblem\\.","The exact owner-approved logo is committed as assets/writheon-logo-master.png (500 × 500 RGBA PNG; SHA-256 89d08ac0c33398609a3d81d16d7f13e73326870660d07c20fe36fb92fc170b0c). The 192px, 512px and maskable 512px install icons are generated proportionally from that source. Do not redraw, recolour, crop, distort or substitute the approved master.",r,count=1,flags=re.S)
rp.write_text(r)
dp=root/"DEPLOYMENT.md"; d=dp.read_text()
d=d.replace("Open the preview URL over HTTPS on Android Chrome. Confirm the app loads and the service worker controls the page. Do not expect or test home-screen installation in this build: the approved emblem is not yet embedded, the manifest has no icons, and the install prompt is intentionally disabled.","Open the preview URL over HTTPS on Android Chrome. Confirm the app loads, the service worker controls the page, the approved artwork is visible, and all three manifest icons load. Test the in-app Install Writheon control and Chrome's Install app/Add to Home screen fallback.")
dp.write_text(d)
with (root/"FEATURE_STATUS.txt").open("a") as f:
 f.write("\\n\\n## Owner-approved brand integration — 31 December 2026\\n")
 f.write("- Exact 500×500 RGBA master committed at assets/writheon-logo-master.png; SHA-256 89d08ac0c33398609a3d81d16d7f13e73326870660d07c20fe36fb92fc170b0c.\\n")
 f.write("- Proportion-preserving 192px and 512px icons plus a 512px maskable variant generated from the verified master.\\n")
 f.write("- Manifest, header, service-worker cache, Android install instructions, package checksum/dimension verification and regression tests updated.\\n")
 f.write("- CI and physical Android acceptance remain required before release. PR #3 remains draft; main is untouched.\\n")
PY
node --check tests/pwa-package.test.mjs
node --check tests/png-integrity.test.mjs
bash -n scripts/package-pwa.sh
git diff --check
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git rm .github/workflows/import-approved-brand.yml
git add assets manifest.webmanifest index.html service-worker.js scripts/package-pwa.sh tests/pwa-package.test.mjs tests/png-integrity.test.mjs README.md DEPLOYMENT.md FEATURE_STATUS.txt
git commit -m "Integrate verified owner-approved Writheon branding and PWA icons"
git push origin HEAD:writheon-complete-build

#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VENDOR="$ROOT/vendor"
FONTS="$ROOT/assets/fonts"
BUILD="$ROOT/.print-font-build"
FONT_SOURCE_COMMIT="d50d12f162efc7bde4ce60f64b03949c56c9f317"
FONTTOOLS_VERSION="4.69.1"
PDF_LIB_VERSION="1.17.1"
PDF_FONTKIT_VERSION="1.1.1"

mkdir -p "$VENDOR" "$FONTS" "$BUILD"

curl -fsSL --retry 3 "https://unpkg.com/pdf-lib@${PDF_LIB_VERSION}/dist/pdf-lib.min.js" -o "$VENDOR/pdf-lib-${PDF_LIB_VERSION}.min.js"
curl -fsSL --retry 3 "https://unpkg.com/@pdf-lib/fontkit@${PDF_FONTKIT_VERSION}/dist/fontkit.umd.min.js" -o "$VENDOR/pdf-lib-fontkit-${PDF_FONTKIT_VERSION}.umd.min.js"

BASE="https://raw.githubusercontent.com/google/fonts/${FONT_SOURCE_COMMIT}/ofl/notoserif"
curl -fsSL --retry 3 "$BASE/NotoSerif%5Bwdth%2Cwght%5D.ttf" -o "$BUILD/NotoSerif-variable.ttf"
curl -fsSL --retry 3 "$BASE/NotoSerif-Italic%5Bwdth%2Cwght%5D.ttf" -o "$BUILD/NotoSerif-Italic-variable.ttf"
curl -fsSL --retry 3 "$BASE/OFL.txt" -o "$FONTS/OFL.txt"

python3 -m venv "$BUILD/venv"
"$BUILD/venv/bin/python" -m pip install --disable-pip-version-check --no-input "fonttools==${FONTTOOLS_VERSION}"

FT="$BUILD/venv/bin/fonttools"
"$FT" varLib.instancer "$BUILD/NotoSerif-variable.ttf" wght=400 wdth=100 --output="$FONTS/NotoSerif-Regular.ttf"
"$FT" varLib.instancer "$BUILD/NotoSerif-variable.ttf" wght=700 wdth=100 --output="$FONTS/NotoSerif-Bold.ttf"
"$FT" varLib.instancer "$BUILD/NotoSerif-Italic-variable.ttf" wght=400 wdth=100 --output="$FONTS/NotoSerif-Italic.ttf"
"$FT" varLib.instancer "$BUILD/NotoSerif-Italic-variable.ttf" wght=700 wdth=100 --output="$FONTS/NotoSerif-BoldItalic.ttf"

"$BUILD/venv/bin/python" - "$FONTS" <<'PY'
import hashlib, json, pathlib, sys
from fontTools.ttLib import TTFont
root = pathlib.Path(sys.argv[1])
faces = {
    "NotoSerif-Regular.ttf": ("Regular", 400, False, "NotoSerif-Regular"),
    "NotoSerif-Bold.ttf": ("Bold", 700, False, "NotoSerif-Bold"),
    "NotoSerif-Italic.ttf": ("Italic", 400, True, "NotoSerif-Italic"),
    "NotoSerif-BoldItalic.ttf": ("Bold Italic", 700, True, "NotoSerif-BoldItalic"),
}
manifest = {"family":"Noto Serif", "license":"SIL Open Font License 1.1", "source":"google/fonts/ofl/notoserif", "source_commit":"d50d12f162efc7bde4ce60f64b03949c56c9f317", "fonttools":"4.69.1", "faces":{}}
for filename, (style, weight, italic, postscript) in faces.items():
    path = root / filename
    if not path.is_file() or path.stat().st_size < 10000:
        raise SystemExit(f"Missing or implausibly small font face: {filename}")
    font = TTFont(path)
    if "fvar" in font:
        raise SystemExit(f"Font face was not statically instantiated: {filename}")
    os2 = font["OS/2"]
    os2.usWeightClass = weight
    os2.fsSelection = (os2.fsSelection & ~((1 << 0) | (1 << 5))) | ((1 << 0) if italic else 0) | ((1 << 5) if weight >= 700 else 0)
    font["head"].macStyle = (font["head"].macStyle & ~3) | (1 if weight >= 700 else 0) | (2 if italic else 0)
    if "post" in font:
        font["post"].italicAngle = -12 if italic else 0
    family = "Noto Serif"
    full = family + " " + style
    values = {1:family, 2:style, 4:full, 6:postscript, 16:family, 17:style}
    table = font["name"]
    for record in list(table.names):
        if record.nameID in values:
            table.names.remove(record)
    for name_id, value in values.items():
        table.setName(value, name_id, 3, 1, 0x409)
        table.setName(value, name_id, 1, 0, 0)
    font.save(path)
    font = TTFont(path)
    cmap = set().union(*(set(t.cmap) for t in font["cmap"].tables if t.isUnicode()))
    required = [0x00E9, 0x00EF, 0x2019, 0x201C, 0x201D, 0x2013, 0x2014, 0x03A9, 0x0416]
    missing = [f"U+{cp:04X}" for cp in required if cp not in cmap]
    if missing:
        raise SystemExit(f"{filename} lacks required test glyphs: {', '.join(missing)}")
    if font["name"].getDebugName(6) != postscript or os2.usWeightClass != weight:
        raise SystemExit(f"Font style metadata validation failed: {filename}")
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    manifest["faces"][filename] = {"style":style, "weight":weight, "italic":italic, "postscript_name":postscript, "bytes":path.stat().st_size, "sha256":digest, "glyphs":len(cmap)}
(root / "BUILD-MANIFEST.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
print("Noto Serif static font faces built, distinctly named and glyph coverage verified.")
PY
test -s "$VENDOR/pdf-lib-${PDF_LIB_VERSION}.min.js"
test -s "$VENDOR/pdf-lib-fontkit-${PDF_FONTKIT_VERSION}.umd.min.js"
test -s "$FONTS/OFL.txt"
echo "Local PDF renderer assets built: pdf-lib ${PDF_LIB_VERSION}, @pdf-lib/fontkit ${PDF_FONTKIT_VERSION}, Noto Serif (${FONT_SOURCE_COMMIT})."

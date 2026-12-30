import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { inflateSync } from 'node:zlib';

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc & 1) ? (0xedb88320 ^ (crc >>> 1)) : (crc >>> 1);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

test('approved Writheon emblem is a complete, independently decodable PNG with valid chunk CRCs', async () => {
  const png = await readFile('writheon-emblem.png');
  assert.deepEqual([...png.subarray(0,8)], [137,80,78,71,13,10,26,10], 'PNG signature');
  let offset = 8, width = 0, height = 0, sawIHDR = false, sawIDAT = false, sawIEND = false;
  const idat = [];
  while (offset < png.length) {
    assert.ok(offset + 12 <= png.length, 'truncated PNG chunk header or missing IEND');
    const length = png.readUInt32BE(offset);
    const type = png.toString('ascii', offset + 4, offset + 8);
    const end = offset + 12 + length;
    assert.ok(end <= png.length, 'truncated ' + type + ' PNG chunk');
    const data = png.subarray(offset + 8, offset + 8 + length);
    const expected = png.readUInt32BE(offset + 8 + length);
    const actual = crc32(png.subarray(offset + 4, offset + 8 + length));
    assert.equal(actual, expected, type + ' chunk CRC must match');
    if (!sawIHDR) {
      assert.equal(type, 'IHDR', 'IHDR must be the first chunk');
      assert.equal(length, 13);
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      sawIHDR = true;
    } else if (type === 'IDAT') {
      sawIDAT = true;
      idat.push(data);
    } else if (type === 'IEND') {
      assert.equal(length, 0, 'IEND must be empty');
      sawIEND = true;
      offset = end;
      break;
    }
    offset = end;
  }
  assert.equal(width, 500, 'approved emblem width');
  assert.equal(height, 500, 'approved emblem height');
  assert.ok(sawIDAT, 'PNG must contain image data');
  assert.ok(sawIEND, 'PNG must contain a valid IEND chunk');
  assert.equal(offset, png.length, 'PNG must not contain truncated or trailing bytes');
  const inflated = inflateSync(Buffer.concat(idat));
  assert.ok(inflated.length > 0, 'PNG IDAT zlib stream must decompress independently');
});

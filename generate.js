// generate.js — deterministic 1024x1024 PNG of a calm house cat sitting
// beside a freshly knocked-over coffee mug. Pure Node, standard library
// only (node:zlib for the PNG encoder). No randomness, no Date, no network.
// Usage: node generate.js [output-path]   (default: entry.png)
"use strict";

const fs = require("node:fs");
const zlib = require("node:zlib");

const W = 1024;
const H = 1024;

// ---------------------------------------------------------------- canvas
const img = Buffer.alloc(W * H * 4); // RGBA

function setPx(x, y, r, g, b, a) {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const i = (y * W + x) * 4;
  img[i] = r; img[i + 1] = g; img[i + 2] = b; img[i + 3] = a;
}

function fillRect(x0, y0, x1, y1, c) {
  for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) {
    for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) setPx(x, y, c[0], c[1], c[2], 255);
  }
}

// Filled ellipse, optionally clipped to a y range.
function ellipse(cx, cy, rx, ry, c, yMin, yMax) {
  const lo = yMin === undefined ? Math.floor(cy - ry) : yMin;
  const hi = yMax === undefined ? Math.ceil(cy + ry) : yMax;
  for (let y = Math.max(0, lo); y <= Math.min(H - 1, hi); y++) {
    const dy = (y - cy) / ry;
    if (dy * dy > 1) continue;
    const dx = rx * Math.sqrt(1 - dy * dy);
    const x0 = Math.ceil(cx - dx), x1 = Math.floor(cx + dx);
    for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) setPx(x, y, c[0], c[1], c[2], 255);
  }
}

function circle(cx, cy, r, c) { ellipse(cx, cy, r, r, c); }

// Filled polygon (scanline fill).
function polygon(points, c) {
  let minY = H, maxY = 0;
  for (const p of points) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
  for (let y = Math.max(0, Math.floor(minY)); y <= Math.min(H - 1, Math.ceil(maxY)); y++) {
    const xs = [];
    for (let i = 0; i < points.length; i++) {
      const a = points[i], b = points[(i + 1) % points.length];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
        xs.push(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
      }
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      for (let x = Math.max(0, Math.ceil(xs[k])); x <= Math.min(W - 1, Math.floor(xs[k + 1])); x++) {
        setPx(x, y, c[0], c[1], c[2], 255);
      }
    }
  }
}

// Thick line drawn as a chain of circles.
function thickLine(x0, y0, x1, y1, r, c) {
  const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) * 2 + 1;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    circle(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), r, c);
  }
}

// Thick arc (polyline through sampled points on a circle).
function arc(cx, cy, r, a0, a1, w, c) {
  const n = 48;
  let px = cx + r * Math.cos(a0), py = cy + r * Math.sin(a0);
  for (let i = 1; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
    thickLine(px, py, x, y, w, c);
    px = x; py = y;
  }
}

// ---------------------------------------------------------------- palette
const WALL = [247, 232, 205];      // warm cream wall
const WALL_SHADE = [238, 220, 188];
const FLOOR = [196, 148, 96];      // wooden floor
const FLOOR_DARK = [178, 132, 82];
const RUG = [168, 92, 92];         // muted red rug
const RUG_EDGE = [140, 72, 72];
const CAT = [232, 148, 72];        // ginger orange
const CAT_DARK = [205, 118, 48];   // tabby stripe
const CAT_LIGHT = [250, 214, 170]; // cream chest / muzzle
const PINK = [240, 150, 160];
const INK = [52, 40, 32];
const WHITE = [255, 255, 255];
const MUG = [245, 244, 238];       // cream mug
const MUG_BLUE = [64, 110, 168];
const COFFEE = [74, 46, 26];       // spilled coffee
const COFFEE_LIGHT = [96, 60, 34];
const SHADOW = [0, 0, 0];

// ---------------------------------------------------------------- scene
// Wall and floor
fillRect(0, 0, W, 660, WALL);
fillRect(0, 660, W, H, FLOOR);
// baseboard
fillRect(0, 640, W, 664, WALL_SHADE);
// floor planks
for (let y = 700; y < H; y += 56) fillRect(0, y, W, y + 3, FLOOR_DARK);
fillRect(0, 660, W, 664, [120, 88, 58]);

// Rug under the cat and the spill
ellipse(500, 880, 430, 105, RUG);
ellipse(500, 880, 400, 88, RUG_EDGE);

// Soft ground shadows
ellipse(400, 905, 210, 34, [120, 60, 55]);
ellipse(760, 850, 200, 30, [120, 60, 55]);

// ------------------------------------------------------- spilled coffee
// Big irregular puddle spreading from the tipped mug toward the cat.
ellipse(700, 838, 210, 52, COFFEE);
ellipse(600, 862, 150, 40, COFFEE);
ellipse(790, 862, 120, 34, COFFEE);
ellipse(520, 878, 80, 24, COFFEE_LIGHT);
ellipse(660, 826, 130, 30, COFFEE_LIGHT);
ellipse(760, 850, 90, 22, COFFEE_LIGHT);
// droplets flung further out
circle(470, 900, 12, COFFEE);
circle(440, 872, 8, COFFEE);
circle(880, 890, 10, COFFEE);
circle(905, 852, 7, COFFEE);
circle(560, 912, 9, COFFEE);
// coffee drips running from the mug mouth
ellipse(560, 800, 26, 10, COFFEE);

// ------------------------------------------------------------- the cat
// Tail curled around the cat's right side, lying on the floor.
arc(520, 830, 105, -0.4, 2.6, 26, CAT);
arc(520, 830, 105, -0.4, 2.6, 18, CAT_DARK);
circle(452, 905, 26, CAT); // tail tip

// Sitting body (upright, haunches)
ellipse(380, 700, 165, 205, CAT);
// cream chest patch
ellipse(380, 730, 105, 150, CAT_LIGHT);
// tabby stripes on the body
arc(380, 700, 150, 3.5, 4.4, 7, CAT_DARK);
arc(380, 700, 120, 3.6, 4.5, 7, CAT_DARK);
arc(380, 700, 165, 5.0, 5.7, 7, CAT_DARK);

// Back paws tucked at the base
ellipse(290, 890, 62, 34, CAT);
ellipse(470, 890, 62, 34, CAT);
ellipse(290, 878, 34, 16, CAT_LIGHT);
ellipse(470, 878, 34, 16, CAT_LIGHT);

// Front paws, neatly together in front
ellipse(345, 872, 42, 52, CAT);
ellipse(420, 872, 42, 52, CAT);
ellipse(345, 900, 26, 18, CAT_LIGHT);
ellipse(420, 900, 26, 18, CAT_LIGHT);

// Ears (behind the head)
polygon([[268, 372], [300, 262], [352, 348]], CAT);
polygon([[408, 348], [460, 262], [492, 372]], CAT);
polygon([[290, 348], [306, 292], [332, 340]], PINK);
polygon([[428, 340], [454, 292], [470, 348]], PINK);

// Head
circle(380, 440, 132, CAT);
// forehead tabby stripes
thickLine(330, 322, 322, 352, 6, CAT_DARK);
thickLine(380, 312, 380, 344, 6, CAT_DARK);
thickLine(430, 322, 438, 352, 6, CAT_DARK);
// cheek stripes
thickLine(258, 440, 292, 452, 6, CAT_DARK);
thickLine(502, 440, 468, 452, 6, CAT_DARK);

// Muzzle / cream face patch
ellipse(380, 500, 88, 62, CAT_LIGHT);

// Wide innocent eyes — big, round, staring straight out
circle(322, 428, 42, WHITE);
circle(438, 428, 42, WHITE);
circle(322, 432, 20, INK);   // pupils, small = wide-eyed innocence
circle(438, 432, 20, INK);
circle(315, 420, 7, WHITE);  // eye highlights
circle(431, 420, 7, WHITE);

// Pink nose and tiny mouth
polygon([[364, 492], [396, 492], [380, 510]], PINK);
thickLine(380, 510, 380, 528, 4, INK);
arc(380, 528, 16, 0.15, 1.4, 4, INK);
arc(380, 528, 16, 1.75, 3.0, 4, INK);

// Whiskers — long, calm, unbothered
thickLine(300, 500, 196, 478, 3, [230, 220, 205]);
thickLine(300, 516, 200, 516, 3, [230, 220, 205]);
thickLine(300, 532, 204, 552, 3, [230, 220, 205]);
thickLine(460, 500, 564, 478, 3, [230, 220, 205]);
thickLine(460, 516, 560, 516, 3, [230, 220, 205]);
thickLine(460, 532, 556, 552, 3, [230, 220, 205]);

// ------------------------------------------------------- the tipped mug
// Mug lying on its side, mouth facing left toward the cat, handle up.
// Body: horizontal rounded capsule
ellipse(760, 780, 118, 62, MUG);
fillRect(700, 718, 820, 842, MUG);
ellipse(700, 780, 60, 62, MUG);
// blue band around the mug (a vertical stripe on the fallen mug)
fillRect(742, 718, 770, 842, MUG_BLUE);
// mug mouth (open end, left): dark coffee inside
ellipse(694, 780, 42, 56, [120, 120, 118]);
ellipse(694, 780, 34, 48, [58, 34, 20]);
// handle sticking up from the top of the fallen mug
arc(760, 700, 52, Math.PI, Math.PI * 2, 16, MUG);
arc(760, 700, 52, Math.PI, Math.PI * 2, 8, MUG_BLUE);
// soft outline where mug meets the floor shadow
ellipse(760, 846, 120, 12, [90, 50, 40]);

// ---------------------------------------------------------------- PNG out
function crc32(buf) {
  let table = crc32.table;
  if (!table) {
    table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c >>> 0;
    }
    crc32.table = table;
  }
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePNG() {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    for (let x = 0; x < W; x++) {
      const si = (y * W + x) * 4;
      const di = y * (1 + W * 3) + 1 + x * 3;
      raw[di] = img[si]; raw[di + 1] = img[si + 1]; raw[di + 2] = img[si + 2];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 2;  // colour type: RGB
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0; // compression, filter, interlace
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const outPath = process.argv[2] || "entry.png";
const png = encodePNG();
fs.writeFileSync(outPath, png);
console.log(`wrote ${outPath} (${png.length} bytes)`);

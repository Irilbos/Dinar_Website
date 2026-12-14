import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(root, "public/images/karya-06.jpg");
const output = resolve(root, "public/og/dinar-weddover.jpg");
const overlay = Buffer.from(`
  <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="shade" x1="0" x2="1">
        <stop offset="0" stop-color="#172f27" stop-opacity=".94"/>
        <stop offset=".58" stop-color="#172f27" stop-opacity=".68"/>
        <stop offset="1" stop-color="#172f27" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#shade)"/>
    <path d="M92 181h72" stroke="#d9c5a5" stroke-width="2"/>
    <text x="92" y="235" fill="#e1d4bd" font-family="Arial,sans-serif" font-size="17" letter-spacing="5">MAKEUP &amp; KEBAYA ATELIER</text>
    <text x="88" y="342" fill="#fffaf0" font-family="Georgia,serif" font-size="92">Dinar</text>
    <text x="92" y="405" fill="#e3d9c8" font-family="Georgia,serif" font-size="41" font-style="italic">Weddover</text>
    <text x="94" y="492" fill="#f3ede2" font-family="Arial,sans-serif" font-size="17" letter-spacing="2">MALANG · JAWA TIMUR</text>
  </svg>
`);

await sharp(source)
  .resize(1200, 630, { fit: "cover", position: "attention" })
  .composite([{ input: overlay }])
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile(output);

console.log(`Generated ${output}`);

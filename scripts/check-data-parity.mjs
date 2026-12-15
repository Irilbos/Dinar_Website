import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const legacyPath = resolve(root, "legacy/assets/data.js");
const legacyContext = { window: {} };
vm.runInNewContext(readFileSync(legacyPath, "utf8"), legacyContext, {
  filename: legacyPath,
});
const source = JSON.parse(JSON.stringify(legacyContext.window.DINAR));

function loadData(name) {
  const file = resolve(root, `src/data/${name}.ts`);
  const compiled = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const module = { exports: {} };
  const dataRequire = (specifier) =>
    specifier.startsWith("@/data/")
      ? loadData(specifier.slice("@/data/".length))
      : require(specifier);
  new Function("exports", "require", "module", compiled)(
    module.exports,
    dataRequire,
    module,
  );
  return module.exports;
}

const site = loadData("site").site;
const services = loadData("services");
const packages = loadData("packages");
const pricing = loadData("pricing");
const catalogData = loadData("catalog");
const gallery = loadData("gallery");

const checks = [
  ["contact", source.kontak, {
    wa: site.contact.wa,
    waTampil: site.contact.waTampil,
    email: site.contact.email,
    alamat: site.contact.alamat,
    ig: site.contact.ig.map(({ label, url }) => [label, url]),
  }],
  ["makeup wisuda", source.wisuda, services.wisuda],
  ["makeup pengantin", source.pengantin, services.pengantin],
  ["makeup acara", source.makeupAcara, services.makeupAcara],
  ["kelas", source.kelas, services.kelas],
  ["kebutuhan wedding", source.kebutuhan, services.kebutuhan],
  ["jahit", source.jahit, pricing.jahit],
  ["payet", source.payet, pricing.payet],
  ["wedding", source.wedding, packages.wedding],
  ["bonus wedding", source.bonusWedding, packages.bonusWedding],
  ["bundling", source.bundling, packages.bundling],
  ["paket busana", source.paketBusana, packages.paketBusana],
  ["sewa item", source.sewaItem, pricing.sewaItem],
  ["catalog", source.katalog, catalogData.catalog],
  ["looks", source.looks, gallery.looks],
  [
    "karya",
    source.foto.karya,
    gallery.works.map(({ judul, foto, tayang }) => ({
      judul,
      foto,
      ...(tayang === undefined ? {} : { tayang }),
    })),
  ],
];

const sourceTerms = source.istilah.map(({ ...term }) => ({
  ...term,
  ...(term.link ? { link: `/${term.link}` } : {}),
}));
checks.push(["istilah busana", sourceTerms, services.istilah]);

function assertSourceParity(actual, expected, path) {
  if (Array.isArray(expected)) {
    assert.ok(Array.isArray(actual), `${path} should remain an array`);
    assert.equal(actual.length, expected.length, `${path} length changed`);
    expected.forEach((value, index) =>
      assertSourceParity(actual[index], value, `${path}[${index}]`),
    );
    return;
  }

  if (expected !== null && typeof expected === "object") {
    assert.ok(
      actual !== null && typeof actual === "object" && !Array.isArray(actual),
      `${path} should remain an object`,
    );
    for (const [key, value] of Object.entries(expected)) {
      assertSourceParity(actual[key], value, `${path}.${key}`);
    }
    return;
  }

  assert.strictEqual(actual, expected, `${path} changed`);
}

let failures = 0;
for (const [label, expected, actual] of checks) {
  try {
    assertSourceParity(actual, expected, label);
    console.log(`PASS ${label}`);
  } catch (error) {
    failures += 1;
    console.error(`FAIL ${label}`);
    console.error(error.message);
  }
}

if (failures) {
  console.error(`\n${failures} parity check(s) failed.`);
  process.exitCode = 1;
} else {
  console.log(`\nAll ${checks.length} data parity checks passed.`);
}

const imageFiles = new Set(readdirSync(resolve(root, "public/images")));
const editorialRefs = Object.values(gallery.editorialImages).flatMap((value) =>
  Array.isArray(value) ? value.map((item) => item.src) : [value.src],
);
const imageRefs = [
  ...catalogData.catalog.map((item) => item.foto),
  ...Object.values(catalogData.catalogPhotoFallbacks),
  ...loadData("catalog-additions").catalogAdditions.map((item) => item.foto),
  ...loadData("public-listings").makeupCatalog.map((item) => item.foto),
  ...gallery.works.map((work) => work.foto),
  ...gallery.looks.flatMap((look) => look.foto),
  ...editorialRefs,
  "dinar-hero.png",
  "notdone.png",
]
  .filter(Boolean)
  .map((file) => file.replace(/^\/images\//, ""));
const missingImages = [...new Set(imageRefs)].filter(
  (file) => !imageFiles.has(file),
);

if (missingImages.length) {
  console.error(`Missing public images: ${missingImages.join(", ")}`);
  process.exitCode = 1;
} else {
  console.log(`PASS image references (${new Set(imageRefs).size} files)`);
}

const catalogItemsWithoutPhotos = catalogData.catalog
  .filter(
    (item) => !item.foto && !catalogData.catalogPhotoFallbacks[item.kode],
  )
  .map((item) => item.kode);

if (catalogItemsWithoutPhotos.length) {
  console.error(
    `Catalog items without a photo or fallback: ${catalogItemsWithoutPhotos.join(", ")}`,
  );
  process.exitCode = 1;
} else {
  console.log("PASS catalog photo mappings");
}

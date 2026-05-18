// scripts/finalize-company-build.js
// Usage: node scripts/finalize-company-build.js <companyFolder> <brandFolder>
const fs = require("fs");
const path = require("path");

function rmrf(p) {
  try {
    fs.rmSync(p, { recursive: true, force: true });
  } catch {}
}
function ensure(p) {
  fs.mkdirSync(p, { recursive: true });
}
function cp(src, dst) {
  ensure(path.dirname(dst));
  fs.cpSync(src, dst, { recursive: true });
}

const company = process.argv[2]; // e.g. "company1"
const brand = process.argv[3]; // e.g. "hilook"
if (!company || !brand) {
  console.error(
    "Usage: node scripts/finalize-company-build.js <company> <brand>"
  );
  process.exit(1);
}

const root = process.cwd();
const out = path.join(root, "out");
const tmp = path.join(root, "out_tmp");

if (!fs.existsSync(tmp)) {
  console.error("out_tmp does not exist. Did build succeed?");
  process.exit(1);
}

// จุดหมายสุดท้าย
rmrf(out);
const destCompany = path.join(out, company);
ensure(destCompany);

// 1) _next runtime → out/company1/_next
const srcNext = path.join(tmp, "_next");
if (fs.existsSync(srcNext)) cp(srcNext, path.join(destCompany, "_next"));

// 2) เพจแบรนด์: รองรับ 2 เคส (hilook/index.html หรือ hilook.html)
const htmlDir = path.join(tmp, company, brand, "index.html"); // เคส trailingSlash: true
const htmlFlat = path.join(tmp, company, `${brand}.html`); // เคส trailingSlash: false
let srcHtml = null;
if (fs.existsSync(htmlDir)) srcHtml = htmlDir;
else if (fs.existsSync(htmlFlat)) srcHtml = htmlFlat;

if (!srcHtml) {
  console.error(`Not found both:
 - ${htmlDir}
 - ${htmlFlat}`);
  process.exit(1);
}

// คัดลอกเป็นหน้าเริ่มต้น
cp(srcHtml, path.join(destCompany, "index.html"));

// 3) คัดลอก asset จาก public ที่ถูก export (เช่น โฟลเดอร์รูปของแบรนด์, favicon)
const maybeCopy = (rel) => {
  const s = path.join(tmp, rel);
  if (fs.existsSync(s)) cp(s, path.join(destCompany, rel));
};
maybeCopy(brand); // e.g. public/hilook → out/company1/hilook
maybeCopy("favicon.ico"); // ถ้ามี

// 4) ลบ temp
rmrf(tmp);

console.log(`\n✨ Finalized at ${destCompany}`);
console.log(`   - index.html`);
console.log(`   - _next/`);
console.log(`   - ${brand}/`);

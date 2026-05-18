
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

function rmrf(p) {
  try {
    fs.rmSync(p, { recursive: true, force: true });
  } catch {}
}
function ensure(p) {
  fs.mkdirSync(p, { recursive: true });
}
function mvOrCopy(src, dst) {
  try {
    fs.renameSync(src, dst);
  } catch {
    ensure(path.dirname(dst));
    fs.cpSync(src, dst, { recursive: true });
    rmrf(src);
  }
}

const company = process.argv[2]; // e.g. company1
const brand = process.argv[3]; // e.g. hilook
if (!company || !brand) {
  console.error("Usage: node scripts/build-company.js <company> <brand>");
  process.exit(1);
}

const root = process.cwd();
const out = path.join(root, "out");
const outTmp = path.join(root, "out_tmp");

rmrf(outTmp);
rmrf(out);

console.log(`\n📦 Building company="${company}" brand="${brand}" ...\n`);
execSync("npx next build", {
  stdio: "inherit",
  env: { ...process.env, NEXT_SUBROOT: company }, // ให้ assetPrefix='./'
});

mvOrCopy(out, outTmp);

// ✅ ส่งพารามิเตอร์จริง ไม่ hardcode
execSync(`node scripts/finalize-company-build.js ${company} ${brand}`, {
  stdio: "inherit",
});

console.log("\n✅ Build finished.\n");

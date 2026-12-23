// Builds the AHC-only site for https://ahc.belajaragile.com into dist-ahc/:
// the /beasiswa-ahc page becomes the home page, with just the files it uses.
import { execSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const url = "https://ahc.belajaragile.com";
const tmp = "node_modules/.ahc-build";
const out = "dist-ahc";

execSync(`npx astro build --outDir ${tmp}`, {
  stdio: "inherit",
  env: { ...process.env, SITE_URL: url, BASE_PATH: "/", PUBLIC_SITE: "ahc" },
});

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
cpSync(join(tmp, "beasiswa-ahc/index.html"), join(out, "index.html"));
for (const f of ["404.html", "favicon.png", "apple-touch-icon.png", "og.jpg", "robots.txt"]) cpSync(join(tmp, f), join(out, f));
writeFileSync(
  join(out, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${url}/</loc></url>\n</urlset>\n`,
);

// Copy the hashed assets the pages reference, following imports between scripts.
const queue = ["index.html", "404.html"];
const seen = new Set();
while (queue.length) {
  const file = queue.pop();
  const text = readFileSync(join(out, file), "utf8");
  const refs = [...text.matchAll(/\/_astro\/[\w.@~-]+/g)].map((m) => m[0].slice(1));
  if (file.endsWith(".js")) refs.push(...[...text.matchAll(/["']\.\/([\w.@~-]+\.js)["']/g)].map((m) => `_astro/${m[1]}`));
  for (const ref of refs) {
    if (seen.has(ref)) continue;
    seen.add(ref);
    if (!existsSync(join(tmp, ref))) throw new Error(`Missing asset ${ref}`);
    mkdirSync(dirname(join(out, ref)), { recursive: true });
    cpSync(join(tmp, ref), join(out, ref));
    if (/\.(js|css)$/.test(ref)) queue.push(ref);
  }
}
rmSync(tmp, { recursive: true, force: true });
console.log(`dist-ahc: home page + ${seen.size} assets`);

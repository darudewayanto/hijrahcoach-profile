import { site } from "../data/site";

// Prefix internal links with the deploy base path (e.g. "/hade-profile" on GitHub Pages, "" on a root domain).
// The AHC page has its own domain (site.ahcUrl). The build for that domain (PUBLIC_SITE=ahc, see
// scripts/build-ahc.mjs) holds only that page, so its other page links point back to the main site.
const base = import.meta.env.BASE_URL.replace(/\/$/, "");
export const isAhcSite = import.meta.env.PUBLIC_SITE === "ahc";
const isFile = (path: string) => /\.\w+$/.test(path);

export const u = (path: string) => {
  if (path === "/beasiswa-ahc") return isAhcSite ? "/" : `${site.ahcUrl}/`;
  if (isAhcSite && !isFile(path)) return `${site.mainUrl}${path}`;
  return `${base}${path}`;
};

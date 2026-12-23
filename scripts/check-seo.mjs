// Checks what a crawler without JavaScript sees.
// Usage: npm run check:seo -- https://portfolio-brahix.vercel.app
//        (or a local `npm run preview` URL, which is the default)
const SITE = "https://portfolio-brahix.vercel.app";
const base = (process.argv[2] || "http://localhost:4173").replace(/\/$/, "");
const pages = {
  "/": ["Brahim Chahba builds", "ENSAH", "February 2027", "JobAiro", 'href="/fr/"', 'href="/projects/atlaslegalai/"', 'href="/projects/internengine/"'],
  "/fr/": ["Brahim Chahba", "stage PFE", "février 2027", "JobAiro"],
  "/projects/atlaslegalai/": ["Brahim Chahba", "Moroccan law", "What still fails"],
  "/projects/internengine/": ["Brahim Chahba", "test_concurrent_pollers_never_double_send"],
};
let failed = 0;
const check = (ok, label) => { console.log(`${ok ? "ok  " : "FAIL"} ${label}`); if (!ok) failed += 1; };
const get = async (path) => { const r = await fetch(base + path); return { status: r.status, body: await r.text() }; };

const titles = new Set();
const descriptions = new Set();
for (const [path, phrases] of Object.entries(pages)) {
  const { status, body } = await get(path);
  check(status === 200, `${path} returns 200`);
  check((body.match(/<h1[ >]/g) || []).length === 1, `${path} has one h1`);
  check(body.includes(`rel="canonical" href="${SITE}${path}"`), `${path} canonical`);
  // Strip head and tags' scripts so metadata can't satisfy a visible-copy check.
  const visible = body.slice(body.indexOf("<body"));
  for (const phrase of phrases) check(visible.includes(phrase), `${path} contains "${phrase}"`);
  titles.add(body.match(/<title>(.*?)<\/title>/s)?.[1]);
  descriptions.add(body.match(/name="description"\s+content="(.*?)"/s)?.[1]);
  for (const [, json] of body.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) JSON.parse(json);
}
const hreflang = (body) => [...body.matchAll(/hreflang="(?:en|fr|x-default)" href="https[^>]+/g)].map(([tag]) => tag).join();
const [en, fr] = [(await get("/")).body, (await get("/fr/")).body].map(hreflang);
check(en && en === fr, "hreflang tags match on / and /fr/");
const count = Object.keys(pages).length;
check(titles.size === count && !titles.has(undefined), "titles are unique");
check(descriptions.size === count && !descriptions.has(undefined), "descriptions are unique");

const sitemap = (await get("/sitemap.xml")).body;
for (const path of Object.keys(pages)) check(sitemap.includes(`<loc>${SITE}${path}</loc>`), `sitemap lists ${path}`);
const robots = (await get("/robots.txt")).body;
check(robots.includes(`Sitemap: ${SITE}/sitemap.xml`) && !/^Disallow: \/\s*$/m.test(robots), "robots.txt allows crawling");
check((await get("/og.png")).status === 200, "social image exists");
// `vite preview` falls back to index.html, so only a deployed URL can prove this.
if (!base.includes("localhost")) check((await get("/does-not-exist")).status === 404, "unknown URL returns 404");
process.exit(failed ? 1 : 0);

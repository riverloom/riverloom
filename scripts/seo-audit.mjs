import loadSource from './load-source.cjs';
import * as parser from 'node-html-parser';
import { writeFileSync } from 'node:fs';
import http from 'node:http';
const base = process.env.SEO_BASE_URL || 'http://localhost:3000';
const origin = 'https://riverloom.in';
const failures = [], rows = [], titles = new Set(), descriptions = new Set();
const check = (ok, message) => { if (!ok) failures.push(message); };
const get = async path => {
 const url = new URL(path, base);
 if (url.protocol === 'http:' && ['localhost','127.0.0.1'].includes(url.hostname)) return new Promise((resolve,reject) => {
  http.get(url, r => { let text=''; r.on('data', chunk=>text+=chunk); r.on('end',()=>resolve({status:r.statusCode,headers:new Headers(Object.entries(r.headers).filter(([,v])=>typeof v==='string')),text})); }).on('error',reject).setTimeout(20000, function () { this.destroy(new Error('Request timeout: '+url)); });
 });
 const r = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(20000) }); return { status:r.status, headers:r.headers, text:await r.text() };
};
const sitemap = await get('/sitemap.xml');
check(sitemap.status === 200, 'Sitemap HTTP status');
const urls = [...sitemap.text.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
check(urls.length > 0 && new Set(urls).size === urls.length, 'Sitemap empty or duplicated');
const registry = loadSource('src/lib/routes.ts').publicRoutes;
const expected = new Set(registry.filter(r=>r.indexable).map(r=>r.path));
const listed = new Set(urls.map(url=>new URL(url).pathname));
for (const path of expected) check(listed.has(path), path+': eligible route missing from sitemap');
for (const path of listed) check(expected.has(path), path+': unexpected sitemap route');
const assets = new Set();
const links = new Map();
for (const url of urls) {
 const path = new URL(url).pathname, r = await get(path), h = r.text;
 const dom = parser.parse(h);
 for (const element of dom.querySelectorAll('img[src], link[rel="preload"], script[src], link[rel="stylesheet"]')) {
  const href = element.getAttribute('src') || element.getAttribute('href');
  if (href && href.startsWith('/') && !href.startsWith('//')) assets.add(href.replaceAll('&amp;','&'));
 }
 const meta = name => dom.querySelector(`meta[name="${name}"], meta[property="${name}"]`)?.getAttribute('content') || '';
 check(r.headers.get('content-type')?.includes('text/html'), `${path}: incorrect HTML content type`);
 for (const name of ['og:title','og:description','og:url','og:site_name','og:image','twitter:card','twitter:title','twitter:description']) check(Boolean(meta(name)), `${path}: missing ${name}`);
 check(dom.querySelectorAll('link[rel="canonical"]').length === 1, `${path}: conflicting canonicals`);
 const title = dom.querySelector('title')?.textContent || '';
 const description = meta('description');
 const canonical = dom.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
 const robots = dom.querySelectorAll('meta[name="robots"]').map(x=>x.getAttribute('content')).join(',');
 const h1 = dom.querySelector('h1')?.textContent || '';
 const main = h.match(/<main\b[^>]*>(.*?)<\/main>/s)?.[1]?.replace(/<script\b[^>]*>.*?<\/script>/gs,'').replace(/<[^>]*>/g,'').trim() || '';
 check(r.status===200, `${path}: HTTP ${r.status}`);
 check(Boolean(title) && !titles.has(title), `${path}: missing/duplicate title`); titles.add(title);
 check(Boolean(description) && !descriptions.has(description), `${path}: missing/duplicate description`); descriptions.add(description);
 check(canonical.replace(/\/$/,'')===url.replace(/\/$/,''), `${path}: canonical mismatch`);
 check(!/noindex/i.test(robots+' '+r.headers.get('x-robots-tag')), `${path}: noindex`);
 check(Boolean(h1) && main.length>100, `${path}: missing H1/main content`);
 const schemas=dom.querySelectorAll('script[type="application/ld+json"]').map(x=>[null,x.textContent]);
 check(schemas.length>0, `${path}: missing JSON-LD`);
 const entities = [];
 for(const s of schemas) { try { const json=JSON.parse(s[1]); entities.push(...(json['@graph'] || (Array.isArray(json) ? json : [json]))); } catch { failures.push(path+': invalid JSON-LD'); } }
 const websites=entities.filter(e=>e['@type']==='WebSite');
 check(websites.length===1 && websites[0].name==='RiverLoom' && websites[0]['@id']===origin+'/#website',path+': inconsistent WebSite');
 const organizations=entities.filter(e=>e['@type']==='Organization');
 check(organizations.length===1 && organizations[0]['@id']===origin+'/#organization',path+': inconsistent Organization');
 for(const entity of entities) {
  check(Boolean(entity['@type']),path+': schema missing type');
  if(entity['@type']==='BreadcrumbList') check(entity.itemListElement?.every((item,index)=>item.position===index+1 && item.name && item.item?.startsWith(origin)),path+': invalid breadcrumbs');
 }
 const outgoing = dom.querySelectorAll('a[href]').flatMap(anchor => {
  try { const target = new URL(anchor.getAttribute('href'), url); return [origin,new URL(base).origin].includes(target.origin) ? [target.pathname] : []; } catch { return []; }
 });
 if (path === '/') {
  for (const icon of dom.querySelectorAll('link[rel]') .filter(x => x.getAttribute('rel').includes('icon'))) {
   const response = await get(icon.getAttribute('href'));
   check(response.status === 200 && response.headers.get('content-type')?.startsWith('image/'), 'Homepage icon inaccessible: '+icon.getAttribute('href'));
  }
 }

 links.set(path,new Set(outgoing));
 rows.push({path,status:r.status,canonical,robots,title,description,h1,mainCharacters:main.length,schemas:schemas.length});
}
for(const path of new Set([...links.values()].flatMap(x=>[...x]))) { const r=await get(path); check(r.status===200,`${path}: internal link HTTP ${r.status}`); }
for(const path of ['/favicon.ico','/favicon-48x48.png','/favicon-96x96.png','/web-app-manifest-192x192.png','/apple-icon.png']) {const r=await get(path);check(r.status===200&&r.headers.get('content-type')?.startsWith('image/'),`${path}: invalid favicon response`);}
for (const asset of assets) { const response=await get(asset); check(response.status===200,asset+': broken asset HTTP '+response.status); }
for(const [from,to] of [['/privacy','/privacy-policy'],['/terms','/terms-and-conditions'],['/refund','/refund-policy'],['/cancellation','/cancellation-policy']]) {
 const response=await get(from);
 check([301,308].includes(response.status) && new URL(response.headers.get('location'),base).pathname===to,from+': incorrect redirect');
 check((await get(to)).status===200,from+': redirect chain or broken destination');
}
const robots=await get('/robots.txt');check(robots.status===200&&robots.text.includes(`${origin}/sitemap.xml`),'robots sitemap declaration');
check((await get('/seo-validation-nonexistent-193751')).status===404,'Nonexistent URL must return 404');
const depth=new Map([['/',0]]);for(let i=0;i<10;i++)for(const [from,to] of links)if(depth.has(from))for(const p of to)if(!depth.has(p))depth.set(p,depth.get(from)+1);
for(const row of rows){row.incoming=[...links.values()].filter(x=>x.has(row.path)).length;row.depth=depth.get(row.path)??null;check(row.depth!==null,`${row.path}: orphan`);}
const report={base,checkedAt:new Date().toISOString(),routes:rows.length,failures,rows};
writeFileSync(process.env.SEO_REPORT || 'seo-audit-results.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({routes:rows.length,failures},null,2));
process.exitCode=failures.length?1:0;

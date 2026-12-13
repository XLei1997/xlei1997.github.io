import {build} from 'esbuild';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
const read=path=>readFileSync(path,'utf8');
const version=path=>createHash('sha256').update(read(path)).digest('hex').slice(0,10);
const base='https://xlei1997.github.io';
const define={'process.env.NODE_ENV':'"production"'};
const common={jsx:'automatic',bundle:true,define,target:'es2022'};
mkdirSync('en',{recursive:true});
await build({...common,entryPoints:['src/client.tsx'],minify:true,platform:'browser',outfile:'assets/site.js'});
const server=await build({...common,platform:'node',write:false,format:'cjs',packages:'external',stdin:{
  loader:'tsx',resolveDir:process.cwd(),contents:`
    import {renderToString} from 'react-dom/server';
    import AcademicPage from './src/academic-page';
    export {readIssues} from './src/radar-data';
    export function render(lang,issues){return renderToString(<AcademicPage lang={lang} initialIssues={issues}/>);}
  `
}});
const m={exports:{}};
new Function('require','module',server.outputFiles[0].text)(createRequire(import.meta.url),m);
const {render,readIssues}=m.exports;
const dates=JSON.parse(read('radar/index.json'));
assert.deepEqual(dates,Array.from(new Set(dates)).sort().reverse());
const archive=dates.map(date=>{
  assert(/^\d{4}-\d{2}-\d{2}$/.test(date));
  const entries=readIssues(read('radar/'+date+'.json'));
  assert.equal(entries.length,1);
  assert.equal(entries[0].end,date);
  return entries[0];
});
assert(archive.length>0);
const seed=archive.slice(0,2);
const json=JSON.stringify(seed).replaceAll('<','\\u003c');
const profile={ '@context':'https://schema.org','@type':'Person',name:'Xiangyong Lei',alternateName:'雷享勇',
  url:base+'/',jobTitle:'Associate Professor',affiliation:{'@type':'CollegeOrUniversity',name:'Fujian Normal University'},
  image:base+'/assets/portrait.webp',sameAs:['https://orcid.org/0000-0002-9971-8615','https://scholar.google.com/citations?user=69GoNdYAAAAJ','https://www.researchgate.net/profile/Xiangyong-Lei/research','https://geo.fjnu.edu.cn/ec/06/c5054a453638/page.htm']};
for(const lang of ['zh','en']){
  const zh=lang==='zh',url=base+(zh?'/':'/en/');
  const title=zh?'雷享勇 | 水文与地球系统科学 · 福建师范大学':'Xiangyong Lei | Hydrology &amp; Earth System Science';
  const description=zh?'雷享勇，福建师范大学地理科学学院副教授。研究融雪径流、陆面过程与模型不确定性、极端降水和洪水风险。浏览论文、学术经历及每周文献雷达。':'Xiangyong Lei, Associate Professor at Fujian Normal University. Snowmelt runoff, land surface processes, model uncertainty, precipitation extremes and flood risk.';
  const html=`<!doctype html>
<html lang="${zh?'zh-CN':'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#10537b">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="zh-CN" href="${base}/">
<link rel="alternate" hreflang="en" href="${base}/en/">
<link rel="alternate" hreflang="x-default" href="${base}/">
<meta property="og:type" content="profile">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${base}/assets/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="/assets/logo.svg">
<link rel="stylesheet" href="/assets/site.css?v=${version('assets/site.css')}">
<script type="application/ld+json">${JSON.stringify(profile)}</script>
<script defer src="/assets/site.js?v=${version('assets/site.js')}"></script>
</head>
<body>
<div id="page">${render(lang,seed)}</div>
<noscript>${zh?'请启用 JavaScript 使用筛选与每周更新。':'Enable JavaScript for filters and weekly updates.'}</noscript>
<script id="radar-data" type="application/json">${json}</script>
</body>
</html>\n`;
  for(const [,src] of html.matchAll(/(?:src|href)="\/(assets\/[^"?]+)/g))assert(existsSync(src),src);
  assert(!html.includes('/papers/'));
  assert.equal(html.match(/class="figure-view"/g).length,3);
  assert.equal(html.match(/class="selected-papers"/g).length,3);
  assert.deepEqual(readIssues(html),seed);
  writeFileSync(zh?'index.html':'en/index.html',html);
  console.log(lang,html.length,dates.length,'weekly issues');
}

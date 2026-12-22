module.exports=[12949,a=>{"use strict";var b=a.i(50035);function c(a){return new URL(a,b.B.url).toString()}function d(a){return`/${a.category}/${a.slug}`}function e(a){return!a.noindex&&!a.isSample}function f(a){return a.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;")}a.s(["A",0,function(a,g){let h=g.getTime()-1728e5,i=a.filter(e).filter(a=>new Date(a.publishedAt).getTime()>=h).slice(0,1e3).map(a=>`  <url>
    <loc>${f(c(d(a)))}</loc>
    <news:news>
      <news:publication>
        <news:name>${f(b.B.name)}</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${new Date(a.publishedAt).toISOString()}</news:publication_date>
      <news:title>${f(a.headline)}</news:title>
    </news:news>
  </url>`).join("\n");return`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${i}
</urlset>
`},"E",0,c,"g",0,e,"x",0,function(a){let g=a.filter(e).slice(0,50).map(a=>`    <item>
      <title>${f(a.headline)}</title>
      <link>${f(c(d(a)))}</link>
      <guid isPermaLink="true">${f(c(d(a)))}</guid>
      <pubDate>${new Date(a.publishedAt).toUTCString()}</pubDate>
      <category>${f((0,b.s)(a.category)?.name??a.category)}</category>
      <description>${f(a.shortVersion)}</description>
    </item>`).join("\n");return`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${f(b.B.name)}</title>
    <link>${f(b.B.url)}</link>
    <description>${f(b.B.tagline)}</description>
    <language>en-us</language>
    <atom:link href="${f(c("/feed.xml"))}" rel="self" type="application/rss+xml" />
${g}
  </channel>
</rss>
`}])},93695,(a,b,c)=>{b.exports=a.x("next/dist/shared/lib/no-fallback-error.external.js",()=>require("next/dist/shared/lib/no-fallback-error.external.js"))},14747,(a,b,c)=>{b.exports=a.x("path",()=>require("path"))}];

//# sourceMappingURL=%5Broot-of-the-server%5D__1ao_3r9vo4-5b._.js.map
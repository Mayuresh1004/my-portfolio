import {address,author,introduction,writings} from "@/lib/writings/content";
import {site} from "@/config/site";

export const dynamic="force-static";
function xml(s:string) {
  return s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")
    .replaceAll('"',"&quot;").replaceAll("'","&apos;");
}
export function GET(){
  const items=writings().map(w=>`<item>
    <title>${xml(w.title)}</title><description>${xml(w.description)}</description>
    <dc:creator>${author}</dc:creator><link>${xml(address(w))}</link>
    <guid isPermaLink="false">${site.domain}/writings/${w.slug}</guid>
    <pubDate>${new Date(w.publishedAt).toUTCString()}</pubDate>
    ${[w.category,...w.tags].map(tag=>"<category>"+xml(tag)+"</category>").join("")}
  </item>`).join("\n");
  const rss=`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel>
<title>MayuLabs — Writings</title><link>${site.domain}/writings</link>
<dc:creator>${author}</dc:creator><description>${xml(introduction)}</description>
${items}</channel></rss>`;
  return new Response(rss,{headers:{"Content-Type":"application/rss+xml; charset=utf-8"}});
}

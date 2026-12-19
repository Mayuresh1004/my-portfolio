import "server-only";
import type {Metadata} from "next";
import {site} from "@/config/site";
import {address,author,introduction,type Writing} from "./writings/content";

export const homeTitle = site.name + " — " + site.role;
export const sections = {
  home: {path:"/", title:site.name, caption:site.role,
    description:"Explore Mayuresh’s backend engineering and DevOps portfolio, software projects and technical notes on cloud infrastructure and distributed systems."},
  projects: {path:"/projects", title:"Projects", caption:"Software by "+site.name,
    description:"Explore projects by Mayuresh, from real-time coding duels and GitHub activity tracking to AI tools for research and fact-checking."},
  writings: {path:"/writings", title:"Writings", caption:"Field notes by "+author, description:introduction},
  trainerbook: {path:"/trainerbook", title:"Trainerbook", caption:"Choose a partner. Leave a message.",
    description:"Visit the MayuLabs guestbook, choose a Pokémon partner and leave Mayuresh a message on a custom trainer card."},
};
export const feed = {"application/rss+xml":"/rss.xml"};
export const personId = site.domain+"/#person";
const absolute = (path:string)=>new URL(path,site.domain).href;
export const card = (key:string)=>absolute("/share/"+key);
export const articleImage = (post:Writing)=>post.cover && !/\.svg$/i.test(post.cover)
  ? absolute(post.cover) : card("article-"+post.slug);

export function pageMeta(key:keyof typeof sections):Metadata {
  const {path,title,description}=sections[key];
  const label=key==="home" ? homeTitle : title+" — "+site.brand;
  const images=[{url:card(key),width:1200,height:630,alt:label}];
  return {
    title:key==="home"?{absolute:label}:title,description,
    alternates:{canonical:path,types:feed},
    openGraph:{type:"website",siteName:site.brand,locale:"en_IN",url:path,title:label,description,images},
    twitter:{card:"summary_large_image",title:label,description,images},
  };
}

export function JsonLd({value}:{value:Record<string,unknown>}) {
  const json=JSON.stringify({"@context":"https://schema.org",...value}).replace(/</g,"\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:json}}/>;
}

export function Profile() {
  return <JsonLd value={{"@graph":[
    {"@type":"WebSite","@id":site.domain+"/#website",name:site.brand,url:site.domain,author:{"@id":personId}},
    {"@type":"ProfilePage",url:site.domain,mainEntity:{"@id":personId},isPartOf:{"@id":site.domain+"/#website"}},
    {"@type":"Person","@id":personId,name:author,url:site.domain,description:site.bio,
      jobTitle:site.role,sameAs:Object.values(site.socials)}
  ]}}/>;
}

export function Blog({posts}:{posts:Writing[]}) {
  return <JsonLd value={{"@type":"Blog",name:site.brand+" Writings",description:introduction,
    url:absolute("/writings"),blogPost:posts.map(p=>({"@type":"BlogPosting",headline:p.title,url:address(p)}))}}/>;
}

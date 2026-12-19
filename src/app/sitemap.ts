import type {MetadataRoute} from "next";
import {site} from "@/config/site";
import {writings} from "@/lib/writings/content";

export default function sitemap():MetadataRoute.Sitemap {
  return [
    ...["","/projects","/writings","/trainerbook"].map(path=>({url:site.domain+path})),
    ...writings().filter(item=>!item.canonicalUrl || item.canonicalUrl===site.domain+"/writings/"+item.slug)
      .map(item=>({url:site.domain+"/writings/"+item.slug,lastModified:item.updatedAt ?? item.publishedAt})),
  ];
}

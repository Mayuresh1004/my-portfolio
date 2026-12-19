import {sections} from "@/lib/seo";
import {writings,author} from "@/lib/writings/content";
import {socialCard} from "@/lib/social-card";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [...Object.keys(sections),...writings().map(p=>"article-"+p.slug)].map(key=>({key}));
}

export async function GET(_: Request,{params}:{params:Promise<{key:string}>}) {
  const {key}=await params;
  if (Object.hasOwn(sections,key)) {
    const page=sections[key as keyof typeof sections];
    return socialCard(page.title,page.caption,page.path,key==="trainerbook");
  }
  const post=writings().find(p=>"article-"+p.slug===key);
  if (!post) return new Response(null,{status:404});
  return socialCard(post.title,author+"   /   "+post.publishedAt.slice(0,10),post.category);
}

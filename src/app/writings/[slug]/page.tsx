import {articleImage,personId,feed} from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {ArrowLeft,ArrowRight,Linkedin} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Byline } from "@/components/writings/list";
import { Illustration, renderArticle } from "@/components/writings/mdx";
import { Contents, CopyButton, ReadingProgress } from "@/components/writings/reader";
import { address, article, author, isPublic, writings } from "@/lib/writings/content";
import { site } from "@/config/site";
import "@/components/projects/projects.css";
import "./article.css";

type Props={params:Promise<{slug:string}>};
export const dynamicParams = false;
export function generateStaticParams() {
  return writings(true).map(({slug})=>({slug}));
}

export async function generateMetadata({params}:Props):Promise<Metadata> {
  const post=article((await params).slug);
  if (!post) notFound();
  const {item}=post;
  if (!isPublic(item)) return {title:"Local preview",robots:{index:false,follow:false}};
  const title=item.title+" — "+site.brand, url=address(item);
  const images=[{url:articleImage(item),alt:item.coverAlt || item.title}];
  return {
    title:item.title,description:item.description,authors:[{name:author}],keywords:item.tags,
    alternates:{canonical:url,types:feed},
    openGraph:{siteName:site.brand,locale:"en_IN",title,description:item.description,type:"article",url,images,authors:[author],
      publishedTime:item.publishedAt,modifiedTime:item.updatedAt,tags:item.tags},
    twitter:{card:"summary_large_image",title,description:item.description,images},
  };
}

export default async function ArticlePage({params}:Props) {
  const post=article((await params).slug);
  if (!post) notFound();
  const {item,body}=post;
  const {headings,content}=await renderArticle(body);
  const showContents=headings.length>=2;
  const published=writings(), index=published.findIndex(w=>w.slug===item.slug);
  const older=index>=0 && published[index+1], newer=index>0 && published[index-1];
  const url=address(item), encoded=encodeURIComponent(url);
  const schema={"@context":"https://schema.org","@type":"BlogPosting",headline:item.title,url,
    description:item.description,datePublished:item.publishedAt,dateModified:item.updatedAt ?? item.publishedAt,
    author:{"@type":"Person","@id":personId,name:author,url:site.domain},image:articleImage(item)};
  return <>
    <Navbar/>
    <main id="main-content" tabIndex={-1} className="reader">
      <ReadingProgress/>
      {isPublic(item) && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>}
      <article>
        <div className="article-lead">
          <Link className="home-link" href="/writings"><ArrowLeft size={15}/>Back to Writings</Link>
          <h1><span className="command" aria-hidden="true"><b>$</b> cat {item.slug}.mdx</span>{item.title}</h1>
          <p>{item.description}</p><Byline item={item} detail/>
          {item.cover && (
            <Illustration className="article-cover" src={item.cover} alt={item.coverAlt || item.title}/>
          )}
        </div>
        <div className={showContents?"reading-layout":""}>
          {showContents && <Contents headings={headings}/>}
          <div id="article-body">{content}</div>
        </div>
        <footer className="article-end">
          <div className="sharing">
            <CopyButton url={url}/>
            <a href={"https://twitter.com/intent/tweet?url="+encoded+"&text="+encodeURIComponent(item.title)} target="_blank" rel="noopener noreferrer" title="Share on X" aria-label="Share on X">𝕏</a>
            <a href={"https://www.linkedin.com/sharing/share-offsite/?url="+encoded} target="_blank" rel="noopener noreferrer" title="Share on LinkedIn" aria-label="Share on LinkedIn"><Linkedin size={17}/></a>
          </div>
          {(older || newer) && <nav aria-label="Adjacent articles">
            {older && <Link href={"/writings/"+older.slug}><small><ArrowLeft size={14}/> Previous</small>{older.title}</Link>}
            {newer && <Link className="next-writing" href={"/writings/"+newer.slug}><small>Next <ArrowRight size={14}/></small>{newer.title}</Link>}
          </nav>}
        </footer>
      </article>
    </main>
  </>;
}

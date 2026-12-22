import {Blog,pageMeta} from "@/lib/seo";
import Link from "next/link";
import { ArrowLeft, Rss } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Row, Empty } from "@/components/writings/list";
import { Filters } from "@/components/writings/filters";
import { introduction, writings, preview } from "@/lib/writings/content";
import "@/components/projects/projects.css";

export const metadata = {...pageMeta("writings"),robots:preview ? {index:false} : undefined};

export default function Writings() {
  const published = writings();
  const items = preview ? writings(true) : published;
  return <>
    <Blog posts={published}/>
    <Navbar/>
    <main id="main-content" tabIndex={-1} className="writing-index">
      <Link href="/" className="home-link"><ArrowLeft size={15}/>Back to home</Link>
      <div className="writing-lead">
        <h1><span className="command" aria-hidden="true"><b>$</b> ls -la ./writings</span>Writings</h1>
        {published.length > 0 && (
          <a href="/rss.xml" aria-label="Writings RSS feed" title="RSS feed"><Rss size={18}/></a>
        )}
      </div>
      <p>{introduction}</p>
      {items.length ? <Filters entries={items.map(item=>({
        slug:item.slug,year:item.publishedAt.slice(0,4),category:item.category,row:<Row key={item.slug} item={item} index/>
      }))}/> : <Empty/>}
    </main>
  </>;
}

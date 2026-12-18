import { SectionSprite } from "../section-sprite";
import Image from "next/image";
import { ListLink } from "../list-link";
import { ArrowUpRight, Cloud, FileCode2, Network, Server, Terminal } from "lucide-react";
import { isPublic, writings, type Writing } from "@/lib/writings/content";
import "./list.css";

const date = new Intl.DateTimeFormat("en-US",{month:"short",day:"2-digit",year:"numeric",timeZone:"UTC"});

export function Byline({item,detail=false}:{item:Writing;detail?:boolean}) {
  return <span className="byline">
    {!isPublic(item) && <strong>{item.draft ? "Draft" : "Scheduled"}</strong>}
    <span>{item.category}</span>
    <time dateTime={item.publishedAt}>{date.format(new Date(item.publishedAt))}</time>
    <span>{item.readingTime} min read</span>
    {detail && item.updatedAt && item.updatedAt!==item.publishedAt &&
      <time dateTime={item.updatedAt}>Updated {date.format(new Date(item.updatedAt))}</time>}
  </span>;
}

function Thumbnail({item}:{item:Writing}) {
  const Icon = /cloud|devops/i.test(item.category) ? Cloud : /linux|go/i.test(item.category) ? Terminal :
    /network/i.test(item.category) ? Network : /backend|system/i.test(item.category) ? Server : FileCode2;
  return <span className="writing-thumb">
    {item.cover ? <Image fill src={item.cover} alt={item.coverAlt || item.title} sizes="(max-width:639px) 100px, 176px"/> :
      <span className="writing-placeholder" aria-hidden="true"><Icon size={29} strokeWidth={1.5}/></span>}
  </span>;
}

export function Row({item,index=false}:{item:Writing;index?:boolean}) {
  return <ListLink className="writing-row" href={"/writings/"+item.slug}>
    <Thumbnail item={item}/>
    <div className="writing-info">
      <h3>{item.title}</h3>
      {index && <span className="writing-desc">{item.description}</span>}
      <Byline item={item}/>
    </div>
    <ArrowUpRight aria-hidden="true" size={19}/>
  </ListLink>;
}

export function Empty() {
  return <p className="writing-empty">Currently writing. Check back soon.</p>;
}

export function WritingsSection() {
  const latest = writings(true).slice(0,3);
  return <section id="writings" aria-labelledby="writings-title">
    <h2 id="writings-title"><span className="command" aria-hidden="true"><b>$</b> ls ./writings</span>Writings<SectionSprite placement="writings" /></h2>
    {latest.length ? latest.map(item=><Row item={item} key={item.slug}/>) : <Empty/>}
    <ListLink className="all-projects" href="/writings">View all writings <ArrowUpRight aria-hidden="true" size={16}/></ListLink>
  </section>;
}
